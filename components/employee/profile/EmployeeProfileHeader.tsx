"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, Phone, MapPin, Calendar, Pencil, Printer, Building2, ShieldCheck, ChevronDown, Check, Contact, ArrowRightLeft, Clock, History } from "lucide-react";
import { Employee, EmployeeStatus } from "@/types/employee";
import { StatusBadge } from "@/components/common/StatusBadge";
import { formatDate } from "@/lib/utils";
import { triggerPrint } from "@/lib/exportUtils";
import { useAuth } from "@/providers/AuthProvider";
import { employeeService } from "@/services/employee.service";
import { canTransferEmployee, isSelfTransfer } from "@/lib/permissions";
import { transferService } from "@/services/transfer.service";
import { UserAvatar } from "@/components/common/UserAvatar";
import { IdCardModal } from "@/components/id-card/IdCardModal";
import { TransferBranchModal } from "@/components/employee/modals/TransferBranchModal";
import { EmployeeOnboardingHistoryModal } from "@/components/employee/modals/EmployeeOnboardingHistoryModal";
import toast from "react-hot-toast";

interface EmployeeProfileHeaderProps {
  employee: Employee;
  onStatusChanged?: (newStatus: EmployeeStatus) => void;
  onEmployeeUpdated?: (updatedEmployee: Employee) => void;
}

