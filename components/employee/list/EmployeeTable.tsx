"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpDown,
  MoreVertical,
  Eye,
  Pencil,
  Trash2,
  Download,
  Mail,
  Phone,
  CheckSquare,
  Square,
  ChevronDown,
  Check,
  KeyRound,
  Contact,
  ArrowRightLeft,
  Clock,
  TrendingUp,
  History,
} from "lucide-react";
import { Employee, EmployeeStatus } from "@/types/employee";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Pagination } from "@/components/common/Pagination";
import { EmptyState } from "@/components/common/EmptyState";
import { TableSkeleton } from "@/components/common/LoadingSkeleton";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";
import { canTransferEmployee, isSelfTransfer } from "@/lib/permissions";
import { transferService } from "@/services/transfer.service";
import { SetEmployeePasswordModal } from "@/components/employee/modals/SetEmployeePasswordModal";
import { EmployeeOnboardingHistoryModal } from "@/components/employee/modals/EmployeeOnboardingHistoryModal";
import { IdCardModal } from "@/components/id-card/IdCardModal";
import { generateBatchPrintableSheetsPdf } from "@/lib/pdf/generateIdCardPdf";
import { UserAvatar } from "@/components/common/UserAvatar";
import { CursorPagination } from "@/components/common/CursorPagination";
import { CursorPageInfo } from "@/lib/pagination/cursorPagination";
import toast from "react-hot-toast";

interface EmployeeTableProps {
  employees: Employee[];
  isLoading: boolean;
  total: number;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSort: (field: string) => void;
  onDeleteRequest: (employee: Employee) => void;
  onBulkDelete: (selectedIds: string[]) => void;
  onBulkExport: (selectedEmployees: Employee[]) => void;
  onStatusUpdate?: (employeeId: string, newStatus: EmployeeStatus) => void;
  onTransferRequest?: (employee: Employee) => void;
  onPromoteRequest?: (employee: Employee) => void;
  // Cursor Pagination Extensions
  paginationMode?: "offset" | "cursor";
  onPaginationModeToggle?: (mode: "offset" | "cursor") => void;
  cursorPageInfo?: CursorPageInfo;
  onCursorNext?: (cursor: string) => void;
  onCursorPrev?: (cursor: string) => void;
}

