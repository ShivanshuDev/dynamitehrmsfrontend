"use client";

import React, { useState } from "react";
import { Search, Download, Calendar, Users, IndianRupee, Clock, CheckCircle2 } from "lucide-react";
import { ReportCategory } from "@/types/report";
import { exportToCSV } from "@/lib/exportUtils";
import { EmptyState } from "@/components/common/EmptyState";
import toast from "react-hot-toast";

interface OperationalReportsTabProps {
  category: ReportCategory;
  onSelectCategory: (cat: ReportCategory) => void;
  tableData: Record<string, unknown>[];
  loading?: boolean;
}

const CATEGORIES: { id: ReportCategory; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { id: "attendance_monthly", label: "Monthly Attendance Sheet", icon: Clock },
  { id: "payroll_summary", label: "Department Payroll Costs", icon: IndianRupee },
  { id: "employee_headcount", label: "Headcount & Turnover Analysis", icon: Users },
  { id: "leave_utilization", label: "Leave Utilization & Accruals", icon: Calendar },
];

export function OperationalReportsTab({
  category,
  onSelectCategory,
  tableData,
  loading = false,
}: OperationalReportsTabProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const formatColumnHeader = (col: string): string => {
    return col
      .replace(/([A-Z])/g, " $1")
      .replace(/_/g, " ")
      .replace(/^./, (str) => str.toUpperCase())
      .trim();
  };

  const renderCellValue = (key: string, val: unknown) => {
    if (val === null || val === undefined) return <span className="text-slate-400">-</span>;

    const lowerKey = key.toLowerCase();
    const strVal = String(val);

    // 1. Check if value is epoch millisecond timestamp (number or string representation of 13 digits)
    const numVal = Number(val);
    const isTimestamp =
      !isNaN(numVal) &&
      numVal > 1000000000000 &&
      numVal < 2500000000000 &&
      (typeof val === "number" || /^\d{13}$/.test(strVal));

    if (isTimestamp || lowerKey.includes("timestamp")) {
      const d = new Date(numVal);
      if (!isNaN(d.getTime())) {
        if (lowerKey.includes("checkin") || lowerKey.includes("checkout") || lowerKey.includes("time")) {
          return (
            <span className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
              {d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}
            </span>
          );
        }
        return (
          <span className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
            {d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
          </span>
        );
      }
    }

    // 2. Formatted checkin / checkout strings like "09:12 AM"
    if (lowerKey.includes("checkin") || lowerKey.includes("checkout")) {
      return (
        <span className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
          {strVal}
        </span>
      );
    }

    // 3. Status Badge
    if (lowerKey === "status" || lowerKey === "attendancestatus") {
      const s = strVal.toLowerCase();
      let colorClass = "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
      if (s === "present" || s === "active") {
        colorClass = "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900";
      } else if (s === "late") {
        colorClass = "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900";
      } else if (s === "leave" || s === "absent") {
        colorClass = "bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900";
      } else if (s === "half_day") {
        colorClass = "bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-900";
      }
      return (
        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${colorClass}`}>
          {strVal.replace(/_/g, " ")}
        </span>
      );
    }

    // 4. Monetary currency values
    if (
      lowerKey.includes("salary") ||
      lowerKey.includes("cost") ||
      lowerKey.includes("budget") ||
      lowerKey.includes("amount") ||
      lowerKey.includes("gross") ||
      lowerKey.includes("net") ||
      lowerKey.includes("pf") ||
      lowerKey.includes("tax") ||
      lowerKey.includes("payable") ||
      lowerKey.includes("ctc")
    ) {
      if (!isNaN(numVal) && typeof val === "number") {
        return (
          <span className="font-mono font-bold text-slate-900 dark:text-white">
            ₹{numVal.toLocaleString("en-IN")}
          </span>
        );
      }
    }

    // 5. ID formatting
    if (lowerKey.includes("id") || lowerKey === "code") {
      return (
        <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
          {strVal}
        </span>
      );
    }

    return strVal;
  };

  const handleExport = () => {
    exportToCSV(`hrms_${category}_report`, tableData);
    toast.success("Operational ledger exported to CSV!");
  };

  const filtered = tableData.filter((row) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return Object.values(row).some((val) => String(val).toLowerCase().includes(q));
  });

  return (
    <div className="space-y-5">
      {/* Category selector pills */}
      <div className="flex overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex gap-1.5 min-w-max">
          {CATEGORIES.map((c) => {
            const Icon = c.icon;
            const isSelected = category === c.id;

            return (
              <button
                key={c.id}
                onClick={() => onSelectCategory(c.id)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition whitespace-nowrap ${
                  isSelected
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                <Icon size={14} />
                <span>{c.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Data Preview: {CATEGORIES.find((c) => c.id === category)?.label}
            </h3>
            <p className="text-xs text-slate-400">Live operational ledger synced from system database</p>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative w-56">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Filter records..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <button
              type="button"
              onClick={handleExport}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200 transition"
            >
              <Download size={13} />
              <span>Export CSV</span>
            </button>

            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400 shrink-0">
              {filtered.length} Rows
            </span>
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  {Object.keys(filtered[0]).map((col) => (
                    <th key={col} className="px-5 py-3">
                      {formatColumnHeader(col)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                    {Object.keys(row).map((col) => (
                      <td key={col} className="px-5 py-3 font-medium text-slate-800 dark:text-slate-200">
                        {renderCellValue(col, row[col])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12">
            <EmptyState title="No records found" description="No report entries generated for this category." />
          </div>
        )}
      </div>
    </div>
  );
}