export function EmployeeProfileHeader({ employee, onStatusChanged, onEmployeeUpdated }: EmployeeProfileHeaderProps) {
  const { user } = useAuth();
  const [currentStatus, setCurrentStatus] = useState<EmployeeStatus>(employee.status);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isIdCardOpen, setIsIdCardOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const isSelf = isSelfTransfer(user, employee);
  const canTransfer = canTransferEmployee(user);
  const activeTransfer = transferService.getActiveTransferByEmployeeId(employee.id);

  const canChangeStatus =
    user?.role === "super_admin" ||
    user?.role === "admin" ||
    user?.role === "hr_manager" ||
    user?.role === "manager" ||
    user?.role === "department_head";

  const handleStatusChange = async (newStatus: EmployeeStatus) => {
    setDropdownOpen(false);
    if (newStatus === currentStatus) return;
    setUpdating(true);
    try {
      await employeeService.updateStatus(employee.id, newStatus);
      setCurrentStatus(newStatus);
      if (onStatusChanged) onStatusChanged(newStatus);
      toast.success(`Employee status updated to '${newStatus.replace("_", " ")}'`);
    } catch {
      toast.error("Failed to update status");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      {/* Decorative Banner */}
      <div className="h-32 bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-800" />

      {/* Profile Bar */}
      <div className="px-6 pb-6 pt-0 sm:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          {/* Avatar & Details */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="-mt-16 h-28 w-28 shrink-0 overflow-hidden rounded-3xl border-4 border-white bg-slate-100 shadow-xl dark:border-slate-900 dark:bg-slate-800">
              <UserAvatar
                name={employee.name}
                src={employee.avatar}
                size="custom"
                className="h-full w-full rounded-2xl"
                textClassName="text-4xl"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                  {employee.name}
                </h1>
                {canChangeStatus ? (
                  <div className="relative inline-block text-left">
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() => setDropdownOpen(!dropdownOpen)}
                      className="group flex items-center gap-1.5 focus:outline-none cursor-pointer"
                      title="Change status (Admin, HR, Manager)"
                    >
                      <StatusBadge status={currentStatus} />
                      <ChevronDown
                        size={13}
                        className={`text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200 transition-transform ${
                          dropdownOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {dropdownOpen && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
                        <div className="absolute left-0 top-full mt-1.5 w-48 z-50 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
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
                              onClick={() => handleStatusChange(st.id as EmployeeStatus)}
                              className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                                currentStatus === st.id
                                  ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                                  : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                              }`}
                            >
                              <span className={`h-2 w-2 rounded-full ${st.dot}`} />
                              <span>{st.label}</span>
                              {currentStatus === st.id && (
                                <Check size={13} className="ml-auto text-indigo-600 dark:text-indigo-400" />
                              )}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <StatusBadge status={currentStatus} />
                )}
              </div>
              <p className="mt-1 text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                {employee.designation} • <span className="text-slate-500 dark:text-slate-400">{employee.department}</span>
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                <span className="text-xs font-mono text-slate-400">
                  ID: {employee.employeeId}
                </span>
                {employee.branchName && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200/80 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-900/50 px-2 py-0.5 rounded-lg">
                    <Building2 size={12} />
                    <span className="font-mono font-bold">{employee.branchCompanyId || "HQ-01"}</span>
                    <span>• {employee.branchName}</span>
                  </span>
                )}
                {employee.role === "super_admin" ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900/50 px-2 py-0.5 rounded-lg">
                    Super Admin (All Branches)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/50 px-2 py-0.5 rounded-lg">
                    Branch Access Scoped
                  </span>
                )}
                {activeTransfer && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/50 px-2 py-0.5 rounded-lg">
                    <Clock size={12} className="animate-pulse" />
                    <span>Transfer Pending ➔ {activeTransfer.toBranchCompanyId}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            {canTransfer && (
              <button
                type="button"
                disabled={isSelf}
                onClick={() => setIsTransferModalOpen(true)}
                className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition shadow-sm ${
                  isSelf
                    ? "border-slate-200 bg-slate-50 text-slate-400 opacity-40 cursor-not-allowed dark:border-slate-800 dark:bg-slate-800"
                    : "border-violet-200 bg-violet-50/70 text-violet-700 hover:bg-violet-100 dark:border-violet-800/60 dark:bg-violet-950/40 dark:text-violet-300"
                }`}
                title={
                  isSelf
                    ? "Self-transfer is prohibited by policy"
                    : "Raise Branch Transfer Request"
                }
              >
                <ArrowRightLeft size={15} />
                <span>Transfer Branch</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsIdCardOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-indigo-400"
            >
              <Contact size={15} className="text-indigo-500" />
              <span>ID Card</span>
            </button>
            <button
              type="button"
              onClick={() => setIsHistoryOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-emerald-400"
            >
              <History size={15} className="text-emerald-500" />
              <span>Onboarding History</span>
            </button>
            <button
              type="button"
              onClick={triggerPrint}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
            >
              <Printer size={15} />
              <span>Print Dossier</span>
            </button>
            <Link
              href={`/employee/edit/${employee.id}`}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 transition hover:bg-indigo-700"
            >
              <Pencil size={15} />
              <span>Edit Profile</span>
            </Link>
          </div>
        </div>

        {/* Quick Contact & Metadata Strip */}
        <div className="mt-6 flex flex-wrap items-center gap-y-2 gap-x-6 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span className="flex items-center gap-1.5">
            <Mail size={15} className="text-slate-400" />
            <a href={`mailto:${employee.email}`} className="hover:text-indigo-600">{employee.email}</a>
          </span>
          <span className="flex items-center gap-1.5">
            <Phone size={15} className="text-slate-400" />
            <a href={`tel:${employee.phone}`} className="hover:text-indigo-600">{employee.phone}</a>
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin size={15} className="text-slate-400" />
            <span>{employee.address?.city}, {employee.address?.country}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar size={15} className="text-slate-400" />
            <span>Joined {formatDate(employee.dateOfJoining)}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck size={15} className="text-slate-400" />
            <span className="capitalize">{employee.employmentType.replace("_", " ")}</span>
          </span>
        </div>
      </div>

      {/* ID Card Modal */}
      <IdCardModal
        employee={employee}
        isOpen={isIdCardOpen}
        onClose={() => setIsIdCardOpen(false)}
      />

      {/* Transfer Branch Modal */}
      {isTransferModalOpen && (
        <TransferBranchModal
          isOpen={isTransferModalOpen}
          employee={employee}
          onClose={() => setIsTransferModalOpen(false)}
          onTransferSuccess={(updated) => {
            if (updated && onEmployeeUpdated) {
              onEmployeeUpdated(updated);
            }
          }}
        />
      )}

      {/* Onboarding & Lifecycle History Modal */}
      {isHistoryOpen && (
        <EmployeeOnboardingHistoryModal
          isOpen={isHistoryOpen}
          onClose={() => setIsHistoryOpen(false)}
          employee={employee}
        />
      )}
    </div>
  );
}
