"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  ArrowRightLeft,
  Building2,
  Calendar,
  User,
  Briefcase,
  AlertTriangle,
  X,
  Loader2,
  CheckCircle2,
  ShieldAlert,
  Send,
  Ban,
  Search,
  Check,
  Lock,
} from "lucide-react";
import { Employee } from "@/types/employee";
import { CompanyBranch } from "@/types/company";
import { Department } from "@/types/department";
import { companyService, DEFAULT_BRANCHES } from "@/services/company.service";
import { departmentService } from "@/services/department.service";
import { employeeService } from "@/services/employee.service";
import { transferService } from "@/services/transfer.service";
import { useAuth } from "@/providers/AuthProvider";
import { isSelfTransfer, isSuperAdmin } from "@/lib/permissions";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import { UserAvatar } from "@/components/common/UserAvatar";
import { BranchTransferRequest } from "@/types/transfer";
import toast from "react-hot-toast";

interface TransferBranchModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee?: Employee | null;
  onTransferSuccess?: (updatedEmployee?: Employee, newRequest?: BranchTransferRequest) => void;
}

const TRANSFER_REASON_OPTIONS: SelectOption[] = [
  { value: "Employee Relocation Request", label: "Employee Relocation Request", badge: "Personal", badgeColor: "blue" },
  { value: "Branch Expansion & Leadership Assignment", label: "Branch Expansion & Leadership Assignment", badge: "Strategic", badgeColor: "indigo" },
  { value: "Client Site / Project Deployment", label: "Client Site / Project Deployment", badge: "Project", badgeColor: "amber" },
  { value: "Promotion & Department Reassignment", label: "Promotion & Department Reassignment", badge: "Promotion", badgeColor: "emerald" },
  { value: "Operational Workforce Rebalancing", label: "Operational Workforce Rebalancing", badge: "Operations", badgeColor: "purple" },
  { value: "Other Administrative Transfer", label: "Other Administrative Transfer", badge: "General", badgeColor: "slate" },
];

