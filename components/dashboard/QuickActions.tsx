"use client";

import React from "react";
import Link from "next/link";
import { UserPlus, Clock, CalendarPlus, Wallet, FileSpreadsheet } from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { hasManagementAccess } from "@/lib/permissions";
import { sectorFeatureService } from "@/services/sectorFeature.service";
import { companyService } from "@/services/company.service";
import { sectorConfigService } from "@/services/sectorConfig.service";

export interface QuickActionItem {
  title: string;
  subtitle: string;
  href: string;
  icon: any;
  color: string;
  managementOnly: boolean;
}

export function QuickActions() {
  const { user } = useAuth();
  const isPrivileged = hasManagementAccess(user);
  const sectorConfig = sectorConfigService.getUserSectorConfig(user);

  const allActions: QuickActionItem[] = [
    {
      title: "Add Personnel",
      subtitle: "New Onboarding",
      href: "/employee/add",
      icon: UserPlus,
      color: "from-blue-600 to-indigo-600",
      managementOnly: true,
    },
    {
      title: "Mark Attendance",
      subtitle: "Punch In / Logs",
      href: "/attendance",
      icon: Clock,
      color: "from-emerald-600 to-teal-600",
      managementOnly: false,
    },
    {
      title: "Apply Leave",
      subtitle: "Time Off Request",
      href: "/leave",
      icon: CalendarPlus,
      color: "from-amber-500 to-orange-600",
      managementOnly: false,
    },
    {
      title: "Run Payroll",
      subtitle: "Salary Calculation",
      href: "/payroll",
      icon: Wallet,
      color: "from-purple-600 to-violet-600",
      managementOnly: true,
    },
    {
      title: "Export Reports",
      subtitle: "Analytics & PDF",
      href: "/reports",
      icon: FileSpreadsheet,
      color: "from-slate-700 to-slate-900",
      managementOnly: true,
    },
  ];

  const actions = sectorFeatureService.filterQuickActions(
    allActions.filter((a) => !a.managementOnly || isPrivileged),
    sectorConfig.sectorId
  );

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Executive Quick Actions
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Fast-track frequent administrative and operational tasks
        </p>
      </div>

      <div className={`grid gap-3 ${isPrivileged ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" : "grid-cols-2 max-w-md"}`}>
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <Link
              key={act.title}
              href={act.href}
              className="group flex flex-col items-center rounded-xl border border-slate-200/70 bg-slate-50/60 p-3.5 sm:p-4 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-white hover:shadow-sm dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-indigo-600 dark:hover:bg-slate-800"
            >
              <div
                className={`flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-gradient-to-tr ${act.color} text-white shadow-xs transition-transform duration-200 group-hover:scale-105`}
              >
                <Icon size={20} />
              </div>
              <h3 className="mt-2.5 text-xs font-bold text-slate-900 dark:text-white">
                {act.title}
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
                {act.subtitle}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
