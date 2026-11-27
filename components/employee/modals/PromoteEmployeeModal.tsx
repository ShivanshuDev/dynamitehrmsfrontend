"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  TrendingUp,
  X,
  Loader2,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Percent,
  Calendar,
  Sparkles,
  Award,
  ChevronRight,
  User,
  Building2,
  Briefcase,
} from "lucide-react";
import { Employee, EmployeePromotionDTO } from "@/types/employee";
import { employeeService } from "@/services/employee.service";
import { companyService } from "@/services/company.service";
import { appDatabase, SectorDesignation } from "@/services/database/appDatabase.service";
import {
  classifyHierarchyBand,
  getDynamicRoleBandConfigs,
  getHierarchyRank,
  ROLE_BAND_CONFIGS,
} from "@/types/hierarchy";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import { UserAvatar } from "@/components/common/UserAvatar";
import { formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

interface PromoteEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee: Employee;
  onSuccess: (updated: Employee) => void;
}

export function PromoteEmployeeModal({
  isOpen,
  onClose,
  employee,
  onSuccess,
}: PromoteEmployeeModalProps) {
  const [activeSectorInfo, setActiveSectorInfo] = useState(() =>
    companyService.getActiveBusinessSector()
  );

  const [availableDesignations, setAvailableDesignations] = useState<SectorDesignation[]>([]);
  const [selectedDesignation, setSelectedDesignation] = useState<string>("");
  const [newSalary, setNewSalary] = useState<number>(employee.salary ? Math.round(employee.salary * 1.15) : 800000);
  const [selectedManagerId, setSelectedManagerId] = useState<string>(employee.managerId || "none");
  const [effectiveDate, setEffectiveDate] = useState<string>(() => new Date().toISOString().split("T")[0]);
  const [reason, setReason] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [candidates, setCandidates] = useState<Employee[]>([]);

  useEffect(() => {
    const handleSectorUpdate = () => {
      setActiveSectorInfo(companyService.getActiveBusinessSector());
    };
    window.addEventListener("sectorChange", handleSectorUpdate);
    return () => window.removeEventListener("sectorChange", handleSectorUpdate);
  }, []);

  const dynamicRoleBands = useMemo(() => {
    return getDynamicRoleBandConfigs(activeSectorInfo.sector);
  }, [activeSectorInfo.sector]);

  // Load higher designations and candidate managers when opened
  useEffect(() => {
    if (isOpen && employee) {
      const higher = appDatabase.getHigherDesignations(activeSectorInfo.sector, employee.designation);
      setAvailableDesignations(higher);

      if (higher.length > 0) {
        setSelectedDesignation(higher[0].name);
        // Suggest salary from designation min range if higher than 15% bump
        const defSalary = Math.max(Math.round(employee.salary * 1.15), higher[0].minSalary);
        setNewSalary(defSalary);
      } else {
        setSelectedDesignation("");
      }

      // Load branch candidates for new manager
      const all = employeeService.getStoredEmployees();
      const eligible = all.filter((e) => e.id !== employee.id);
      setCandidates(eligible);

      setSelectedManagerId(employee.managerId || "none");
      setEffectiveDate(new Date().toISOString().split("T")[0]);
      setReason(`Annual Performance Appraisal & Merit Promotion for exceptional contribution in ${employee.department}.`);
    }
  }, [isOpen, employee, activeSectorInfo.sector]);

  if (!isOpen) return null;

  const currentRank = getHierarchyRank(employee.designation, employee.role, activeSectorInfo.sector);
  const currentBand = classifyHierarchyBand(employee.designation, employee.role, activeSectorInfo.sector);
  const currentBandConfig = dynamicRoleBands[currentBand];

  const targetDesigObj = availableDesignations.find((d) => d.name === selectedDesignation);
  const targetRank = targetDesigObj
    ? targetDesigObj.rank
    : getHierarchyRank(selectedDesignation, undefined, activeSectorInfo.sector);
  const targetBand = targetDesigObj
    ? targetDesigObj.hierarchyBand
    : classifyHierarchyBand(selectedDesignation, undefined, activeSectorInfo.sector);
  const targetBandConfig = dynamicRoleBands[targetBand];

  // Calculate increment
  const salaryDiff = newSalary - (employee.salary || 0);
  const hikePercentage =
    employee.salary && employee.salary > 0
      ? Math.round((salaryDiff / employee.salary) * 1000) / 10
      : 0;

  const handleApplyPresetHike = (percent: number) => {
    const base = employee.salary || 500000;
    const computed = Math.round(base * (1 + percent / 100));
    setNewSalary(computed);
  };

  const designationOptions: SelectOption[] = availableDesignations.map((d) => {
    const bandConf = dynamicRoleBands[d.hierarchyBand];
    return {
      value: d.name,
      label: d.name,
      description: `Tier ${d.rank} • Suggested Range: ₹${(d.minSalary / 100000).toFixed(1)}L - ₹${(d.maxSalary / 100000).toFixed(1)}L`,
      badge: bandConf.label,
      badgeColor: (d.rank >= 6
        ? "rose"
        : d.rank === 5
        ? "purple"
        : d.rank === 4
        ? "indigo"
        : d.rank === 3
        ? "blue"
        : "emerald") as any,
    };
  });

  const managerOptions: SelectOption[] = [
    {
      value: "none",
      label: "None (Direct Branch Head / Apex Leadership)",
      description: "Employee reports directly to executive board",
      badge: "Apex Level",
      badgeColor: "rose" as const,
    },
    ...candidates.map((c) => {
      const band = classifyHierarchyBand(c.designation, c.role, activeSectorInfo.sector);
      const conf = dynamicRoleBands[band];
      return {
        value: c.id,
        label: `${c.name} (${c.employeeId})`,
        description: `${c.designation} • ${c.department}`,
        badge: conf.label,
        badgeColor: (band === "executive"
          ? "rose"
          : band === "manager"
          ? "purple"
          : band === "team_lead"
          ? "indigo"
          : band === "sde_2"
          ? "blue"
          : "emerald") as any,
      };
    }),
  ];

  const selectedManager = candidates.find((c) => c.id === selectedManagerId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDesignation) {
      toast.error("Please select a valid higher promotion designation");
      return;
    }

    if (newSalary <= (employee.salary || 0)) {
      toast.error("New salary should be greater than the employee's current salary for promotion");
      return;
    }

    setIsSubmitting(true);
    try {
      const dto: EmployeePromotionDTO = {
        employeeId: employee.id,
        newDesignation: selectedDesignation,
        newSalary,
        newManagerId: selectedManagerId === "none" ? undefined : selectedManagerId,
        newManagerName: selectedManager ? selectedManager.name : undefined,
        effectiveDate,
        reason: reason.trim(),
        promotedBy: "Branch Management & HR Board",
      };

      const updated = await employeeService.promoteEmployee(dto);
      toast.success(
        `🎉 Successfully promoted ${employee.name} to ${selectedDesignation}!`,
        { duration: 5000 }
      );
      onSuccess(updated);
      onClose();
    } catch (err: unknown) {
      toast.error((err as Error).message || "Promotion failed to persist.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <TrendingUp size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Promote Employee
                </h3>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                  Career Advancement
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Level-up designation, adjust compensation, and update career timeline for {activeSectorInfo.sector.replace(/^\d+\.\s*/, "")}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        {/* Current Employee Profile Snapshot */}
        <div className="mt-5 flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/80 p-4 dark:border-slate-800/60 dark:bg-slate-950/50">
          <div className="flex items-center gap-3.5">
            <UserAvatar name={employee.name} src={employee.avatar} size="lg" />
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {employee.name}
                </h4>
                <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                  ({employee.employeeId})
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {employee.department} • {employee.branchName || employee.branchCompanyId}
              </p>
              <div className="mt-1 flex items-center gap-2">
                <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${currentBandConfig?.badgeClass}`}>
                  Current: {currentBandConfig?.label} (Tier {currentRank})
                </span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  • {employee.designation}
                </span>
              </div>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[11px] font-medium text-slate-400">Current CTC</span>
            <p className="font-mono text-sm font-extrabold text-slate-800 dark:text-slate-200">
              {formatCurrency(employee.salary || 0)}
            </p>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Top-Level Designations Dropdown */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Higher / Top-Level Designation *
              </label>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <Sparkles size={12} />
                Strictly Higher Tiers ({availableDesignations.length} available)
              </span>
            </div>

            {availableDesignations.length > 0 ? (
              <CustomSelect
                options={designationOptions}
                value={selectedDesignation}
                onChange={(val) => {
                  setSelectedDesignation(val);
                  const desig = availableDesignations.find((d) => d.name === val);
                  if (desig && desig.minSalary > newSalary) {
                    setNewSalary(desig.minSalary);
                  }
                }}
                searchable
                placeholder="Select higher designation above current post..."
              />
            ) : (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
                Employee is already at the highest Executive Apex tier (Tier 6).
              </div>
            )}
            <p className="mt-1 text-[11px] text-slate-400">
              Only roles with rank strictly above Tier {currentRank} ({employee.designation}) are eligible for career promotion.
            </p>
          </div>

          {/* New Salary Compensation & Hike Calculator */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4 dark:border-slate-800/60 dark:bg-slate-950/30">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Proposed Annual CTC (INR) *
              </label>

              {/* Hike Percentage Badge */}
              <div
                className={`flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                  hikePercentage > 0
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300"
                    : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                <Percent size={11} />
                <span>
                  {hikePercentage > 0 ? `+${hikePercentage}% Hike` : "No Increment"}
                </span>
              </div>
            </div>

            <div className="relative">
              <input
                type="number"
                min={(employee.salary || 0) + 1000}
                step={5000}
                value={newSalary}
                onChange={(e) => setNewSalary(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-mono font-bold text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
                placeholder="e.g. 1500000"
                required
              />
            </div>

            {/* Quick Hike Presets */}
            <div className="mt-2.5 flex items-center gap-2">
              <span className="text-[11px] font-medium text-slate-400">Quick Increment:</span>
              {[10, 15, 20, 25, 30].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => handleApplyPresetHike(pct)}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 shadow-2xs hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-emerald-500 dark:hover:bg-emerald-950/40"
                >
                  +{pct}%
                </button>
              ))}
            </div>
          </div>

          {/* Reporting Line / Supervisor Assignment */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Assigned Supervisor / Reporting Authority
            </label>
            <CustomSelect
              options={managerOptions}
              value={selectedManagerId}
              onChange={(val) => setSelectedManagerId(val)}
              searchable
              placeholder="Assign superior reporting authority..."
            />
            <p className="mt-1 text-[11px] text-slate-400">
              Option to reassign direct supervisor to match the promoted tier.
            </p>
          </div>

          {/* Effective Date & Justification */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Effective Promotion Date *
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={effectiveDate}
                  onChange={(e) => setEffectiveDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Promotion Justification / Notes
              </label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Demonstrated exceptional technical leadership"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
            </div>
          </div>

          {/* Promotion Summary Dossier (Live Preview) */}
          <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/20">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300 mb-3">
              <Award size={14} className="text-emerald-600 dark:text-emerald-400" />
              <span>Promotion Summary Dossier</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              {/* Role Transition */}
              <div className="rounded-xl bg-white p-3 shadow-2xs border border-emerald-100 dark:border-emerald-950 dark:bg-slate-800">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Designation</span>
                <p className="mt-1 line-through text-slate-400 text-[11px]">{employee.designation}</p>
                <div className="mt-0.5 flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300">
                  <ArrowRight size={12} className="shrink-0 text-emerald-500" />
                  <span className="line-clamp-1">{selectedDesignation || "Select role"}</span>
                </div>
              </div>

              {/* Hierarchy Band */}
              <div className="rounded-xl bg-white p-3 shadow-2xs border border-emerald-100 dark:border-emerald-950 dark:bg-slate-800">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Hierarchy Band</span>
                <p className="mt-1 line-through text-slate-400 text-[11px]">
                  {currentBandConfig?.label || "Tier " + currentRank}
                </p>
                <div className="mt-0.5 flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300">
                  <ArrowRight size={12} className="shrink-0 text-emerald-500" />
                  <span className="line-clamp-1">{targetBandConfig?.label || "Tier " + targetRank}</span>
                </div>
              </div>

              {/* Compensation */}
              <div className="rounded-xl bg-white p-3 shadow-2xs border border-emerald-100 dark:border-emerald-950 dark:bg-slate-800">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Annual CTC</span>
                <p className="mt-1 line-through text-slate-400 text-[11px] font-mono">
                  {formatCurrency(employee.salary || 0)}
                </p>
                <div className="mt-0.5 flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300 font-mono">
                  <ArrowRight size={12} className="shrink-0 text-emerald-500" />
                  <span>{formatCurrency(newSalary)}</span>
                  <span className="text-[10px] font-extrabold text-emerald-600 bg-emerald-100 dark:bg-emerald-900/60 px-1 py-0.2 rounded ml-1">
                    +{hikePercentage}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting || !selectedDesignation}
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 active:scale-95 disabled:opacity-50 dark:bg-emerald-500 dark:hover:bg-emerald-600"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Processing Promotion...</span>
                </>
              ) : (
                <>
                  <TrendingUp size={14} />
                  <span>Confirm Promotion & Update Records</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
