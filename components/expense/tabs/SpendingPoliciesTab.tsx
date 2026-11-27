"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  Building2,
  Sliders,
  IndianRupee,
  AlertTriangle,
  CheckCircle,
  FileText,
  Clock,
  Layers,
  Edit2,
  X,
} from "lucide-react";
import { DepartmentExpenseBudget, ExpensePolicyRule } from "@/types/expense";
import { formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

interface SpendingPoliciesTabProps {
  budgets: DepartmentExpenseBudget[];
  policies: ExpensePolicyRule[];
  onUpdatePolicy?: (rule: ExpensePolicyRule) => void;
  canPolicyConfig?: boolean;
}

export function SpendingPoliciesTab({
  budgets,
  policies,
  onUpdatePolicy,
  canPolicyConfig = true,
}: SpendingPoliciesTabProps) {
  const [editingRule, setEditingRule] = useState<ExpensePolicyRule | null>(null);
  const [dailyCap, setDailyCap] = useState("");
  const [monthlyCap, setMonthlyCap] = useState("");
  const [notes, setNotes] = useState("");

  const handleOpenEdit = (rule: ExpensePolicyRule) => {
    setEditingRule(rule);
    setDailyCap(rule.dailyCap.toString());
    setMonthlyCap(rule.monthlyCap.toString());
    setNotes(rule.notes);
  };

  const handleSaveRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRule || !onUpdatePolicy) return;

    onUpdatePolicy({
      ...editingRule,
      dailyCap: Number(dailyCap) || editingRule.dailyCap,
      monthlyCap: Number(monthlyCap) || editingRule.monthlyCap,
      notes,
    });
    toast.success(`Spending cap updated for ${editingRule.category}!`);
    setEditingRule(null);
  };

  const totalAllocated = budgets.reduce((sum, b) => sum + b.allocatedBudget, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spentAmount, 0);
  const totalPending = budgets.reduce((sum, b) => sum + b.pendingAmount, 0);
  const overallBurnRate = totalAllocated > 0 ? Math.round((totalSpent / totalAllocated) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Department Budget Burn-Rate Overview */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <Building2 className="text-indigo-600" size={18} />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Department Expense Budget Utilization (Q3/Q4 FY26)
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Live burn-rate tracking against financial limits and departmental cost centers
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Fleet Burn Rate:</span>
            <span
              className={`rounded-lg px-2.5 py-1 text-xs font-black ${
                overallBurnRate > 80
                  ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400"
                  : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
              }`}
            >
              {overallBurnRate}% of {formatCurrency(totalAllocated)}
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgets.map((b) => {
            const burnPct = Math.round((b.spentAmount / b.allocatedBudget) * 100);
            const isHigh = burnPct >= 75;
            const isWarning = burnPct >= 65 && burnPct < 75;

            return (
              <div
                key={b.departmentId}
                className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-900 dark:text-white">
                    {b.departmentName}
                  </span>
                  <span
                    className={`font-mono text-xs font-extrabold ${
                      isHigh
                        ? "text-rose-600 dark:text-rose-400"
                        : isWarning
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-emerald-600 dark:text-emerald-400"
                    }`}
                  >
                    {burnPct}%
                  </span>
                </div>

                {/* Progress bar */}
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isHigh ? "bg-rose-500" : isWarning ? "bg-amber-500" : "bg-emerald-500"
                    }`}
                    style={{ width: `${Math.min(burnPct, 100)}%` }}
                  />
                </div>

                <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>Spent: <strong className="text-slate-800 dark:text-slate-200">{formatCurrency(b.spentAmount)}</strong></span>
                  <span>Pending: {formatCurrency(b.pendingAmount)}</span>
                  <span>Cap: {formatCurrency(b.allocatedBudget)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Spending Policies & Category Caps Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 p-4 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="text-emerald-600" size={18} />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Expense Category Caps & Statutory Policy Rules
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Automated validation limits applied across all employee expense submissions
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-400">
            {policies.length} Active Governance Rules
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-200">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Expense Category</th>
                <th className="px-4 py-3 text-right">Daily Limit Cap</th>
                <th className="px-4 py-3 text-right">Monthly Employee Cap</th>
                <th className="px-4 py-3 text-center">Receipt Threshold</th>
                <th className="px-4 py-3">Governance Directives & Exceptions</th>
                {canPolicyConfig && <th className="px-4 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {policies.map((rule) => (
                <tr key={rule.id} className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3.5">
                    <span className="font-bold text-slate-900 dark:text-white">{rule.category}</span>
                  </td>

                  <td className="px-4 py-3.5 text-right font-mono font-bold text-slate-900 dark:text-white">
                    {formatCurrency(rule.dailyCap)}
                  </td>

                  <td className="px-4 py-3.5 text-right font-mono font-bold text-slate-900 dark:text-white">
                    {formatCurrency(rule.monthlyCap)}
                  </td>

                  <td className="px-4 py-3.5 text-center">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      Over ₹{rule.requiresReceiptOver}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300 text-[11px] max-w-sm">
                    {rule.notes}
                  </td>

                  {canPolicyConfig && (
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(rule)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400 transition"
                        title="Edit Policy Cap"
                      >
                        <Edit2 size={14} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Policy Cap Modal */}
      {editingRule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
            onClick={() => setEditingRule(null)}
          />
          <div className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Edit Cap: {editingRule.category}
              </h3>
              <button
                onClick={() => setEditingRule(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveRule} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Daily Limit Cap (INR)
                </label>
                <input
                  type="number"
                  required
                  value={dailyCap}
                  onChange={(e) => setDailyCap(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono font-bold text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Monthly Cap (INR)
                </label>
                <input
                  type="number"
                  required
                  value={monthlyCap}
                  onChange={(e) => setMonthlyCap(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono font-bold text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Policy Directives & Compliance Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingRule(null)}
                  className="rounded-xl border border-slate-200 px-3.5 py-1.5 font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-1.5 font-bold text-white hover:bg-indigo-700"
                >
                  Save Policy Cap
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
