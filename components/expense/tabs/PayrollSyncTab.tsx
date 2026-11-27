"use client";

import React, { useState } from "react";
import {
  CreditCard,
  CheckCircle2,
  Send,
  RefreshCw,
  IndianRupee,
  Activity,
  Layers,
  FileCheck,
  Calendar,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { ExpenseClaim } from "@/types/expense";
import { formatCurrency } from "@/lib/utils";
import { UserAvatar } from "@/components/common/UserAvatar";
import toast from "react-hot-toast";

interface PayrollSyncTabProps {
  claims: ExpenseClaim[];
  onSyncPayroll: () => Promise<void>;
  canSettle?: boolean;
}

export function PayrollSyncTab({
  claims,
  onSyncPayroll,
  canSettle = true,
}: PayrollSyncTabProps) {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncHistory, setSyncHistory] = useState<
    Array<{ batchId: string; count: number; total: number; timestamp: string }>
  >([]);

  const approvedClaims = claims.filter((c) => c.status === "approved");
  const settledClaims = claims.filter((c) => c.status === "reimbursed");

  const totalQueuedAmount = approvedClaims.reduce((sum, c) => sum + c.amount, 0);
  const totalSettledAmount = settledClaims.reduce((sum, c) => sum + c.amount, 0);

  const uniqueEmployees = new Set(approvedClaims.map((c) => c.employeeId)).size;

  const handleExecuteSync = async () => {
    if (approvedClaims.length === 0) {
      toast.error("No approved claims available to disburse.");
      return;
    }

    setIsSyncing(true);
    try {
      await onSyncPayroll();
      const newEntry = {
        batchId: `PR-EXP-BATCH-${new Date().toISOString().split("T")[0].replace(/-/g, "")}`,
        count: approvedClaims.length,
        total: totalQueuedAmount,
        timestamp: new Date().toLocaleTimeString(),
      };
      setSyncHistory((prev) => [newEntry, ...prev]);
    } catch {
      toast.error("Failed to execute payroll sync");
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner with 1-Click Sync CTA */}
      <div className="relative overflow-hidden rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 p-6 text-white shadow-xl dark:border-indigo-900/50">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                Active Payroll Disbursal Queue (November 2026 Cycle)
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black">
              {formatCurrency(totalQueuedAmount)} Ready for Bank Disbursal
            </h2>
            <p className="text-xs text-slate-300 max-w-xl">
              1-click push all manager-approved expense vouchers into the active payroll cycle.
              Automatically publishes ledger events to Apache Kafka topic{" "}
              <code className="rounded-md bg-indigo-900/80 px-1.5 py-0.5 font-mono text-[11px] text-indigo-200">
                hrms.expenses.disbursements
              </code>
              .
            </p>
          </div>

          {canSettle && (
            <button
              type="button"
              disabled={isSyncing || approvedClaims.length === 0}
              onClick={handleExecuteSync}
              className="flex items-center justify-center gap-2 rounded-2xl bg-indigo-500 hover:bg-indigo-600 px-6 py-3.5 text-xs font-extrabold text-white shadow-lg shadow-indigo-500/30 transition active:scale-95 disabled:opacity-50 whitespace-nowrap"
            >
              {isSyncing ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  <span>Streaming Disbursals to Kafka...</span>
                </>
              ) : (
                <>
                  <Send size={16} />
                  <span>Push {approvedClaims.length} Claims to Payroll</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Kafka Metadata Strip */}
        <div className="mt-5 border-t border-slate-800/80 pt-4 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400">
          <div className="flex items-center gap-4">
            <span>
              Target Topic: <strong className="text-slate-200">hrms.expenses.disbursements</strong>
            </span>
            <span>
              Queued Vouchers: <strong className="text-slate-200">{approvedClaims.length}</strong>
            </span>
            <span>
              Beneficiaries: <strong className="text-slate-200">{uniqueEmployees} Employees</strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
            <Activity size={13} />
            <span>Kafka Idempotent Producer Ready</span>
          </div>
        </div>
      </div>

      {/* Two Columns: Claims Queued for Payout & Settled Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Approved Claims Queue */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 p-4 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-indigo-600" />
              <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                Claims Waiting for Disbursal ({approvedClaims.length})
              </h3>
            </div>
            <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
              {formatCurrency(totalQueuedAmount)}
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-96 overflow-y-auto">
            {approvedClaims.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                No approved claims waiting for payroll sync.
              </div>
            ) : (
              approvedClaims.map((claim) => (
                <div
                  key={claim.id}
                  className="p-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40 transition"
                >
                  <div className="flex items-center gap-2.5">
                    <UserAvatar name={claim.employeeName} size="sm" shape="circle" />
                    <div>
                      <p className="font-bold text-xs text-slate-900 dark:text-white">
                        {claim.employeeName}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {claim.claimNumber || claim.id} &bull; {claim.merchantName}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-mono font-bold text-xs text-slate-900 dark:text-white block">
                      {formatCurrency(claim.amount)}
                    </span>
                    <span className="text-[10px] text-indigo-600 font-semibold">
                      Approved: {claim.approvedDate}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Settled Claims History */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 p-4 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <FileCheck size={16} className="text-emerald-600" />
              <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                Recently Reimbursed & Settled in Payroll ({settledClaims.length})
              </h3>
            </div>
            <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
              {formatCurrency(totalSettledAmount)}
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-96 overflow-y-auto">
            {settledClaims.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                No claims reimbursed yet.
              </div>
            ) : (
              settledClaims.map((claim) => (
                <div
                  key={claim.id}
                  className="p-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40 transition"
                >
                  <div className="flex items-center gap-2.5">
                    <UserAvatar name={claim.employeeName} size="sm" shape="circle" />
                    <div>
                      <p className="font-bold text-xs text-slate-900 dark:text-white">
                        {claim.employeeName}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {claim.claimNumber || claim.id} &bull; {claim.category}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-mono font-bold text-xs text-slate-900 dark:text-white block">
                      {formatCurrency(claim.amount)}
                    </span>
                    <span className="text-[10px] text-emerald-600 font-semibold">
                      Settled: {claim.reimbursedDate || "Recorded"}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
