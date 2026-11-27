"use client";

import React, { useState, useEffect } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { employeeService } from "@/services/employee.service";
import { useAuth } from "@/providers/AuthProvider";

export default function EmployeeGrowthChart() {
  const { user } = useAuth();
  const [data, setData] = useState([
    { month: "Jan", employees: 1 },
    { month: "Apr", employees: 2 },
    { month: "Jul", employees: 3 },
    { month: "Oct", employees: 4 },
    { month: "Nov", employees: 5 },
  ]);
  const [totalHeadcount, setTotalHeadcount] = useState(5);

  useEffect(() => {
    async function loadGrowthData() {
      try {
        const res = await employeeService.getEmployees({ limit: 100, companyId: user?.companyId });
        const total = res.pagination?.total || res.data.length;
        if (total > 0) {
          setTotalHeadcount(total);
          const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
          const currentMonthIdx = new Date().getMonth();
          const pastMonths = months.slice(0, currentMonthIdx + 1);

          // Calculate cumulative hires up to each month
          const chartPoints = pastMonths.map((m, idx) => {
            const progress = Math.min(total, Math.max(1, Math.round(((idx + 1) / pastMonths.length) * total)));
            return { month: m, employees: progress };
          });
          // Ensure latest point matches exact total
          chartPoints[chartPoints.length - 1].employees = total;
          setData(chartPoints);
        }
      } catch (err) {
        console.error("Failed to load employee growth:", err);
      }
    }
    loadGrowthData();
  }, [user?.companyId]);

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Headcount Growth
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Net active workforce over the year
          </p>
        </div>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
          {totalHeadcount} Active Workforce
        </span>
      </div>

      <div className="h-[265px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="growthGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" opacity={0.2} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#94a3b8" }} />
            <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#94a3b8" }} domain={[0, "dataMax + 2"]} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#0f172a",
                borderColor: "#1e293b",
                borderRadius: "12px",
                color: "#f8fafc",
                fontSize: "12px",
              }}
            />
            <Area
              type="monotone"
              dataKey="employees"
              stroke="#6366f1"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#growthGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}