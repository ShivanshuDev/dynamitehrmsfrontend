"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Send,
  UserCheck,
  ShieldCheck,
  Package,
  Layers,
  Search,
  Filter,
  Eye,
  Check,
  X,
  Plus,
  Flame,
  Building2,
  Calendar,
  MessageSquare,
  Copy,
  ChevronRight,
  ArrowRight,
  ExternalLink,
  Laptop,
} from "lucide-react";
import { User } from "@/types/auth";
import {
  AssetRequisition,
  AssetRequestStatus,
  RequestPriority,
  AssetItem,
  AssetRequestStageAudit,
} from "@/types/asset";
import { assetService } from "@/services/asset.service";
import { metadataService } from "@/services/metadata.service";
import { UserAvatar } from "@/components/common/UserAvatar";
import toast from "react-hot-toast";

interface AssetRequisitionPipelineProps {
  user: User | null;
  branchFilter?: string;
  onRequestNew: () => void;
}

export function AssetRequisitionPipeline({
  user,
  branchFilter,
  onRequestNew,
}: AssetRequisitionPipelineProps) {
  const assetPriorities = metadataService.getAssetPriorities();
  const [requisitions, setRequisitions] = useState<AssetRequisition[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Stage-wise History Modal state
  const [selectedReqForHistory, setSelectedReqForHistory] = useState<AssetRequisition | null>(null);

  // Action Dialogs state
  const [actionReq, setActionReq] = useState<AssetRequisition | null>(null);
  const [actionType, setActionType] = useState<
    "approve_manager" | "approve_admin" | "reject" | "fulfill" | null
  >(null);
  const [actionComments, setActionComments] = useState("");
  const [selectedAssetForFulfill, setSelectedAssetForFulfill] = useState<string>("");
  const [availableAssets, setAvailableAssets] = useState<AssetItem[]>([]);

  const loadData = () => {
    if (!user) return;
    const reqs = assetService.getRequisitions(user, branchFilter);
    setRequisitions(reqs);
  };

  useEffect(() => {
    loadData();
  }, [user, branchFilter]);

  // Load available assets when fulfill action opens
  useEffect(() => {
    if (actionType === "fulfill" && actionReq) {
      const allAssets = assetService.getAssets(user, branchFilter);
      // Filter available assets that match category if possible or general available
      const avail = allAssets.filter((a) => a.status === "available");
      setAvailableAssets(avail);
      if (avail.length > 0) {
        setSelectedAssetForFulfill(avail[0].id);
      }
    }
  }, [actionType, actionReq, user, branchFilter]);

  // Role permissions helpers
  const isSuperAdmin = user?.role === "super_admin";
  const isAdminOrHR =
    isSuperAdmin || user?.role === "admin" || user?.role === "hr_manager";
  const isManager =
    isAdminOrHR || user?.role === "manager" || user?.role === "department_head";

  const handleCopyReqNumber = (reqNum: string) => {
    navigator.clipboard.writeText(reqNum);
    setCopiedId(reqNum);
    toast.success(`Copied ticket #${reqNum} to clipboard!`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleOpenAction = (
    req: AssetRequisition,
    type: "approve_manager" | "approve_admin" | "reject" | "fulfill"
  ) => {
    setActionReq(req);
    setActionType(type);
    setActionComments("");
  };

  const handleExecuteAction = () => {
    if (!user || !actionReq || !actionType) return;

    try {
      if (actionType === "approve_manager") {
        assetService.approveByManager(actionReq.id, user, actionComments);
        toast.success(
          `Stage 1 Approved! Ticket #${actionReq.requisitionNumber} forwarded to Branch Admin / HR.`,
          { icon: "✅" }
        );
      } else if (actionType === "approve_admin") {
        assetService.approveByAdmin(actionReq.id, user, actionComments);
        toast.success(
          `Stage 2 Approved! Ticket #${actionReq.requisitionNumber} is now approved and ready for inventory fulfillment.`,
          { icon: "🎉" }
        );
      } else if (actionType === "reject") {
        if (!actionComments.trim()) {
          toast.error("Please provide a reason for declining this request.");
          return;
        }
        assetService.rejectRequisition(actionReq.id, user, actionComments);
        toast.error(`Requisition #${actionReq.requisitionNumber} declined.`);
      } else if (actionType === "fulfill") {
        if (!selectedAssetForFulfill) {
          toast.error("Please select an available asset to allocate.");
          return;
        }
        const res = assetService.fulfillRequisition(
          actionReq.id,
          selectedAssetForFulfill,
          user,
          actionComments
        );
        if (res) {
          toast.success(
            `Fulfillment complete! Assigned Asset Tag: ${res.asset.assetTag} to ${actionReq.requestedByEmployeeName}.`,
            { icon: "📦" }
          );
        }
      }

      loadData();
      setActionReq(null);
      setActionType(null);
      setActionComments("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Action failed";
      toast.error(msg);
    }
  };

  // Filtered requisitions
  const filteredRequisitions = useMemo(() => {
    return requisitions.filter((r) => {
      // Status filter
      if (statusFilter !== "all" && r.status !== statusFilter) return false;

      // Priority filter
      if (priorityFilter !== "all" && r.priority !== priorityFilter) return false;

      // Search term
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchNum = r.requisitionNumber.toLowerCase().includes(q);
        const matchItem = r.itemName.toLowerCase().includes(q);
        const matchEmp = r.requestedByEmployeeName.toLowerCase().includes(q);
        const matchDept = r.requestedByDepartment.toLowerCase().includes(q);
        const matchCat = r.category.toLowerCase().includes(q);
        if (!matchNum && !matchItem && !matchEmp && !matchDept && !matchCat) return false;
      }

      return true;
    });
  }, [requisitions, statusFilter, priorityFilter, search]);

  // Counts for pipeline tabs
  const counts = useMemo(() => {
    return {
      all: requisitions.length,
      pending_manager: requisitions.filter((r) => r.status === "pending_manager").length,
      pending_admin: requisitions.filter((r) => r.status === "pending_admin").length,
      approved: requisitions.filter((r) => r.status === "approved").length,
      allocated: requisitions.filter((r) => r.status === "allocated").length,
      rejected: requisitions.filter((r) =>
        r.status.startsWith("rejected")
      ).length,
    };
  }, [requisitions]);

  const getPriorityBadge = (p: RequestPriority) => {
    switch (p) {
      case "critical":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
            <Flame className="w-3 h-3 text-rose-400 animate-pulse" />
            CRITICAL
          </span>
        );
      case "high":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
            HIGH
          </span>
        );
      case "medium":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-500/15 text-blue-400 border border-blue-500/30">
            MEDIUM
          </span>
        );
      case "low":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-700/50 text-slate-400 border border-slate-700">
            LOW
          </span>
        );
    }
  };

  const getStatusBadge = (status: AssetRequestStatus) => {
    switch (status) {
      case "pending_manager":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Clock className="w-3.5 h-3.5" />
            Stage 1: Pending Manager
          </span>
        );
      case "pending_admin":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Clock className="w-3.5 h-3.5" />
            Stage 2: Pending Admin
          </span>
        );
      case "approved":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Approved (Ready to Fulfill)
          </span>
        );
      case "allocated":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Package className="w-3.5 h-3.5" />
            Allocated & Dispatched
          </span>
        );
      case "rejected_manager":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <XCircle className="w-3.5 h-3.5" />
            Rejected by Manager
          </span>
        );
      case "rejected_admin":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <XCircle className="w-3.5 h-3.5" />
            Rejected by Admin
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner and Quick Request Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-3xl bg-gradient-to-r from-slate-50 via-indigo-50/40 to-slate-50 border border-slate-200/90 shadow-sm dark:from-slate-900 dark:via-indigo-950/20 dark:to-slate-900 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            Asset Requisition & 2-Level Approval Pipeline
            <span className="text-xs font-normal px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30">
              Manager &rarr; Admin &rarr; IT Handover
            </span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            End-to-end asset requisition lifecycle with granular multi-level authorization, strict branch privacy, and stage audit history.
          </p>
        </div>
        <button
          onClick={onRequestNew}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-sm font-semibold shadow-md shadow-indigo-600/30 flex items-center gap-2 transition-all shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Request New Equipment
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
        <button
          onClick={() => setStatusFilter("all")}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-2 ${
            statusFilter === "all"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
              : "bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 dark:bg-slate-800/60 dark:hover:bg-slate-800 dark:text-slate-400 dark:hover:text-slate-200 dark:border-slate-800"
          }`}
        >
          All Requests
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
            statusFilter === "all" ? "bg-indigo-700/60 text-white" : "bg-slate-100 text-slate-700 dark:bg-slate-900/60 dark:text-slate-300"
          }`}>
            {counts.all}
          </span>
        </button>

        <button
          onClick={() => setStatusFilter("pending_manager")}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-2 ${
            statusFilter === "pending_manager"
              ? "bg-amber-600 text-white shadow-md shadow-amber-600/30"
              : "bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 dark:bg-slate-800/60 dark:hover:bg-slate-800 dark:text-slate-400 dark:hover:text-slate-200 dark:border-slate-800"
          }`}
        >
          <Clock className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
          Stage 1: Pending Manager
          {counts.pending_manager > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 font-bold">
              {counts.pending_manager}
            </span>
          )}
        </button>

        <button
          onClick={() => setStatusFilter("pending_admin")}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-2 ${
            statusFilter === "pending_admin"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
              : "bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 dark:bg-slate-800/60 dark:hover:bg-slate-800 dark:text-slate-400 dark:hover:text-slate-200 dark:border-slate-800"
          }`}
        >
          <Clock className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
          Stage 2: Pending Admin
          {counts.pending_admin > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300 font-bold">
              {counts.pending_admin}
            </span>
          )}
        </button>

        <button
          onClick={() => setStatusFilter("approved")}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-2 ${
            statusFilter === "approved"
              ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
              : "bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 dark:bg-slate-800/60 dark:hover:bg-slate-800 dark:text-slate-400 dark:hover:text-slate-200 dark:border-slate-800"
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
          Approved & Ready to Fulfill
          {counts.approved > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 font-bold">
              {counts.approved}
            </span>
          )}
        </button>

        <button
          onClick={() => setStatusFilter("allocated")}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-2 ${
            statusFilter === "allocated"
              ? "bg-cyan-600 text-white shadow-md shadow-cyan-600/30"
              : "bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 dark:bg-slate-800/60 dark:hover:bg-slate-800 dark:text-slate-400 dark:hover:text-slate-200 dark:border-slate-800"
          }`}
        >
          <Package className="w-3.5 h-3.5 text-cyan-500 dark:text-cyan-400" />
          Allocated
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
            statusFilter === "allocated" ? "bg-cyan-700/60 text-white" : "bg-slate-100 text-slate-700 dark:bg-slate-900/60 dark:text-slate-300"
          }`}>
            {counts.allocated}
          </span>
        </button>

        <button
          onClick={() => setStatusFilter("rejected_manager")}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-2 ${
            statusFilter.startsWith("rejected")
              ? "bg-rose-600 text-white shadow-md shadow-rose-600/30"
              : "bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 dark:bg-slate-800/60 dark:hover:bg-slate-800 dark:text-slate-400 dark:hover:text-slate-200 dark:border-slate-800"
          }`}
        >
          <XCircle className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400" />
          Declined
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
            statusFilter.startsWith("rejected") ? "bg-rose-700/60 text-white" : "bg-slate-100 text-slate-700 dark:bg-slate-900/60 dark:text-slate-300"
          }`}>
            {counts.rejected}
          </span>
        </button>
      </div>

      {/* Search and Secondary Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900/80 p-3 rounded-2xl border border-slate-200/90 dark:border-slate-800">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Ticket #, Item, Employee..."
            className="w-full bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3.5 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5" />
            Priority:
          </span>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-indigo-500"
          >
            {assetPriorities.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Requisitions Table */}
      {filteredRequisitions.length === 0 ? (
        <div className="p-12 text-center rounded-3xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900/40">
          <Layers className="w-10 h-10 text-slate-400 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">No requisitions found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {search || statusFilter !== "all"
              ? "No requisitions match your active search or filters."
              : "No asset requisitions recorded yet. Click 'Request New Equipment' to start."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900/90 shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800/70 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-700/60 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-4 py-3.5">Requisition #</th>
                <th className="px-4 py-3.5">Equipment / Item</th>
                <th className="px-4 py-3.5">Requested By</th>
                <th className="px-4 py-3.5">Priority</th>
                <th className="px-4 py-3.5">Status & Stage</th>
                <th className="px-4 py-3.5">Required By</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredRequisitions.map((req) => {
                const canApproveL1 =
                  isManager && req.status === "pending_manager";
                const canApproveL2 =
                  isAdminOrHR && req.status === "pending_admin";
                const canFulfill =
                  isAdminOrHR && req.status === "approved";

                return (
                  <tr
                    key={req.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors group"
                  >
                    {/* Requisition Number */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                          {req.requisitionNumber}
                        </span>
                        <button
                          onClick={() => handleCopyReqNumber(req.requisitionNumber)}
                          className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors p-1"
                          title="Copy Ticket ID"
                        >
                          {copiedId === req.requisitionNumber ? (
                            <Check className="w-3 h-3 text-emerald-500" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 block">
                        {new Date(req.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </td>

                    {/* Item & Category */}
                    <td className="px-4 py-3.5 max-w-xs">
                      <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {req.itemName}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-indigo-700 bg-indigo-50 border border-indigo-200 dark:text-indigo-400 dark:bg-indigo-500/10 px-1.5 py-0.2 rounded dark:border-indigo-500/20">
                          {req.category}
                        </span>
                        {req.allocatedAssetTag && (
                          <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 dark:text-emerald-400 dark:bg-emerald-500/10 px-1.5 py-0.2 rounded dark:border-emerald-500/20">
                            Tag: {req.allocatedAssetTag}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Requester */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <UserAvatar
                          name={req.requestedByEmployeeName}
                          src={req.requestedByAvatar}
                          size="sm"
                        />
                        <div>
                          <div className="font-medium text-slate-900 dark:text-slate-100">
                            {req.requestedByEmployeeName}
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <span>{req.requestedByDepartment}</span>
                            <span>&bull;</span>
                            <span className="text-emerald-600 dark:text-emerald-400">{req.branchName}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Priority */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {getPriorityBadge(req.priority)}
                    </td>

                    {/* Status & Stage */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {getStatusBadge(req.status)}
                    </td>

                    {/* Required By */}
                    <td className="px-4 py-3.5 whitespace-nowrap text-slate-700 dark:text-slate-300">
                      <div className="flex items-center gap-1.5 text-xs">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                        {new Date(req.requiredByDate).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </div>
                    </td>

                    {/* Action Buttons */}
                    <td className="px-4 py-3.5 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Manager L1 Actions */}
                        {canApproveL1 && (
                          <>
                            <button
                              onClick={() => handleOpenAction(req, "approve_manager")}
                              className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-600/20 dark:hover:bg-emerald-600 dark:text-emerald-300 dark:hover:text-white dark:border-emerald-500/40 text-[11px] font-medium transition-all"
                            >
                              Approve L1
                            </button>
                            <button
                              onClick={() => handleOpenAction(req, "reject")}
                              className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 dark:bg-rose-600/20 dark:hover:bg-rose-600 dark:text-rose-300 dark:hover:text-white dark:border-rose-500/40 text-[11px] font-medium transition-all"
                            >
                              Decline
                            </button>
                          </>
                        )}

                        {/* Admin L2 Actions */}
                        {canApproveL2 && (
                          <>
                            <button
                              onClick={() => handleOpenAction(req, "approve_admin")}
                              className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 dark:bg-indigo-600/20 dark:hover:bg-indigo-600 dark:text-indigo-300 dark:hover:text-white dark:border-indigo-500/40 text-[11px] font-medium transition-all"
                            >
                              Approve L2
                            </button>
                            <button
                              onClick={() => handleOpenAction(req, "reject")}
                              className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 dark:bg-rose-600/20 dark:hover:bg-rose-600 dark:text-rose-300 dark:hover:text-white dark:border-rose-500/40 text-[11px] font-medium transition-all"
                            >
                              Decline
                            </button>
                          </>
                        )}

                        {/* Fulfillment Handover Action */}
                        {canFulfill && (
                          <button
                            onClick={() => handleOpenAction(req, "fulfill")}
                            className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-cyan-600 to-emerald-600 text-white font-medium text-[11px] shadow hover:shadow-cyan-500/30 transition-all flex items-center gap-1"
                          >
                            <Package className="w-3 h-3" />
                            Fulfill & Handover
                          </button>
                        )}

                        {/* History & Audit Trail Viewer */}
                        <button
                          onClick={() => setSelectedReqForHistory(req)}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 dark:hover:text-white border border-slate-200 dark:border-slate-700 transition-colors"
                          title="View Stage-wise Audit History"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* --- STAGE-WISE AUDIT HISTORY MODAL --- */}
      {selectedReqForHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/80 sticky top-0 z-10">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-500/30 font-bold">
                    #{selectedReqForHistory.requisitionNumber}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Stage-Wise Authorization Audit History
                  </h3>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Full verifiable audit trail for {selectedReqForHistory.itemName}
                </p>
              </div>
              <button
                onClick={() => setSelectedReqForHistory(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: Stepper */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Request Overview Card */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 dark:bg-slate-800/40 dark:border-slate-700/60 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Requester</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {selectedReqForHistory.requestedByEmployeeName}
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                    {selectedReqForHistory.requestedByDepartment}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Location</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-300">
                    {selectedReqForHistory.branchName}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Priority</span>
                  <div className="mt-0.5">
                    {getPriorityBadge(selectedReqForHistory.priority)}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Current Status</span>
                  <div className="mt-0.5">
                    {getStatusBadge(selectedReqForHistory.status)}
                  </div>
                </div>
              </div>

              {/* Justification & Specs */}
              <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200 dark:bg-slate-800/20 dark:border-slate-800 space-y-2 text-xs">
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Business Justification:</span>
                  <p className="text-slate-600 dark:text-slate-400 mt-0.5 italic">
                    "{selectedReqForHistory.reason}"
                  </p>
                </div>
                {selectedReqForHistory.specifications && (
                  <div>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Technical Specs:</span>
                    <p className="text-slate-600 dark:text-slate-400 mt-0.5 font-mono text-[11px]">
                      {selectedReqForHistory.specifications}
                    </p>
                  </div>
                )}
              </div>

              {/* Visual Vertical Stepper */}
              <div>
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  Authorization Stages &amp; Audit Log
                </h4>

                <div className="space-y-6 relative before:absolute before:inset-0 before:left-5 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
                  {selectedReqForHistory.stages.map((stage, idx) => {
                    const isReject = stage.action === "rejected";
                    const isAllocated = stage.action === "allocated";
                    const isApproved = stage.action === "approved";

                    let stageBadgeColor = "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-500/40";
                    let IconComponent = Send;

                    if (isReject) {
                      stageBadgeColor = "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/40";
                      IconComponent = XCircle;
                    } else if (isAllocated) {
                      stageBadgeColor = "bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-500/20 dark:text-cyan-300 dark:border-cyan-500/40";
                      IconComponent = Package;
                    } else if (isApproved) {
                      stageBadgeColor = "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/40";
                      IconComponent = CheckCircle2;
                    }

                    return (
                      <div key={idx} className="relative flex items-start gap-4 pl-1">
                        {/* Step Icon Node */}
                        <div
                          className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 z-10 shadow-sm ${stageBadgeColor}`}
                        >
                          <IconComponent className="w-4 h-4" />
                        </div>

                        {/* Step Content */}
                        <div className="flex-1 bg-slate-50/70 border border-slate-200/90 dark:bg-slate-800/40 dark:border-slate-700/60 rounded-2xl p-3.5 space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wide">
                              {stage.stage.replace("_", " ")}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {new Date(stage.timestamp).toLocaleString("en-US", {
                                month: "short",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 text-xs">
                            <span className="text-slate-500 dark:text-slate-400">Actor:</span>
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              {stage.performedByName}
                            </span>
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-slate-100 text-indigo-700 border border-slate-200 dark:bg-slate-800 dark:text-indigo-300 dark:border-slate-700">
                              {stage.performedByRole}
                            </span>
                          </div>

                          {stage.comments && (
                            <div className="mt-1.5 p-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 dark:bg-slate-900/60 dark:border-slate-800 dark:text-slate-300">
                              <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 block mb-0.5">
                                Remarks / Notes:
                              </span>
                              "{stage.comments}"
                            </div>
                          )}

                          {stage.allocatedAssetTag && (
                            <div className="mt-2 p-2 rounded-xl bg-cyan-50 border border-cyan-200 dark:bg-cyan-950/30 dark:border-cyan-800/50 flex items-center justify-between">
                              <span className="text-xs text-cyan-800 dark:text-cyan-300 font-medium">
                                Allocated Tag:{" "}
                                <span className="font-mono font-bold">
                                  {stage.allocatedAssetTag}
                                </span>
                              </span>
                              <span className="text-[10px] text-cyan-700 dark:text-cyan-400">Handover Complete</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 flex justify-end">
              <button
                onClick={() => setSelectedReqForHistory(null)}
                className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
              >
                Close Audit Trail
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- ACTION EXECUTION MODAL (APPROVE / REJECT / FULFILL) --- */}
      {actionReq && actionType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                {actionType === "approve_manager" && "Manager Level 1 Authorization"}
                {actionType === "approve_admin" && "Branch Admin Level 2 Final Approval"}
                {actionType === "reject" && "Decline Asset Requisition"}
                {actionType === "fulfill" && "Dispatch & Fulfill Asset Handover"}
              </h3>
              <button
                onClick={() => {
                  setActionReq(null);
                  setActionType(null);
                }}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 dark:bg-slate-800/50 dark:border-slate-700/60">
                <span className="text-slate-400 block text-[11px]">Ticket: #{actionReq.requisitionNumber}</span>
                <span className="font-semibold text-slate-900 dark:text-white text-sm block">{actionReq.itemName}</span>
                <span className="text-slate-500 dark:text-slate-400 block mt-0.5">
                  Requested by {actionReq.requestedByEmployeeName} ({actionReq.requestedByDepartment}) &bull; {actionReq.branchName}
                </span>
              </div>

              {actionType === "fulfill" && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Select Available Inventory Asset to Allocate <span className="text-rose-500 dark:text-rose-400">*</span>
                  </label>
                  {availableAssets.length === 0 ? (
                    <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 dark:bg-rose-500/10 dark:border-rose-500/30 dark:text-rose-300 text-xs">
                      No available assets currently in inventory. Please procure or register an asset first.
                    </div>
                  ) : (
                    <select
                      value={selectedAssetForFulfill}
                      onChange={(e) => setSelectedAssetForFulfill(e.target.value)}
                      className="w-full bg-white border border-slate-200 dark:bg-slate-800 dark:border-slate-700 rounded-xl px-3 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    >
                      {availableAssets.map((ast) => (
                        <option key={ast.id} value={ast.id}>
                          {ast.assetTag} - {ast.name} ({ast.model}) - {ast.branchName || "HQ"}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {actionType === "reject" ? (
                    <span>Reason for Rejection <span className="text-rose-500 dark:text-rose-400">*</span></span>
                  ) : (
                    "Authorization Remarks / Handover Instructions (Optional)"
                  )}
                </label>
                <textarea
                  rows={3}
                  value={actionComments}
                  onChange={(e) => setActionComments(e.target.value)}
                  placeholder={
                    actionType === "reject"
                      ? "Explain why this requisition is declined..."
                      : "Add any authorization notes, handover instructions, or serial verification..."
                  }
                  className="w-full bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 dark:bg-slate-800 dark:border-slate-700 rounded-xl p-3 text-xs dark:text-white focus:outline-none focus:border-indigo-500 resize-none dark:placeholder:text-slate-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setActionReq(null);
                    setActionType(null);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleExecuteAction}
                  className={`px-4 py-2 rounded-xl text-white text-xs font-semibold shadow-md transition-all ${
                    actionType === "reject"
                      ? "bg-rose-600 hover:bg-rose-500 shadow-rose-600/30"
                      : actionType === "fulfill"
                      ? "bg-cyan-600 hover:bg-cyan-500 shadow-cyan-600/30"
                      : "bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/30"
                  }`}
                >
                  Confirm &amp; Execute
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
