"use client";

import React from "react";
import {
  ArrowRightLeft,
  Building2,
  Calendar,
  User,
  ShieldCheck,
  X,
  Clock,
  CheckCircle2,
  XCircle,
  HelpCircle,
  FileText,
  Lock,
  MapPin,
  Briefcase,
  Printer,
} from "lucide-react";
import { BranchTransferRequest, TransferRequestStatus } from "@/types/transfer";
import { UserAvatar } from "@/components/common/UserAvatar";
import { formatDate } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";
import { isSuperAdmin } from "@/lib/permissions";

interface TransferDossierModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: BranchTransferRequest;
}

export function TransferDossierModal({
  isOpen,
  onClose,
  request,
}: TransferDossierModalProps) {
  const { user } = useAuth();
  const isSuper = isSuperAdmin(user);

  if (!isOpen) return null;

  const renderStatusBadge = (status: TransferRequestStatus) => {
    switch (status) {
      case "pending":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60">
            <Clock size={13} className="animate-pulse" />
            <span>Pending Acceptance</span>
          </span>
        );
      case "transferred":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60">
            <CheckCircle2 size={13} />
            <span>Transferred & Relocated</span>
          </span>
        );
      case "on_hold":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700 border border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800/60">
            <Clock size={13} />
            <span>On Hold</span>
          </span>
        );
      case "denied":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60">
            <XCircle size={13} />
            <span>Denied / Rejected</span>
          </span>
        );
      case "need_more_info":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-sky-700 border border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/60">
            <HelpCircle size={13} />
            <span>Action Required: Need More Info</span>
          </span>
        );
    }
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:p-7">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400">
              <FileText size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Confidential Transfer Dossier
                </h3>
                <span className="font-mono text-[11px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                  {request.id}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                <Lock size={12} className="text-amber-500" />
                <span>Restricted Record • Origin & Target Corporate Governance</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              title="Print Dossier"
              className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <Printer size={16} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Super Admin Privileged Badge */}
        {isSuper && (
          <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-3 text-xs text-indigo-800 dark:border-indigo-900/50 dark:bg-indigo-950/40 dark:text-indigo-300">
            <ShieldCheck size={18} className="text-indigo-600 shrink-0" />
            <div>
              <span className="font-bold">Super Admin Privilege Active:</span>
              <span className="ml-1 text-[11px]">
                You have unrestricted authority to view complete origin, destination, employee compensation, notes, and audit logs.
              </span>
            </div>
          </div>
        )}

        {/* Status Bar */}
        <div className="mt-4 flex items-center justify-between rounded-2xl bg-slate-50 p-3 border border-slate-200/60 dark:bg-slate-800/40 dark:border-slate-800">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Current Workflow Status
            </span>
            <div className="mt-1">{renderStatusBadge(request.status)}</div>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Proposed Effective Date
            </span>
            <span className="text-xs font-black text-slate-900 dark:text-white mt-1 block">
              {formatDate(request.effectiveDate)}
            </span>
          </div>
        </div>

        {/* Employee Snapshot */}
        <div className="mt-5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
            Transferred Employee Profile
          </span>
          <div className="flex items-center gap-3">
            <UserAvatar name={request.employeeName} src={request.employeeAvatar} size="lg" />
            <div className="flex-1">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                {request.employeeName}
              </h4>
              <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">
                {request.employeeDesignation}
              </p>
              <p className="text-[11px] text-slate-400">
                Current Department: {request.currentDepartment}
              </p>
            </div>
            <div className="text-right">
              <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 dark:bg-slate-800 dark:text-slate-300 px-2 py-1 rounded-md block">
                {request.employeeCode}
              </span>
              <span className="text-[10px] text-slate-400 mt-1 block">Staff Record</span>
            </div>
          </div>
        </div>

        {/* Branch Routing: FROM and WHERE */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Origin Branch (FROM) */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/30">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              <Building2 size={13} className="text-slate-500" />
              <span>Origin Branch (FROM)</span>
            </div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {request.fromBranchName}
            </p>
            <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 block mt-0.5">
              {request.fromBranchCompanyId}
            </span>
            <div className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
              <p>
                <strong>Requested By:</strong> {request.requestedByName} ({request.requestedByRole})
              </p>
              <p>
                <strong>Requested On:</strong> {formatDate(request.requestedAt)}
              </p>
            </div>
          </div>

          {/* Destination Branch (WHERE / TARGET) */}
          <div className="rounded-2xl border border-violet-200 bg-violet-50/50 p-4 dark:border-violet-900/50 dark:bg-violet-950/20">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400 mb-2">
              <ArrowRightLeft size={13} className="text-violet-500" />
              <span>Destination Branch (WHERE / TARGET)</span>
            </div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {request.toBranchName}
            </p>
            <span className="font-mono text-xs font-bold text-violet-600 dark:text-violet-400 block mt-0.5">
              {request.toBranchCompanyId}
            </span>
            <div className="mt-3 text-[11px] text-slate-600 dark:text-slate-300 space-y-1">
              <p>
                <strong>Target Department:</strong> {request.proposedDepartment || request.currentDepartment}
              </p>
              <p>
                <strong>Target Manager:</strong> {request.proposedManagerName || "To be designated"}
              </p>
            </div>
          </div>
        </div>

        {/* Reason & Confidential Notes */}
        <div className="mt-5 space-y-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Official Transfer Reason
            </span>
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {request.reason}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Confidential Justification Notes
            </span>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 italic whitespace-pre-wrap">
              {request.notes || "No additional confidential notes provided."}
            </p>
          </div>
        </div>

        {/* Audit & Review Trail */}
        {request.reviewedByName && (
          <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
              Destination Review & Decision Audit Trail
            </span>
            <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1">
              <p>
                <strong>Reviewed By:</strong> {request.reviewedByName} ({request.reviewedByRole})
              </p>
              {request.reviewedAt && (
                <p>
                  <strong>Decision Date:</strong> {formatDate(request.reviewedAt)}
                </p>
              )}
              {request.reviewRemarks && (
                <div className="mt-2 rounded-xl bg-white p-2.5 border border-slate-200 text-xs italic text-slate-700 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300">
                  "{request.reviewRemarks}"
                </div>
              )}
            </div>
          </div>
        )}

        {/* Info Exchange History if any */}
        {request.infoHistory && request.infoHistory.length > 0 && (
          <div className="mt-5 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
              Clarification / Information Exchange Log
            </span>
            <div className="space-y-2">
              {request.infoHistory.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300"
                >
                  <p className="font-semibold text-slate-800 dark:text-white">
                    Q: {item.question}
                  </p>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    Asked by {item.requestedByName} • {formatDate(item.requestedAt)}
                  </span>
                  {item.response && (
                    <div className="mt-1.5 pl-3 border-l-2 border-indigo-500 text-indigo-900 dark:text-indigo-200">
                      <p>A: {item.response}</p>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        Answered by {item.respondedByName || "Origin Branch"}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
          >
            Close Dossier
          </button>
        </div>
      </div>
    </div>
  );
}
