"use client";

import React from "react";
import Link from "next/link";
import { Plus, Download, Upload, FileText, ArrowRightLeft } from "lucide-react";
import toast from "react-hot-toast";

interface EmployeeHeaderProps {
  onExport?: () => void;
  totalCount?: number;
  onSwitchToOffers?: () => void;
  onRequestTransfer?: () => void;
  activeTab?: string;
}

export default function EmployeeHeader({
  onExport,
  totalCount = 144,
  onSwitchToOffers,
  onRequestTransfer,
  activeTab,
}: EmployeeHeaderProps) {
  const handleImport = () => {
    toast.success("Import dialog ready: select your employee CSV or XLSX file.");
  };

  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Employee Directory & Pre-Hire
          </h1>
          <span className="rounded-full bg-indigo-50 px-3 py-0.5 text-xs font-bold text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            {totalCount} Onboarded
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
          Comprehensive enterprise directory, inter-branch transfers, offer letters, and compensation profiles
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleImport}
          className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Upload size={15} />
          <span>Import CSV</span>
        </button>

        <button
          type="button"
          onClick={onExport}
          className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Download size={15} />
          <span>Export Directory</span>
        </button>

        {onRequestTransfer && (
          <button
            type="button"
            onClick={onRequestTransfer}
            className="flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50/80 px-3.5 py-2 text-xs font-bold text-violet-700 shadow-sm transition hover:bg-violet-100 dark:border-violet-800 dark:bg-violet-950/50 dark:text-violet-300"
          >
            <ArrowRightLeft size={15} />
            <span>Request Transfer</span>
          </button>
        )}

        {onSwitchToOffers && (
          <button
            type="button"
            onClick={onSwitchToOffers}
            className="flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300"
          >
            <FileText size={15} />
            <span>Offer Letters</span>
          </button>
        )}

        <Link
          href="/employee/add"
          className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 transition hover:bg-indigo-700 active:scale-95"
        >
          <Plus size={16} />
          <span>Onboard Employee</span>
        </Link>
      </div>
    </div>
  );
}