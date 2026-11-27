"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  UserCheck,
  UserX,
  FileText,
  ShieldCheck,
} from "lucide-react";
import { employeeService } from "@/services/employee.service";
import { departmentService } from "@/services/department.service";
import { offerService } from "@/services/offer.service";

interface EmployeeStatsProps {
  total?: number;
  active?: number;
  onLeave?: number;
  departments?: number;
  companyId?: string;
  onSwitchToOffers?: () => void;
}

export default function EmployeeStats({
  total,
  active,
  onLeave,
  departments,
  companyId,
  onSwitchToOffers,
}: EmployeeStatsProps = {}) {
  const [counts, setCounts] = useState({
    total: total ?? 0,
    active: active ?? 0,
    onLeave: onLeave ?? 0,
    departments: departments ?? 0,
    pendingOffers: 0,
  });

  useEffect(() => {
    async function loadStats() {
      try {
        let compId = companyId;
        if (!compId && typeof window !== "undefined") {
          try {
            const raw = localStorage.getItem("currentUser");
            if (raw) {
              const u = JSON.parse(raw);
              compId = u.companyId;
            }
          } catch {}
        }

        const [statsRes, deptRes, offerRes] = await Promise.all([
          employeeService.getEmployeeStats(compId),
          departmentService.getDepartments(compId),
          offerService.getOffers({ status: "pending", companyId: compId }),
        ]);
        setCounts({
          total: statsRes.total,
          active: statsRes.active,
          onLeave: statsRes.onLeave,
          departments: deptRes.length,
          pendingOffers: offerRes.total || (offerRes.pendingCount ?? 0),
        });
      } catch (err) {
        console.error("Failed to load employee stats:", err);
      }
    }
    if (total === undefined) {
      loadStats();
    } else {
      setCounts((prev) => ({
        ...prev,
        total: total ?? prev.total,
        active: active ?? prev.active,
        onLeave: onLeave ?? prev.onLeave,
        departments: departments ?? prev.departments,
      }));
    }

    const handleUpdate = () => {
      loadStats();
    };
    if (typeof window !== "undefined") {
      window.addEventListener("app:db-updated", handleUpdate);
      return () => window.removeEventListener("app:db-updated", handleUpdate);
    }
  }, [total, active, onLeave, departments, companyId]);

  const stats = [
    {
      title: "Total Onboarded",
      value: counts.total.toString(),
      change: "Onboarded Workforce",
      subtext: "Strictly in directory",
      icon: Users,
      color: "from-blue-500 to-indigo-600",
      badgeColor: "bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
    },
    {
      title: "Active Employees",
      value: counts.active.toString(),
      change: "Currently Active",
      subtext: "On duty roster",
      icon: UserCheck,
      color: "from-emerald-500 to-teal-600",
      badgeColor: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400",
    },
    {
      title: "On Leave",
      value: counts.onLeave.toString(),
      change: "Approved Leaves",
      subtext: "Scheduled leave",
      icon: UserX,
      color: "from-orange-500 to-red-500",
      badgeColor: "bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-400",
    },
    {
      title: "Pre-Hire Offers",
      value: counts.pendingOffers.toString(),
      change: "Offers Section Only",
      subtext: "Excluded from headcount",
      icon: FileText,
      color: "from-amber-500 to-orange-500",
      badgeColor: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
      isOffer: true,
    },
  ];

  return (
    <div className="space-y-4 mb-8">
      {/* Integrity banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50/80 via-white to-indigo-50/40 px-4 py-3 text-xs text-slate-700 shadow-sm dark:border-indigo-900/40 dark:from-indigo-950/40 dark:via-slate-900 dark:to-indigo-950/20 dark:text-slate-300">
        <div className="flex items-center gap-2">
          <ShieldCheck size={17} className="text-indigo-600 shrink-0 dark:text-indigo-400" />
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            Headcount Policy Enforcement:
          </span>
          <span>
            Only onboarded employees are counted in Total Employees & Directory metrics. Candidates with issued offer letters remain exclusively in the Pre-Hire Offers section until onboarding is completed.
          </span>
        </div>
        {counts.pendingOffers > 0 && onSwitchToOffers && (
          <button
            type="button"
            onClick={onSwitchToOffers}
            className="inline-flex items-center gap-1 shrink-0 rounded-xl bg-amber-500/10 px-2.5 py-1 text-[11px] font-bold text-amber-700 hover:bg-amber-500/20 dark:bg-amber-400/10 dark:text-amber-300 transition"
          >
            <span>{counts.pendingOffers} Pending Pre-Hires</span>
            <span>&rarr;</span>
          </button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {item.title}
                  </p>

                  <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {item.value}
                  </h2>

                  <div className="mt-2 flex flex-col gap-0.5">
                    <span className={`inline-block w-fit rounded-full px-2.5 py-0.5 text-[10px] font-bold ${item.badgeColor}`}>
                      {item.change}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {item.subtext}
                    </span>
                  </div>
                </div>

                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-r ${item.color} text-white shadow-md shadow-indigo-500/10`}
                >
                  <Icon size={26} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}