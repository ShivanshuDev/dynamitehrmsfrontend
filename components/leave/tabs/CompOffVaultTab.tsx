"use client";

import React, { useState, useEffect } from "react";
import {
  Clock,
  Plus,
  CheckCircle2,
  Calendar,
  AlertCircle,
  Coins,
  ShieldCheck,
  User,
} from "lucide-react";
import { CompOffRecord } from "@/types/leave";
import { leaveService } from "@/services/leave.service";
import toast from "react-hot-toast";

export function CompOffVaultTab() {
  const [records, setRecords] = useState<CompOffRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    try {
      setLoading(true);
      const data = await leaveService.getCompOffRecords();
      setRecords(data);
    } catch {
      toast.error("Failed to load compensatory off ledger");
    } finally {
      setLoading(false);
    }
  };

  const handleClaim = async (id: string) => {
    try {
      const updated = await leaveService.claimCompOff(id);
      setRecords(updated);
      toast.success("Compensatory Off credit claimed for upcoming leave!");
    } catch {
      toast.error("Failed to claim credit");
    }
  };

  const availableCredits = records
    .filter((r) => r.status === "available")
    .reduce((acc, r) => acc + r.creditsGranted, 0);

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="rounded-3xl border border-slate-200/80 bg-gradient-to-r from-amber-50/70 via-orange-50/40 to-white p-5 shadow-xs dark:border-slate-800 dark:from-amber-950/20 dark:via-orange-950/20 dark:to-slate-900">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-600 text-white shadow-md shadow-amber-600/30">
              <Clock size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Compensatory Off (Comp-Off) Credit Vault
                </h3>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950/80 dark:text-amber-400">
                  Overtime & Weekend Credits
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Log authorized weekend duties, emergency on-call shifts, and public holiday work to earn
                100% paid compensatory leave credits with 90-day validity runway.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-white p-3 px-5 text-right dark:border-amber-900/60 dark:bg-slate-800">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Active Unclaimed Credits
            </span>
            <div className="text-2xl font-black text-amber-600 dark:text-amber-400">
              {availableCredits} Days
            </div>
          </div>
        </div>
      </div>

      {/* Roster Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Authorized Comp-Off Allocation Ledger
            </h4>
            <p className="text-xs text-slate-400">Audit trail of weekend shifts and credit authorizations</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="px-6 py-3.5">Employee</th>
                <th className="px-6 py-3.5">Shift Duty / Reason</th>
                <th className="px-6 py-3.5">Date Worked</th>
                <th className="px-6 py-3.5">Hours</th>
                <th className="px-6 py-3.5">Credits</th>
                <th className="px-6 py-3.5">Valid Until</th>
                <th className="px-6 py-3.5 text-right">Status / Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {records.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-900 dark:text-white">{r.employeeName}</div>
                    <div className="text-[11px] text-slate-400 font-mono">{r.employeeId}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">{r.shiftName}</div>
                    <div className="text-[11px] text-slate-400">{r.reason}</div>
                  </td>
                  <td className="px-6 py-4 text-slate-700 dark:text-slate-300 font-medium">
                    {r.workedDate}
                  </td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{r.hoursWorked} hrs</td>
                  <td className="px-6 py-4 font-black text-amber-600 dark:text-amber-400">
                    +{r.creditsGranted} Day
                  </td>
                  <td className="px-6 py-4 text-slate-500 text-[11px]">{r.validUntil}</td>
                  <td className="px-6 py-4 text-right">
                    {r.status === "available" ? (
                      <button
                        type="button"
                        onClick={() => handleClaim(r.id)}
                        className="rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-bold text-white shadow-2xs hover:bg-amber-700"
                      >
                        Claim Credit
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                        <CheckCircle2 size={12} /> Claimed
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
