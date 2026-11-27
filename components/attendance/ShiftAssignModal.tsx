"use client";

import React, { useState } from "react";
import {
  X,
  Calendar,
  Clock,
  CheckCircle2,
  Users,
  Building2,
  Sparkles,
  Check,
  Briefcase,
  AlertCircle,
} from "lucide-react";
import { ShiftDefinition, ShiftSchedule } from "@/types/attendance";
import { Employee } from "@/types/employee";
import { Department } from "@/types/department";
import { attendanceService, SHIFT_DEFINITIONS } from "@/services/attendance.service";
import { CustomSelect } from "@/components/common/CustomSelect";
import { UserAvatar } from "@/components/common/UserAvatar";
import toast from "react-hot-toast";

interface ShiftAssignModalProps {
  isOpen: boolean;
  employees: Employee[];
  departments: Department[];
  onClose: () => void;
  onShiftAssigned?: () => void;
}

export function ShiftAssignModal({
  isOpen,
  employees,
  departments,
  onClose,
  onShiftAssigned,
}: ShiftAssignModalProps) {
  const [targetType, setTargetType] = useState<"individual" | "department">("individual");
  const [selectedEmpId, setSelectedEmpId] = useState<string>(employees[0]?.id || "emp-nos-1005");
  const [selectedDeptName, setSelectedDeptName] = useState<string>(departments[0]?.name || "Engineering & Technology");
  const [selectedShiftId, setSelectedShiftId] = useState<string>("shift-gen");
  const [effectiveFrom, setEffectiveFrom] = useState<string>(new Date().toISOString().slice(0, 10));
  const [effectiveTo, setEffectiveTo] = useState<string>("");

  if (!isOpen) return null;

  const currentShift = SHIFT_DEFINITIONS.find((s) => s.id === selectedShiftId) || SHIFT_DEFINITIONS[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (targetType === "individual") {
      const emp = employees.find((e) => e.id === selectedEmpId);
      if (!emp) {
        toast.error("Please select an employee.");
        return;
      }
      attendanceService.assignShift({
        employeeId: emp.id,
        internalEmployeeId: emp.employeeId || emp.id,
        employeeName: emp.name,
        department: emp.department || "General",
        designation: emp.designation,
        shiftId: currentShift.id,
        shiftName: currentShift.name,
        shiftCode: currentShift.code,
        effectiveFrom,
        effectiveTo: effectiveTo || undefined,
        assignedBy: "Super Admin",
      });
      toast.success(`Assigned ${currentShift.name} to ${emp.name}!`);
    } else {
      const deptEmployees = employees.filter((e) => e.department === selectedDeptName);
      if (deptEmployees.length === 0) {
        toast.error(`No employees found in ${selectedDeptName}.`);
        return;
      }
      deptEmployees.forEach((emp) => {
        attendanceService.assignShift({
          employeeId: emp.id,
          internalEmployeeId: emp.employeeId || emp.id,
          employeeName: emp.name,
          department: emp.department || "General",
          designation: emp.designation,
          shiftId: currentShift.id,
          shiftName: currentShift.name,
          shiftCode: currentShift.code,
          effectiveFrom,
          effectiveTo: effectiveTo || undefined,
          assignedBy: "Super Admin",
        });
      });
      toast.success(`Assigned ${currentShift.name} to all ${deptEmployees.length} members of ${selectedDeptName}!`);
    }

    onShiftAssigned?.();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" />
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 my-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/60 p-5 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
              <Calendar size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Workforce Shift Allocation
                </h3>
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                  Roster Planner
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Assign rotational shift timings, grace thresholds, and night allowance policies
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {/* Allocation Scope Toggle */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1.5">
              Assignment Scope *
            </label>
            <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80 text-xs font-bold">
              <button
                type="button"
                onClick={() => setTargetType("individual")}
                className={`flex-1 rounded-lg py-1.5 transition flex items-center justify-center gap-1.5 ${
                  targetType === "individual"
                    ? "bg-white text-indigo-600 shadow-2xs dark:bg-slate-900 dark:text-indigo-400"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <Users size={13} />
                <span>Individual Employee</span>
              </button>
              <button
                type="button"
                onClick={() => setTargetType("department")}
                className={`flex-1 rounded-lg py-1.5 transition flex items-center justify-center gap-1.5 ${
                  targetType === "department"
                    ? "bg-white text-indigo-600 shadow-2xs dark:bg-slate-900 dark:text-indigo-400"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <Building2 size={13} />
                <span>Entire Department Roster</span>
              </button>
            </div>
          </div>

          {/* Target Selector */}
          {targetType === "individual" ? (
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
                Select Employee *
              </label>
              <CustomSelect
                value={selectedEmpId}
                onChange={(val) => setSelectedEmpId(val)}
                options={employees.map((emp) => ({
                  value: emp.id,
                  label: emp.name,
                  badge: emp.employeeId || emp.id,
                  badgeColor: "indigo" as const,
                  description: emp.department,
                }))}
                searchable={true}
                placeholder="Search employee..."
                size="sm"
              />
            </div>
          ) : (
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
                Select Department *
              </label>
              <CustomSelect
                value={selectedDeptName}
                onChange={(val) => setSelectedDeptName(val)}
                options={departments.map((dept) => ({
                  value: dept.name,
                  label: dept.name,
                  description: `${employees.filter((e) => e.department === dept.name).length} active employees`,
                }))}
                placeholder="Select department..."
                size="sm"
              />
            </div>
          )}

          {/* Shift Selection Cards */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-2">
              Select Shift Timing Policy *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SHIFT_DEFINITIONS.map((shift) => {
                const isSelected = selectedShiftId === shift.id;
                return (
                  <button
                    key={shift.id}
                    type="button"
                    onClick={() => setSelectedShiftId(shift.id)}
                    className={`rounded-2xl border p-3 text-left transition ${
                      isSelected
                        ? "border-indigo-600 bg-indigo-50/60 shadow-xs ring-2 ring-indigo-500/20 dark:border-indigo-500 dark:bg-indigo-950/40"
                        : "border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                        {shift.code}
                      </span>
                      {isSelected && (
                        <div className="flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-white">
                          <Check size={11} strokeWidth={3} />
                        </div>
                      )}
                    </div>
                    <h4 className="font-extrabold text-xs text-slate-900 dark:text-white">
                      {shift.name}
                    </h4>
                    <p className="mt-1 font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                      {shift.startTime} → {shift.endTime}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-400 line-clamp-2">
                      {shift.description}
                    </p>
                    {shift.nightAllowance && (
                      <span className="mt-2 inline-flex items-center gap-1 rounded-md bg-purple-50 px-1.5 py-0.5 text-[9px] font-bold text-purple-700 dark:bg-purple-950/60 dark:text-purple-300">
                        +₹{shift.nightAllowance}/Night Shift Subsidy
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Effective Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
                Effective From Date *
              </label>
              <input
                type="date"
                value={effectiveFrom}
                onChange={(e) => setEffectiveFrom(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
                Effective To Date (Optional)
              </label>
              <input
                type="date"
                value={effectiveTo}
                onChange={(e) => setEffectiveTo(e.target.value)}
                placeholder="Ongoing rotation"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 hover:bg-indigo-700 transition"
            >
              Confirm Shift Allocation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
