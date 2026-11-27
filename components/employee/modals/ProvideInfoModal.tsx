"use client";

import React, { useState } from "react";
import {
  HelpCircle,
  X,
  Loader2,
  Send,
  Building2,
  User,
  MessageSquare,
} from "lucide-react";
import { BranchTransferRequest } from "@/types/transfer";
import { transferService } from "@/services/transfer.service";
import { useAuth } from "@/providers/AuthProvider";
import { UserAvatar } from "@/components/common/UserAvatar";
import toast from "react-hot-toast";

interface ProvideInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: BranchTransferRequest;
  onSuccess: (updated: BranchTransferRequest) => void;
}

export function ProvideInfoModal({
  isOpen,
  onClose,
  request,
  onSuccess,
}: ProvideInfoModalProps) {
  const { user } = useAuth();
  const [responseNotes, setResponseNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("You must be logged in to reply to this request");
      return;
    }

    if (!responseNotes.trim()) {
      toast.error("Please enter your response notes or requested details");
      return;
    }

    setIsSubmitting(true);
    try {
      const updated = await transferService.provideAdditionalInfo(
        request.id,
        responseNotes.trim(),
        user
      );
      toast.success("Additional information submitted! Request returned to Pending status.");
      onSuccess(updated);
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to submit response");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:p-7">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-600/10 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400">
              <HelpCircle size={22} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Provide Additional Information
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Reply to inquiry from {request.toBranchName} ({request.toBranchCompanyId})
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

        {/* Employee Summary Card */}
        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
          <UserAvatar name={request.employeeName} src={request.employeeAvatar} size="sm" />
          <div className="flex-1 truncate">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
              {request.employeeName} ({request.employeeCode})
            </h4>
            <p className="text-[11px] text-slate-400 truncate">
              Transfer to {request.toBranchName}
            </p>
          </div>
        </div>

        {/* Branch B Inquiry Box */}
        <div className="mt-4 rounded-2xl border border-sky-200 bg-sky-50/70 p-4 text-xs dark:border-sky-900/50 dark:bg-sky-950/30">
          <div className="flex items-center gap-1.5 font-bold text-sky-800 dark:text-sky-300">
            <MessageSquare size={14} />
            <span>Information Requested by {request.reviewedByName || "Target Branch"}</span>
          </div>
          <p className="mt-2 text-slate-700 dark:text-slate-300 leading-relaxed text-[11px] bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-sky-100 dark:border-slate-800">
            {request.reviewRemarks || "Please provide further details on project handover and timeline confirmation."}
          </p>
        </div>

        {/* Response Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
              Your Response / Clarification Details *
            </label>
            <textarea
              rows={4}
              required
              value={responseNotes}
              onChange={(e) => setResponseNotes(e.target.value)}
              placeholder="e.g. Project transition meeting scheduled for Friday; replacement engineer assigned. All client milestones confirmed."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs text-slate-900 outline-none focus:border-sky-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
            />
          </div>

          <p className="text-[11px] text-slate-400">
            Note: Submitting this response will update the transfer status to <strong>Pending</strong>, notifying {request.toBranchName} that the information is ready for re-review.
          </p>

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
              className="flex items-center gap-2 rounded-xl bg-sky-600 px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-sky-600/30 transition hover:bg-sky-700 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <Send size={15} />
                  <span>Submit Response</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
