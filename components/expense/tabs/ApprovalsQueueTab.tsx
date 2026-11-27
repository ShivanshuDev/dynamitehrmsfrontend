"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Search,
  Filter,
  Eye,
  Download,
  ShieldAlert,
  ShieldCheck,
  CheckCheck,
} from "lucide-react";
import { ExpenseClaim, ExpenseStatus } from "@/types/expense";
import { UserAvatar } from "@/components/common/UserAvatar";
import { formatCurrency } from "@/lib/utils";
import { generateExpenseVoucherPdf } from "@/lib/pdf/generateExpenseVoucherPdf";
import { companyService } from "@/services/company.service";
import toast from "react-hot-toast";

interface ApprovalsQueueTabProps {
  claims: ExpenseClaim[];
  onUpdateStatus: (
    id: string,
    status: ExpenseStatus,
    reason?: string,
    approverName?: string
  ) => void;
  onSelectClaim: (claim: ExpenseClaim) => void;
  currentUserName?: string;
}

export function ApprovalsQueueTab({
  claims,
  onUpdateStatus,
  onSelectClaim,
  currentUserName = "Manager / Finance Lead",
}: ApprovalsQueueTabProps) {
  const [search, setSearch] = useState("");
  const [showFlaggedOnly, setShowFlaggedOnly] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [rejectModalClaimId, setRejectModalClaimId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const pendingClaims = claims.filter((c) => c.status === "pending");
  const flaggedClaims = pendingClaims.filter((c) => c.policyFlags && c.policyFlags.length > 0);

  const displayedClaims = pendingClaims.filter((claim) => {
    if (showFlaggedOnly && (!claim.policyFlags || claim.policyFlags.length === 0)) {
      return false;
    }
    const matchesSearch =
      search.trim() === "" ||
      claim.employeeName.toLowerCase().includes(search.toLowerCase()) ||
      claim.merchantName.toLowerCase().includes(search.toLowerCase()) ||
      claim.department.toLowerCase().includes(search.toLowerCase()) ||
      claim.category.toLowerCase().includes(search.toLowerCase()) ||
      claim.id.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  const handleSelectAll = () => {
    if (selectedIds.length === displayedClaims.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(displayedClaims.map((c) => c.id));
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBatchApprove = () => {
    if (selectedIds.length === 0) return;
    selectedIds.forEach((id) => {
      onUpdateStatus(id, "approved", undefined, currentUserName);
    });
    toast.success(`Batch approved ${selectedIds.length} expense claims!`);
    setSelectedIds([]);
  };

  const handleConfirmReject = () => {
    if (!rejectModalClaimId) return;
    if (!rejectionReason.trim()) {
      toast.error("Please enter a reason for rejecting this claim.");
      return;
    }
    onUpdateStatus(rejectModalClaimId, "rejected", rejectionReason, currentUserName);
    toast.success("Expense claim rejected and logged with reason.");
    setRejectModalClaimId(null);
    setRejectionReason("");
  };

  const handleDownloadPdf = (e: React.MouseEvent, claim: ExpenseClaim) => {
    e.stopPropagation();
    try {
      const company = companyService.getCurrentCompanySync();
      const doc = generateExpenseVoucherPdf(claim, company);
      doc.save(`Audit-Voucher-${claim.claimNumber || claim.id}.pdf`);
      toast.success("Audit voucher PDF downloaded!");
    } catch {
      toast.error("Failed to generate PDF voucher");
    }
  };

  return (
    <div className="space-y-5">
      {/* Policy Collision Alert Banner */}
      {flaggedClaims.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 p-4 dark:border-rose-950 dark:bg-rose-950/30">
          <div className="flex items-start sm:items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-900/60 dark:text-rose-400">
              <ShieldAlert size={20} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-rose-950 dark:text-rose-200">
                {flaggedClaims.length} Claim{flaggedClaims.length > 1 ? "s" : ""} Flagged for Policy Anomalies
              </h4>
              <p className="text-xs text-rose-700/80 dark:text-rose-300/80">
                Automated audit rules detected cap exceedances, weekend dining, or missing GSTIN invoices.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowFlaggedOnly(!showFlaggedOnly)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition whitespace-nowrap ${
              showFlaggedOnly
                ? "bg-rose-600 text-white shadow-xs"
                : "border border-rose-300 text-rose-800 hover:bg-rose-100 dark:border-rose-800 dark:text-rose-200"
            }`}
          >
            {showFlaggedOnly ? "Show All Pending" : "Filter Flagged Claims"}
          </button>
        </div>
      )}

      {/* Audit Action & Search Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search employee, merchant, department, or claim ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>

        <div className="flex items-center gap-2">
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={handleBatchApprove}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 transition active:scale-95"
            >
              <CheckCheck size={15} />
              <span>Approve Selected ({selectedIds.length})</span>
            </button>
          )}

          <div className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Pending Queue: <span className="font-bold text-indigo-600">{pendingClaims.length}</span>
          </div>
        </div>
      </div>

      {/* Review Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-200">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
              <tr>
                <th className="px-3 py-3 w-8">
                  <input
                    type="checkbox"
                    checked={
                      displayedClaims.length > 0 &&
                      selectedIds.length === displayedClaims.length
                    }
                    onChange={handleSelectAll}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                </th>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Category & Merchant</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3">Policy Audit</th>
                <th className="px-4 py-3 text-right">Decision Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {displayedClaims.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-slate-400">
                    <ShieldCheck size={28} className="mx-auto text-emerald-500 mb-2 opacity-80" />
                    All expense claims reviewed! No pending approvals in this queue.
                  </td>
                </tr>
              ) : (
                displayedClaims.map((claim) => {
                  const hasFlags = claim.policyFlags && claim.policyFlags.length > 0;
                  const isChecked = selectedIds.includes(claim.id);

                  return (
                    <tr
                      key={claim.id}
                      onClick={() => onSelectClaim(claim)}
                      className="group cursor-pointer transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleSelect(claim.id)}
                          className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <UserAvatar name={claim.employeeName} size="sm" shape="circle" />
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">
                              {claim.employeeName}
                            </p>
                            <span className="text-[10px] text-slate-400">
                              {claim.department} • {claim.employeeId}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                              {claim.category}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {claim.invoiceDate}
                            </span>
                          </div>
                          <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                            {claim.merchantName}
                          </p>
                        </div>
                      </td>

                      <td className="px-4 py-3 text-right">
                        <span className="font-mono font-extrabold text-slate-900 dark:text-white">
                          {formatCurrency(claim.amount)}
                        </span>
                        {claim.taxAmount ? (
                          <p className="text-[10px] text-slate-400">
                            GST: ₹{claim.taxAmount.toLocaleString("en-IN")}
                          </p>
                        ) : null}
                      </td>

                      <td className="px-4 py-3">
                        {hasFlags ? (
                          <div className="flex flex-col gap-1">
                            {claim.policyFlags!.map((f) => (
                              <span
                                key={f}
                                className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-400"
                              >
                                <AlertTriangle size={10} />
                                {f.replace(/_/g, " ")}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                            <ShieldCheck size={11} />
                            Policy Compliant
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => handleDownloadPdf(e, claim)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400 transition"
                            title="Download PDF Voucher"
                          >
                            <Download size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectClaim(claim);
                            }}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800 transition"
                            title="Inspect Receipt & Justification"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setRejectModalClaimId(claim.id);
                            }}
                            className="flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50/50 px-2.5 py-1 text-[11px] font-bold text-rose-600 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-400 transition"
                          >
                            <XCircle size={13} />
                            <span>Reject</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onUpdateStatus(claim.id, "approved", undefined, currentUserName);
                              toast.success(`Claim ${claim.id} approved for payroll!`);
                            }}
                            className="flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-indigo-700 shadow-xs transition"
                          >
                            <CheckCircle2 size={13} />
                            <span>Approve</span>
                          </button>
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

      {/* Reject Modal */}
      {rejectModalClaimId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
            onClick={() => setRejectModalClaimId(null)}
          />
          <div className="relative w-full max-w-md rounded-3xl border border-rose-200 bg-white p-5 shadow-2xl dark:border-rose-900 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Reject Expense Claim ({rejectModalClaimId})
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Please specify the audit reason or policy cap breach for this rejection:
            </p>
            <textarea
              rows={3}
              required
              placeholder="e.g. Missing valid GSTIN tax invoice; expense exceeds daily allowance without prior VP approval..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="mt-3 w-full rounded-xl border border-rose-200 bg-slate-50 p-2.5 text-xs text-slate-900 outline-none focus:border-rose-500 dark:border-rose-900 dark:bg-slate-800 dark:text-white"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectModalClaimId(null)}
                className="rounded-xl border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                className="rounded-xl bg-rose-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-rose-700 transition"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
