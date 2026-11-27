"use client";

import React, { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import {
  Plus,
  Search,
  FileText,
  Clock,
  ShieldCheck,
  ShieldAlert,
  Building2,
  TrendingUp,
  Coins,
  Globe,
  AlertTriangle,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { PayrollSummaryCards } from "@/components/payroll/PayrollSummaryCards";
import { SalarySlipsTable } from "@/components/payroll/SalarySlipsTable";
import { StatCardSkeleton, TableSkeleton } from "@/components/common/LoadingSkeleton";
import { payrollService } from "@/services/payroll.service";
import { PayrollSummary, SalarySlip } from "@/types/payroll";
import { CurrencyCode } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";
import { hasSubFeatureAccess, isSuperAdmin } from "@/lib/permissions";
import toast from "react-hot-toast";

// Dynamic sub-tabs
import { AttendanceLOPSyncTab } from "@/components/payroll/tabs/AttendanceLOPSyncTab";
import { StatutoryComplianceTab } from "@/components/payroll/tabs/StatutoryComplianceTab";
import { AIAuditGuardianTab } from "@/components/payroll/tabs/AIAuditGuardianTab";
import { BankPayoutBatchTab } from "@/components/payroll/tabs/BankPayoutBatchTab";
import { SalarySandboxTab } from "@/components/payroll/tabs/SalarySandboxTab";
import { EarnedWageAccessTab } from "@/components/payroll/tabs/EarnedWageAccessTab";

const GeneratePayrollModal = dynamic(
  () => import("@/components/payroll/GeneratePayrollModal").then((mod) => mod.GeneratePayrollModal),
  { ssr: false }
);

const SalarySlipModal = dynamic(
  () => import("@/components/payroll/SalarySlipModal").then((mod) => mod.SalarySlipModal),
  { ssr: false }
);

type PayrollTab =
  | "ledger"
  | "lop_sync"
  | "statutory"
  | "ai_audit"
  | "bank_payout"
  | "sandbox"
  | "ewa";

const CURRENCIES: { code: CurrencyCode; label: string; symbol: string }[] = [
  { code: "INR", label: "INR (₹)", symbol: "₹" },
  { code: "USD", label: "USD ($)", symbol: "$" },
  { code: "EUR", label: "EUR (€)", symbol: "€" },
  { code: "GBP", label: "GBP (£)", symbol: "£" },
  { code: "AED", label: "AED (د.إ)", symbol: "د.إ" },
];

export default function PayrollPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<PayrollTab>("ledger");
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const [summary, setSummary] = useState<PayrollSummary | null>(null);
  const [slips, setSlips] = useState<SalarySlip[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Permission guards
  const canExecute = isSuperAdmin(user) || hasSubFeatureAccess(user, "pay_execute");
  const canLedger = isSuperAdmin(user) || hasSubFeatureAccess(user, "pay_ledger");
  const canStatutory = isSuperAdmin(user) || hasSubFeatureAccess(user, "pay_statutory");
  const canAudit = isSuperAdmin(user) || hasSubFeatureAccess(user, "pay_ai_audit");
  const canBankBatch = isSuperAdmin(user) || hasSubFeatureAccess(user, "pay_bank_batch");
  const canSandbox = isSuperAdmin(user) || hasSubFeatureAccess(user, "pay_sandbox");
  const canEWA = isSuperAdmin(user) || hasSubFeatureAccess(user, "pay_ewa");

  // Modals
  const [generateModalOpen, setGenerateModalOpen] = useState(false);
  const [selectedSlip, setSelectedSlip] = useState<SalarySlip | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [sum, list] = await Promise.all([
        payrollService.getPayrollSummary(),
        payrollService.getSalarySlips(search),
      ]);
      setSummary(sum);
      setSlips(list);
    } catch {
      toast.error("Failed to load payroll records");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const anomaliesCount = summary?.anomaliesCount ?? 2;

  // Filter slips for regular employee if they don't have ledger permission
  const displayedSlips = canLedger
    ? slips
    : slips.filter(
        (s) =>
          s.employeeId === (user?.employeeId || user?.id) ||
          s.employeeName.toLowerCase() === (user?.name || "").toLowerCase()
      );

  return (
    <div className="space-y-6 pb-16">
      {/* Header & Global Currency Switcher */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Payroll & Compensation
            </h1>
            <span className="hidden sm:inline-flex rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-bold text-purple-700 dark:bg-purple-950/80 dark:text-purple-300">
              Enterprise Suite
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            Salary disbursements, biometric LOP sync, statutory compliance, AI fraud guardian, and pay certificates
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Multi-Currency Toggle */}
          <div className="flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <Globe size={14} className="ml-2 text-slate-400" />
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="bg-transparent px-2 py-1 text-xs font-bold text-slate-800 outline-none dark:text-slate-200 cursor-pointer"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code} className="dark:bg-slate-900">
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {canExecute ? (
            <button
              type="button"
              onClick={() => setGenerateModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-purple-600/30 transition hover:bg-purple-700 active:scale-95"
            >
              <Plus size={16} />
              <span>Execute Payroll Run</span>
            </button>
          ) : (
            <div
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-800"
              title="Payroll execution restricted to authorized payroll administrators"
            >
              <Lock size={14} />
              <span>Run Locked</span>
            </div>
          )}
        </div>
      </div>

      {/* Pre-Flight Health Banner (If issues flagged and user has audit permission) */}
      {canAudit && anomaliesCount > 0 && activeTab !== "ai_audit" && (
        <div className="flex items-center justify-between rounded-2xl border border-amber-200/90 bg-amber-50/80 p-3.5 px-4 shadow-2xs dark:border-amber-900/40 dark:bg-amber-950/30">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-white text-xs font-bold">
              !
            </span>
            <p className="text-xs text-amber-900 dark:text-amber-200">
              <strong>AI Pre-Flight Audit:</strong> {anomaliesCount} anomalies flagged in active
              batch (Duplicate bank account detected). Pre-flight health score:{" "}
              <strong>{summary?.preFlightHealthScore ?? 92}/100</strong>.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab("ai_audit")}
            className="rounded-lg bg-amber-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-amber-700 transition"
          >
            Inspect in AI Guardian
          </button>
        </div>
      )}

      {/* Summary KPI Cards (Executive overview) */}
      {canLedger && (
        loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </div>
        ) : summary ? (
          <PayrollSummaryCards summary={summary} currency={currency} />
        ) : null
      )}

      {/* Navigation Tabs (Strict RBAC visibility) */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-slate-200/80 pb-2 text-xs font-bold text-slate-500 dark:border-slate-800 dark:text-slate-400 no-scrollbar">
        {/* Tab 1: Ledger / Personal Payslip */}
        <button
          type="button"
          onClick={() => setActiveTab("ledger")}
          className={`flex items-center gap-2 rounded-xl px-3.5 py-2 transition shrink-0 ${
            activeTab === "ledger"
              ? "bg-slate-900 text-white shadow-xs dark:bg-white dark:text-slate-900"
              : "hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
          }`}
        >
          <FileText size={15} />
          <span>{canLedger ? "Disbursal Ledger" : "My Salary Slips"}</span>
        </button>

        {/* Tab 2: Biometric LOP Sync (Guarded) */}
        {canLedger && (
          <button
            type="button"
            onClick={() => setActiveTab("lop_sync")}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 transition shrink-0 ${
              activeTab === "lop_sync"
                ? "bg-slate-900 text-white shadow-xs dark:bg-white dark:text-slate-900"
                : "hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
            }`}
          >
            <Clock size={15} />
            <span>Attendance & LOP Sync</span>
            <span className="rounded-full bg-emerald-100 px-1.5 py-0.2 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              Biometrics
            </span>
          </button>
        )}

        {/* Tab 3: Statutory Compliance (Guarded) */}
        {canStatutory && (
          <button
            type="button"
            onClick={() => setActiveTab("statutory")}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 transition shrink-0 ${
              activeTab === "statutory"
                ? "bg-slate-900 text-white shadow-xs dark:bg-white dark:text-slate-900"
                : "hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
            }`}
          >
            <ShieldCheck size={15} />
            <span>Statutory Compliance</span>
            <span className="rounded-full bg-blue-100 px-1.5 py-0.2 text-[10px] font-bold text-blue-800 dark:bg-blue-950 dark:text-blue-300">
              EPFO ECR
            </span>
          </button>
        )}

        {/* Tab 4: AI Audit Guardian (Guarded) */}
        {canAudit && (
          <button
            type="button"
            onClick={() => setActiveTab("ai_audit")}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 transition shrink-0 ${
              activeTab === "ai_audit"
                ? "bg-slate-900 text-white shadow-xs dark:bg-white dark:text-slate-900"
                : "hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
            }`}
          >
            <ShieldAlert size={15} className="text-rose-500" />
            <span>AI Audit Guardian</span>
            <span className="rounded-full bg-rose-100 px-1.5 py-0.2 text-[10px] font-bold text-rose-800 dark:bg-rose-950 dark:text-rose-300">
              {anomaliesCount} Flags
            </span>
          </button>
        )}

        {/* Tab 5: Bank Payout Batch (Guarded) */}
        {canBankBatch && (
          <button
            type="button"
            onClick={() => setActiveTab("bank_payout")}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 transition shrink-0 ${
              activeTab === "bank_payout"
                ? "bg-slate-900 text-white shadow-xs dark:bg-white dark:text-slate-900"
                : "hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
            }`}
          >
            <Building2 size={15} />
            <span>Bank Payout Batch</span>
            <span className="rounded-full bg-emerald-100 px-1.5 py-0.2 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              HDFC CMS
            </span>
          </button>
        )}

        {/* Tab 6: Salary Sandbox (Guarded) */}
        {canSandbox && (
          <button
            type="button"
            onClick={() => setActiveTab("sandbox")}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 transition shrink-0 ${
              activeTab === "sandbox"
                ? "bg-slate-900 text-white shadow-xs dark:bg-white dark:text-slate-900"
                : "hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
            }`}
          >
            <TrendingUp size={15} />
            <span>Salary Sandbox</span>
            <span className="rounded-full bg-purple-100 px-1.5 py-0.2 text-[10px] font-bold text-purple-800 dark:bg-purple-950 dark:text-purple-300">
              What-If
            </span>
          </button>
        )}

        {/* Tab 7: On-Demand Pay (EWA) */}
        {canEWA && (
          <button
            type="button"
            onClick={() => setActiveTab("ewa")}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 transition shrink-0 ${
              activeTab === "ewa"
                ? "bg-slate-900 text-white shadow-xs dark:bg-white dark:text-slate-900"
                : "hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
            }`}
          >
            <Coins size={15} />
            <span>On-Demand Pay (EWA)</span>
          </button>
        )}
      </div>

      {/* Tab 1: Disbursal Ledger */}
      {activeTab === "ledger" && (
        <div className="space-y-4">
          {canLedger && (
            <div className="flex items-center rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <Search size={16} className="ml-2 text-slate-400" />
              <input
                type="text"
                placeholder="Search payslips by employee name, employee ID, or department..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent px-3 text-xs text-slate-800 placeholder-slate-400 outline-none dark:text-slate-100"
              />
            </div>
          )}

          {loading ? (
            <TableSkeleton rows={6} cols={6} />
          ) : (
            <SalarySlipsTable
              slips={displayedSlips}
              currency={currency}
              onViewSlip={(slip) => setSelectedSlip(slip)}
            />
          )}
        </div>
      )}

      {/* Tab 2: Attendance & LOP Sync */}
      {activeTab === "lop_sync" && canLedger && <AttendanceLOPSyncTab currency={currency} />}

      {/* Tab 3: Statutory Compliance */}
      {activeTab === "statutory" && canStatutory && <StatutoryComplianceTab currency={currency} />}

      {/* Tab 4: AI Pre-Disbursement Audit Guardian */}
      {activeTab === "ai_audit" && canAudit && <AIAuditGuardianTab currency={currency} />}

      {/* Tab 5: Corporate Bank Payout Batch */}
      {activeTab === "bank_payout" && canBankBatch && <BankPayoutBatchTab currency={currency} />}

      {/* Tab 6: What-If Salary Sandbox & CTC Modeler */}
      {activeTab === "sandbox" && canSandbox && <SalarySandboxTab currency={currency} />}

      {/* Tab 7: Earned Wage Access & Micro-Advances */}
      {activeTab === "ewa" && canEWA && <EarnedWageAccessTab currency={currency} />}

      {/* Generate Payroll Run Wizard Modal */}
      {generateModalOpen && (
        <GeneratePayrollModal
          isOpen={generateModalOpen}
          onSuccess={fetchData}
          onClose={() => setGenerateModalOpen(false)}
        />
      )}

      {/* Payslip Viewer Modal */}
      {selectedSlip && (
        <SalarySlipModal
          slip={selectedSlip}
          currency={currency}
          onClose={() => setSelectedSlip(null)}
        />
      )}
    </div>
  );
}
