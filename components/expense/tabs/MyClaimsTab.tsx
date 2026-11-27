"use client";

import React, { useState } from "react";
import {
  Receipt,
  Plus,
  Search,
  IndianRupee,
  Clock,
  CheckCircle2,
  CreditCard,
  Eye,
  Trash2,
  Download,
  AlertTriangle,
  Car,
} from "lucide-react";
import { ExpenseClaim, ExpenseStatus } from "@/types/expense";
import { UserAvatar } from "@/components/common/UserAvatar";
import { formatCurrency } from "@/lib/utils";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import { generateExpenseVoucherPdf } from "@/lib/pdf/generateExpenseVoucherPdf";
import { companyService } from "@/services/company.service";
import toast from "react-hot-toast";

interface MyClaimsTabProps {
  claims: ExpenseClaim[];
  onOpenSubmitModal: () => void;
  onSelectClaim: (claim: ExpenseClaim) => void;
  onDeleteClaim: (id: string) => void;
  canSubmit?: boolean;
}

const CATEGORY_FILTER_OPTIONS: SelectOption[] = [
  { value: "all", label: "All Categories" },
  { value: "Travel & Fuel", label: "Travel & Fuel", colorDot: "#3b82f6" },
  { value: "Meals & Dining", label: "Meals & Dining", colorDot: "#f59e0b" },
  { value: "Office Supplies & Hardware", label: "Office Supplies", colorDot: "#10b981" },
  { value: "Software & Subscriptions", label: "Software & Subscriptions", colorDot: "#8b5cf6" },
  { value: "Training & Certifications", label: "Certifications", colorDot: "#06b6d4" },
  { value: "Medical & Wellness", label: "Medical & Wellness", colorDot: "#ec4899" },
];

export function MyClaimsTab({
  claims,
  onOpenSubmitModal,
  onSelectClaim,
  onDeleteClaim,
  canSubmit = true,
}: MyClaimsTabProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const totalAmount = claims.reduce((acc, e) => acc + (e.amount || 0), 0);
  const pendingClaims = claims.filter((e) => e.status === "pending");
  const pendingAmount = pendingClaims.reduce((acc, e) => acc + (e.amount || 0), 0);
  const reimbursedClaims = claims.filter((e) => e.status === "reimbursed");
  const reimbursedAmount = reimbursedClaims.reduce((acc, e) => acc + (e.amount || 0), 0);
  const approvedClaims = claims.filter((e) => e.status === "approved");
  const approvedAmount = approvedClaims.reduce((acc, e) => acc + (e.amount || 0), 0);

  const filtered = claims.filter((claim) => {
    const matchesSearch =
      search.trim() === "" ||
      claim.merchantName.toLowerCase().includes(search.toLowerCase()) ||
      claim.id.toLowerCase().includes(search.toLowerCase()) ||
      claim.category.toLowerCase().includes(search.toLowerCase()) ||
      claim.description.toLowerCase().includes(search.toLowerCase());

    const matchesCategory = categoryFilter === "all" || claim.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleDownloadPdf = (e: React.MouseEvent, claim: ExpenseClaim) => {
    e.stopPropagation();
    try {
      const company = companyService.getCurrentCompanySync();
      const doc = generateExpenseVoucherPdf(claim, company);
      doc.save(`Voucher-${claim.claimNumber || claim.id}.pdf`);
      toast.success("Expense voucher PDF downloaded!");
    } catch {
      toast.error("Failed to generate PDF voucher");
    }
  };

  return (
    <div className="space-y-5">
      {/* 4 Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Submitted</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
              <Receipt size={16} />
            </div>
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-black font-mono text-slate-900 dark:text-white truncate">
            {formatCurrency(totalAmount)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">{claims.length} claims submitted</p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Under Review</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400">
              <Clock size={16} />
            </div>
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-black font-mono text-amber-600 dark:text-amber-400 truncate">
            {formatCurrency(pendingAmount)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">{pendingClaims.length} pending approval</p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Approved for Payout</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400">
              <CheckCircle2 size={16} />
            </div>
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-black font-mono text-indigo-600 dark:text-indigo-400 truncate">
            {formatCurrency(approvedAmount)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">{approvedClaims.length} queued for payroll</p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Settled & Paid</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400">
              <CreditCard size={16} />
            </div>
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400 truncate">
            {formatCurrency(reimbursedAmount)}
          </p>
          <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">{reimbursedClaims.length} reimbursed</p>
        </div>
      </div>

      {/* Search and Action Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search my claims, ID, merchant, purpose..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>

        <div className="flex items-center gap-2">
          <CustomSelect
            value={categoryFilter}
            onChange={(val) => setCategoryFilter(val)}
            options={CATEGORY_FILTER_OPTIONS}
            placeholder="Category filter..."
            size="sm"
          />

          {canSubmit && (
            <button
              type="button"
              onClick={onOpenSubmitModal}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 transition active:scale-95 whitespace-nowrap"
            >
              <Plus size={15} />
              <span>New Claim</span>
            </button>
          )}
        </div>
      </div>

      {/* Claims Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-200">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Claim Reference</th>
                <th className="px-4 py-3">Category & Type</th>
                <th className="px-4 py-3">Merchant / Route</th>
                <th className="px-4 py-3">Invoice Date</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                    No expense claims submitted yet
                  </td>
                </tr>
              ) : (
                filtered.map((claim) => (
                  <tr
                    key={claim.id}
                    onClick={() => onSelectClaim(claim)}
                    className="group cursor-pointer transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3">
                      <div>
                        <span className="font-mono font-bold text-slate-900 dark:text-white">
                          {claim.claimNumber || claim.id}
                        </span>
                        <p className="text-[10px] text-slate-400">Filed {claim.createdAt}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        {claim.isMileageClaim ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                            <Car size={11} /> Mileage
                          </span>
                        ) : (
                          <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[10.5px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {claim.category}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[200px]">
                          {claim.merchantName}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate max-w-[220px]">
                          {claim.description}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {claim.invoiceDate}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="font-mono font-extrabold text-slate-900 dark:text-white">
                        {formatCurrency(claim.amount)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                          claim.status === "approved"
                            ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400"
                            : claim.status === "reimbursed"
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                            : claim.status === "rejected"
                            ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400"
                            : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400"
                        }`}
                      >
                        {claim.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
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
                          title="View Details"
                        >
                          <Eye size={14} />
                        </button>
                        {claim.status === "pending" && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteClaim(claim.id);
                            }}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 transition"
                            title="Cancel / Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
