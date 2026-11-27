"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";
import { departmentService } from "@/services/department.service";

const DEPT_COLORS = ["#6366f1", "#8b5cf6", "#ec4899", "#10b981", "#f59e0b", "#06b6d4", "#3b82f6"];

export default function DepartmentDistributionChart() {
  const [data, setData] = React.useState<Array<{ name: string; fullName: string; code: string; headcount: number }>>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    async function loadDepts() {
      setLoading(true);
      try {
        let compId: string | undefined;
        if (typeof window !== "undefined") {
          try {
            const raw = localStorage.getItem("currentUser");
            if (raw) compId = JSON.parse(raw).companyId;
          } catch {}
        }
        const depts = await departmentService.getDepartments(compId);
        setData(
          depts.map((d) => {
            let cleanName = d.name || "Dept";
            if (cleanName.includes("Emergency")) cleanName = "Emergency";
            else if (cleanName.includes("Surgery")) cleanName = "Surgery";
            else if (cleanName.includes("Nursing")) cleanName = "Nursing";
            else if (cleanName.includes("Intensive") || cleanName.includes("ICU")) cleanName = "ICU";
            else if (cleanName.includes("Cardiology")) cleanName = "Cardiology";
            else if (cleanName.includes("Pharmacy")) cleanName = "Pharmacy";
            else if (cleanName.includes("Pathology")) cleanName = "Pathology";
            else if (cleanName.includes("Engineering")) cleanName = "Engineering";
            else if (cleanName.includes("Operations")) cleanName = "Operations";
            else if (cleanName.includes("Executive") || cleanName.includes("Board")) cleanName = "Executive";
            else if (cleanName.includes("Human") || cleanName.includes("People")) cleanName = "HR & Culture";
            else if (cleanName.includes("Finance") || cleanName.includes("Payroll")) cleanName = "Finance";
            else if (cleanName.includes("Design") || cleanName.includes("Experience")) cleanName = "Design";
            else if (cleanName.includes("Growth") || cleanName.includes("Marketing")) cleanName = "Growth";
            else if (cleanName.length > 14) cleanName = cleanName.slice(0, 12) + "…";

            return {
              name: cleanName,
              fullName: d.name,
              code: d.code,
              headcount: d.employeeCount,
            };
          })
        );
      } catch (err) {
        console.error("Failed to load department distribution:", err);
      } finally {
        setLoading(false);
      }
    }
    loadDepts();
  }, []);

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Department Allocation
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Headcount distribution across global business units
          </p>
        </div>
        <span className="text-xs font-semibold text-slate-400">
          {data.length} Departments
        </span>
      </div>

      {loading ? (
        <div className="h-[280px] w-full flex items-end gap-4 pt-6">
          {[40, 65, 80, 50, 70, 45].map((h, i) => (
            <div key={i} className="flex-1 flex flex-col justify-end h-full">
              <div
                className="w-full bg-slate-200 dark:bg-slate-800 rounded-t-xl animate-pulse"
                style={{ height: `${h}%` }}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" opacity={0.2} />
              <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#94a3b8", fontWeight: 600 }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#94a3b8" }} allowDecimals={false} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const item = payload[0].payload;
                    return (
                      <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-xs text-white shadow-xl">
                        <p className="font-bold text-slate-100">{item.fullName}</p>
                        <p className="font-mono text-[10px] text-slate-400">Code: {item.code}</p>
                        <p className="mt-1 font-bold text-indigo-400">{item.headcount} Team Members</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="headcount" radius={[8, 8, 0, 0]}>
                {data.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={DEPT_COLORS[index % DEPT_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
