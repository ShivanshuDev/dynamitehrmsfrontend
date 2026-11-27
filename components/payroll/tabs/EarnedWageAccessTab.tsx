"use client";

import React, { useState, useEffect } from "react";
import {
  Wallet,
  Coins,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  TrendingUp,
  CreditCard,
} from "lucide-react";
import { EarnedWageRecord } from "@/types/payroll";
import { payrollService } from "@/services/payroll.service";
import { formatCurrency, CurrencyCode, convertCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

interface EarnedWageAccessTabProps {
  currency: CurrencyCode;
}

export function EarnedWageAccessTab({ currency }: EarnedWageAccessTabProps) {
  const [records, setRecords] = useState<EarnedWageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmp, setSelectedEmp] = useState<EarnedWageRecord | null>(null);
  const [advanceAmount, setAdvanceAmount] = useState<number>(10000);

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    try {
      setLoading(true);
      const data = await payrollService.getEarnedWageRecords();
      setRecords(data);
    } catch {
      toast.error("Failed to load Earned Wage Access records");
    } finally {
      setLoading(false);
    }
  };

  const handleDisburseAdvance = async () => {
    if (!selectedEmp) return;
    if (advanceAmount <= 0 || advanceAmount > selectedEmp.availableCredit) {
      toast.error(`Please enter an amount up to available credit of ₹${selectedEmp.availableCredit}`);
      return;
    }

    try {
      const updated = await payrollService.requestEarnedWageAdvance(selectedEmp.employeeId, advanceAmount);
      setRecords(updated);
      toast.success(
        `On-Demand Pay of ${formatCurrency(convertCurrency(advanceAmount, currency), currency)} disbursed to ${selectedEmp.employeeName}!`
      );
      setSelectedEmp(null);
    } catch {
      toast.error("Advance request failed");
    }
  };

  const totalAccrued = records.reduce((acc, r) => acc + r.accruedEarnedWage, 0);
  const totalAdvancesActive = records.reduce((acc, r) => acc + r.activeAdvanceAmount, 0);

  if (loading) {
    return (
      <div className="py-12 text-center text-xs text-slate-400">
        Loading on-demand wage ledger...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="rounded-3xl border border-slate-200/80 bg-gradient-to-r from-teal-50/70 via-emerald-50/40 to-white p-5 shadow-xs dark:border-slate-800 dark:from-teal-950/20 dark:via-emerald-950/20 dark:to-slate-900">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-md shadow-teal-600/30">
              <Coins size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Earned Wage Access (EWA) & On-Demand Pay Vault
                </h3>
                <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-bold text-teal-800 dark:bg-teal-950/80 dark:text-teal-400">
                  Market-First Financial Wellness
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Allows staff to draw against already-earned salary prior to the end of the month
                without predatory loans. Drawn amounts are automatically deducted during the regular
                monthly payroll run.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Total Accrued Earned Wages
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {formatCurrency(convertCurrency(totalAccrued, currency), currency)}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Accumulated across 24 working days</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Active Micro-Advances Drawn
          </div>
          <div className="mt-2 text-2xl font-black text-teal-600 dark:text-teal-400">
            {formatCurrency(convertCurrency(totalAdvancesActive, currency), currency)}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Scheduled for auto-clawback on 30th</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Payroll Recovery Guarantee
          </div>
          <div className="mt-2 text-2xl font-black text-emerald-600 dark:text-emerald-400">
            100% Automated
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Zero manual bookkeeping required</p>
        </div>
      </div>

      {/* EWA Roster Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Employee Earned Wage Accrual Ledger
            </h4>
            <p className="text-xs text-slate-400">
              Live accrued earnings vs approved advance credit line
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="px-6 py-3.5">Employee</th>
                <th className="px-6 py-3.5">Monthly Base</th>
                <th className="px-6 py-3.5">Accrued to Date (Day 24)</th>
                <th className="px-6 py-3.5">Max Credit (50%)</th>
                <th className="px-6 py-3.5">Active Advance</th>
                <th className="px-6 py-3.5">Available Credit</th>
                <th className="px-6 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {records.map((r) => (
                <tr key={r.employeeId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-900 dark:text-white">
                      {r.employeeName}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {r.employeeId} • {r.department}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-700 dark:text-slate-300">
                    {formatCurrency(convertCurrency(r.monthlySalary, currency), currency)}
                  </td>
                  <td className="px-6 py-4 font-semibold text-teal-600 dark:text-teal-400">
                    {formatCurrency(convertCurrency(r.accruedEarnedWage, currency), currency)}
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    {formatCurrency(convertCurrency(r.maxEligibleAdvance, currency), currency)}
                  </td>
                  <td className="px-6 py-4 font-bold text-rose-600 dark:text-rose-400">
                    {r.activeAdvanceAmount > 0
                      ? formatCurrency(convertCurrency(r.activeAdvanceAmount, currency), currency)
                      : "—"}
                  </td>
                  <td className="px-6 py-4 font-bold text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(convertCurrency(r.availableCredit, currency), currency)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      type="button"
                      disabled={r.availableCredit <= 0}
                      onClick={() => {
                        setSelectedEmp(r);
                        setAdvanceAmount(Math.min(25000, r.availableCredit));
                      }}
                      className="rounded-xl bg-teal-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-teal-700 disabled:opacity-40"
                    >
                      Instant Pay
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Instant Advance Modal */}
      {selectedEmp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setSelectedEmp(null)}
          />
          <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              Disburse On-Demand Wage
            </h4>
            <p className="mt-1 text-xs text-slate-500">
              Disbursing to <strong>{selectedEmp.employeeName}</strong>. This amount will be clawed
              back automatically in the upcoming salary slip.
            </p>

            <div className="mt-4 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/50">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Available Credit Line:</span>
                <span className="font-bold text-emerald-600">
                  {formatCurrency(convertCurrency(selectedEmp.availableCredit, currency), currency)}
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Advance Amount (INR)
              </label>
              <input
                type="number"
                value={advanceAmount}
                max={selectedEmp.availableCredit}
                onChange={(e) => setAdvanceAmount(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-900 outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedEmp(null)}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDisburseAdvance}
                className="rounded-xl bg-teal-600 px-5 py-2 text-xs font-bold text-white shadow-md hover:bg-teal-700"
              >
                Confirm Instant Credit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
