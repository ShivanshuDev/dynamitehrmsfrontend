"use client";

import React, { useState, useEffect } from "react";
import {
  Clock,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Zap,
  TrendingDown,
  ShieldCheck,
  User,
} from "lucide-react";
import { AttendanceLOPRecord } from "@/types/payroll";
import { payrollService } from "@/services/payroll.service";
import { formatCurrency, CurrencyCode, convertCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

interface AttendanceLOPSyncTabProps {
  currency: CurrencyCode;
}

export function AttendanceLOPSyncTab({ currency }: AttendanceLOPSyncTabProps) {
  const [records, setRecords] = useState<AttendanceLOPRecord[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    try {
      setLoading(true);
      const data = await payrollService.getAttendanceLOPBreakdown();
      setRecords(data);
    } catch {
      toast.error("Failed to load attendance synchronization records");
    } finally {
      setLoading(false);
    }
  };

  const handleSyncNow = async () => {
    try {
      setSyncing(true);
      const updated = await payrollService.syncBiometricAttendanceToPayroll();
      setRecords(updated);
      toast.success("Attendance & LOP synchronized with biometric stream!");
    } catch {
      toast.error("Biometric synchronization failed");
    } finally {
      setSyncing(false);
    }
  };

  const totalWorkingDays = 30;
  const totalLopDays = records.reduce((acc, r) => acc + r.lopDays, 0);
  const totalOvertimeHours = records.reduce((acc, r) => acc + r.overtimeHours, 0);
  const totalLopDeductions = records.reduce((acc, r) => acc + r.lopDeductionAmount, 0);

  return (
    <div className="space-y-6">
      {/* Biometric Stream Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-3xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/70 via-purple-50/50 to-white p-5 shadow-xs dark:border-indigo-900/40 dark:from-indigo-950/30 dark:via-purple-950/20 dark:to-slate-900">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-600/30">
            <Zap size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Biometric Punch & LOP Real-Time Auto-Synchronizer
              </h3>
              <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Kafka Stream Active
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Pulls clock-ins from hardware biometric terminals, face scanners, and approved leave
              tickets to calculate exact Loss of Pay (LOP) and prorated basic salaries.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSyncNow}
          disabled={syncing}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/25 transition hover:bg-indigo-700 active:scale-95 disabled:opacity-50 shrink-0"
        >
          <RefreshCw size={14} className={syncing ? "animate-spin" : ""} />
          <span>{syncing ? "Synchronizing Kafka Stream..." : "Re-Sync Biometrics"}</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Working Days (Cycle)</span>
            <Calendar size={16} />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {totalWorkingDays} Days
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Standard monthly calendar period</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Loss of Pay (LOP) Days</span>
            <AlertTriangle size={16} className="text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-black text-amber-600 dark:text-amber-400">
            {totalLopDays} Days
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Unexcused absences deducted</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total LOP Clawback</span>
            <TrendingDown size={16} className="text-rose-500" />
          </div>
          <div className="mt-2 text-2xl font-black text-rose-600 dark:text-rose-400">
            -{formatCurrency(convertCurrency(totalLopDeductions, currency), currency)}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Prorated salary deduction</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Approved Overtime</span>
            <Clock size={16} className="text-indigo-500" />
          </div>
          <div className="mt-2 text-2xl font-black text-indigo-600 dark:text-indigo-400">
            {totalOvertimeHours} Hours
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Disbursed with 1.5x shift multiplier</p>
        </div>
      </div>

      {/* Detailed Attendance Grid */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Biometric Attendance to Payroll Disbursal Ledger
            </h4>
            <p className="text-xs text-slate-400">
              Auto-proration of base earnings based on terminal biometric punches
            </p>
          </div>
          <span className="text-xs text-slate-400 font-medium">
            {records.length} Employees Synced
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="px-6 py-3.5">Employee & Terminal</th>
                <th className="px-6 py-3.5">Present Days</th>
                <th className="px-6 py-3.5">Approved Leaves</th>
                <th className="px-6 py-3.5">LOP Absences</th>
                <th className="px-6 py-3.5">Overtime</th>
                <th className="px-6 py-3.5">Daily Rate</th>
                <th className="px-6 py-3.5">LOP Deduction</th>
                <th className="px-6 py-3.5">Prorated Gross</th>
                <th className="px-6 py-3.5 text-right">Sync State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {records.map((r) => (
                <tr key={r.employeeId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-100 font-bold text-purple-700 dark:bg-purple-950/60 dark:text-purple-300">
                        {r.employeeName.charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">
                          {r.employeeName}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {r.employeeId} • {r.lastBiometricSync}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">
                    {r.presentDays} / {r.totalWorkingDays}
                  </td>
                  <td className="px-6 py-4 text-emerald-600 dark:text-emerald-400 font-semibold">
                    {r.approvedLeaves} Days (Paid)
                  </td>
                  <td className="px-6 py-4">
                    {r.lopDays > 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-xs font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-400">
                        <AlertTriangle size={12} />
                        {r.lopDays} Day (Unpaid)
                      </span>
                    ) : (
                      <span className="text-slate-400">0 Days</span>
                    )}
                  </td>
                  <td className="px-6 py-4 font-semibold text-indigo-600 dark:text-indigo-400">
                    +{r.overtimeHours} hrs
                  </td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                    {formatCurrency(convertCurrency(r.perDayRate, currency), currency)}/day
                  </td>
                  <td className="px-6 py-4">
                    {r.lopDeductionAmount > 0 ? (
                      <span className="font-bold text-rose-600 dark:text-rose-400">
                        -{formatCurrency(convertCurrency(r.lopDeductionAmount, currency), currency)}
                      </span>
                    ) : (
                      <span className="text-slate-400">₹0</span>
                    )}
                  </td>
                  <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                    {formatCurrency(convertCurrency(r.calculatedGross, currency), currency)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {r.syncStatus === "synchronized" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                        <CheckCircle2 size={12} />
                        Synced
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-400">
                        <AlertTriangle size={12} />
                        Flagged
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
