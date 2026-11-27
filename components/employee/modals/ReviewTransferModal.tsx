"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Clock,
  XCircle,
  HelpCircle,
  X,
  Loader2,
  Building2,
  Calendar,
  User,
  ArrowRightLeft,
  AlertCircle,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import { BranchTransferRequest, ReviewTransferDTO, TransferRequestStatus } from "@/types/transfer";
import { transferService } from "@/services/transfer.service";
import { useAuth } from "@/providers/AuthProvider";
import { UserAvatar } from "@/components/common/UserAvatar";
import { formatDate } from "@/lib/utils";
import toast from "react-hot-toast";

interface ReviewTransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: BranchTransferRequest;
  onReviewSuccess: (updated: BranchTransferRequest) => void;
}

export function ReviewTransferModal({
  isOpen,
  onClose,
  request,
  onReviewSuccess,
}: ReviewTransferModalProps) {
  const { user } = useAuth();
  const [selectedStatus, setSelectedStatus] = useState<"transferred" | "on_hold" | "denied" | "need_more_info">("transferred");
  const [remarks, setRemarks] = useState("");
  const [newDepartment, setNewDepartment] = useState(request.proposedDepartment || "");
  const [newManagerName, setNewManagerName] = useState(request.proposedManagerName || "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("You must be logged in to review this transfer request");
      return;
    }

    if ((selectedStatus === "denied" || selectedStatus === "need_more_info") && !remarks.trim()) {
      toast.error(`Please provide explanatory remarks for marking as '${selectedStatus.replace("_", " ")}'`);
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: ReviewTransferDTO = {
        status: selectedStatus,
        remarks: remarks.trim(),
        newDepartment: newDepartment.trim() || undefined,
        newManagerName: newManagerName.trim() || undefined,
      };

      const updated = await transferService.reviewTransferRequest(request.id, payload, user);

      const statusLabels = {
        transferred: "accepted & transferred",
        on_hold: "placed on hold",
        denied: "denied",
        need_more_info: "requested for more information",
      };

      toast.success(`Transfer request has been ${statusLabels[selectedStatus]}!`);
      onReviewSuccess(updated);
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to submit review");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:p-7">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Review Incoming Branch Transfer
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Evaluate relocation request sent from {request.fromBranchName} ({request.fromBranchCompanyId})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        {/* Transfer Dossier Card */}
        <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            <UserAvatar name={request.employeeName} src={request.employeeAvatar} size="md" />
            <div className="flex-1 truncate">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {request.employeeName}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {request.employeeDesignation} • {request.currentDepartment}
              </p>
            </div>
            <div className="text-right">
              <span className="font-mono text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
                {request.employeeCode}
              </span>
              <span className="text-[10px] text-slate-400">Requested Staff</span>
            </div>
          </div>

          {/* Route details */}
          <div className="mt-3.5 grid grid-cols-11 items-center gap-2 rounded-xl bg-white p-3 border border-slate-200/60 dark:bg-slate-900/60 dark:border-slate-700/60">
            <div className="col-span-5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                Origin (Branch A)
              </span>
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                {request.fromBranchName}
              </p>
              <span className="font-mono text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                {request.fromBranchCompanyId}
              </span>
            </div>

            <div className="col-span-1 flex justify-center text-slate-400">
              <ArrowRightLeft size={16} className="text-violet-500" />
            </div>

            <div className="col-span-5 text-right">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                Destination (Branch B)
              </span>
              <p className="text-xs font-bold text-violet-700 dark:text-violet-300 truncate">
                {request.toBranchName}
              </p>
              <span className="font-mono text-[10px] font-bold text-violet-600 dark:text-violet-400">
                {request.toBranchCompanyId}
              </span>
            </div>
          </div>

          {/* Reason & Handover notes strip */}
          <div className="mt-3 space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span><strong>Reason:</strong> {request.reason}</span>
              <span><strong>Effective Date:</strong> {formatDate(request.effectiveDate)}</span>
            </div>
            {request.notes && (
              <p className="text-[11px] text-slate-600 dark:text-slate-300 bg-white/70 dark:bg-slate-900/60 p-2.5 rounded-lg border border-slate-200/50 dark:border-slate-800">
                <strong>Handover Notes:</strong> {request.notes}
              </p>
            )}
            <p className="text-[10px] text-slate-400">
              Requested by {request.requestedByName} ({request.requestedByRole.toUpperCase()}) on {formatDate(request.requestedAt)}
            </p>
          </div>
        </div>

        {/* Info Clarification History if exists */}
        {request.infoHistory && request.infoHistory.length > 0 && (
          <div className="mt-4 rounded-2xl border border-sky-200 bg-sky-50/60 p-3.5 text-xs dark:border-sky-900/50 dark:bg-sky-950/30">
            <h5 className="font-bold text-sky-800 dark:text-sky-300 flex items-center gap-1.5 mb-2">
              <MessageSquare size={14} />
              <span>Information Exchange Thread</span>
            </h5>
            <div className="space-y-2">
              {request.infoHistory.map((item) => (
                <div key={item.id} className="rounded-xl bg-white p-2.5 text-[11px] border border-sky-100 dark:bg-slate-900 dark:border-slate-800">
                  <p className="text-slate-700 dark:text-slate-300">
                    <strong className="text-sky-700 dark:text-sky-400">Question ({item.requestedByName}):</strong> {item.question}
                  </p>
                  {item.response ? (
                    <p className="mt-1 text-slate-600 dark:text-slate-400 border-t border-slate-100 pt-1 dark:border-slate-800">
                      <strong className="text-emerald-600 dark:text-emerald-400">Response ({item.respondedByName}):</strong> {item.response}
                    </p>
                  ) : (
                    <p className="mt-1 italic text-amber-600 dark:text-amber-400">
                      Awaiting response from {request.fromBranchName}...
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Review Action Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
              Choose Review Decision *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {/* Option 1: Transferred (Accept) */}
              <button
                type="button"
                onClick={() => setSelectedStatus("transferred")}
                className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl border text-center transition ${
                  selectedStatus === "transferred"
                    ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 font-bold shadow-sm"
                    : "border-slate-200 bg-white hover:bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400"
                }`}
              >
                <CheckCircle2 size={18} className={selectedStatus === "transferred" ? "text-emerald-600" : "text-slate-400"} />
                <span className="text-[11px]">Accept & Transfer</span>
              </button>

              {/* Option 2: On Hold */}
              <button
                type="button"
                onClick={() => setSelectedStatus("on_hold")}
                className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl border text-center transition ${
                  selectedStatus === "on_hold"
                    ? "border-purple-500 bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 font-bold shadow-sm"
                    : "border-slate-200 bg-white hover:bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400"
                }`}
              >
                <Clock size={18} className={selectedStatus === "on_hold" ? "text-purple-600" : "text-slate-400"} />
                <span className="text-[11px]">Put On Hold</span>
              </button>

              {/* Option 3: Deny */}
              <button
                type="button"
                onClick={() => setSelectedStatus("denied")}
                className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl border text-center transition ${
                  selectedStatus === "denied"
                    ? "border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 font-bold shadow-sm"
                    : "border-slate-200 bg-white hover:bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400"
                }`}
              >
                <XCircle size={18} className={selectedStatus === "denied" ? "text-rose-600" : "text-slate-400"} />
                <span className="text-[11px]">Deny Transfer</span>
              </button>

              {/* Option 4: Need More Info */}
              <button
                type="button"
                onClick={() => setSelectedStatus("need_more_info")}
                className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl border text-center transition ${
                  selectedStatus === "need_more_info"
                    ? "border-sky-500 bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300 font-bold shadow-sm"
                    : "border-slate-200 bg-white hover:bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400"
                }`}
              >
                <HelpCircle size={18} className={selectedStatus === "need_more_info" ? "text-sky-600" : "text-slate-400"} />
                <span className="text-[11px]">Need More Info</span>
              </button>
            </div>
          </div>

          {/* If accepting, allow adjusting destination department & manager */}
          {selectedStatus === "transferred" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-2xl bg-emerald-50/40 border border-emerald-100 dark:bg-emerald-950/20 dark:border-emerald-900/40">
              <div>
                <label className="block text-[11px] font-bold text-emerald-800 dark:text-emerald-300 mb-1">
                  Assigned Department (at Branch B)
                </label>
                <input
                  type="text"
                  value={newDepartment}
                  onChange={(e) => setNewDepartment(e.target.value)}
                  placeholder="Department at destination..."
                  className="w-full rounded-xl border border-emerald-200 bg-white p-2 text-xs text-slate-900 outline-none focus:border-emerald-600 dark:border-emerald-800 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-emerald-800 dark:text-emerald-300 mb-1">
                  Assigned Manager (at Branch B)
                </label>
                <input
                  type="text"
                  value={newManagerName}
                  onChange={(e) => setNewManagerName(e.target.value)}
                  placeholder="Manager at destination..."
                  className="w-full rounded-xl border border-emerald-200 bg-white p-2 text-xs text-slate-900 outline-none focus:border-emerald-600 dark:border-emerald-800 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </div>
          )}

          {/* Decision Remarks */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
              Review Remarks & Justification {selectedStatus === "denied" || selectedStatus === "need_more_info" ? "*" : "(Optional)"}
            </label>
            <textarea
              rows={3}
              required={selectedStatus === "denied" || selectedStatus === "need_more_info"}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder={
                selectedStatus === "transferred"
                  ? "e.g. Approved. Reporting desk allocated in Mumbai West Wing."
                  : selectedStatus === "on_hold"
                  ? "e.g. Seat allocation under quarterly freeze until next month."
                  : selectedStatus === "denied"
                  ? "e.g. No open headcount available for this role in destination branch."
                  : "e.g. Please clarify project transition period and pending leave handover."
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs text-slate-900 outline-none focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
            />
          </div>

          {/* Policy indicator */}
          {selectedStatus === "transferred" && (
            <div className="flex items-start gap-2 rounded-xl bg-emerald-50/80 p-3 text-xs text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300">
              <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-emerald-600" />
              <p className="text-[11px]">
                Upon acceptance, <strong>{request.employeeName}</strong> will immediately be relocated into <strong>{request.toBranchName}</strong> ({request.toBranchCompanyId}) and their career timeline will be updated.
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`flex items-center gap-2 rounded-xl px-6 py-2.5 text-xs font-bold text-white shadow-md transition disabled:opacity-60 ${
                selectedStatus === "transferred"
                  ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/30"
                  : selectedStatus === "on_hold"
                  ? "bg-purple-600 hover:bg-purple-700 shadow-purple-600/30"
                  : selectedStatus === "denied"
                  ? "bg-rose-600 hover:bg-rose-700 shadow-rose-600/30"
                  : "bg-sky-600 hover:bg-sky-700 shadow-sky-600/30"
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Submitting Decision...</span>
                </>
              ) : (
                <span>Confirm Decision</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
