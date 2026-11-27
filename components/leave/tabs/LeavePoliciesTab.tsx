"use client";

import React, { useState, useEffect } from "react";
import { BookOpen, ShieldCheck, CheckCircle2, Clock, FileText, Info } from "lucide-react";
import { LeavePolicyItem } from "@/types/leave";
import { leaveService } from "@/services/leave.service";
import toast from "react-hot-toast";

export function LeavePoliciesTab() {
  const [policies, setPolicies] = useState<LeavePolicyItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPolicies();
  }, []);

  const loadPolicies = async () => {
    try {
      setLoading(true);
      const data = await leaveService.getLeavePolicies();
      setPolicies(data);
    } catch {
      toast.error("Failed to load statutory leave policies");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="rounded-3xl border border-slate-200/80 bg-gradient-to-r from-blue-50/70 via-indigo-50/40 to-white p-5 shadow-xs dark:border-slate-800 dark:from-blue-950/20 dark:via-indigo-950/20 dark:to-slate-900">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-600/30">
              <BookOpen size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Statutory Leave Entitlements & Corporate Policies
                </h3>
                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800 dark:bg-blue-950/80 dark:text-blue-400">
                  Govt. Compliant FY 2026-27
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Official statutory leave quotas, maternity benefit guidelines, carry-forward
                ceilings, and minimum notice requirements governed under state labor laws.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Policies */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {policies.map((pol) => (
          <div
            key={pol.id}
            className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">{pol.name}</h4>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {pol.statutoryCategory}
                </span>
              </div>

              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-black text-indigo-600 dark:text-indigo-400">
                  {pol.annualQuota}
                </span>
                <span className="text-xs font-bold text-slate-500">Days / Year</span>
              </div>

              <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">{pol.description}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-[11px] text-slate-500">
              <div className="flex justify-between">
                <span>Carry-Forward Limit:</span>
                <strong className="text-slate-800 dark:text-slate-200">
                  {pol.carryForwardLimit > 0 ? `${pol.carryForwardLimit} Days` : "Lapses Dec 31"}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Encashable:</span>
                <strong className={pol.isEncashable ? "text-emerald-600" : "text-slate-400"}>
                  {pol.isEncashable ? "Yes (At Base Rate)" : "No"}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Minimum Notice:</span>
                <strong className="text-slate-800 dark:text-slate-200">
                  {pol.minNoticeDays > 0 ? `${pol.minNoticeDays} Days prior` : "Immediate / Emergency"}
                </strong>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
