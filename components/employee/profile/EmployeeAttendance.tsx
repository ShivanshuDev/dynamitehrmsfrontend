"use client";

import React, { useState, useEffect } from "react";
import { Employee } from "@/types/employee";
import { AttendanceRecord } from "@/types/attendance";
import { attendanceService } from "@/services/attendance.service";
import { StatusBadge } from "@/components/common/StatusBadge";

export function EmployeeAttendance({ employee }: { employee: Employee }) {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);

  useEffect(() => {
    attendanceService
      .getAttendanceLogs({ search: employee.employeeId })
      .then((logs) => setRecords(logs.slice(0, 5)))
      .catch(() => {});
  }, [employee.employeeId]);

  return (
    <div className="space-y-6">
      {/* Attendance Stats Strip */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs text-slate-400">Total Working Days</span>
          <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">22</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs text-slate-400">Days Present</span>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">21</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs text-slate-400">Late Punches</span>
          <p className="mt-1 text-2xl font-extrabold text-amber-500">1</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs text-slate-400">Avg Working Hours</span>
          <p className="mt-1 text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">8.4 hrs</p>
        </div>
      </div>

      {/* Attendance Log Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Recent Attendance Punches
          </h3>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
            <tr>
              <th className="px-6 py-3">Date</th>
              <th className="px-6 py-3">Check In</th>
              <th className="px-6 py-3">Check Out</th>
              <th className="px-6 py-3">Total Hours</th>
              <th className="px-6 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {records.map((rec) => (
              <tr key={rec.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <td className="px-6 py-3 font-semibold text-slate-800 dark:text-slate-200">{rec.date}</td>
                <td className="px-6 py-3 text-slate-600 dark:text-slate-400">{rec.checkIn}</td>
                <td className="px-6 py-3 text-slate-600 dark:text-slate-400">{rec.checkOut || "06:15 PM"}</td>
                <td className="px-6 py-3 font-mono font-medium text-slate-900 dark:text-slate-100">{rec.workingHours || 8.2} hrs</td>
                <td className="px-6 py-3">
                  <StatusBadge status={rec.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
