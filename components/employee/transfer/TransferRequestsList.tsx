"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  ArrowRightLeft,
  Building2,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  HelpCircle,
  AlertCircle,
  Search,
  Filter,
  RefreshCw,
  MessageSquare,
  ShieldAlert,
  Send,
  User,
  ArrowUpRight,
  ArrowDownLeft,
  Globe,
  FileText,
  ShieldCheck,
  Lock,
  Eye,
} from "lucide-react";
import { BranchTransferRequest, TransferRequestStatus } from "@/types/transfer";
import { transferService } from "@/services/transfer.service";
import { useAuth } from "@/providers/AuthProvider";
import { canReviewTransfer, canProvideMoreInfo, isSuperAdmin, canAccessAllBranches } from "@/lib/permissions";
import { UserAvatar } from "@/components/common/UserAvatar";
import { formatDate } from "@/lib/utils";
import { ReviewTransferModal } from "@/components/employee/modals/ReviewTransferModal";
import { ProvideInfoModal } from "@/components/employee/modals/ProvideInfoModal";
import { useConfirm } from "@/providers/ConfirmProvider";
import { TransferDossierModal } from "@/components/employee/modals/TransferDossierModal";
import { TransferBranchModal } from "@/components/employee/modals/TransferBranchModal";
import { metadataService } from "@/services/metadata.service";
import toast from "react-hot-toast";

interface TransferRequestsListProps {
  onTransfersUpdated?: () => void;
}

