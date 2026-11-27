"use client";

import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Zap,
  Lock,
  ArrowRight,
  TrendingDown,
  RotateCcw,
} from "lucide-react";
import { AIAuditReport, PayrollAnomaly } from "@/types/payroll";
import { payrollService } from "@/services/payroll.service";
import { formatCurrency, CurrencyCode, convertCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

interface AIAuditGuardianTabProps {
  currency: CurrencyCode;
}

export function AIAuditGuardianTab({ currency }: AIAuditGuardianTabProps) {
  const [report, setReport] = useState<AIAuditReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [runningScan, setRunningScan] = useState(false);

  useEffect(() => {
    loadAudit();
  }, []);

  const loadAudit = async () => {
    try {
      setLoading(true);
      const data = await payrollService.runAIAuditGuardian();
      setReport(data);
    } catch {
      toast.error("Failed to run AI Audit Guardian");
    } finally {
      setLoading(false);
    }
  };

  const handleReAudit = async () => {
    try {
      setRunningScan(true);
      const data = await payrollService.runAIAuditGuardian();
      setReport(data);
      toast.success("AI Audit Guardian pre-flight scan complete!");
    } catch {
      toast.error("Audit scan failed");
    } finally {
      setRunningScan(false);
    }
  };

  const handleResolve = async (anomalyId: string, action: "resolve" | "override") => {
    try {
      const updated = await payrollService.resolveAnomaly(anomalyId, action);
      setReport(updated);
      toast.success(
        action === "resolve"
          ? "Anomaly resolved & verification updated!"
          : "Anomaly approved with management override."
      );
    } catch {
      toast.error("Failed to update anomaly status");
    }
  };

  if (loading || !report) {
    return (
      <div className="py-12 text-center text-xs text-slate-400">
        AI Pre-Disbursement Guardian auditing active payroll batch...
      </div>
    );
  }

  const scoreColor =
    report.overallHealthScore >= 90
      ? "text-emerald-500"
      : report.overallHealthScore >= 75
      ? "text-amber-500"
      : "text-rose-500";

  return (
    <div className="space-y-6">
      {/* Top Banner: AI Pre-Flight Audit Guardian */}
      <div className="rounded-3xl border border-rose-200/80 bg-gradient-to-r from-rose-50/70 via-amber-50/40 to-white p-5 shadow-xs dark:border-rose-950/40 dark:from-rose-950/20 dark:via-amber-950/20 dark:to-slate-900">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-600 text-white shadow-md shadow-rose-600/30">
              <ShieldAlert size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  AI Pre-Disbursement Audit Guardian & Fraud Detector
                </h3>
                <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:bg-rose-950/80 dark:text-rose-400">
                  Market-First Innovation
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Automated pre-flight security scan running cross-checks against Employee Master,
                Biometric Logs, and Statutory ceilings to prevent fraudulent transfers, duplicate bank
                credits, and unapproved salary spikes.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReAudit}
            disabled={runningScan}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 shrink-0"
          >
            <RotateCcw size={14} className={runningScan ? "animate-spin" : ""} />
            <span>{runningScan ? "Auditing Slips..." : "Run Fresh Pre-Flight Scan"}</span>
          </button>
        </div>
      </div>

      {/* Health Score & At-Risk Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Pre-Flight Health</span>
            <ShieldCheck size={16} />
          </div>
          <div className={`mt-2 text-3xl font-black ${scoreColor}`}>
            {report.overallHealthScore}/100
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            {report.overallHealthScore >= 90 ? "🟢 Approved for Disbursal" : "🟡 Review Flagged Items"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Critical Blockers</span>
            <XCircle size={16} className="text-rose-500" />
          </div>
          <div className="mt-2 text-3xl font-black text-rose-600 dark:text-rose-400">
            {report.criticalIssuesCount}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Must be resolved before batch execution</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Warnings & Flags</span>
            <AlertTriangle size={16} className="text-amber-500" />
          </div>
          <div className="mt-2 text-3xl font-black text-amber-600 dark:text-amber-400">
            {report.warningsCount}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Attendance & LOP discrepancies</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">At-Risk Capital</span>
            <TrendingDown size={16} className="text-rose-500" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {formatCurrency(convertCurrency(report.totalAtRiskAmount, currency), currency)}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Subject to pre-disbursement hold</p>
        </div>
      </div>

      {/* Anomaly Inspection List */}
      <div className="space-y-4">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <span>Active Flagged Anomalies</span>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {report.anomalies.length} Items
          </span>
        </h4>

        {report.anomalies.map((anom) => (
          <div
            key={anom.id}
            className={`rounded-2xl border p-5 transition ${
              anom.severity === "critical"
                ? "border-rose-200 bg-rose-50/40 dark:border-rose-900/40 dark:bg-rose-950/20"
                : "border-amber-200 bg-amber-50/40 dark:border-amber-900/40 dark:bg-amber-950/20"
            }`}
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {anom.severity === "critical" ? (
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-600 text-white">
                    <XCircle size={16} />
                  </span>
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500 text-white">
                    <AlertTriangle size={16} />
                  </span>
                )}
                <div>
                  <h5 className="text-xs font-bold text-slate-900 dark:text-white">
                    {anom.title}
                  </h5>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Employee: <span className="font-semibold text-slate-800 dark:text-slate-200">{anom.employeeName}</span> ({anom.employeeId}) • Impact: {formatCurrency(convertCurrency(anom.financialImpact, currency), currency)}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {anom.status === "open" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleResolve(anom.id, "resolve")}
                      className="rounded-xl bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900"
                    >
                      Hold & Request Update
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolve(anom.id, "override")}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      Override Anomaly
                    </button>
                  </>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    <CheckCircle2 size={12} />
                    Status: {anom.status.toUpperCase()}
                  </span>
                )}
              </div>
            </div>

            <p className="mt-3 text-xs text-slate-600 dark:text-slate-300">
              {anom.description}
            </p>

            <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
              <span className="rounded-lg bg-white/80 px-2.5 py-1 font-mono text-slate-700 dark:bg-slate-900 dark:text-slate-300 border border-slate-200 dark:border-slate-800">
                Found: {anom.detectedValue}
              </span>
              <span className="rounded-lg bg-white/80 px-2.5 py-1 font-mono text-emerald-700 dark:bg-slate-900 dark:text-emerald-400 border border-slate-200 dark:border-slate-800">
                Rule: {anom.expectedValue}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
