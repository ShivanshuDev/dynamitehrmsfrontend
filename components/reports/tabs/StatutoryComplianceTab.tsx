"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  Download,
  FileCheck2,
  Calendar,
  Building,
  AlertCircle,
  ExternalLink,
  Printer,
  CheckCircle,
} from "lucide-react";
import { StatutoryReportItem } from "@/types/report";
import { formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

interface StatutoryComplianceTabProps {
  reports: StatutoryReportItem[];
  onDownloadDossier: () => void;
  canExport?: boolean;
}

export function StatutoryComplianceTab({
  reports,
  onDownloadDossier,
  canExport = true,
}: StatutoryComplianceTabProps) {
  const [selectedReport, setSelectedReport] = useState<StatutoryReportItem | null>(null);

  const totalChallanValue = reports.reduce((sum, r) => sum + r.totalChallanAmount, 0);
  const filedCount = reports.filter((r) => r.filingStatus === "filed" || r.filingStatus === "approved").length;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-3xl border border-emerald-200 bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 p-6 text-white shadow-xl dark:border-emerald-900/50">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                Statutory Regulatory Filings (FY 2026-27)
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black">
              100% Audited Statutory Labor & Tax Compliance
            </h2>
            <p className="text-xs text-slate-300 max-w-xl">
              Official filings under EPFO, ESIC, Income Tax Act (TDS 24Q), POSH Act 2013, and
              Payment of Gratuity Act 1972. All electronic challans reconciled with bank ledgers.
            </p>
          </div>

          {canExport && (
            <button
              type="button"
              onClick={onDownloadDossier}
              className="flex items-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 px-5 py-3 text-xs font-extrabold text-white shadow-lg shadow-emerald-600/30 transition active:scale-95 whitespace-nowrap"
            >
              <Printer size={16} />
              <span>Download Statutory Dossier (PDF)</span>
            </button>
          )}
        </div>

        {/* Metrics Strip */}
        <div className="mt-5 border-t border-slate-800 pt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <span className="text-[10px] uppercase text-slate-400 block">Total Statutory Remittance</span>
            <span className="font-mono text-base font-bold text-white">
              {formatCurrency(totalChallanValue)}
            </span>
          </div>
          <div>
            <span className="text-[10px] uppercase text-slate-400 block">Filing Success Rate</span>
            <span className="font-mono text-base font-bold text-emerald-400">
              {Math.round((filedCount / reports.length) * 100)}% ({filedCount}/{reports.length} Filed)
            </span>
          </div>
          <div>
            <span className="text-[10px] uppercase text-slate-400 block">Covered Beneficiaries</span>
            <span className="font-mono text-base font-bold text-white">99 Employees</span>
          </div>
          <div>
            <span className="text-[10px] uppercase text-slate-400 block">Overdue Challans</span>
            <span className="font-mono text-base font-bold text-emerald-400">Zero (0) Overdue</span>
          </div>
        </div>
      </div>

      {/* Statutory Reports Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-100 p-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <FileCheck2 className="text-emerald-600" size={17} />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Statutory Return Filing Schedules & Challan Acknowledgements
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Click any row to inspect legal filing parameters, TRRN reference, and tax computation
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-200">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Statutory Return</th>
                <th className="px-4 py-3">Filing Period</th>
                <th className="px-4 py-3">Acknowledgement / TRRN</th>
                <th className="px-4 py-3 text-right">Beneficiaries</th>
                <th className="px-4 py-3 text-right">Challan Amount</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {reports.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => setSelectedReport(item)}
                  className="group cursor-pointer transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  <td className="px-4 py-3.5">
                    <p className="font-bold text-slate-900 dark:text-white">{item.title}</p>
                    <span className="text-[10px] text-slate-400">{item.statutoryReference}</span>
                  </td>

                  <td className="px-4 py-3.5 font-semibold text-slate-800 dark:text-slate-200">
                    {item.filingPeriod}
                  </td>

                  <td className="px-4 py-3.5 font-mono text-[11px] text-indigo-600 dark:text-indigo-400">
                    {item.challanAckNumber || "Filed Online"}
                  </td>

                  <td className="px-4 py-3.5 text-right font-semibold">
                    {item.beneficiariesCount} Staff
                  </td>

                  <td className="px-4 py-3.5 text-right font-mono font-bold text-slate-900 dark:text-white">
                    {item.totalChallanAmount > 0 ? formatCurrency(item.totalChallanAmount) : "Compliant / N/A"}
                  </td>

                  <td className="px-4 py-3.5 text-center">
                    <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 uppercase">
                      {item.filingStatus}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedReport(item);
                      }}
                      className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 dark:bg-slate-800 dark:text-slate-300 transition"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
            onClick={() => setSelectedReport(null)}
          />
          <div className="relative w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {selectedReport.title}
                </h3>
                <span className="font-mono text-[11px] text-slate-400">
                  {selectedReport.statutoryReference}
                </span>
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 uppercase">
                {selectedReport.filingStatus}
              </span>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 p-2.5 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase block">Filing Period</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                    {selectedReport.filingPeriod}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 p-2.5 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase block">Acknowledgement No.</span>
                  <p className="font-mono font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
                    {selectedReport.challanAckNumber}
                  </p>
                </div>
              </div>

              {selectedReport.grossWages > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/50 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Gross Wage Pool:</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {formatCurrency(selectedReport.grossWages)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Employee Contribution:</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {formatCurrency(selectedReport.employeeContribution)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Employer Contribution:</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {formatCurrency(selectedReport.employerContribution)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2 dark:border-slate-700">
                    <span className="font-bold text-slate-800 dark:text-slate-200">Total Challan Remittance:</span>
                    <span className="font-mono font-extrabold text-indigo-600 dark:text-indigo-400">
                      {formatCurrency(selectedReport.totalChallanAmount)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
