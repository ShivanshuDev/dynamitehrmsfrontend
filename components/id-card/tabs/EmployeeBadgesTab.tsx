"use client";

import React from "react";
import Link from "next/link";
import { Employee } from "@/types/employee";
import { CompanyProfile } from "@/types/company";
import { IdCardBadge } from "@/components/id-card/IdCardBadge";
import { UserAvatar } from "@/components/common/UserAvatar";
import { IdCardTemplateId } from "@/types/idCardTemplate";
import {
  Download,
  Eye,
  Loader2,
  LayoutGrid,
  List,
  RotateCcw,
  Sparkles,
  CreditCard,
  Building2,
  Calendar,
  Layers,
} from "lucide-react";

interface EmployeeBadgesTabProps {
  employees: Employee[];
  filteredEmployees: Employee[];
  company?: CompanyProfile | null;
  currentTemplate: IdCardTemplateId;
  cardDisplayMode: "flip" | "side-by-side";
  setCardDisplayMode: (mode: "flip" | "side-by-side") => void;
  viewLayout: "grid" | "table";
  setViewLayout: (layout: "grid" | "table") => void;
  onOpenInspect: (emp: Employee) => void;
  onDownloadSinglePdf: (emp: Employee) => void;
  loading: boolean;
}

export function EmployeeBadgesTab({
  employees,
  filteredEmployees,
  company,
  currentTemplate,
  cardDisplayMode,
  setCardDisplayMode,
  viewLayout,
  setViewLayout,
  onOpenInspect,
  onDownloadSinglePdf,
  loading,
}: EmployeeBadgesTabProps) {
  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col items-center gap-2 text-slate-400">
          <Loader2 size={24} className="animate-spin text-indigo-600" />
          <p className="text-xs font-medium">Loading workforce badges...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* View Switchers Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
            Workforce Badges ({filteredEmployees.length} of {employees.length})
          </span>
          <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            CR-80 Duplex RFID
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* 3D Flip vs Side-by-Side Mode */}
          <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-800/60">
            <button
              type="button"
              onClick={() => setCardDisplayMode("flip")}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                cardDisplayMode === "flip"
                  ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-400"
                  : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              3D Flip
            </button>
            <button
              type="button"
              onClick={() => setCardDisplayMode("side-by-side")}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                cardDisplayMode === "side-by-side"
                  ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-400"
                  : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              Side-by-Side
            </button>
          </div>

          {/* Grid vs Table Layout */}
          <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-800/60">
            <button
              type="button"
              onClick={() => setViewLayout("grid")}
              className={`rounded-lg p-1.5 transition ${
                viewLayout === "grid"
                  ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-400"
                  : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              }`}
              title="Grid View"
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              onClick={() => setViewLayout("table")}
              className={`rounded-lg p-1.5 transition ${
                viewLayout === "table"
                  ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-400"
                  : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              }`}
              title="Table View"
            >
              <List size={15} />
            </button>
          </div>
        </div>
      </div>

      {filteredEmployees.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <CreditCard size={32} className="text-slate-300 dark:text-slate-600" />
          <h4 className="mt-3 text-sm font-bold text-slate-800 dark:text-slate-200">
            No employee cards match your search filters
          </h4>
          <p className="mt-1 text-xs text-slate-400">
            Try adjusting your search criteria or resetting filters
          </p>
        </div>
      ) : viewLayout === "grid" ? (
        /* Grid Presentation */
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredEmployees.map((emp) => (
            <div
              key={emp.id}
              className="flex flex-col items-center rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="w-full flex justify-center py-2">
                <IdCardBadge
                  employee={emp}
                  company={company}
                  mode={cardDisplayMode}
                  template={currentTemplate}
                />
              </div>

              {/* Action Buttons */}
              <div className="mt-4 flex w-full items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => onOpenInspect(emp)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Eye size={13} />
                  <span>Inspect</span>
                </button>

                <button
                  type="button"
                  onClick={() => onDownloadSinglePdf(emp)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-400 dark:hover:bg-indigo-900/60"
                >
                  <Download size={13} />
                  <span>Print Card (PDF)</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Table Presentation */
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Employee</th>
                  <th className="px-4 py-3.5">Employee ID</th>
                  <th className="px-4 py-3.5">Department</th>
                  <th className="px-4 py-3.5">Designation</th>
                  <th className="px-4 py-3.5">Blood Group</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <UserAvatar name={emp.name || emp.firstName} src={emp.avatar} size="sm" />
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">
                            {emp.name || `${emp.firstName} ${emp.lastName}`}
                          </p>
                          <p className="text-[10px] text-slate-400">{emp.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      {emp.employeeId || "EMP-XXXX"}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {typeof emp.department === "string" ? emp.department : (emp.department as any)?.name || "General"}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {emp.designation || "-"}
                    </td>
                    <td className="px-4 py-3 font-semibold text-rose-600 dark:text-rose-400">
                      {emp.bloodGroup || "O+"}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenInspect(emp)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
                          title="Inspect Badge"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDownloadSinglePdf(emp)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
                          title="Download Card (PDF)"
                        >
                          <Download size={15} />
                        </button>
                      </div>
                    </td>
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
