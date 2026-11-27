"use client";

import React, { useState } from "react";
import { SalarySlip } from "@/types/payroll";
import { StatusBadge } from "@/components/common/StatusBadge";
import { TableSkeleton } from "@/components/common/LoadingSkeleton";
import { formatCurrency, CurrencyCode, convertCurrency } from "@/lib/utils";
import { FileText, Eye, Download, Filter } from "lucide-react";
import { exportToCSV } from "@/lib/exportUtils";
import { generateSalarySlipPdf } from "@/lib/pdf/generateSalarySlipPdf";
import toast from "react-hot-toast";

interface SalarySlipsTableProps {
  slips: SalarySlip[];
  currency?: CurrencyCode;
  isLoading?: boolean;
  onViewSlip: (slip: SalarySlip) => void;
}

export function SalarySlipsTable({
  slips,
  currency = "INR",
  isLoading = false,
  onViewSlip,
}: SalarySlipsTableProps) {
  const [selectedDept, setSelectedDept] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const departments = ["ALL", ...Array.from(new Set(slips.map((s) => s.department || "General")))];

  const filteredSlips = slips.filter((s) => {
    const matchDept = selectedDept === "ALL" || s.department === selectedDept;
    const matchStatus = statusFilter === "ALL" || s.status === statusFilter;
    return matchDept && matchStatus;
  });

  const handleExport = () => {
    exportToCSV(
      "payroll_salary_slips",
      filteredSlips.map((s) => ({
        Employee: s.employeeName,
        EmployeeID: s.employeeId,
        Department: s.department,
        Month: `${s.month} ${s.year}`,
        GrossSalary: s.grossSalary,
        Deductions: s.totalDeductions,
        NetSalary: s.netSalary,
        Status: s.status,
      }))
    );
    toast.success("Payroll sheet exported to CSV!");
  };

  const handleDownloadSinglePdf = (e: React.MouseEvent, slip: SalarySlip) => {
    e.stopPropagation();
    try {
      const doc = generateSalarySlipPdf(slip);
      const sanitizedName = (slip.employeeName || "Employee").replace(/[^a-zA-Z0-9_-]/g, "_");
      const filename = `Payslip_${sanitizedName}_${slip.month}_${slip.year}.pdf`;
      doc.save(filename);
      toast.success(`Downloaded ${filename}`);
    } catch {
      toast.error("Failed to generate PDF");
    }
  };

  if (isLoading) {
    return <TableSkeleton rows={6} cols={6} />;
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Disbursal Ledger & Salary Slips
          </h3>
          <p className="text-xs text-slate-400">
            Monthly breakdown across corporate bank accounts with direct PDF downloads
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Department Filter */}
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            {departments.map((d) => (
              <option key={d} value={d}>
                {d === "ALL" ? "All Departments" : d}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleExport}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
            <tr>
              <th className="px-6 py-3.5">Employee</th>
              <th className="px-6 py-3.5">Designation & Unit</th>
              <th className="px-6 py-3.5">Gross Pay</th>
              <th className="px-6 py-3.5">Deductions</th>
              <th className="px-6 py-3.5">Net Disbursed</th>
              <th className="px-6 py-3.5">Status</th>
              <th className="px-6 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredSlips.map((slip) => {
              const gross = Number(slip.grossSalary) || 0;
              const net = Number(slip.netSalary) || 0;
              const deductions = Number(slip.totalDeductions) || Math.max(0, gross - net);

              return (
                <tr key={slip.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-50 text-xs font-bold text-purple-600 dark:bg-purple-950/60 dark:text-purple-400">
                        <FileText size={16} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">
                          {slip.employeeName}
                        </p>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {slip.employeeId} • {slip.bankName || "HDFC"}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3.5">
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      {slip.designation}
                    </p>
                    <span className="text-[10px] text-slate-400">{slip.department}</span>
                  </td>
                  <td className="px-6 py-3.5 font-semibold text-slate-800 dark:text-slate-200">
                    {formatCurrency(convertCurrency(gross, currency), currency)}
                  </td>
                  <td className="px-6 py-3.5 font-semibold text-rose-600 dark:text-rose-400">
                    -{formatCurrency(convertCurrency(deductions, currency), currency)}
                  </td>
                  <td className="px-6 py-3.5 font-bold text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(convertCurrency(net, currency), currency)}
                  </td>
                  <td className="px-6 py-3.5">
                    <StatusBadge status={slip.status} />
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => handleDownloadSinglePdf(e, slip)}
                        className="inline-flex items-center gap-1 rounded-xl bg-purple-50 px-2.5 py-1.5 text-xs font-bold text-purple-700 transition hover:bg-purple-600 hover:text-white dark:bg-purple-950/60 dark:text-purple-300 dark:hover:bg-purple-600 dark:hover:text-white"
                        title="Download Official PDF"
                      >
                        <Download size={13} />
                        <span>PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onViewSlip(slip)}
                        className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-indigo-600 hover:text-white dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-indigo-600 dark:hover:text-white"
                      >
                        <Eye size={13} />
                        <span>View</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
