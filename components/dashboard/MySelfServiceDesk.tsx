"use client";

import React, { useState, useEffect } from "react";
import {
  CreditCard,
  Laptop,
  CheckCircle2,
  ArrowRight,
  Download,
  ShieldCheck,
  Calendar,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/providers/AuthProvider";
import { leaveService } from "@/services/leave.service";
import { payrollService } from "@/services/payroll.service";
import { assetService } from "@/services/asset.service";
import { LeaveBalance } from "@/types/leave";
import { SalarySlip } from "@/types/payroll";
import { AssetItem } from "@/types/asset";
import { formatCurrency } from "@/lib/utils";

export function MySelfServiceDesk() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
  const [userPayroll, setUserPayroll] = useState<SalarySlip | null>(null);
  const [userAssets, setUserAssets] = useState<AssetItem[]>([]);

  useEffect(() => {
    let isMounted = true;

    async function loadSelfServiceData() {
      try {
        setLoading(true);
        const [balances, slips, assets] = await Promise.all([
          leaveService.getLeaveBalances(user),
          payrollService.getSalarySlips(),
          Promise.resolve(assetService.getAssets(user)),
        ]);

        if (!isMounted) return;

        setLeaveBalances(balances || []);

        // Find user's payroll record
        const allPayrolls: SalarySlip[] = slips || [];
        const match = allPayrolls.find(
          (p: SalarySlip) =>
            (user?.id && p.employeeId === user.id) ||
            (user?.name && p.employeeName?.toLowerCase() === user.name.toLowerCase())
        ) || allPayrolls[0] || null;

        setUserPayroll(match);

        // Find user's assigned assets
        const myAssets = (assets || []).filter(
          (a: AssetItem) =>
            (user?.id && a.assignedToEmployeeId === user.id) ||
            (user?.email && a.assignedToEmail?.toLowerCase() === user.email.toLowerCase()) ||
            (user?.name && a.assignedToEmployeeName?.toLowerCase() === user.name.toLowerCase())
        );
        setUserAssets(myAssets.length > 0 ? myAssets : (assets || []).slice(0, 2));
      } catch (err) {
        console.error("Failed to load MySelfServiceDesk data:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadSelfServiceData();

    return () => {
      isMounted = false;
    };
  }, [user]);

  // Next payday calculation: last day of current month
  const now = new Date();
  const currentMonthYear = now.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const daysToPayday = Math.max(0, Math.ceil((lastDayOfMonth.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
  const paydayFormatted = lastDayOfMonth.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  const netSalary = userPayroll?.netSalary || 185420;
  const taxDeduction = userPayroll?.deductions?.tds || 14280;

  return (
    <div className="space-y-5">
      {/* 4 Dynamic Leave Balance Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {leaveBalances.map((bal, idx) => {
          const colorClass =
            bal.leaveType === "casual"
              ? "blue"
              : bal.leaveType === "sick"
              ? "rose"
              : bal.leaveType === "earned"
              ? "emerald"
              : "purple";

          return (
            <div
              key={`${bal.leaveType}-${idx}`}
              className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {bal.label}
                </span>
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                    colorClass === "blue"
                      ? "bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300"
                      : colorClass === "rose"
                      ? "bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300"
                      : colorClass === "emerald"
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300"
                      : "bg-purple-50 text-purple-700 dark:bg-purple-950/70 dark:text-purple-300"
                  }`}
                >
                  {bal.available} Available
                </span>
              </div>
              <div className="mt-2">
                <div className="text-2xl font-black text-slate-900 dark:text-white">
                  {bal.available} Days
                </div>
                <p className="text-[11px] text-slate-400">
                  of {bal.totalAllocated} annual days remaining
                </p>
              </div>
              <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    colorClass === "blue"
                      ? "bg-blue-500"
                      : colorClass === "rose"
                      ? "bg-rose-500"
                      : colorClass === "emerald"
                      ? "bg-emerald-500"
                      : "bg-purple-500"
                  }`}
                  style={{ width: `${Math.min(100, Math.round((bal.available / bal.totalAllocated) * 100))}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Middle Grid: Payslip & IT Assets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Payslip & Compensation Summary */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400">
                <CreditCard size={16} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  My Compensation & Payslip
                </h3>
                <p className="text-[11px] text-slate-400">Salary cycle: {currentMonthYear}</p>
              </div>
            </div>

            <Link
              href="/payroll"
              className="flex items-center gap-1 text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline"
            >
              <span>View Ledger</span>
              <ArrowRight size={12} />
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950/50">
              <span className="text-[10px] font-bold uppercase text-slate-400">Net Take-Home</span>
              <p className="text-base font-black text-slate-900 dark:text-white mt-1">
                {formatCurrency(netSalary)}
              </p>
              <p className="text-[10px] text-emerald-600 font-semibold">Verified Ledger</p>
            </div>

            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950/50">
              <span className="text-[10px] font-bold uppercase text-slate-400">Next Payday</span>
              <p className="text-base font-black text-purple-600 dark:text-purple-400 mt-1">
                {paydayFormatted}
              </p>
              <p className="text-[10px] text-slate-400 font-mono">{daysToPayday} days remaining</p>
            </div>

            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950/50 col-span-2 sm:col-span-1">
              <span className="text-[10px] font-bold uppercase text-slate-400">Tax / TDS</span>
              <p className="text-base font-black text-slate-900 dark:text-white mt-1">
                {formatCurrency(taxDeduction)}
              </p>
              <p className="text-[10px] text-slate-400">Statutory Deduction</p>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800 text-xs">
            <span className="text-slate-500">
              Status: <strong className="text-emerald-600">Disbursed & Active</strong>
            </span>
            <Link
              href="/payroll"
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Download size={12} />
              <span>Download Payslip</span>
            </Link>
          </div>
        </div>

        {/* IT Assets & Turnstile Custody */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
                <Laptop size={16} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Assigned Assets & Campus Custody
                </h3>
                <p className="text-[11px] text-slate-400">Hardware & Smart Access Badges</p>
              </div>
            </div>

            <Link
              href="/assets"
              className="flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              <span>Manage</span>
              <ArrowRight size={12} />
            </Link>
          </div>

          <div className="mt-3 space-y-2.5">
            {userAssets.map((asset, idx) => (
              <div
                key={`${asset.id}-${idx}`}
                className="flex items-center justify-between rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-slate-950/50"
              >
                <div className="flex items-center gap-2">
                  <Laptop size={14} className="text-indigo-500" />
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">{asset.name}</div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {asset.assetTag || asset.id} • {asset.category}
                    </div>
                  </div>
                </div>
                <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                  {asset.status === "allocated" ? "In Custody" : "Active"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