export function TransferBranchModal({
  isOpen,
  onClose,
  employee: initialEmployee,
  onTransferSuccess,
}: TransferBranchModalProps) {
  const { user } = useAuth();

  // Employee selection states
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(initialEmployee || null);
  const [employeeSearchQuery, setEmployeeSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [allEmployees, setAllEmployees] = useState<Employee[]>([]);

  // Form states
  const [branches, setBranches] = useState<CompanyBranch[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [targetBranchId, setTargetBranchId] = useState("");
  const [effectiveDate, setEffectiveDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [reason, setReason] = useState("Employee Relocation Request");
  const [notes, setNotes] = useState("");
  const [newDepartment, setNewDepartment] = useState("");
  const [newManagerName, setNewManagerName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load branches, departments, and employees on open
  useEffect(() => {
    if (isOpen) {
      // 1. Load branches with fallback
      let storedBranches = companyService.getStoredBranches();
      if (storedBranches.length <= 1) {
        // Supplement with standard corporate network branches so there are always destinations
        const extra = DEFAULT_BRANCHES.filter(
          (db) => !storedBranches.some((sb) => sb.branchCompanyId === db.branchCompanyId || sb.id === db.id)
        );
        storedBranches = [...storedBranches, ...extra];
      }
      setBranches(storedBranches);

      // 2. Load departments
      departmentService.getDepartments().then(setDepartments).catch(() => {});

      // 3. Load all employees for search
      const empList = employeeService.getStoredEmployees();
      setAllEmployees(empList);

      // 4. If initialEmployee was provided, set it
      if (initialEmployee) {
        setSelectedEmployee(initialEmployee);
        setEmployeeSearchQuery(initialEmployee.employeeId || initialEmployee.name);
        setNewDepartment(initialEmployee.department || "");
        setNewManagerName(initialEmployee.managerName || "");

        const eligible = storedBranches.filter(
          (b) => b.id !== initialEmployee.branchId && b.branchCompanyId !== initialEmployee.branchCompanyId
        );
        if (eligible.length > 0) {
          setTargetBranchId(eligible[0].id);
        }
      } else {
        setSelectedEmployee(null);
        setEmployeeSearchQuery("");
        setNewDepartment("");
        setNewManagerName("");
        if (storedBranches.length > 1) {
          setTargetBranchId(storedBranches[1].id);
        }
      }

      setEffectiveDate(new Date().toISOString().split("T")[0]);
      setNotes("");
    }
  }, [isOpen, initialEmployee]);

  // Filter employees matching search query
  const searchResults = useMemo(() => {
    if (!employeeSearchQuery.trim() || selectedEmployee) return [];
    const q = employeeSearchQuery.toLowerCase().trim();
    return allEmployees.filter(
      (emp) =>
        emp.name.toLowerCase().includes(q) ||
        (emp.employeeId && emp.employeeId.toLowerCase().includes(q)) ||
        (emp.designation && emp.designation.toLowerCase().includes(q)) ||
        (emp.department && emp.department.toLowerCase().includes(q))
    ).slice(0, 6);
  }, [employeeSearchQuery, allEmployees, selectedEmployee]);

  // Handle employee selection
  const handleSelectEmployee = (emp: Employee) => {
    setSelectedEmployee(emp);
    setEmployeeSearchQuery(`${emp.name} (${emp.employeeId})`);
    setNewDepartment(emp.department || "");
    setNewManagerName(emp.managerName || "");

    // Automatically pick an eligible target branch
    const eligible = branches.filter(
      (b) => b.id !== emp.branchId && b.branchCompanyId !== emp.branchCompanyId
    );
    if (eligible.length > 0) {
      setTargetBranchId(eligible[0].id);
    }
  };

  const handleClearEmployee = () => {
    setSelectedEmployee(null);
    setEmployeeSearchQuery("");
    setNewDepartment("");
    setNewManagerName("");
  };

  // Check self-transfer prohibition
  const isSelf = selectedEmployee ? isSelfTransfer(user, selectedEmployee) : false;

  // Filter out current branch from available targets
  const eligibleBranches = useMemo(() => {
    if (!selectedEmployee) return branches;
    return branches.filter(
      (b) => b.id !== selectedEmployee.branchId && b.branchCompanyId !== selectedEmployee.branchCompanyId
    );
  }, [branches, selectedEmployee]);

  const targetBranch = branches.find((b) => b.id === targetBranchId);

  const branchOptions: SelectOption[] = eligibleBranches.map((b) => ({
    value: b.id,
    label: `${b.name || (b as any).branchName} (${b.branchCompanyId})`,
    description: `${b.city}, ${b.state} • ${(b.branchType || b.type || "branch").toUpperCase()}`,
    badge: b.isHeadquarters ? "HQ" : b.branchCompanyId,
    badgeColor: b.isHeadquarters ? ("rose" as const) : ("indigo" as const),
  }));

  const departmentOptions: SelectOption[] = departments.map((d) => ({
    value: d.name,
    label: d.name,
  }));

  const handleConfirmTransfer = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedEmployee) {
      toast.error("Please search and select an employee for the transfer");
      return;
    }

    if (isSelf) {
      toast.error("Self-transfer requests are prohibited by company policy.");
      return;
    }

    if (!targetBranch) {
      toast.error("Please select a target destination branch where you want to transfer");
      return;
    }

    if (!user) {
      toast.error("You must be logged in to initiate a transfer request");
      return;
    }

    setIsSubmitting(true);
    try {
      const newRequest = await transferService.createTransferRequest(
        {
          employeeId: selectedEmployee.id,
          targetBranchId: targetBranch.id,
          targetBranchCompanyId: targetBranch.branchCompanyId,
          targetBranchName: targetBranch.name || (targetBranch as any).branchName,
          effectiveDate,
          reason,
          notes: notes.trim(),
          newDepartment: newDepartment || selectedEmployee.department,
          newManagerName: newManagerName.trim() || selectedEmployee.managerName,
        },
        user
      );

      toast.success(
        `Transfer request for ${selectedEmployee.name} raised to ${targetBranch.name} (${targetBranch.branchCompanyId})! Awaiting acceptance.`
      );

      if (onTransferSuccess) {
        onTransferSuccess(undefined, newRequest);
      }
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to raise transfer request");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:p-7">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400">
              <ArrowRightLeft size={22} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Initiate Employee Branch Transfer
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Two-way approval workflow: Target branch must review & accept before employee is relocated
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        {/* STEP 1: Search Employee by ID or Name */}
        <div className="mt-5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
            1. Search Employee by ID or Name <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={employeeSearchQuery}
              onChange={(e) => {
                setEmployeeSearchQuery(e.target.value);
                if (selectedEmployee) setSelectedEmployee(null);
              }}
              placeholder="Enter Employee ID (e.g. WD-1002) or Name..."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-10 text-xs font-semibold text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-600/20 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
            />
            {selectedEmployee ? (
              <button
                type="button"
                onClick={handleClearEmployee}
                title="Change Employee"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X size={16} />
              </button>
            ) : null}

            {/* Dropdown search results */}
            {searchResults.length > 0 && !selectedEmployee && (
              <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-56 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                {searchResults.map((emp) => (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => handleSelectEmployee(emp)}
                    className="flex w-full items-center gap-3 rounded-xl p-2.5 text-left text-xs transition hover:bg-indigo-50 dark:hover:bg-indigo-950/40"
                  >
                    <UserAvatar name={emp.name} src={emp.avatar} size="sm" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 dark:text-white truncate">
                          {emp.name}
                        </span>
                        <span className="font-mono text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-1.5 py-0.5 rounded">
                          {emp.employeeId}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 truncate">
                        {emp.designation} • {emp.department} • {emp.branchCompanyId || "HQ-01"}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
          {!selectedEmployee && employeeSearchQuery.trim() && searchResults.length === 0 && (
            <p className="mt-1 text-[11px] text-amber-600 dark:text-amber-400">
              No employee matches "{employeeSearchQuery}". Please check the ID or name.
            </p>
          )}
        </div>

        {/* Selected Employee Summary Card */}
        {selectedEmployee && (
          <div className="mt-4 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 dark:border-indigo-900/40 dark:bg-indigo-950/20">
            <div className="flex items-center justify-between border-b border-indigo-100/80 pb-2.5 dark:border-indigo-900/50">
              <div className="flex items-center gap-2.5">
                <UserAvatar name={selectedEmployee.name} src={selectedEmployee.avatar} size="md" />
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    {selectedEmployee.name}
                  </h4>
                  <p className="text-[11px] text-indigo-700 dark:text-indigo-300 font-semibold">
                    {selectedEmployee.designation} • {selectedEmployee.department}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="font-mono text-xs font-bold text-slate-700 bg-white dark:bg-slate-800 dark:text-slate-200 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700">
                  {selectedEmployee.employeeId}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Verified Staff</span>
              </div>
            </div>

            {/* Location Transition Visual */}
            <div className="mt-3 grid grid-cols-11 items-center gap-2 rounded-xl bg-white p-3 border border-slate-200/60 dark:bg-slate-900/60 dark:border-slate-700/60">
              <div className="col-span-5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                  Origin Branch (FROM)
                </span>
                <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {selectedEmployee.branchName || "Current Assigned Facility"}
                </p>
                <span className="font-mono text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                  {selectedEmployee.branchCompanyId || "HQ-01"}
                </span>
              </div>

              <div className="col-span-1 flex justify-center text-slate-400">
                <ArrowRightLeft size={16} className="text-violet-500" />
              </div>

              <div className="col-span-5 text-right">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                  Target Branch (WHERE)
                </span>
                <p className="text-xs font-bold text-violet-700 dark:text-violet-300 truncate">
                  {targetBranch?.name || (targetBranch as any)?.branchName || "Select Destination"}
                </p>
                <span className="font-mono text-[10px] font-bold text-violet-600 dark:text-violet-400">
                  {targetBranch?.branchCompanyId || "PENDING"}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Self-transfer prohibition alert */}
        {isSelf && (
          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/80 p-4 text-xs text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
            <Ban size={18} className="text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm">Self-Transfer Strictly Prohibited</p>
              <p className="mt-0.5 leading-relaxed text-[11px]">
                Under company operational policy, employees are not permitted to request branch transfers for themselves. Transfers must be initiated by an authorized administrator of your current branch or Super Admin.
              </p>
            </div>
          </div>
        )}

        {/* STEP 2: Transfer Destination & Parameters */}
        <form onSubmit={handleConfirmTransfer} className="mt-5 space-y-4">
          {/* Target Branch Selector */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
              2. Destination Branch (WHERE to transfer) <span className="text-rose-500">*</span>
            </label>
            <CustomSelect
              options={branchOptions}
              value={targetBranchId}
              onChange={setTargetBranchId}
              placeholder="Select destination branch..."
            />
            {eligibleBranches.length === 0 && selectedEmployee && (
              <p className="mt-1 text-[11px] text-amber-600">
                No other corporate branches available in the network for this company.
              </p>
            )}
          </div>

          {/* Department & Reporting Manager Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Target Department
              </label>
              {departmentOptions.length > 0 ? (
                <CustomSelect
                  options={departmentOptions}
                  value={newDepartment}
                  onChange={setNewDepartment}
                  placeholder="Select target department..."
                />
              ) : (
                <input
                  type="text"
                  value={newDepartment}
                  onChange={(e) => setNewDepartment(e.target.value)}
                  placeholder="e.g. Engineering"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-2.5 px-3 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                />
              )}
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Target Reporting Manager
              </label>
              <input
                type="text"
                value={newManagerName}
                onChange={(e) => setNewManagerName(e.target.value)}
                placeholder="Manager name at destination..."
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-2.5 px-3.5 text-xs text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
            </div>
          </div>

          {/* Transfer Reason & Effective Date */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Official Transfer Reason <span className="text-rose-500">*</span>
              </label>
              <CustomSelect
                options={TRANSFER_REASON_OPTIONS}
                value={reason}
                onChange={setReason}
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Proposed Effective Date <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Calendar size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="date"
                  value={effectiveDate}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => setEffectiveDate(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-3.5 text-xs font-semibold text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Confidential Justification Notes */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
              Confidential Justification & Relocation Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="State the business rationale, project assignment, or operational background for this transfer request..."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-3 text-xs text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
            />
          </div>

          {/* Confidentiality Watermark */}
          <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-2.5 text-[11px] text-slate-500 border border-slate-200/60 dark:bg-slate-800/40 dark:border-slate-800">
            <Lock size={13} className="text-amber-500 shrink-0" />
            <span>
              <strong>Confidential Record:</strong> Only the Super Admin and authorized Origin & Destination branch leaders will have visibility of this transfer request.
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isSelf || !selectedEmployee || !targetBranch}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 transition hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Submitting Transfer...</span>
                </>
              ) : (
                <>
                  <Send size={14} />
                  <span>Submit Transfer Request</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
