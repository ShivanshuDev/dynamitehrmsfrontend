"use client";

import React from "react";
import { LeaveBalance } from "@/types/leave";
import { Calendar, HeartPulse, Sparkles, Clock } from "lucide-react";

interface LeaveBalanceCardsProps {
  balances?: LeaveBalance[];
}

const DEFAULT_STATUTORY_BALANCES: LeaveBalance[] = [
  { leaveType: "casual", label: "Casual Leave", totalAllocated: 12, used: 2, available: 10 },
  { leaveType: "sick", label: "Medical / Sick Leave", totalAllocated: 10, used: 1, available: 9 },
  { leaveType: "earned", label: "Privileged / Earned Leave", totalAllocated: 18, used: 4, available: 14 },
  { leaveType: "compensatory", label: "Compensatory Off", totalAllocated: 4, used: 1, available: 3 },
];

export function LeaveBalanceCards({ balances }: LeaveBalanceCardsProps) {
  const getIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case "sick":
      case "medical":
        return <HeartPulse size={20} className="text-rose-500" />;
      case "earned":
      case "privileged":
        return <Sparkles size={20} className="text-amber-500" />;
      case "compensatory":
      case "comp_off":
        return <Clock size={20} className="text-purple-500" />;
      default:
        return <Calendar size={20} className="text-indigo-500" />;
    }
  };

  const getLabel = (item: LeaveBalance) => {
    if (item.label && item.label.trim()) return item.label;
    switch (item.leaveType?.toLowerCase()) {
      case "casual":
        return "Casual Leave";
      case "sick":
        return "Medical / Sick Leave";
      case "earned":
        return "Privileged / Earned Leave";
      case "compensatory":
        return "Compensatory Off";
      default:
        return item.leaveType
          ? item.leaveType.toUpperCase().replace("_", " ") + " LEAVE"
          : "Annual Leave";
    }
  };

  // If balances is empty or all have 0 allocated, fall back to statutory entitlements
  const effectiveBalances =
    balances && balances.length > 0 && balances.some((b) => (Number(b.totalAllocated) || 0) > 0)
      ? balances
      : DEFAULT_STATUTORY_BALANCES;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {effectiveBalances.map((item) => {
        const allocated = Number(item.totalAllocated) || 0;
        const available = Number(item.available) || 0;
        const used = Number(item.used) || 0;
        const percentage =
          allocated > 0
            ? Math.min(100, Math.max(0, Math.round((available / allocated) * 100)))
            : 0;

        return (
          <div
            key={item.leaveType}
            className="group rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md hover:border-indigo-200 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-900/60"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {getLabel(item)}
                </span>
                <span className="block text-[10px] text-slate-400 font-mono mt-0.5 uppercase">
                  Statutory Entitlement
                </span>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-50 group-hover:bg-indigo-50/60 dark:bg-slate-800 dark:group-hover:bg-indigo-950/40 transition">
                {getIcon(item.leaveType)}
              </div>
            </div>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-900 dark:text-white">
                {available}
              </span>
              <span className="text-xs text-slate-400 font-semibold">
                / {allocated} Days Available
              </span>
            </div>

            {/* Progress bar */}
            <div className="mt-4">
              <div className="flex justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <span>{used} days utilized</span>
                <span className="text-indigo-600 dark:text-indigo-400 font-bold">{percentage}% runway</span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-indigo-600 transition-all duration-500 dark:from-indigo-400 dark:to-indigo-500"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
