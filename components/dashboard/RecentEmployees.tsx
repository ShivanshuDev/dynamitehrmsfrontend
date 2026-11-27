"use client";

import React from "react";
import Link from "next/link";
import { Eye, ChevronRight } from "lucide-react";
import { employeeService } from "@/services/employee.service";
import { Employee } from "@/types/employee";
import { StatusBadge } from "@/components/common/StatusBadge";
import { formatDate } from "@/lib/utils";
import { UserAvatar } from "@/components/common/UserAvatar";

export default function RecentEmployees() {
  const [recent, setRecent] = React.useState<Employee[]>([]);

  React.useEffect(() => {
    async function loadRecent() {
      try {
        let compId: string | undefined;
        if (typeof window !== "undefined") {
          try {
            const raw = localStorage.getItem("currentUser");
            if (raw) compId = JSON.parse(raw).companyId;
          } catch {}
        }
        const res = await employeeService.getEmployees({ limit: 5, companyId: compId });
        setRecent(res.data);
      } catch (err) {
        console.error("Failed to load recent employees:", err);
      }
    }
    loadRecent();
  }, []);

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4 sm:px-6 dark:border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Recent Team Members
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Latest additions to the global workforce
          </p>
        </div>
        <Link
          href="/employee"
          className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
        >
          <span>View Directory</span>
          <ChevronRight size={14} />
        </Link>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {recent.map((employee) => (
          <div
            key={employee.id}
            className="flex items-center justify-between px-6 py-3.5 transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
          >
            <div className="flex items-center gap-3">
              <UserAvatar
                name={employee.name}
                src={employee.avatar}
                size="md"
                className="h-10 w-10 rounded-xl ring-2 ring-indigo-500/10"
              />
              <div>
                <Link
                  href={`/employee/${employee.id}`}
                  className="text-xs font-bold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                >
                  {employee.name}
                </Link>
                <p className="text-[11px] text-slate-400">
                  {employee.designation} • {employee.department}
                </p>
              </div>
            </div>

            <div className="hidden sm:block">
              <span className="text-[11px] text-slate-400">
                Joined {formatDate(employee.dateOfJoining)}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <StatusBadge status={employee.status} />
              <Link
                href={`/employee/${employee.id}`}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
                title="View Profile"
              >
                <Eye size={16} />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}