export function TransferRequestsList({ onTransfersUpdated }: TransferRequestsListProps) {
  const { user } = useAuth();
  const transferStatusOptions = metadataService.getTransferStatuses();
  const isSuper = isSuperAdmin(user);
  const isGlobal = canAccessAllBranches(user);

  const [activeSubTab, setActiveSubTab] = useState<"incoming" | "outgoing" | "all">(
    isGlobal ? "all" : "incoming"
  );
  const [requests, setRequests] = useState<BranchTransferRequest[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Modals state
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [reviewRequest, setReviewRequest] = useState<BranchTransferRequest | null>(null);
  const [provideInfoRequest, setProvideInfoRequest] = useState<BranchTransferRequest | null>(null);
  const [dossierRequest, setDossierRequest] = useState<BranchTransferRequest | null>(null);

  const loadRequests = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await transferService.getTransferRequests({
        branchId: user?.branchId,
        branchCompanyId: user?.branchCompanyId,
        isGlobal,
        status: statusFilter !== "all" ? statusFilter : undefined,
        type: activeSubTab,
        search,
      });
      setRequests(res.data);
    } catch {
      toast.error("Failed to load transfer requests");
    } finally {
      setIsLoading(false);
    }
  }, [user, isGlobal, statusFilter, activeSubTab, search]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  // Listen for database updates
  useEffect(() => {
    const handleDbUpdated = () => {
      loadRequests();
    };
    if (typeof window !== "undefined") {
      window.addEventListener("app:db-updated", handleDbUpdated);
      return () => window.removeEventListener("app:db-updated", handleDbUpdated);
    }
  }, [loadRequests]);

  const { confirm } = useConfirm();

  const handleCancelRequest = async (requestId: string) => {
    const isConfirmed = await confirm({
      title: "Cancel Transfer Request",
      message: "Are you sure you want to cancel this branch transfer request? The candidate/employee will remain in their current location.",
      confirmText: "Cancel Transfer",
      cancelText: "Keep Active",
      isDestructive: true,
    });
    if (!isConfirmed) return;
    try {
      if (user) {
        await transferService.cancelTransferRequest(requestId, user);
        toast.success("Transfer request cancelled");
        loadRequests();
        if (onTransfersUpdated) onTransfersUpdated();
      }
    } catch {
      toast.error("Failed to cancel request");
    }
  };

  // Status Badge Rendering
  const renderStatusBadge = (status: TransferRequestStatus) => {
    switch (status) {
      case "pending":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 border border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60">
            <Clock size={12} className="animate-pulse" />
            <span>Pending Acceptance</span>
          </span>
        );
      case "transferred":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60">
            <CheckCircle2 size={12} />
            <span>Transferred</span>
          </span>
        );
      case "on_hold":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-2.5 py-1 text-xs font-bold text-purple-700 border border-purple-200/80 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800/60">
            <Clock size={12} />
            <span>On Hold</span>
          </span>
        );
      case "denied":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 border border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60">
            <XCircle size={12} />
            <span>Denied</span>
          </span>
        );
      case "need_more_info":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-700 border border-sky-200/80 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/60">
            <HelpCircle size={12} />
            <span>Need More Info</span>
          </span>
        );
    }
  };

  // KPI calculations
  const allStored = transferService.getStoredRequests();
  const incomingCount = allStored.filter(
    (r) => (user?.branchId && r.toBranchId === user.branchId) || isGlobal
  ).length;
  const outgoingCount = allStored.filter(
    (r) => (user?.branchId && r.fromBranchId === user.branchId) || isGlobal
  ).length;

  const totalCount = requests.length;
  const pendingCount = requests.filter((r) => r.status === "pending").length;
  const transferredCount = requests.filter((r) => r.status === "transferred").length;
  const onHoldCount = requests.filter((r) => r.status === "on_hold").length;
  const needInfoOrDeniedCount = requests.filter(
    (r) => r.status === "need_more_info" || r.status === "denied"
  ).length;

  // General Employee Confidential Access Guard
  if (!isSuper && !isGlobal && user?.role === "employee") {
    return (
      <div className="rounded-3xl border border-slate-200/90 bg-white p-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400">
          <Lock size={28} />
        </div>
        <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
          Confidential Transfer Registry
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
          Inter-branch transfer dossiers and routing records are strictly confidential. Under company operational policy, only the Super Admin and designated branch administrators have authority to view transfer records.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Super Admin Privileged Access Banner */}
      {isSuper ? (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50/90 via-violet-50/70 to-purple-50/60 p-4 dark:border-indigo-900/50 dark:bg-indigo-950/20">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-600/30">
              <ShieldCheck size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  Super Admin Exclusive Privilege
                </span>
                <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-black text-indigo-700 dark:bg-indigo-900/80 dark:text-indigo-200">
                  All Branches Visible
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Only the Super Admin can see all transfer details across all origin and target branches. Confidential records are isolated from other staff.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setRequestModalOpen(true)}
            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 transition hover:from-indigo-700 hover:to-violet-700 shrink-0"
          >
            <ArrowRightLeft size={14} />
            <span>+ Request Transfer</span>
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2.5">
            <Lock size={16} className="text-amber-500" />
            <span className="text-xs text-slate-600 dark:text-slate-400">
              <strong>Branch Isolation Active:</strong> Viewing transfer records restricted to your designated branch.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setRequestModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700 shrink-0"
          >
            <ArrowRightLeft size={14} />
            <span>+ Request Transfer</span>
          </button>
        </div>
      )}

      {/* KPI Stats Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Filtered</p>
          <p className="mt-1 text-2xl font-black text-slate-900 dark:text-white">{totalCount}</p>
        </div>

        <div className="rounded-2xl border border-amber-200/70 bg-amber-50/50 p-4 shadow-sm dark:border-amber-900/50 dark:bg-amber-950/20">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">Awaiting Acceptance</p>
          <p className="mt-1 text-2xl font-black text-amber-700 dark:text-amber-400">{pendingCount}</p>
        </div>

        <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/50 p-4 shadow-sm dark:border-emerald-900/50 dark:bg-emerald-950/20">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">Transferred</p>
          <p className="mt-1 text-2xl font-black text-emerald-700 dark:text-emerald-400">{transferredCount}</p>
        </div>

        <div className="rounded-2xl border border-purple-200/70 bg-purple-50/50 p-4 shadow-sm dark:border-purple-900/50 dark:bg-purple-950/20">
          <p className="text-[11px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400">On Hold</p>
          <p className="mt-1 text-2xl font-black text-purple-700 dark:text-purple-400">{onHoldCount}</p>
        </div>

        <div className="rounded-2xl border border-rose-200/70 bg-rose-50/50 p-4 shadow-sm dark:border-rose-900/50 dark:bg-rose-950/20">
          <p className="text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">Action Required / Denied</p>
          <p className="mt-1 text-2xl font-black text-rose-700 dark:text-rose-400">{needInfoOrDeniedCount}</p>
        </div>
      </div>

      {/* Sub-tabs & Search Toolbar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Direction Sub-tabs */}
        <div className="flex items-center gap-1.5 rounded-2xl border border-slate-200/80 bg-slate-100/70 p-1 dark:border-slate-800 dark:bg-slate-800/60">
          <button
            type="button"
            onClick={() => setActiveSubTab("incoming")}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              activeSubTab === "incoming"
                ? "bg-white text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-400"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <ArrowDownLeft size={14} className="text-emerald-500" />
            <span>Incoming to My Branch</span>
            <span className="rounded-full bg-emerald-50 px-1.5 py-0.2 text-[10px] font-extrabold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              {incomingCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("outgoing")}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              activeSubTab === "outgoing"
                ? "bg-white text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-400"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <ArrowUpRight size={14} className="text-indigo-500" />
            <span>Outgoing Requests</span>
            <span className="rounded-full bg-indigo-50 px-1.5 py-0.2 text-[10px] font-extrabold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
              {outgoingCount}
            </span>
          </button>

          {isGlobal && (
            <button
              type="button"
              onClick={() => setActiveSubTab("all")}
              className={`flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                activeSubTab === "all"
                  ? "bg-white text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-400"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <Globe size={14} className="text-violet-500" />
              <span>All Corporate Network</span>
            </button>
          )}
        </div>

        {/* Filters & Action Button */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative min-w-[200px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employee, ID, branch..."
              className="w-full rounded-xl border border-slate-200/90 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            />
          </div>

          {/* Status Dropdown */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
          >
            {transferStatusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {/* Refresh */}
          <button
            type="button"
            onClick={loadRequests}
            title="Refresh transfer requests"
            className="rounded-xl border border-slate-200/90 bg-white p-2 text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
          >
            <RefreshCw size={15} />
          </button>

          {/* + Request Transfer Button */}
          <button
            type="button"
            onClick={() => setRequestModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 transition hover:from-indigo-700 hover:to-violet-700"
          >
            <ArrowRightLeft size={14} />
            <span>+ Request Transfer</span>
          </button>
        </div>
      </div>

      {/* Requests Table / Cards */}
      <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600 dark:text-slate-400">
            <thead className="bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:bg-slate-800/40">
              <tr>
                <th className="px-5 py-3.5">Employee</th>
                <th className="px-5 py-3.5">Origin (FROM) ➔ Target (WHERE)</th>
                <th className="px-5 py-3.5">Reason & Effective Date</th>
                <th className="px-5 py-3.5">Workflow Status</th>
                <th className="px-5 py-3.5">Confidential Notes / Remarks</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <RefreshCw size={20} className="mx-auto animate-spin mb-2 text-indigo-500" />
                    Loading branch transfer records...
                  </td>
                </tr>
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <ArrowRightLeft size={36} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
                    <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                      No transfer requests found
                    </h4>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                      {activeSubTab === "incoming"
                        ? "There are currently no transfer requests waiting for acceptance by your branch."
                        : "No transfer requests raised matching the current filters."}
                    </p>
                    <button
                      type="button"
                      onClick={() => setRequestModalOpen(true)}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-700"
                    >
                      <ArrowRightLeft size={13} />
                      <span>Initiate New Transfer</span>
                    </button>
                  </td>
                </tr>
              ) : (
                requests.map((req) => {
                  const canReview = canReviewTransfer(user, req);
                  const canProvideInfo = canProvideMoreInfo(user, req);
                  const isRequesterBranch =
                    user?.branchId === req.fromBranchId ||
                    user?.branchCompanyId === req.fromBranchCompanyId ||
                    isGlobal;

                  return (
                    <tr
                      key={req.id}
                      className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                    >
                      {/* Employee Info */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <UserAvatar
                            name={req.employeeName}
                            src={req.employeeAvatar}
                            size="md"
                          />
                          <div>
                            <span className="font-bold text-slate-900 dark:text-white block">
                              {req.employeeName}
                            </span>
                            <span className="font-mono text-[10px] text-slate-400 block">
                              {req.employeeCode} • {req.currentDepartment}
                            </span>
                            <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-medium">
                              {req.employeeDesignation}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Route: Origin FROM ➔ Target WHERE */}
                      <td className="px-5 py-4">
                        <div className="space-y-1.5">
                          {/* Origin FROM */}
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                            <span className="text-[9px] font-bold uppercase text-slate-400 w-10">FROM:</span>
                            <span className="font-mono text-[10px] font-bold text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-300 px-1.5 py-0.5 rounded">
                              {req.fromBranchCompanyId}
                            </span>
                            <span className="truncate max-w-[140px]">{req.fromBranchName}</span>
                          </div>

                          {/* Destination WHERE */}
                          <div className="flex items-center gap-1.5 text-xs font-bold text-violet-700 dark:text-violet-300">
                            <span className="text-[9px] font-bold uppercase text-violet-500 w-10">WHERE:</span>
                            <span className="font-mono text-[10px] font-bold text-violet-700 bg-violet-50 dark:bg-violet-950 dark:text-violet-300 px-1.5 py-0.5 rounded">
                              {req.toBranchCompanyId}
                            </span>
                            <span className="truncate max-w-[140px]">{req.toBranchName}</span>
                          </div>
                        </div>
                      </td>

                      {/* Reason & Date */}
                      <td className="px-5 py-4">
                        <span className="font-bold text-slate-800 dark:text-slate-200 block">
                          {req.reason}
                        </span>
                        <span className="text-[11px] text-slate-400 block mt-0.5">
                          Effective: {formatDate(req.effectiveDate)}
                        </span>
                        <span className="text-[10px] text-slate-400 block">
                          Raised {formatDate(req.requestedAt)} by {req.requestedByName}
                        </span>
                      </td>

                      {/* Workflow Status */}
                      <td className="px-5 py-4">{renderStatusBadge(req.status)}</td>

                      {/* Remarks & History */}
                      <td className="px-5 py-4 max-w-[240px]">
                        {req.reviewRemarks ? (
                          <div className="rounded-xl bg-slate-50 p-2 text-[11px] border border-slate-200/60 dark:bg-slate-800/40 dark:border-slate-800">
                            <p className="text-slate-700 dark:text-slate-300 line-clamp-2">
                              <strong>Decision:</strong> {req.reviewRemarks}
                            </p>
                          </div>
                        ) : req.notes ? (
                          <p className="text-[11px] text-slate-500 italic line-clamp-2">
                            "{req.notes}"
                          </p>
                        ) : (
                          <span className="text-slate-400 italic text-[11px]">No confidential notes</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* View Full Dossier Button (Super Admin & Admins) */}
                          <button
                            type="button"
                            onClick={() => setDossierRequest(req)}
                            title="View Full Confidential Dossier"
                            className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            <Eye size={13} className="text-indigo-600" />
                            <span>Details</span>
                          </button>

                          {/* Branch B Review Button */}
                          {canReview && (
                            <button
                              type="button"
                              onClick={() => setReviewRequest(req)}
                              className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700"
                            >
                              Review & Decide
                            </button>
                          )}

                          {/* Branch A Provide Info Button */}
                          {canProvideInfo && (
                            <button
                              type="button"
                              onClick={() => setProvideInfoRequest(req)}
                              className="flex items-center gap-1 rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-sky-700"
                            >
                              <MessageSquare size={13} />
                              <span>Provide Info</span>
                            </button>
                          )}

                          {/* Cancel Pending Request */}
                          {req.status === "pending" && isRequesterBranch && (
                            <button
                              type="button"
                              onClick={() => handleCancelRequest(req.id)}
                              className="rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Request Transfer Modal (Input Employee ID & Select Destination) */}
      {requestModalOpen && (
        <TransferBranchModal
          isOpen={requestModalOpen}
          employee={null}
          onClose={() => setRequestModalOpen(false)}
          onTransferSuccess={() => {
            loadRequests();
            if (onTransfersUpdated) onTransfersUpdated();
          }}
        />
      )}

      {/* Review Modal */}
      {reviewRequest && (
        <ReviewTransferModal
          isOpen={!!reviewRequest}
          request={reviewRequest}
          onClose={() => setReviewRequest(null)}
          onReviewSuccess={() => {
            loadRequests();
            if (onTransfersUpdated) onTransfersUpdated();
          }}
        />
      )}

      {/* Provide Info Modal */}
      {provideInfoRequest && (
        <ProvideInfoModal
          isOpen={!!provideInfoRequest}
          request={provideInfoRequest}
          onClose={() => setProvideInfoRequest(null)}
          onSuccess={() => {
            loadRequests();
            if (onTransfersUpdated) onTransfersUpdated();
          }}
        />
      )}

      {/* Full Confidential Dossier Modal */}
      {dossierRequest && (
        <TransferDossierModal
          isOpen={!!dossierRequest}
          request={dossierRequest}
          onClose={() => setDossierRequest(null)}
        />
      )}
    </div>
  );
}