export default function EmployeeTable({
  employees,
  isLoading,
  total,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onSort,
  onDeleteRequest,
  onBulkDelete,
  onBulkExport,
  onStatusUpdate,
  onTransferRequest,
  onPromoteRequest,
  paginationMode = "offset",
  onPaginationModeToggle,
  cursorPageInfo,
  onCursorNext,
  onCursorPrev,
}: EmployeeTableProps) {
  const { user } = useAuth();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [passwordEmployee, setPasswordEmployee] = useState<Employee | null>(null);
  const [idCardEmployee, setIdCardEmployee] = useState<Employee | null>(null);
  const [historyEmployee, setHistoryEmployee] = useState<Employee | null>(null);

  const canTransfer = canTransferEmployee(user);

  const canChangeStatus =
    user?.role === "super_admin" ||
    user?.role === "admin" ||
    user?.role === "hr_manager" ||
    user?.role === "manager" ||
    user?.role === "department_head";

  const totalPages = Math.ceil(total / pageSize) || 1;
  const allSelected = employees.length > 0 && selectedIds.length === employees.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(employees.map((e) => e.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleBulkExportClick = () => {
    const selected = employees.filter((e) => selectedIds.includes(e.id));
    onBulkExport(selected.length ? selected : employees);
  };

  const handleBulkDownloadIdCards = () => {
    const selected = employees.filter((e) => selectedIds.includes(e.id));
    const targetEmployees = selected.length ? selected : employees;
    try {
      const doc = generateBatchPrintableSheetsPdf(targetEmployees);
      doc.save(
        `ID_Cards_Batch_${targetEmployees.length}_Employees_${new Date().toISOString().slice(0, 10)}.pdf`
      );
      toast.success(`Downloaded ID cards for ${targetEmployees.length} employees!`);
    } catch (err) {
      console.error("Bulk ID Card PDF generation failed:", err);
      toast.error("Failed to generate bulk ID cards");
    }
  };

  if (isLoading) {
    return <TableSkeleton rows={pageSize} cols={6} />;
  }

  return (
    <div className="space-y-4">
      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="flex items-center justify-between rounded-2xl bg-indigo-50 px-5 py-3 dark:bg-indigo-950/50">
          <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
            {selectedIds.length} employee(s) selected
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleBulkDownloadIdCards}
              className="flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300"
              title="Download ID cards print sheet for selected employees"
            >
              <Contact size={14} />
              <span>Download ID Cards</span>
            </button>
            <button
              type="button"
              onClick={handleBulkExportClick}
              className="flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs font-bold text-indigo-600 shadow-sm transition hover:bg-indigo-50 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300"
            >
              <Download size={14} />
              <span>Export Selected</span>
            </button>
            <button
              type="button"
              onClick={() => onBulkDelete(selectedIds)}
              className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-rose-700"
            >
              <Trash2 size={14} />
              <span>Delete Selected</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Table Container */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="w-10 px-4 py-3.5 text-center">
                  <button onClick={toggleSelectAll} className="text-slate-400 hover:text-slate-600">
                    {allSelected ? (
                      <CheckSquare size={16} className="text-indigo-600" />
                    ) : (
                      <Square size={16} />
                    )}
                  </button>
                </th>

                <th className="px-4 py-3.5">
                  <button
                    onClick={() => onSort("name")}
                    className="flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Employee</span>
                    <ArrowUpDown size={12} />
                  </button>
                </th>

                <th className="px-4 py-3.5">
                  <button
                    onClick={() => onSort("department")}
                    className="flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Department & Role</span>
                    <ArrowUpDown size={12} />
                  </button>
                </th>

                <th className="px-4 py-3.5">
                  <button
                    onClick={() => onSort("status")}
                    className="flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Status</span>
                    <ArrowUpDown size={12} />
                  </button>
                </th>

                <th className="px-4 py-3.5">
                  <button
                    onClick={() => onSort("dateOfJoining")}
                    className="flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Joined Date</span>
                    <ArrowUpDown size={12} />
                  </button>
                </th>

                <th className="px-4 py-3.5">
                  <button
                    onClick={() => onSort("salary")}
                    className="flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Annual CTC</span>
                    <ArrowUpDown size={12} />
                  </button>
                </th>

                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {employees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8">
                    <EmptyState
                      title="No employees found"
                      description="Try adjusting your search criteria or filters to locate members."
                    />
                  </td>
                </tr>
              ) : (
                employees.map((emp) => {
                  const isChecked = selectedIds.includes(emp.id);
                  return (
                    <tr
                      key={emp.id}
                      className={`transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40 ${
                        isChecked ? "bg-indigo-50/30 dark:bg-indigo-950/20" : ""
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => toggleSelectOne(emp.id)}
                          className="text-slate-400 hover:text-slate-600"
                        >
                          {isChecked ? (
                            <CheckSquare size={16} className="text-indigo-600" />
                          ) : (
                            <Square size={16} />
                          )}
                        </button>
                      </td>

                      {/* Name & Contact */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <UserAvatar
                            name={emp.name}
                            src={emp.avatar}
                            size="md"
                            className="ring-2 ring-indigo-500/10"
                          />
                          <div>
                            <Link
                              href={`/employee/${emp.id}`}
                              className="font-bold text-slate-900 hover:text-indigo-600 dark:text-slate-100 dark:hover:text-indigo-400"
                            >
                              {emp.name}
                            </Link>
                            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-400">
                              <span className="font-mono">{emp.employeeId}</span>
                              <span>•</span>
                              <span>{emp.email}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Department & Role */}
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-800 dark:text-slate-200">
                          {emp.designation}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {emp.department} • <span className="capitalize">{emp.employmentType.replace("_", " ")}</span>
                        </p>
                        {emp.branchName && (
                          <div className="mt-1 flex items-center gap-1.5 text-[10px]">
                            <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/60 dark:border-indigo-900/50 px-1.5 py-0.5 rounded">
                              {emp.branchCompanyId || "HQ-01"}
                            </span>
                            <span className="text-slate-500 dark:text-slate-400 truncate max-w-[150px]" title={emp.branchName}>
                              {emp.branchName}
                            </span>
                          </div>
                        )}
                        {(() => {
                          const activeTransfer = transferService.getActiveTransferByEmployeeId(emp.id);
                          if (!activeTransfer) return null;
                          return (
                            <div className="mt-1 flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-200/80 px-1.5 py-0.5 rounded-md">
                              <Clock size={10} className="animate-pulse text-amber-600 shrink-0" />
                              <span>Transfer Pending ➔ {activeTransfer.toBranchCompanyId}</span>
                            </div>
                          );
                        })()}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3">
                        {canChangeStatus ? (
                          <div className="relative inline-block text-left">
                            <button
                              type="button"
                              onClick={() => setActiveDropdown(activeDropdown === emp.id ? null : emp.id)}
                              className="group flex items-center gap-1.5 focus:outline-none cursor-pointer"
                              title="Change status (Admin, HR, Manager)"
                            >
                              <StatusBadge status={emp.status} />
                              <ChevronDown
                                size={12}
                                className={`text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200 transition-transform ${
                                  activeDropdown === emp.id ? "rotate-180" : ""
                                }`}
                              />
                            </button>

                            {activeDropdown === emp.id && (
                              <>
                                <div
                                  className="fixed inset-0 z-40"
                                  onClick={() => setActiveDropdown(null)}
                                />
                                <div className="absolute left-0 top-full mt-1.5 w-44 z-50 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                                  <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                    Change Status
                                  </p>
                                  {[
                                    { id: "active", label: "Active", dot: "bg-emerald-500" },
                                    { id: "disabled", label: "Disabled", dot: "bg-slate-400" },
                                    { id: "onhold", label: "On Hold", dot: "bg-amber-500" },
                                    { id: "fired", label: "Fired", dot: "bg-rose-500" },
                                    { id: "resigned", label: "Resigned", dot: "bg-purple-500" },
                                    { id: "on_leave", label: "On Leave", dot: "bg-amber-400" },
                                  ].map((st) => (
                                    <button
                                      key={st.id}
                                      type="button"
                                      onClick={() => {
                                        setActiveDropdown(null);
                                        if (emp.status !== st.id && onStatusUpdate) {
                                          onStatusUpdate(emp.id, st.id as EmployeeStatus);
                                        }
                                      }}
                                      className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                                        emp.status === st.id
                                          ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                                          : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                                      }`}
                                    >
                                      <span className={`h-2 w-2 rounded-full ${st.dot}`} />
                                      <span>{st.label}</span>
                                      {emp.status === st.id && (
                                        <Check size={13} className="ml-auto text-indigo-600 dark:text-indigo-400" />
                                      )}
                                    </button>
                                  ))}
                                </div>
                              </>
                            )}
                          </div>
                        ) : (
                          <StatusBadge status={emp.status} />
                        )}
                      </td>

                      {/* Joined Date */}
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                        {formatDate(emp.dateOfJoining)}
                      </td>

                      {/* Salary */}
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                        {formatCurrency(emp.salary ?? (emp as unknown as Record<string, unknown>).ctc ?? 0)}
                      </td>

                      {/* Actions */}
                      <td className="relative px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/employee/${emp.id}`}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
                            title="View 360° Profile"
                          >
                            <Eye size={15} />
                          </Link>
                          <Link
                            href={`/employee/edit/${emp.id}`}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
                            title="Edit Employee"
                          >
                            <Pencil size={15} />
                          </Link>
                          {onPromoteRequest && (
                            <button
                              type="button"
                              onClick={() => onPromoteRequest(emp)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-950/40"
                              title="Promote Employee (Advance Designation)"
                            >
                              <TrendingUp size={15} />
                            </button>
                          )}
                          {canChangeStatus && (
                            <button
                              type="button"
                              onClick={() => setPasswordEmployee(emp)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-950/40"
                              title="Set / Reset Initial Login Password"
                            >
                              <KeyRound size={15} />
                            </button>
                          )}
                          {canTransfer && onTransferRequest && (
                            <button
                              type="button"
                              disabled={isSelfTransfer(user, emp)}
                              onClick={() => onTransferRequest(emp)}
                              className={`rounded-lg p-1.5 transition ${
                                isSelfTransfer(user, emp)
                                  ? "opacity-25 cursor-not-allowed text-slate-300 dark:text-slate-600"
                                  : "text-slate-400 hover:bg-violet-50 hover:text-violet-600 dark:hover:bg-violet-950/40"
                              }`}
                              title={
                                isSelfTransfer(user, emp)
                                  ? "Self-transfer is prohibited by policy"
                                  : "Raise Branch Transfer Request"
                              }
                            >
                              <ArrowRightLeft size={15} />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setIdCardEmployee(emp)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-950/40"
                            title="View & Download ID Card"
                          >
                            <Contact size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setHistoryEmployee(emp)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-950/40"
                            title="View Full Onboarding & Pre-Hire Lifecycle History"
                          >
                            <History size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteRequest(emp)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                            title="Delete Employee"
                          >
                            <Trash2 size={15} />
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

        {/* Pagination footer */}
        {total > 0 && (
          <div className="border-t border-slate-200 px-6 dark:border-slate-800">
            <div className="flex flex-col gap-2 py-1">
              {onPaginationModeToggle && (
                <div className="flex items-center justify-end pt-3">
                  <div className="inline-flex items-center rounded-lg bg-slate-100 p-0.5 text-xs font-medium dark:bg-slate-800">
                    <button
                      type="button"
                      onClick={() => onPaginationModeToggle("offset")}
                      className={`rounded-md px-2.5 py-1 text-xs transition ${
                        paginationMode === "offset"
                          ? "bg-white font-semibold text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
                          : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                      }`}
                    >
                      Numbered Pages
                    </button>
                    <button
                      type="button"
                      onClick={() => onPaginationModeToggle("cursor")}
                      className={`rounded-md px-2.5 py-1 text-xs transition ${
                        paginationMode === "cursor"
                          ? "bg-indigo-600 font-semibold text-white shadow-sm"
                          : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                      }`}
                    >
                      Cursor Streaming
                    </button>
                  </div>
                </div>
              )}

              {paginationMode === "cursor" && cursorPageInfo && onCursorNext && onCursorPrev ? (
                <CursorPagination
                  pageInfo={cursorPageInfo}
                  onNext={onCursorNext}
                  onPrev={onCursorPrev}
                  onLimitChange={onPageSizeChange}
                  isLoading={isLoading}
                />
              ) : (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={total}
                  pageSize={pageSize}
                  onPageChange={onPageChange}
                  onPageSizeChange={onPageSizeChange}
                />
              )}
            </div>
          </div>
        )}
      </div>

      {/* Set / Reset Employee Password Modal */}
      {passwordEmployee && (
        <SetEmployeePasswordModal
          isOpen={!!passwordEmployee}
          onClose={() => setPasswordEmployee(null)}
          employee={passwordEmployee}
          onSuccess={() => {
            if (onStatusUpdate) {
              onStatusUpdate(passwordEmployee.id, "active");
            }
          }}
        />
      )}

      {/* Official Employee ID Card Modal */}
      {idCardEmployee && (
        <IdCardModal
          isOpen={!!idCardEmployee}
          onClose={() => setIdCardEmployee(null)}
          employee={idCardEmployee}
        />
      )}

      {/* Onboarding & Lifecycle History Audit Modal */}
      {historyEmployee && (
        <EmployeeOnboardingHistoryModal
          isOpen={!!historyEmployee}
          onClose={() => setHistoryEmployee(null)}
          employee={historyEmployee}
          onSetPassword={(emp) => setPasswordEmployee(emp)}
        />
      )}
    </div>
  );
}
