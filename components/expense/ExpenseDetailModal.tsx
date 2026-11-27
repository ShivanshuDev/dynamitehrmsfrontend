"use client";

import React, { useState } from "react";
import {
  X,
  Receipt,
  IndianRupee,
  Calendar,
  Building2,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  CreditCard,
  User,
  ExternalLink,
  ZoomIn,
  Download,
  AlertTriangle,
  FileCheck,
} from "lucide-react";
import { ExpenseClaim, ExpenseStatus } from "@/types/expense";
import { formatCurrency } from "@/lib/utils";
import { UserAvatar } from "@/components/common/UserAvatar";
import { generateExpenseVoucherPdf } from "@/lib/pdf/generateExpenseVoucherPdf";
import { companyService } from "@/services/company.service";
import toast from "react-hot-toast";

interface ExpenseDetailModalProps {
  isOpen: boolean;
  claim: ExpenseClaim | null;
  onUpdateStatus?: (
    id: string,
    status: ExpenseStatus,
    reason?: string,
    approverName?: string
  ) => void;
  onClose: () => void;
  canReview?: boolean;
}

export function ExpenseDetailModal({
  isOpen,
  claim,
  onUpdateStatus,
  onClose,
  canReview = true,
}: ExpenseDetailModalProps) {
  const [rejectReason, setRejectReason] = useState("");
  const [isRejecting, setIsRejecting] = useState(false);
  const [isReceiptZoomed, setIsReceiptZoomed] = useState(false);

  if (!isOpen || !claim) return null;

  const handleApprove = () => {
    if (onUpdateStatus) {
      onUpdateStatus(claim.id, "approved");
      onClose();
    }
  };

  const handleReimburse = () => {
    if (onUpdateStatus) {
      onUpdateStatus(claim.id, "reimbursed");
      onClose();
    }
  };

  const handleReject = () => {
    if (!rejectReason.trim()) {
      toast.error("Please specify a reason for rejection.");
      return;
    }
    if (onUpdateStatus) {
      onUpdateStatus(claim.id, "rejected", rejectReason);
      onClose();
    }
  };

  const handleDownloadPdf = () => {
    try {
      const company = companyService.getCurrentCompanySync();
      const doc = generateExpenseVoucherPdf(claim, company);
      doc.save(`Expense-Voucher-${claim.claimNumber || claim.id}.pdf`);
      toast.success("Expense voucher PDF generated & downloaded!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate PDF voucher");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" />
      <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 p-5 dark:border-slate-800">
          <div className="flex items-center gap-3.5">
            <UserAvatar name={claim.employeeName} size="lg" shape="circle" className="ring-2 ring-indigo-500/20" />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {claim.employeeName}
                </h3>
                <span className="font-mono text-[10px] text-slate-400">
                  {claim.claimNumber || claim.id}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {claim.department} • Claimed on {claim.createdAt}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 max-h-[72vh] overflow-y-auto">
          {/* Claim Highlight Banner */}
          <div className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-950 p-4 text-white shadow-md">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                Category: {claim.category}
              </span>
              <p className="mt-1 text-2xl font-black font-mono text-emerald-300">
                {formatCurrency(claim.amount)}
              </p>
              <p className="text-xs text-slate-300 mt-0.5">Merchant: {claim.merchantName}</p>
            </div>

            <span
              className={`rounded-xl px-3 py-1.5 text-xs font-black uppercase tracking-wider ${
                claim.status === "approved"
                  ? "bg-indigo-600 text-white"
                  : claim.status === "reimbursed"
                  ? "bg-emerald-600 text-white"
                  : claim.status === "rejected"
                  ? "bg-rose-600 text-white"
                  : "bg-amber-500 text-slate-950"
              }`}
            >
              {claim.status}
            </span>
          </div>

          {/* Policy Flags Alert if any */}
          {claim.policyFlags && claim.policyFlags.length > 0 && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-3.5 dark:border-rose-900/60 dark:bg-rose-950/30">
              <div className="flex items-center gap-2 text-xs font-bold text-rose-700 dark:text-rose-400">
                <AlertTriangle size={15} />
                <span>Policy Audit Warning Flags Detected:</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {claim.policyFlags.map((flag) => (
                  <span
                    key={flag}
                    className="rounded-lg bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800 dark:bg-rose-900/60 dark:text-rose-300"
                  >
                    ⚠️ {flag.replace(/_/g, " ").toUpperCase()}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40 text-xs">
            <span className="text-[10px] font-bold uppercase text-slate-400">Business Justification</span>
            <p className="mt-1 leading-relaxed text-slate-700 dark:text-slate-200">
              {claim.description}
            </p>
            {claim.isMileageClaim && claim.mileage && (
              <div className="mt-2.5 rounded-xl border border-indigo-200 bg-indigo-50/50 p-2 text-[11px] text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200">
                <span className="font-bold">Mileage Details:</span> {claim.mileage.fromLocation} → {claim.mileage.toLocation} ({claim.mileage.distanceKm} KM @ ₹{claim.mileage.ratePerKm}/km)
              </div>
            )}
          </div>

          {/* Invoice Metadata Grid */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-slate-200/80 p-2.5 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase text-slate-400">Invoice Date</span>
              <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{claim.invoiceDate}</p>
            </div>
            <div className="rounded-xl border border-slate-200/80 p-2.5 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase text-slate-400">GSTIN / Tax ID</span>
              <p className="font-mono font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                {claim.merchantGstin || "Not applicable / Retail"}
              </p>
            </div>
          </div>

          {/* Receipt Proof Preview */}
          {claim.receiptUrl && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Attached Invoice Receipt Proof
                </span>
                <button
                  type="button"
                  onClick={() => setIsReceiptZoomed(true)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 transition"
                >
                  <ZoomIn size={13} />
                  <span>Expand / Inspect</span>
                </button>
              </div>
              <div
                onClick={() => setIsReceiptZoomed(true)}
                className="group relative cursor-pointer overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-indigo-400 dark:hover:border-indigo-500 transition"
              >
                <img
                  src={claim.receiptUrl}
                  alt="Official Invoice Voucher"
                  className="w-full h-44 object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white gap-1.5 text-xs font-semibold backdrop-blur-[2px]">
                  <ZoomIn size={16} /> Click to examine full receipt
                </div>
              </div>
            </div>
          )}

          {/* Rejection input box if opened */}
          {isRejecting && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-3.5 dark:border-rose-950 dark:bg-rose-950/30">
              <label className="text-[11px] font-bold uppercase text-rose-700 dark:text-rose-400">
                Reason for Claim Rejection *
              </label>
              <textarea
                rows={2}
                placeholder="State the corporate policy restriction, missing receipt item, or budget cap..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="mt-1 w-full rounded-xl border border-rose-200 bg-white p-2 text-xs text-slate-900 outline-none dark:border-rose-900 dark:bg-slate-900 dark:text-white"
              />
              <div className="mt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsRejecting(false)}
                  className="rounded-lg px-3 py-1 text-xs font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleReject}
                  className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-bold text-white hover:bg-rose-700"
                >
                  Confirm Rejection
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100 p-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition"
              title="Download Official Voucher (PDF)"
            >
              <Download size={14} className="text-indigo-600" />
              <span>Download PDF</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {canReview && claim.status === "pending" && !isRejecting && (
              <>
                <button
                  type="button"
                  onClick={() => setIsRejecting(true)}
                  className="flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400 transition"
                >
                  <XCircle size={14} />
                  <span>Reject</span>
                </button>
                <button
                  type="button"
                  onClick={handleApprove}
                  className="flex items-center gap-1 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 shadow-md shadow-indigo-600/30 transition"
                >
                  <CheckCircle2 size={14} />
                  <span>Approve Claim</span>
                </button>
              </>
            )}

            {canReview && claim.status === "approved" && (
              <button
                type="button"
                onClick={handleReimburse}
                className="flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-md shadow-emerald-600/30 transition"
              >
                <CreditCard size={14} />
                <span>Mark Reimbursed in Payroll</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* High-Resolution Receipt Lightbox Modal */}
      {isReceiptZoomed && claim.receiptUrl && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/85 backdrop-blur-md"
            onClick={() => setIsReceiptZoomed(false)}
          />
          <div className="relative z-10 max-h-[92vh] max-w-4xl overflow-hidden rounded-3xl border border-slate-700 bg-slate-900 shadow-2xl flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5 bg-slate-900/90 text-white">
              <div className="flex items-center gap-2.5">
                <Receipt className="text-indigo-400" size={18} />
                <span className="text-xs font-bold">
                  Receipt Inspection &mdash; {claim.merchantName} ({formatCurrency(claim.amount)})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={claim.receiptUrl}
                  target="_blank"
                  rel="noreferrer"
                  download={`receipt-${claim.id}.png`}
                  className="flex items-center gap-1 rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition"
                >
                  <Download size={13} />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setIsReceiptZoomed(false)}
                  className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-slate-950">
              <img
                src={claim.receiptUrl}
                alt={`Receipt for ${claim.id}`}
                className="max-h-[75vh] w-auto rounded-xl object-contain shadow-2xl"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
