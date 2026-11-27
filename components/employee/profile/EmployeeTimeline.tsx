"use client";

import React from "react";
import { Employee } from "@/types/employee";
import { formatDate } from "@/lib/utils";
import { Award, TrendingUp, Briefcase, GraduationCap, Calendar, ArrowRightLeft } from "lucide-react";

export function EmployeeTimeline({ employee }: { employee: Employee }) {
  const events = employee.timeline || [
    {
      id: "time-1",
      title: "Onboarded at Dynamite HRMS",
      description: `Joined as ${employee.designation} in ${employee.department}.`,
      date: employee.dateOfJoining,
      category: "joined",
    },
    {
      id: "time-2",
      title: "Completed Probation Period",
      description: "Confirmed as permanent regular full-time team member.",
      date: "2023-01-15",
      category: "milestone",
    },
    {
      id: "time-3",
      title: "Recognized with Spotlight Award",
      description: "Exceptional ownership in Q3 enterprise deliverable.",
      date: "2024-04-10",
      category: "award",
    },
  ];

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case "award":
        return <Award size={18} className="text-amber-500" />;
      case "promotion":
        return <TrendingUp size={18} className="text-emerald-500" />;
      case "joined":
        return <Briefcase size={18} className="text-indigo-500" />;
      case "branch_transfer":
        return <ArrowRightLeft size={18} className="text-violet-500" />;
      default:
        return <GraduationCap size={18} className="text-blue-500" />;
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Career Journey & Milestones
        </h3>
        <p className="text-xs text-slate-400">
          Historical record of promotions, recognitions, and role evolutions
        </p>
      </div>

      <div className="mt-6 space-y-6">
        {events.map((ev, index) => (
          <div key={ev.id} className="relative flex gap-4">
            {index !== events.length - 1 && (
              <div className="absolute left-[19px] top-9 h-full w-[2px] bg-slate-200 dark:bg-slate-800" />
            )}
            <div className="z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-800">
              {getCategoryIcon(ev.category)}
            </div>
            <div className="flex-1 rounded-2xl border border-slate-100 bg-slate-50/60 p-4 transition hover:bg-slate-50 dark:border-slate-800/80 dark:bg-slate-800/40">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                  {ev.title}
                </h4>
                <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                  <Calendar size={12} />
                  <span>{formatDate(ev.date)}</span>
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                {ev.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
