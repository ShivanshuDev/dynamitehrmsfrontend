"use client";

import React, { useState } from "react";
import {
  TrendingUp,
  AlertTriangle,
  Award,
  Users,
  IndianRupee,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  CheckCircle,
} from "lucide-react";
import {
  AttritionRiskEmployee,
  NineBoxTalentItem,
  PayEquityMetric,
} from "@/types/report";
import { formatCurrency } from "@/lib/utils";
import { UserAvatar } from "@/components/common/UserAvatar";

interface WorkforceAnalyticsTabProps {
  attritionData: AttritionRiskEmployee[];
  nineBoxData: NineBoxTalentItem[];
  payEquityData: PayEquityMetric[];
}

export function WorkforceAnalyticsTab({
  attritionData,
  nineBoxData,
  payEquityData,
}: WorkforceAnalyticsTabProps) {
  const [activeSubView, setActiveSubView] = useState<"attrition" | "nine_box" | "pay_equity">("attrition");

  const criticalRiskCount = attritionData.filter((a) => a.riskScore === "CRITICAL" || a.riskScore === "HIGH").length;
  const starsCount = nineBoxData.filter((n) => n.boxCategory.includes("Star") || n.boxCategory.includes("Leader")).length;
  const balancedDeptsCount = payEquityData.filter((p) => p.equityStatus === "BALANCED").length;

  return (
    <div className="space-y-6">
      {/* Sub-view Selector Pill Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setActiveSubView("attrition")}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeSubView === "attrition"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <AlertTriangle size={14} />
            <span>Attrition Risk Radar ({criticalRiskCount} High Risk)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubView("nine_box")}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeSubView === "nine_box"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Award size={14} />
            <span>9-Box Talent Matrix ({starsCount} Future Leaders)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubView("pay_equity")}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeSubView === "pay_equity"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Users size={14} />
            <span>Equal Pay Equity ({balancedDeptsCount}/{payEquityData.length} Balanced)</span>
          </button>
        </div>

        <span className="text-[11px] font-semibold text-slate-400">
          AI & Heuristic Predictive People Analytics
        </span>
      </div>

      {/* 1. ATTRITION RISK RADAR VIEW */}
      {activeSubView === "attrition" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-rose-200/80 bg-rose-50/60 p-4 dark:border-rose-950 dark:bg-rose-950/30">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-900 dark:text-rose-400">
                <AlertTriangle size={18} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-rose-950 dark:text-rose-200">
                  Predictive Flight-Risk Early Warning Model
                </h4>
                <p className="text-[11px] text-rose-700/80 dark:text-rose-300/80 mt-0.5">
                  Identifies critical talent at risk of departure based on overtime burnout,
                  compensation stagnation, performance ratings, and tenure plateaus.
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700 dark:text-slate-200">
                <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3">Tenure & Rating</th>
                    <th className="px-4 py-3 text-center">Flight Risk Index</th>
                    <th className="px-4 py-3">Detected Risk Factors</th>
                    <th className="px-4 py-3">Recommended Retention Intervention</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {attritionData.map((emp) => (
                    <tr key={emp.employeeId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <UserAvatar name={emp.employeeName} size="sm" shape="circle" />
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">{emp.employeeName}</p>
                            <span className="text-[10px] text-slate-400">
                              {emp.department} • {emp.designation}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-semibold">{emp.tenureYears} Years</p>
                        <span className="text-[10px] text-emerald-600 font-bold">
                          ★ {emp.performanceRating} / 5.0 Rating
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-center">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                            emp.riskScore === "CRITICAL"
                              ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400"
                              : emp.riskScore === "HIGH"
                              ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
                              : emp.riskScore === "MEDIUM"
                              ? "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400"
                              : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                          }`}
                        >
                          {emp.riskScore} ({emp.riskScorePercent}%)
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex flex-col gap-1 max-w-xs">
                          {emp.primaryRiskFactors.map((f, i) => (
                            <span key={i} className="text-[10.5px] text-slate-600 dark:text-slate-300">
                              &bull; {f}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-[11px] font-medium text-indigo-700 dark:text-indigo-300 max-w-sm">
                        {emp.recommendedAction}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. 9-BOX TALENT MATRIX VIEW */}
      {activeSubView === "nine_box" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 pb-3 mb-4 dark:border-slate-800 flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  3×3 Executive 9-Box Performance vs Potential Matrix
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Succession planning framework mapping demonstrated results against future leadership potential
                </p>
              </div>
              <span className="text-xs font-bold text-indigo-600">
                {nineBoxData.length} Calibrated Key Roles
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs">
              {/* High Potential Row */}
              <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3.5 dark:border-amber-900 dark:bg-amber-950/20">
                <span className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400 block">
                  Enigma / Dilemma
                </span>
                <span className="text-[9px] text-slate-400">Low Perf, High Potential</span>
                <div className="mt-2 text-[11px] font-bold text-slate-800 dark:text-slate-200">
                  Rohan Verma
                </div>
              </div>

              <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3.5 dark:border-indigo-900 dark:bg-indigo-950/20">
                <span className="text-[10px] font-bold uppercase text-indigo-700 dark:text-indigo-400 block">
                  Growth Talent
                </span>
                <span className="text-[9px] text-slate-400">Med Perf, High Potential</span>
                <div className="mt-2 text-[11px] font-bold text-slate-800 dark:text-slate-200">
                  Priya Patel
                </div>
              </div>

              <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3.5 dark:border-emerald-800 dark:bg-emerald-950/40">
                <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400 block flex items-center gap-1">
                  <Sparkles size={11} /> Star / Future Executive
                </span>
                <span className="text-[9px] text-slate-400">High Perf, High Potential</span>
                <div className="mt-2 text-[11px] font-bold text-slate-900 dark:text-white">
                  Shivanshu Mishra
                </div>
              </div>

              {/* Medium Potential Row */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                <span className="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-400 block">
                  Effective Specialist
                </span>
                <span className="text-[9px] text-slate-400">Low Perf, Med Potential</span>
                <div className="mt-2 text-[11px] font-semibold text-slate-500">-</div>
              </div>

              <div className="rounded-xl border border-indigo-100 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-800">
                <span className="text-[10px] font-bold uppercase text-indigo-600 block">
                  Core Performer
                </span>
                <span className="text-[9px] text-slate-400">Med Perf, Med Potential</span>
                <div className="mt-2 text-[11px] font-bold text-slate-800 dark:text-slate-200">
                  Aarav Sharma
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 dark:border-emerald-900 dark:bg-emerald-950/20">
                <span className="text-[10px] font-bold uppercase text-emerald-600 block">
                  High Performer / Leader
                </span>
                <span className="text-[9px] text-slate-400">High Perf, Med Potential</span>
                <div className="mt-2 text-[11px] font-bold text-slate-800 dark:text-slate-200">
                  Ananya Deshmukh
                </div>
              </div>

              {/* Low Potential Row */}
              <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-3.5 dark:border-rose-900 dark:bg-rose-950/20">
                <span className="text-[10px] font-bold uppercase text-rose-600 block">
                  Underperformer / Risk
                </span>
                <span className="text-[9px] text-slate-400">Low Perf, Low Potential</span>
                <div className="mt-2 text-[11px] font-semibold text-slate-500">-</div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                <span className="text-[10px] font-bold uppercase text-slate-600 block">
                  Solid Professional
                </span>
                <span className="text-[9px] text-slate-400">Med Perf, Low Potential</span>
                <div className="mt-2 text-[11px] font-semibold text-slate-500">-</div>
              </div>

              <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3.5 dark:border-blue-900 dark:bg-blue-950/20">
                <span className="text-[10px] font-bold uppercase text-blue-600 block">
                  Trusted Specialist
                </span>
                <span className="text-[9px] text-slate-400">High Perf, Low Potential</span>
                <div className="mt-2 text-[11px] font-bold text-slate-800 dark:text-slate-200">
                  Vikram Malhotra
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. EQUAL PAY EQUITY GAUGE VIEW */}
      {activeSubView === "pay_equity" && (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 p-4 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Equal Remuneration Act 1976 & Global ESG Pay Equity Ratios
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Compensation parity analysis comparing female vs male average CTC across peer departments
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700 dark:text-slate-200">
                <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Headcount Split</th>
                    <th className="px-4 py-3 text-right">Male Avg CTC</th>
                    <th className="px-4 py-3 text-right">Female Avg CTC</th>
                    <th className="px-4 py-3 text-center">Pay Ratio (%)</th>
                    <th className="px-4 py-3 text-center">Equity Status</th>
                    <th className="px-4 py-3 text-right">Remediation Gap</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {payEquityData.map((m) => (
                    <tr key={m.department} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                      <td className="px-4 py-3.5 font-bold text-slate-900 dark:text-white">
                        {m.department}
                      </td>

                      <td className="px-4 py-3.5 text-[11px]">
                        <span>{m.maleHeadcount}M / {m.femaleHeadcount}F ({m.headcount} Total)</span>
                      </td>

                      <td className="px-4 py-3.5 text-right font-mono font-semibold">
                        {formatCurrency(m.maleAvgCtc)}
                      </td>

                      <td className="px-4 py-3.5 text-right font-mono font-semibold">
                        {formatCurrency(m.femaleAvgCtc)}
                      </td>

                      <td className="px-4 py-3.5 text-center font-mono font-extrabold text-indigo-600 dark:text-indigo-400">
                        {m.payRatioPercent}%
                      </td>

                      <td className="px-4 py-3.5 text-center">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            m.equityStatus === "BALANCED"
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                              : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400"
                          }`}
                        >
                          {m.equityStatus}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-right font-mono font-semibold text-slate-600 dark:text-slate-300">
                        {m.remediationBudgetNeeded > 0
                          ? `₹${m.remediationBudgetNeeded.toLocaleString("en-IN")}`
                          : "₹0 (Parity)"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
