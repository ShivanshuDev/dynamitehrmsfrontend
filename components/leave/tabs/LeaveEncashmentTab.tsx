"use client";

import React, { useState, useEffect } from "react";
import {
  Coins,
  CheckCircle2,
  Clock,
  ArrowRight,
  TrendingUp,
  CreditCard,
  FileText,
  DollarSign,
} from "lucide-react";
import { LeaveEncashmentRequest } from "@/types/leave";
import { leaveService } from "@/services/leave.service";
import { formatCurrency } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";
import toast from "react-hot-toast";

export function LeaveEncashmentTab() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<LeaveEncashmentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [daysToEncash, setDaysToEncash] = useState<number>(5);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const data = await leaveService.getEncashmentRequests();
      setRequests(data);
    } catch {
      toast.error("Failed to load encashment ledger");
    } finally {
      setLoading(false);
    }
  };

  const handleRequestEncashment = async () => {
    if (!user) return;
    try {
      const newEncash = await leaveService.requestLeaveEncashment(user, daysToEncash);
      setRequests([newEncash, ...requests]);
      toast.success(
        `Encashment request for ${daysToEncash} days (₹${newEncash.totalPayoutAmount.toLocaleString()}) submitted for payroll processing!`
      );
    } catch {
      toast.error("Failed to submit encashment request");
    }
  };

  const earnedBalance = 14;
  const estimatedDailyRate = 10866;
  const estimatedPayout = daysToEncash * estimatedDailyRate;

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="rounded-3xl border border-slate-200/80 bg-gradient-to-r from-emerald-50/70 via-teal-50/40 to-white p-5 shadow-xs dark:border-slate-800 dark:from-emerald-950/20 dark:via-teal-950/20 dark:to-slate-900">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/30">
              <Coins size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Earned Leave Encashment & Annual Settlement Vault
                </h3>
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-400">
                  Direct Bank Settlement
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Convert unutilized Privileged & Earned Leaves (PL) into liquid salary compensation.
                Approved encashments are automatically disbursed with your upcoming monthly payroll run.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Encashment Calculator & Balances */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
            Encashment Payout Calculator
          </h4>

          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/40">
            <div className="flex justify-between text-xs text-slate-500">
              <span>Current Earned Leave Balance:</span>
              <strong className="text-slate-900 dark:text-white">{earnedBalance} Days</strong>
            </div>
            <div className="flex justify-between text-xs text-slate-500 mt-2">
              <span>Per-Day Salary Rate:</span>
              <strong className="text-emerald-600 dark:text-emerald-400">
                {formatCurrency(estimatedDailyRate)} / day
              </strong>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Number of Days to Encash (Max {earnedBalance})
            </label>
            <input
              type="number"
              min={1}
              max={earnedBalance}
              value={daysToEncash}
              onChange={(e) => setDaysToEncash(Math.min(earnedBalance, Math.max(1, Number(e.target.value))))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900/40 dark:bg-emerald-950/20">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Estimated Take-Home Payout
            </span>
            <div className="mt-1 text-2xl font-black text-emerald-600 dark:text-emerald-400">
              {formatCurrency(estimatedPayout)}
            </div>
            <p className="text-[10px] text-slate-500 mt-1">
              Subject to standard income tax withholding under Old/New Regime
            </p>
          </div>

          <button
            type="button"
            onClick={handleRequestEncashment}
            className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 active:scale-95 transition"
          >
            Submit Encashment Application
          </button>
        </div>

        {/* Encashment Requests Ledger */}
        <div className="lg:col-span-7 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between">
          <div>
            <div className="border-b border-slate-100 p-5 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Historical Encashment Applications
              </h4>
              <p className="text-xs text-slate-400">Status of encashed leave settlements</p>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {requests.map((r) => (
                <div key={r.id} className="p-4 px-5 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">{r.employeeName}</div>
                    <div className="text-[11px] text-slate-400">
                      {r.daysToEncash} Days @ ₹{r.dailyRate.toLocaleString()}/day • Applied {r.requestedDate}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-black text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(r.totalPayoutAmount)}
                    </div>
                    <span className="inline-block mt-0.5 rounded-full bg-amber-50 px-2 py-0.2 text-[10px] font-bold text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                      {r.status.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
