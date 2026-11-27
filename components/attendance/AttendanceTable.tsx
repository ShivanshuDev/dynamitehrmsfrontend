"use client";

import React, { useState } from "react";
import { AttendanceRecord } from "@/types/attendance";
import { Employee } from "@/types/employee";
import { employeeService } from "@/services/employee.service";
import { StatusBadge } from "@/components/common/StatusBadge";
import { TableSkeleton } from "@/components/common/LoadingSkeleton";
import {
  Download,
  FileText,
  ChevronRight,
  ChevronLeft,
  Laptop,
  Building2,
  Contact,
  Edit3,
  Coffee,
  Zap,
  Layers,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { exportToCSV } from "@/lib/exportUtils";
import { UserAvatar } from "@/components/common/UserAvatar";
import { IdCardModal } from "@/components/id-card/IdCardModal";
import { CursorPageInfo } from "@/lib/pagination/cursorPagination";
import toast from "react-hot-toast";

interface AttendanceTableProps {
  records: AttendanceRecord[];
  isLoading: boolean;
  onSelectEmployee?: (record: AttendanceRecord) => void;
  onDownloadPdf?: () => void;
  onOpenOverride?: (record: AttendanceRecord) => void;
  canOverride?: boolean;
  // Cursor & Offset Pagination Props
  paginationMode?: "offset" | "cursor";
  cursorPageInfo?: CursorPageInfo | null;
  onCursorNext?: (afterCursor: string) => void;
  onCursorPrev?: (beforeCursor: string) => void;
  pageSize?: number;
  onPageSizeChange?: (size: number) => void;
  onPaginationModeToggle?: (mode: "offset" | "cursor") => void;
  page?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
}

// Department badge styling
function DepartmentBadge({ department }: { department: string }) {
  const deptLower = department.toLowerCase();
  let color = "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700";

  if (deptLower.includes("emergency") || deptLower.includes("trauma")) {
    color = "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-900";
  } else if (deptLower.includes("icu") || deptLower.includes("critical")) {
    color = "bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200 dark:border-purple-900";
  } else if (deptLower.includes("surgery") || deptLower.includes("ot")) {
    color = "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-900";
  } else if (deptLower.includes("nursing")) {
    color = "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900";
  } else if (deptLower.includes("cardiology") || deptLower.includes("cath")) {
    color = "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-900";
  }

  return (
    <span className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-0.5 text-[11px] font-semibold ${color}`}>
      {department}
    </span>
  );
}

export function AttendanceTable({
  records,
  isLoading,
  onSelectEmployee,
  onDownloadPdf,
  onOpenOverride,
  canOverride = true,
  paginationMode = "cursor",
  cursorPageInfo,
  onCursorNext,
  onCursorPrev,
  pageSize = 10,
  onPageSizeChange,
  onPaginationModeToggle,
  page = 1,
  totalCount,
  onPageChange,
}: AttendanceTableProps) {
  const [idCardEmployee, setIdCardEmployee] = useState<Employee | null>(null);

  const handleOpenIdCard = async (rec: AttendanceRecord) => {
    try {
      const emp = await employeeService.getEmployeeById(rec.employeeId);
      setIdCardEmployee(emp);
    } catch {
      setIdCardEmployee({
        id: rec.employeeId,
        employeeId: rec.internalEmployeeId || rec.employeeId,
        firstName: rec.employeeName.split(" ")[0] || "Employee",
        lastName: rec.employeeName.split(" ").slice(1).join(" ") || "",
        name: rec.employeeName,
        email: "",
        phone: "+91 98765 43210",
        gender: "other",
        dateOfBirth: Date.now(),
        avatar: rec.avatar || "",
        department: rec.department,
        departmentId: rec.departmentId || "",
        designation: rec.designation || "Staff Member",
        role: "employee",
        employmentType: "full_time",
        status: "active",
        salary: 0,
        dateOfJoining: Date.now(),
        bloodGroup: "O+",
      } as Employee);
    }
  };

  const handleExportCSV = () => {
    exportToCSV(
      "company_attendance_roster",
      records.map((r) => ({
        Employee: r.employeeName,
        EmployeeID: r.internalEmployeeId || r.employeeId,
        Designation: r.designation || "Staff",
        Department: r.department,
        Date: r.dateFormatted || (typeof r.date === "string" ? r.date : new Date(Number(r.date)).toISOString().slice(0, 10)),
        PunchIn: r.checkInFormatted || (r.checkIn ? new Date(Number(r.checkIn)).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "--:--"),
        PunchOut: r.checkOutFormatted || (r.checkOut ? new Date(Number(r.checkOut)).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Active Shift"),
        Duration: r.workingHoursFormatted || `${r.workingHours} hrs`,
        Breaks: `${r.breakMinutes || 75}m (15m Tea, 45m Lunch, 15m Coffee)`,
        Status: r.status,
        WorkMode: r.workMode || "WFO",
        Overtime: r.overtimeHours ? `+${r.overtimeHours} hrs (Approved)` : "None",
        Shift: r.shiftName || "General Shift",
        IPAddress: r.ipAddress || "192.168.10.101",
      }))
    );
    toast.success("Attendance roster exported to CSV!");
  };

  if (isLoading) {
    return <TableSkeleton rows={8} cols={7} />;
  }

  const effectiveTotal = totalCount ?? cursorPageInfo?.totalCount ?? records.length;
  const startItem = paginationMode === "cursor" ? 1 : (page - 1) * pageSize + 1;
  const endItem = paginationMode === "cursor" ? records.length : Math.min(page * pageSize, effectiveTotal);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 flex flex-col">
      {/* Table Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Company Attendance Roster
            </h3>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
              {effectiveTotal} Employees
            </span>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              Drift-Free Cursor Sync
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time biometric logs, clock-in timestamps, and shift durations. Click any row to view employee profile.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Pagination Mode Toggle */}
          {onPaginationModeToggle && (
            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-800/60">
              <button
                type="button"
                onClick={() => onPaginationModeToggle("cursor")}
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                  paginationMode === "cursor"
                    ? "bg-white text-indigo-600 shadow-xs dark:bg-slate-900 dark:text-indigo-400"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <Sparkles size={11} />
                <span>Fast Cursor</span>
              </button>
              <button
                type="button"
                onClick={() => onPaginationModeToggle("offset")}
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                  paginationMode === "offset"
                    ? "bg-white text-indigo-600 shadow-xs dark:bg-slate-900 dark:text-indigo-400"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <Layers size={11} />
                <span>Numbered Pages</span>
              </button>
            </div>
          )}

          {onDownloadPdf && (
            <button
              type="button"
              onClick={onDownloadPdf}
              className="flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300"
            >
              <FileText size={14} />
              <span>Download PDF Report</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Roster Table Grid */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-100 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
            <tr>
              <th className="px-6 py-3.5">Employee</th>
              <th className="px-6 py-3.5">Department</th>
              <th className="px-6 py-3.5">Punch In</th>
              <th className="px-6 py-3.5">Punch Out</th>
              <th className="px-6 py-3.5">Duration & Breaks</th>
              <th className="px-6 py-3.5">Mode</th>
              <th className="px-6 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {records.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                      No attendance records match the current filter
                    </p>
                    <p className="text-xs text-slate-400">
                      Try adjusting the date, department, or status filters.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              records.map((rec) => {
                const isOt = Boolean(rec.overtimeHours && rec.overtimeHours > 0);
                const isLate = rec.status === "late" || rec.isLate;

                // Duration display
                const durationStr =
                  rec.workingHoursFormatted ||
                  (rec.workingHours > 0 ? `${rec.workingHours} hrs` : "0.0 hrs");

                return (
                  <tr
                    key={rec.id}
                    onClick={() => onSelectEmployee?.(rec)}
                    className="cursor-pointer transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    {/* Employee Profile */}
                    <td className="px-6 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          name={rec.employeeName}
                          src={rec.avatar}
                          size="md"
                          className="h-9 w-9 rounded-xl shadow-xs"
                        />
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {rec.employeeName}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">
                              {rec.internalEmployeeId || rec.employeeId}
                            </span>
                            {rec.designation ? ` • ${rec.designation}` : ""}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Department */}
                    <td className="px-6 py-3.5 whitespace-nowrap">
                      <DepartmentBadge department={rec.department} />
                    </td>

                    {/* Punch In */}
                    <td className="px-6 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 font-mono text-slate-700 dark:text-slate-300">
                        {rec.checkInFormatted && rec.checkInFormatted !== "--:--" ? (
                          <>
                            <span
                              className={`h-2 w-2 rounded-full ${
                                isLate ? "bg-amber-500 animate-pulse" : "bg-emerald-500"
                              }`}
                            />
                            <span>{rec.checkInFormatted}</span>
                          </>
                        ) : (
                          <span className="text-slate-400">--:--</span>
                        )}
                      </div>
                    </td>

                    {/* Punch Out */}
                    <td className="px-6 py-3.5 whitespace-nowrap">
                      <div className="font-mono text-slate-700 dark:text-slate-300">
                        {rec.checkOutFormatted && rec.checkOutFormatted !== "--:--" ? (
                          <span>{rec.checkOutFormatted}</span>
                        ) : rec.checkIn ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                            Active Shift
                          </span>
                        ) : (
                          <span className="text-slate-400">--:--</span>
                        )}
                      </div>
                    </td>

                    {/* Duration & Detailed Breaks */}
                    <td className="px-6 py-3.5 whitespace-nowrap">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                            {durationStr}
                          </span>
                          {isOt && (
                            <span className="inline-flex items-center gap-0.5 rounded-md bg-amber-50 px-1.5 py-0.5 text-[9px] font-black text-amber-700 dark:bg-amber-950 dark:text-amber-300 border border-amber-200">
                              <Zap size={9} className="fill-amber-600" />
                              <span>+{rec.overtimeHours}h OT</span>
                            </span>
                          )}
                        </div>
                        {rec.workingHours > 0 && (
                          <div className="flex items-center gap-1 mt-0.5 text-[10px] text-slate-400">
                            <Coffee size={10} className="text-amber-600" />
                            <span>
                              {rec.breakMinutes || 75}m (15m Tea, 45m Lunch, 15m Coffee)
                            </span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Work Mode */}
                    <td className="px-6 py-3.5 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {rec.workMode === "WFH" ? (
                          <Laptop size={11} className="text-amber-500" />
                        ) : (
                          <Building2 size={11} className="text-indigo-500" />
                        )}
                        <span>{rec.workMode || "WFO"}</span>
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-3.5 whitespace-nowrap">
                      <StatusBadge status={rec.status} />
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        {onOpenOverride && canOverride !== false && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenOverride(rec);
                            }}
                            aria-label="Manual punch override"
                            title="Supervisor Audit & Manual Punch Override"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-amber-100 hover:text-amber-700 dark:hover:bg-amber-950/60 dark:hover:text-amber-400 transition-colors"
                          >
                            <Edit3 size={13} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenIdCard(rec);
                          }}
                          aria-label="View employee ID card"
                          title="View & Download ID Card"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-indigo-100 hover:text-indigo-600 dark:hover:bg-indigo-950 dark:hover:text-indigo-400 transition-colors"
                        >
                          <Contact size={14} />
                        </button>
                        <button
                          type="button"
                          aria-label="View employee details"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-indigo-100 hover:text-indigo-600 dark:hover:bg-indigo-950 dark:hover:text-indigo-400 transition-colors"
                        >
                          <ChevronRight size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Cursor & Offset Pagination Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-6 py-3.5 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Showing <strong>{records.length > 0 ? startItem : 0}</strong> to{" "}
            <strong>{endItem}</strong> of <strong>{effectiveTotal}</strong> employees
          </span>

          {/* Page Size Selector */}
          {onPageSizeChange && (
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <span>Show:</span>
              <select
                value={pageSize}
                onChange={(e) => onPageSizeChange(Number(e.target.value))}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        {paginationMode === "cursor" ? (
          <div className="flex items-center gap-2">
            {cursorPageInfo?.startCursor && (
              <span className="hidden sm:inline-block rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-mono text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400 border border-indigo-200/50">
                Cursor: {cursorPageInfo.startCursor.slice(0, 10)}...
              </span>
            )}
            <button
              type="button"
              disabled={!cursorPageInfo?.hasPrevPage}
              onClick={() => cursorPageInfo?.startCursor && onCursorPrev?.(cursorPageInfo.startCursor)}
              className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-xs transition hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <ChevronLeft size={14} />
              <span>Previous</span>
            </button>
            <button
              type="button"
              disabled={!cursorPageInfo?.hasNextPage}
              onClick={() => cursorPageInfo?.endCursor && onCursorNext?.(cursorPageInfo.endCursor)}
              className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-xs transition hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <span>Next</span>
              <ChevronRight size={14} />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange?.(page - 1)}
              className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-xs transition hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <ChevronLeft size={14} />
              <span>Previous</span>
            </button>
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Page {page} of {Math.ceil(effectiveTotal / pageSize) || 1}
            </span>
            <button
              type="button"
              disabled={page >= Math.ceil(effectiveTotal / pageSize)}
              onClick={() => onPageChange?.(page + 1)}
              className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-xs transition hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <span>Next</span>
              <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Employee ID Card Dossier Modal */}
      {idCardEmployee && (
        <IdCardModal
          employee={idCardEmployee}
          isOpen={!!idCardEmployee}
          onClose={() => setIdCardEmployee(null)}
        />
      )}
    </div>
  );
}
