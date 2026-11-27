"use client";

import React from "react";
import { Search, Lock, RotateCcw, X, Filter } from "lucide-react";
import { departmentService } from "@/services/department.service";
import { companyService } from "@/services/company.service";
import { useAuth } from "@/providers/AuthProvider";
import { canAccessAllBranches } from "@/lib/permissions";
import { Department } from "@/types/department";
import { CompanyBranch } from "@/types/company";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import { metadataService } from "@/services/metadata.service";

interface EmployeeFilterProps {
  search: string;
  onSearchChange: (value: string) => void;
  department: string;
  onDepartmentChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  employmentType: string;
  onEmploymentTypeChange: (value: string) => void;
  branchFilter?: string;
  onBranchChange?: (value: string) => void;
  onReset: () => void;
}

export default function EmployeeFilter({
  search,
  onSearchChange,
  department,
  onDepartmentChange,
  status,
  onStatusChange,
  employmentType,
  onEmploymentTypeChange,
  branchFilter = "all",
  onBranchChange,
  onReset,
}: EmployeeFilterProps) {
  const { user } = useAuth();
  const [departments, setDepartments] = React.useState<Department[]>([]);
  const [branches, setBranches] = React.useState<CompanyBranch[]>([]);

  const isGlobalUser = canAccessAllBranches(user);

  React.useEffect(() => {
    departmentService.getDepartments().then(setDepartments).catch(() => {});
    const storedBranches = companyService.getStoredBranches();
    if (storedBranches && storedBranches.length > 0) {
      setBranches(storedBranches);
    }
  }, []);

  const branchOptions: SelectOption[] = [
    { value: "all", label: "All Corporate Branches", badge: "Global", badgeColor: "rose" },
    ...branches.map((b) => ({
      value: b.id,
      label: `${b.name} (${b.branchCompanyId})`,
      badge: b.isHeadquarters ? "HQ" : b.branchCompanyId,
      badgeColor: b.isHeadquarters ? ("rose" as const) : ("indigo" as const),
    })),
  ];

  const departmentOptions: SelectOption[] = [
    { value: "all", label: "All Departments" },
    ...departments.map((d) => ({ value: d.name, label: d.name })),
  ];

  const statusOptions: SelectOption[] = metadataService.getEmployeeStatuses().map((s) => ({
    value: s.value,
    label: s.label,
    colorDot: s.colorDot,
    badge: s.badge,
    badgeColor: (s.badgeColor as SelectOption["badgeColor"]) || undefined,
  }));

  const contractOptions: SelectOption[] = metadataService.getEmploymentTypes().map((t) => ({
    value: t.value,
    label: t.label,
  }));

  const isFiltered =
    search ||
    (department && department !== "all") ||
    (status && status !== "all") ||
    (employmentType && employmentType !== "all") ||
    (isGlobalUser && branchFilter && branchFilter !== "all");

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
      {/* Tier 1: Full-Width Search Input */}
      <div className="relative w-full">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search by name, email, employee ID or designation..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-10 text-xs text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white placeholder:text-slate-400"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            title="Clear search"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Tier 2: Responsive Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-2.5 items-center">
        {/* Branch Filter for Super Admin OR Locked Branch Indicator for Branch Roles */}
        {isGlobalUser ? (
          <CustomSelect
            value={branchFilter}
            onChange={(val) => onBranchChange?.(val)}
            options={branchOptions}
            placeholder="Filter Branch..."
            size="sm"
            className="w-full"
          />
        ) : (
          <div
            className="flex h-9 items-center justify-between rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-3 text-xs font-semibold text-indigo-700 dark:border-indigo-900/50 dark:bg-indigo-950/40 dark:text-indigo-300"
            title="Your view is strictly isolated to this branch"
          >
            <div className="flex items-center gap-1.5 truncate">
              <Lock size={12} className="text-indigo-500 shrink-0" />
              <span className="truncate">{user?.branchName || "Assigned Branch"}</span>
            </div>
            <span className="rounded-md bg-indigo-200/60 dark:bg-indigo-900/60 px-1.5 py-0.5 text-[10px] font-mono font-bold shrink-0">
              {user?.branchCompanyId || "HQ-01"}
            </span>
          </div>
        )}

        {/* Department */}
        <CustomSelect
          value={department}
          onChange={(val) => onDepartmentChange(val)}
          options={departmentOptions}
          size="sm"
          className="w-full"
        />

        {/* Status */}
        <CustomSelect
          value={status}
          onChange={(val) => onStatusChange(val)}
          options={statusOptions}
          size="sm"
          className="w-full"
        />

        {/* Employment Type */}
        <CustomSelect
          value={employmentType}
          onChange={(val) => onEmploymentTypeChange(val)}
          options={contractOptions}
          size="sm"
          className="w-full"
        />

        {/* Reset / Actions */}
        {isFiltered ? (
          <button
            type="button"
            onClick={onReset}
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/80 px-3 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-400 dark:hover:bg-rose-900/60 cursor-pointer"
            title="Reset Filters"
          >
            <RotateCcw size={13} />
            <span>Reset Filters</span>
          </button>
        ) : (
          <div className="hidden xl:flex h-9 items-center justify-center rounded-xl border border-dashed border-slate-200 px-3 text-[11px] font-medium text-slate-400 dark:border-slate-800">
            <Filter size={12} className="mr-1.5 text-slate-400" />
            <span>Active Filters (0)</span>
          </div>
        )}
      </div>
    </div>
  );
}