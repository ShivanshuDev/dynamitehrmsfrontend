"use client";

import React, { useState, useEffect } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { attendanceService } from "@/services/attendance.service";
import { companyService } from "@/services/company.service";
import { useAuth } from "@/providers/AuthProvider";

export default function AttendanceChart() {
  const { user } = useAuth();
  const [data, setData] = useState([
    { name: "Present", value: 0, color: "#10b981" },
    { name: "Late", value: 0, color: "#f59e0b" },
    { name: "On Leave", value: 0, color: "#6366f1" },
    { name: "Absent", value: 0, color: "#f43f5e" },
  ]);
  const [rate, setRate] = useState(0);

  useEffect(() => {
    async function loadStats() {
      try {
        const isSuperAdmin = user?.role === "super_admin" && user?.accessScope === "all_branches";
        const branchFilter = (!isSuperAdmin || user?.accessScope === "assigned_branch_only") ? user?.branchCompanyId : undefined;
        const targetCompId = companyService.isCurrentSessionHospital(user) ? "comp-hospital-01" : (user?.companyId || "comp-it-01");

        const stats = await attendanceService.getAttendanceStats(targetCompId, branchFilter);
        setData([
          { name: "Present", value: stats.presentToday, color: "#10b981" },
          { name: "Late", value: stats.lateToday, color: "#f59e0b" },
          { name: "On Leave", value: stats.onLeaveToday, color: "#6366f1" },
          { name: "Absent", value: stats.absentToday, color: "#f43f5e" },
        ]);
        setRate(stats.attendanceRate ?? 0);
      } catch (err) {
        console.error("Failed to load attendance chart stats:", err);
      }
    }
    loadStats();
  }, [user]);

  const total = data.reduce((sum, item) => sum + item.value, 0);
  const chartData = total > 0 ? data : [{ name: "No Data", value: 1, color: "#94a3b8" }];

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Today&apos;s Attendance Rate
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Live workforce punch metrics
          </p>
        </div>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
          {rate}% Logged In
        </span>
      </div>

      <div className="h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={3}
            >
              {chartData.map((entry, index) => (
                <Cell key={index} fill={entry.color} stroke="none" />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: "#0f172a",
                borderColor: "#1e293b",
                borderRadius: "12px",
                color: "#f8fafc",
                fontSize: "12px",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {data.map((item) => (
          <div
            key={item.name}
            className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 dark:border-slate-800/60 dark:bg-slate-800/40"
          >
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{item.name}</span>
            </div>
            <p className="mt-1 text-base font-bold text-slate-900 dark:text-white">{item.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}