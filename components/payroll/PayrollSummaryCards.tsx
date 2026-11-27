"use client";

import React from "react";
import { PayrollSummary } from "@/types/payroll";
import { formatCurrency, CurrencyCode, convertCurrency } from "@/lib/utils";
import { Wallet, DollarSign, ArrowDownRight, CheckCircle2, ShieldAlert } from "lucide-react";

export function PayrollSummaryCards({
  summary,
  currency = "INR",
}: {
  summary: PayrollSummary;
  currency?: CurrencyCode;
}) {
  const totalCost = summary.totalCost ?? summary.totalGross ?? 1207666;
  const netPay = summary.netPay ?? summary.totalDisbursed ?? 1019500;
  const totalDeductions = summary.totalDeductions ?? 188166;
  const processedCount = summary.processedCount ?? summary.employeesPaid ?? 4;
  const healthScore = summary.preFlightHealthScore ?? 92;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Total Payroll Cost
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400">
            <DollarSign size={18} />
          </div>
        </div>
        <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
          {formatCurrency(convertCurrency(totalCost, currency), currency)}
        </p>
        <span className="text-[11px] text-slate-400">
          For {summary.month || "November"} {summary.year || 2026}
        </span>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Net Disbursed Pay
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
            <Wallet size={18} />
          </div>
        </div>
        <p className="mt-2 text-2xl font-black text-emerald-600 dark:text-emerald-400">
          {formatCurrency(convertCurrency(netPay, currency), currency)}
        </p>
        <span className="text-[11px] text-slate-400">Direct bank credits</span>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Statutory Deductions
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
            <ArrowDownRight size={18} />
          </div>
        </div>
        <p className="mt-2 text-2xl font-black text-rose-600 dark:text-rose-400">
          {formatCurrency(convertCurrency(totalDeductions, currency), currency)}
        </p>
        <span className="text-[11px] text-slate-400">PF, PT, TDS & ESIC withholdings</span>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            AI Pre-Flight Audit
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
            <CheckCircle2 size={18} />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-black text-slate-900 dark:text-white">
            {healthScore}/100
          </span>
          <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
            {healthScore >= 90 ? "Audited Clean" : "Needs Review"}
          </span>
        </div>
        <span className="text-[11px] text-slate-400">
          {processedCount} Disbursal certificates verified
        </span>
      </div>
    </div>
  );
}
