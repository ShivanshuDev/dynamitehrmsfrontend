"use client";

import React, { useState } from "react";
import { Sliders, Play, Download, CheckSquare, Square, Layers, RefreshCw } from "lucide-react";
import { CustomReportConfig } from "@/types/report";
import { reportService } from "@/services/report.service";
import { exportToCSV } from "@/lib/exportUtils";
import { formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

const AVAILABLE_DATASETS = [
  { id: "employees", label: "Workforce Roster & Identity" },
  { id: "attendance", label: "Biometric Timesheets & Punches" },
  { id: "payroll", label: "Payroll Overheads & Withholding" },
  { id: "leaves", label: "Leave Requests & Accrual Balances" },
  { id: "expenses", label: "Expense Claims & Disbursals" },
];

const AVAILABLE_COLUMNS = [
  { id: "employeeId", label: "Employee ID" },
  { id: "employeeName", label: "Full Name" },
  { id: "department", label: "Department" },
  { id: "designation", label: "Designation" },
  { id: "ctc", label: "Annual CTC (INR)" },
  { id: "attendanceRate", label: "Attendance Ratio" },
  { id: "leaveBalance", label: "Leave Balance" },
  { id: "status", label: "Employment Status" },
  { id: "joiningDate", label: "Date of Joining" },
];

export function CustomReportBuilderTab() {
  const [dataset, setDataset] = useState<CustomReportConfig["dataset"]>("employees");
  const [selectedColumns, setSelectedColumns] = useState<string[]>([
    "employeeId",
    "employeeName",
    "department",
    "designation",
    "ctc",
    "attendanceRate",
  ]);
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateRange, setDateRange] = useState<CustomReportConfig["dateRange"]>("this_month");
  const [queryResults, setQueryResults] = useState<Record<string, unknown>[]>([]);
  const [isExecuting, setIsExecuting] = useState(false);

  const toggleColumn = (colId: string) => {
    setSelectedColumns((prev) =>
      prev.includes(colId) ? prev.filter((id) => id !== colId) : [...prev, colId]
    );
  };

  const handleRunQuery = async () => {
    if (selectedColumns.length === 0) {
      toast.error("Please select at least 1 column for the report.");
      return;
    }

    setIsExecuting(true);
    try {
      const results = await reportService.executeCustomQuery({
        dataset,
        selectedColumns,
        departmentFilter,
        statusFilter,
        dateRange,
      });
      setQueryResults(results);
      toast.success(`Custom query executed! Loaded ${results.length} records.`);
    } catch {
      toast.error("Failed to run custom query");
    } finally {
      setIsExecuting(false);
    }
  };

  const handleExportCustom = () => {
    if (queryResults.length === 0) {
      toast.error("Please run the query first to generate data.");
      return;
    }
    exportToCSV(`custom_${dataset}_report`, queryResults);
    toast.success("Custom query results exported to CSV!");
  };

  return (
    <div className="space-y-6">
      {/* Configuration Console */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <Sliders size={16} className="text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Multi-Metric Custom Query & Report Designer
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Select dataset, check target attributes, set filtering parameters, and execute live queries
            </p>
          </div>
          <button
            type="button"
            onClick={handleRunQuery}
            disabled={isExecuting}
            className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 hover:bg-indigo-700 transition active:scale-95 disabled:opacity-50"
          >
            {isExecuting ? <RefreshCw size={14} className="animate-spin" /> : <Play size={14} />}
            <span>Execute Query</span>
          </button>
        </div>

        {/* Form Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="text-[11px] font-bold uppercase text-slate-600 dark:text-slate-300 block mb-1">
              Primary Dataset *
            </label>
            <select
              value={dataset}
              onChange={(e) => setDataset(e.target.value as CustomReportConfig["dataset"])}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
            >
              {AVAILABLE_DATASETS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase text-slate-600 dark:text-slate-300 block mb-1">
              Department Scope
            </label>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
            >
              <option value="all">All Departments (Organization-Wide)</option>
              <option value="Engineering & Tech">Engineering & Tech</option>
              <option value="Growth & Brand">Growth & Brand</option>
              <option value="Finance & Accounts">Finance & Accounts</option>
              <option value="Product & Design">Product & Design</option>
              <option value="Human Resources">Human Resources</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase text-slate-600 dark:text-slate-300 block mb-1">
              Reporting Time Window
            </label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as CustomReportConfig["dateRange"])}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
            >
              <option value="this_month">Current Billing Cycle (November 2026)</option>
              <option value="last_month">Previous Month (October 2026)</option>
              <option value="q3_fy26">Quarter 3 (Q3 FY 2026-27)</option>
              <option value="ytd_fy26">Year-to-Date (YTD FY 2026-27)</option>
            </select>
          </div>
        </div>

        {/* Column Checkboxes */}
        <div>
          <label className="text-[11px] font-bold uppercase text-slate-600 dark:text-slate-300 block mb-2">
            Select Output Columns ({selectedColumns.length} Selected)
          </label>
          <div className="flex flex-wrap gap-2">
            {AVAILABLE_COLUMNS.map((col) => {
              const isChecked = selectedColumns.includes(col.id);
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => toggleColumn(col.id)}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    isChecked
                      ? "border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-300"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
                  }`}
                >
                  {isChecked ? <CheckSquare size={13} /> : <Square size={13} />}
                  <span>{col.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Query Results Preview Table */}
      {queryResults.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 p-4 dark:border-slate-800">
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                Live Query Result ({queryResults.length} Rows Generated)
              </h4>
              <p className="text-[10px] text-slate-400">Reconciled cross-metric output</p>
            </div>
            <button
              type="button"
              onClick={handleExportCustom}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition"
            >
              <Download size={13} />
              <span>Export CSV</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 dark:text-slate-200">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                <tr>
                  {Object.keys(queryResults[0]).map((key) => (
                    <th key={key} className="px-4 py-3">
                      {key}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {queryResults.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                    {Object.keys(row).map((k) => {
                      const val = row[k];
                      const isMoney = k.toLowerCase().includes("ctc") && typeof val === "number";

                      return (
                        <td key={k} className="px-4 py-3 font-medium">
                          {isMoney ? (
                            <span className="font-mono font-bold text-slate-900 dark:text-white">
                              {formatCurrency(val as number)}
                            </span>
                          ) : (
                            String(val)
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
