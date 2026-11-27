"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar,
  AlertTriangle,
  Users,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  Info,
} from "lucide-react";
import { TeamAbsenceDay } from "@/types/leave";
import { leaveService } from "@/services/leave.service";
import toast from "react-hot-toast";

export function LeaveCalendarTab() {
  const [days, setDays] = useState<TeamAbsenceDay[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCalendar();
  }, []);

  const loadCalendar = async () => {
    try {
      setLoading(true);
      const data = await leaveService.getTeamAbsenceCalendar();
      setDays(data);
    } catch {
      toast.error("Failed to load team absence calendar");
    } finally {
      setLoading(false);
    }
  };

  const criticalCollisions = days.filter((d) => d.collisionLevel === "critical");

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="rounded-3xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/70 via-purple-50/40 to-white p-5 shadow-xs dark:border-indigo-950/40 dark:from-indigo-950/20 dark:via-purple-950/20 dark:to-slate-900">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-600/30">
              <Calendar size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Out-of-Office Visual Planner & Absence Collision Heatmap
                </h3>
                <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-800 dark:bg-indigo-950/80 dark:text-indigo-400">
                  Staffing Shield
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Visualizes team overlap schedules to prevent project delivery bottlenecks and key-person
                absence collisions before leaves are approved.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Collision Alert Banner (If collisions detected) */}
      {criticalCollisions.length > 0 && (
        <div className="rounded-2xl border border-rose-200/90 bg-rose-50/80 p-4 shadow-2xs dark:border-rose-900/40 dark:bg-rose-950/30">
          <div className="flex items-start gap-3">
            <ShieldAlert size={18} className="text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-rose-900 dark:text-rose-200">
                Critical Absence Collision Warning Detected!
              </h4>
              <p className="mt-0.5 text-xs text-rose-700 dark:text-rose-300">
                On <strong>Friday, Dec 5, 2026</strong>, multiple core engineers (Shivanshu Mishra &
                Priya Patel in Engineering & Architecture) have scheduled time-off simultaneously.
                Review sprint delivery runway before final sign-off.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Calendar Timeline Grid */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              December 2026 Team Absence Timeline
            </h4>
            <p className="text-xs text-slate-400">Daily breakdown of scheduled absences</p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {days.map((d) => (
            <div
              key={d.date}
              className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 px-6 transition ${
                d.collisionLevel === "critical"
                  ? "bg-rose-50/40 dark:bg-rose-950/20"
                  : "hover:bg-slate-50/60 dark:hover:bg-slate-800/30"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 flex-col items-center justify-center rounded-xl font-bold text-xs ${
                    d.collisionLevel === "critical"
                      ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                      : "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                  }`}
                >
                  <span className="text-[10px] uppercase font-bold">{d.dayOfWeek}</span>
                  <span className="text-sm font-black">{d.date.split("-")[2]}</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {d.date}
                    </span>
                    {d.collisionLevel === "critical" && (
                      <span className="flex items-center gap-1 rounded-md bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                        <AlertTriangle size={11} />
                        Collision Alert (2+ in Dept)
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {d.absentEmployees.length} Team Member{d.absentEmployees.length > 1 ? "s" : ""}{" "}
                    Scheduled Out
                  </span>
                </div>
              </div>

              {/* Absent Staff Badges */}
              <div className="flex flex-wrap items-center gap-2">
                {d.absentEmployees.map((emp) => (
                  <div
                    key={emp.employeeId}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 px-3 text-xs shadow-2xs dark:border-slate-800 dark:bg-slate-800"
                  >
                    <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-purple-100 font-bold text-purple-700 text-[10px] dark:bg-purple-950 dark:text-purple-300">
                      {emp.employeeName.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">
                        {emp.employeeName}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {emp.department} •{" "}
                        <span className="capitalize font-semibold text-indigo-600 dark:text-indigo-400">
                          {emp.leaveType}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
