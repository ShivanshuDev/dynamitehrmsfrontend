"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  UserCheck,
  Building2,
  X,
  Loader2,
  ShieldCheck,
  User,
  ArrowRight,
  AlertCircle,
  Briefcase,
  ArrowUpRight,
  Users,
  UserPlus,
  Search,
  CheckCircle2,
  Filter,
  Sparkles,
  ChevronRight,
  Crown,
} from "lucide-react";
import { Employee } from "@/types/employee";
import { employeeService } from "@/services/employee.service";
import { companyService } from "@/services/company.service";
import { UserAvatar } from "@/components/common/UserAvatar";
import {
  classifyHierarchyBand,
  ROLE_BAND_CONFIGS,
  getDynamicRoleBandConfigs,
  getHierarchyRank,
  HierarchyRoleBand,
} from "@/types/hierarchy";
import { useConfirm } from "@/providers/ConfirmProvider";
import toast from "react-hot-toast";

interface AssignManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee: Employee;
  onSuccess: (updated: Employee) => void;
  initialMode?: "superior" | "subordinates";
}

export function AssignManagerModal({
  isOpen,
  onClose,
  employee,
  onSuccess,
  initialMode = "superior",
}: AssignManagerModalProps) {
  const { confirm } = useConfirm();
  const [activeTab, setActiveTab] = useState<"superior" | "subordinates">(initialMode);
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sector context
  const [activeSector, setActiveSector] = useState(() =>
    companyService.getActiveBusinessSector()
  );

  useEffect(() => {
    const handleSectorUpdate = () => {
      setActiveSector(companyService.getActiveBusinessSector());
    };
    window.addEventListener("sectorChange", handleSectorUpdate);
    return () => window.removeEventListener("sectorChange", handleSectorUpdate);
  }, []);

  const dynamicRoleBands = useMemo(() => {
    return getDynamicRoleBandConfigs(activeSector.sector);
  }, [activeSector.sector]);

  // Target employee rank
  const targetRank = useMemo(() => {
    return getHierarchyRank(employee.designation, employee.role, activeSector.sector);
  }, [employee, activeSector.sector]);

  const targetBand = useMemo(() => {
    return classifyHierarchyBand(employee.designation, employee.role, activeSector.sector);
  }, [employee, activeSector.sector]);

  // Set default tab based on rank
  useEffect(() => {
    if (initialMode) {
      setActiveTab(initialMode);
    } else if (targetRank === 6) {
      setActiveTab("subordinates");
    } else {
      setActiveTab("superior");
    }
  }, [initialMode, targetRank, isOpen]);

  // All employees in same branch
  const [allBranchEmployees, setAllBranchEmployees] = useState<Employee[]>([]);

  useEffect(() => {
    if (isOpen) {
      const all = employeeService.getStoredEmployees();
      const inBranch = all.filter((e) => {
        if (employee.branchId && e.branchId && e.branchId !== employee.branchId) {
          return false;
        }
        return true;
      });
      setAllBranchEmployees(inBranch);
      setNotes("");
    }
  }, [isOpen, employee]);

  // --- MODE 1: SUPERIOR / HIGHER POST STATE ---
  const [selectedSuperiorId, setSelectedSuperiorId] = useState<string>(employee.managerId || "none");
  const [superiorTierFilter, setSuperiorTierFilter] = useState<number | "all">("all");
  const [superiorSearch, setSuperiorSearch] = useState("");

  useEffect(() => {
    setSelectedSuperiorId(employee.managerId || "none");
  }, [employee.managerId, isOpen]);

  // Eligible higher post candidates:
  // Must not be self, must not be an indirect descendant (prevent cycle)
  const eligibleSuperiors = useMemo(() => {
    const descendantIds = new Set<string>();
    const findDescendants = (empId: string) => {
      allBranchEmployees.forEach((e) => {
        if (e.managerId === empId && !descendantIds.has(e.id)) {
          descendantIds.add(e.id);
          findDescendants(e.id);
        }
      });
    };
    findDescendants(employee.id);

    return allBranchEmployees.filter((e) => {
      if (e.id === employee.id) return false;
      if (descendantIds.has(e.id)) return false;
      return true;
    });
  }, [allBranchEmployees, employee.id]);

  // Candidates filtered by tier & search
  const filteredSuperiors = useMemo(() => {
    return eligibleSuperiors
      .filter((c) => {
        const rank = getHierarchyRank(c.designation, c.role, activeSector.sector);
        if (superiorTierFilter !== "all" && rank !== superiorTierFilter) {
          return false;
        }
        if (superiorSearch.trim()) {
          const q = superiorSearch.toLowerCase();
          const match =
            c.name.toLowerCase().includes(q) ||
            c.employeeId.toLowerCase().includes(q) ||
            c.designation.toLowerCase().includes(q) ||
            c.department.toLowerCase().includes(q);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const rankA = getHierarchyRank(a.designation, a.role, activeSector.sector);
        const rankB = getHierarchyRank(b.designation, b.role, activeSector.sector);
        if (rankB !== rankA) return rankB - rankA;
        return a.name.localeCompare(b.name);
      });
  }, [eligibleSuperiors, superiorTierFilter, superiorSearch, activeSector.sector]);

  // Target superior candidate
  const currentSuperior = allBranchEmployees.find((c) => c.id === employee.managerId);
  const targetSuperior = allBranchEmployees.find((c) => c.id === selectedSuperiorId);

  // Available higher tier numbers
  const higherTiersAvailable = useMemo(() => {
    const tiers = new Set<number>();
    eligibleSuperiors.forEach((c) => {
      const rank = getHierarchyRank(c.designation, c.role, activeSector.sector);
      if (rank > targetRank) {
        tiers.add(rank);
      }
    });
    return Array.from(tiers).sort((a, b) => b - a);
  }, [eligibleSuperiors, targetRank, activeSector.sector]);

  // --- MODE 2: SUBORDINATES STATE ---
  const [selectedSubordinateIds, setSelectedSubordinateIds] = useState<Set<string>>(new Set());
  const [subordinateSearch, setSubordinateSearch] = useState("");
  const [subordinateDeptFilter, setSubordinateDeptFilter] = useState("all");

  // Lower-post candidate reportees (rank < targetRank, or not self & not an ancestor)
  const eligibleSubordinates = useMemo(() => {
    // Ancestors of employee cannot be subordinates
    const ancestorIds = new Set<string>();
    let currMgrId = employee.managerId;
    while (currMgrId) {
      ancestorIds.add(currMgrId);
      const mgr = allBranchEmployees.find((e) => e.id === currMgrId);
      currMgrId = mgr?.managerId;
    }

    return allBranchEmployees.filter((e) => {
      if (e.id === employee.id) return false;
      if (ancestorIds.has(e.id)) return false;
      // Allow lower posts or equal ranks that don't cycle
      const rank = getHierarchyRank(e.designation, e.role, activeSector.sector);
      return rank <= targetRank;
    });
  }, [allBranchEmployees, employee.id, employee.managerId, targetRank, activeSector.sector]);

  // Existing reportees
  useEffect(() => {
    if (isOpen) {
      const currentReports = allBranchEmployees
        .filter((e) => e.managerId === employee.id)
        .map((e) => e.id);
      setSelectedSubordinateIds(new Set(currentReports));
    }
  }, [isOpen, allBranchEmployees, employee.id]);

  const filteredSubordinates = useMemo(() => {
    return eligibleSubordinates
      .filter((s) => {
        if (subordinateDeptFilter !== "all" && s.department !== subordinateDeptFilter) {
          return false;
        }
        if (subordinateSearch.trim()) {
          const q = subordinateSearch.toLowerCase();
          const match =
            s.name.toLowerCase().includes(q) ||
            s.employeeId.toLowerCase().includes(q) ||
            s.designation.toLowerCase().includes(q) ||
            s.department.toLowerCase().includes(q);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const rankA = getHierarchyRank(a.designation, a.role, activeSector.sector);
        const rankB = getHierarchyRank(b.designation, b.role, activeSector.sector);
        if (rankB !== rankA) return rankB - rankA;
        return a.name.localeCompare(b.name);
      });
  }, [eligibleSubordinates, subordinateDeptFilter, subordinateSearch, activeSector.sector]);

  // Unique departments for subordinate filter
  const subordinateDepartments = useMemo(() => {
    return Array.from(new Set(eligibleSubordinates.map((s) => s.department))).filter(Boolean);
  }, [eligibleSubordinates]);

  const toggleSubordinate = (id: string) => {
    setSelectedSubordinateIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAllSubordinates = () => {
    if (selectedSubordinateIds.size === filteredSubordinates.length) {
      setSelectedSubordinateIds(new Set());
    } else {
      setSelectedSubordinateIds(new Set(filteredSubordinates.map((s) => s.id)));
    }
  };

  if (!isOpen) return null;

  // --- SUBMIT HANDLERS WITH CUSTOM CONFIRM POPUP ---
  const handleSaveSuperior = async (e: React.FormEvent) => {
    e.preventDefault();

    const isNone = selectedSuperiorId === "none";
    const superiorName = isNone ? "Top Apex Executive (Direct Board Reporting)" : (targetSuperior?.name || "Selected Superior");
    const superiorPost = isNone ? "Direct Reporting" : `${targetSuperior?.designation} (Tier ${getHierarchyRank(targetSuperior?.designation, targetSuperior?.role, activeSector.sector)})`;

    const confirmed = await confirm({
      title: "Confirm Reporting Hierarchy Assignment",
      message: `Are you sure you want to assign ${superiorName} [${superiorPost}] as the reporting superior for ${employee.name} (${employee.designation})?`,
      confirmText: "Confirm Assignment",
      cancelText: "Review",
      isDestructive: false,
    });

    if (!confirmed) return;

    setIsSubmitting(true);
    try {
      const managerIdToSave = isNone ? null : selectedSuperiorId;
      const updated = await employeeService.assignReportingManager(
        employee.id,
        managerIdToSave,
        notes.trim() || undefined
      );

      if (managerIdToSave && targetSuperior) {
        toast.success(`Reporting line assigned! ${employee.name} now reports to ${targetSuperior.name}.`);
      } else {
        toast.success(`Reporting line updated! ${employee.name} is now designated at apex level.`);
      }

      onSuccess(updated);
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to assign reporting supervisor");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveSubordinates = async (e: React.FormEvent) => {
    e.preventDefault();

    const subIdsArray = Array.from(selectedSubordinateIds);
    const count = subIdsArray.length;

    const confirmed = await confirm({
      title: "Assign Direct Subordinates",
      message: `Are you sure you want to assign ${count} selected team member(s) to report directly under ${employee.name} (${employee.designation})?`,
      confirmText: `Assign ${count} Subordinates`,
      cancelText: "Review Selection",
      isDestructive: false,
    });

    if (!confirmed) return;

    setIsSubmitting(true);
    try {
      await employeeService.assignSubordinates(
        employee.id,
        subIdsArray,
        notes.trim() || undefined
      );

      toast.success(`Assigned ${count} direct subordinates under ${employee.name}.`);
      onSuccess(employee);
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to assign subordinates");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
      />

      {/* Modal Dialog */}
      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col rounded-3xl border border-slate-200/90 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 p-5 dark:border-slate-800 sm:p-6 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-600/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400">
              <UserCheck size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white sm:text-lg">
                  Reporting Hierarchy Assignment
                </h3>
                <span className="rounded-lg bg-indigo-50 border border-indigo-200/80 px-2 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300">
                  Tier {targetRank}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Assign higher posts or allocate subordinates for {employee.branchName || "Operating Branch"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X size={18} />
          </button>
        </div>

        {/* Target Employee Overview Strip */}
        <div className="bg-slate-50/80 px-5 py-3 border-b border-slate-100 dark:bg-slate-800/40 dark:border-slate-800 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <UserAvatar name={employee.name} src={employee.avatar} size="md" />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                    {employee.name}
                  </h4>
                  <span className={`rounded-full border px-2 py-0.2 text-[9px] font-bold ${dynamicRoleBands[targetBand].badgeClass}`}>
                    {dynamicRoleBands[targetBand].label}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {employee.designation} • {employee.department}
                </p>
              </div>
            </div>
            <div className="text-right text-[11px]">
              <span className="font-mono font-bold text-slate-500 dark:text-slate-400 block">
                {employee.employeeId}
              </span>
              <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold">
                {employee.branchCompanyId || "HQ"}
              </span>
            </div>
          </div>
        </div>

        {/* Tab Toggle Navigation */}
        <div className="border-b border-slate-100 px-5 pt-3 dark:border-slate-800 sm:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("superior")}
              className={`flex items-center gap-1.5 border-b-2 px-3.5 py-2 text-xs font-bold transition ${
                activeTab === "superior"
                  ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                  : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              <ArrowUpRight size={14} />
              <span>Assign Higher Post / Superior</span>
              {currentSuperior && (
                <span className="ml-1 rounded-full bg-indigo-50 px-1.5 py-0.2 text-[9px] text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                  Active
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("subordinates")}
              className={`flex items-center gap-1.5 border-b-2 px-3.5 py-2 text-xs font-bold transition ${
                activeTab === "subordinates"
                  ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                  : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              <Users size={14} />
              <span>Assign Subordinates</span>
              <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.2 text-[9px] font-extrabold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {selectedSubordinateIds.size}
              </span>
            </button>
          </div>
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          {/* ================= TAB 1: ASSIGN HIGHER POST ================= */}
          {activeTab === "superior" && (
            <form id="superior-form" onSubmit={handleSaveSuperior} className="space-y-4">
              {/* Instructions Banner */}
              <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-3 text-xs text-indigo-900 dark:border-indigo-900/40 dark:bg-indigo-950/20 dark:text-indigo-300">
                <div className="flex items-start gap-2">
                  <Sparkles size={16} className="text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                  <p className="text-[11px] leading-relaxed">
                    <strong>Higher Post Assignment:</strong> Lower & middle posts can be directly assigned to report to any higher post in the organization (Tier 6 Executive, Tier 5 HOD, Tier 4 Senior Consultant, or Tier 3 Consultant).
                  </p>
                </div>
              </div>

              {/* Current vs New Superior Preview */}
              <div className="grid grid-cols-11 items-center gap-2 rounded-2xl border border-slate-200/70 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-800/30">
                <div className="col-span-5 min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                    Current Superior
                  </span>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                    {currentSuperior?.name || employee.managerName || "None (Top Level / Apex)"}
                  </p>
                  {currentSuperior && (
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate block">
                      {currentSuperior.designation}
                    </span>
                  )}
                </div>

                <div className="col-span-1 flex justify-center text-slate-400">
                  <ArrowRight size={16} className="text-indigo-500" />
                </div>

                <div className="col-span-5 text-right min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                    New Assigned Superior
                  </span>
                  <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 truncate">
                    {selectedSuperiorId === "none"
                      ? "None (Apex Level Authority)"
                      : targetSuperior?.name || "Select Superior"}
                  </p>
                  {targetSuperior && (
                    <span className="text-[10px] text-indigo-500 dark:text-indigo-400 truncate block font-medium">
                      {targetSuperior.designation} • Tier {getHierarchyRank(targetSuperior.designation, targetSuperior.role, activeSector.sector)}
                    </span>
                  )}
                </div>
              </div>

              {/* Tier Filters & Search Bar */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Select Higher Post / Supervisor
                  </label>
                  <span className="text-[11px] text-slate-400 font-medium">
                    Showing {filteredSuperiors.length + 1} options
                  </span>
                </div>

                {/* Tier Quick Filter Buttons */}
                <div className="flex flex-wrap items-center gap-1.5 pb-1">
                  <button
                    type="button"
                    onClick={() => setSuperiorTierFilter("all")}
                    className={`rounded-xl px-2.5 py-1 text-[11px] font-bold transition ${
                      superiorTierFilter === "all"
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    All Higher Posts
                  </button>
                  {higherTiersAvailable.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setSuperiorTierFilter(t)}
                      className={`rounded-xl px-2.5 py-1 text-[11px] font-bold transition ${
                        superiorTierFilter === t
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      Tier {t}
                      {t === 6 ? " (Executive)" : t === 5 ? " (HOD / Supt)" : t === 4 ? " (Sr Consultant)" : t === 3 ? " (Consultant)" : ""}
                    </button>
                  ))}
                </div>

                {/* Search Input */}
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={superiorSearch}
                    onChange={(e) => setSuperiorSearch(e.target.value)}
                    placeholder="Search candidate by name, designation, or ID..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/40 dark:text-white"
                  />
                </div>
              </div>

              {/* Candidate Selection List */}
              <div className="max-h-60 overflow-y-auto space-y-2 pr-1 rounded-2xl border border-slate-100 p-2 dark:border-slate-800">
                {/* Option 0: None / Apex Level */}
                <div
                  onClick={() => setSelectedSuperiorId("none")}
                  className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 transition ${
                    selectedSuperiorId === "none"
                      ? "border-indigo-600 bg-indigo-50/50 dark:border-indigo-500 dark:bg-indigo-950/30"
                      : "border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                      <Crown size={16} />
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-slate-900 dark:text-white">
                        None (Apex / Direct Board Reporting)
                      </h5>
                      <p className="text-[10px] text-slate-400">
                        Employee reports directly to apex executive board
                      </p>
                    </div>
                  </div>
                  <div className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                    selectedSuperiorId === "none"
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : "border-slate-300 dark:border-slate-700"
                  }`}>
                    {selectedSuperiorId === "none" && <CheckCircle2 size={12} />}
                  </div>
                </div>

                {/* Candidate Rows */}
                {filteredSuperiors.map((candidate) => {
                  const rank = getHierarchyRank(candidate.designation, candidate.role, activeSector.sector);
                  const band = classifyHierarchyBand(candidate.designation, candidate.role, activeSector.sector);
                  const conf = dynamicRoleBands[band];
                  const isSelected = selectedSuperiorId === candidate.id;
                  const isHigher = rank > targetRank;

                  return (
                    <div
                      key={candidate.id}
                      onClick={() => setSelectedSuperiorId(candidate.id)}
                      className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 transition ${
                        isSelected
                          ? "border-indigo-600 bg-indigo-50/50 dark:border-indigo-500 dark:bg-indigo-950/30 shadow-sm"
                          : "border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <UserAvatar name={candidate.name} src={candidate.avatar} size="sm" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h5 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {candidate.name}
                            </h5>
                            <span className="font-mono text-[9px] text-slate-400">
                              {candidate.employeeId}
                            </span>
                            {isHigher && (
                              <span className="rounded bg-indigo-100 text-indigo-700 px-1 py-0.2 text-[9px] font-extrabold dark:bg-indigo-950 dark:text-indigo-300">
                                Higher Post
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                            {candidate.designation} • {candidate.department}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className={`rounded-full border px-1.5 py-0.2 text-[9px] font-bold ${conf.badgeClass}`}>
                              Tier {rank} • {conf.label}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className={`h-4 w-4 shrink-0 rounded-full border flex items-center justify-center ${
                        isSelected
                          ? "border-indigo-600 bg-indigo-600 text-white"
                          : "border-slate-300 dark:border-slate-700"
                      }`}>
                        {isSelected && <CheckCircle2 size={12} />}
                      </div>
                    </div>
                  );
                })}

                {filteredSuperiors.length === 0 && (
                  <div className="py-8 text-center text-slate-400">
                    <p className="text-xs">No matching higher posts found in this location.</p>
                  </div>
                )}
              </div>

              {/* Assignment Remarks */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  Assignment Remarks / Context
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Assigned to Senior Consultant for clinical supervision and team mentorship."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                />
              </div>
            </form>
          )}

          {/* ================= TAB 2: ASSIGN SUBORDINATES ================= */}
          {activeTab === "subordinates" && (
            <form id="subordinates-form" onSubmit={handleSaveSubordinates} className="space-y-4">
              {/* Instructions Banner */}
              <div className="rounded-2xl border border-purple-100 bg-purple-50/60 p-3 text-xs text-purple-900 dark:border-purple-900/40 dark:bg-purple-950/20 dark:text-purple-300">
                <div className="flex items-start gap-2">
                  <UserPlus size={16} className="text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                  <p className="text-[11px] leading-relaxed">
                    <strong>Manage Direct Reports:</strong> Select personnel to report directly under <strong>{employee.name}</strong>. Selected employees will have their reporting supervisor updated to this post.
                  </p>
                </div>
              </div>

              {/* Search & Department Filters */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={subordinateSearch}
                    onChange={(e) => setSubordinateSearch(e.target.value)}
                    placeholder="Search candidate by name, designation, or ID..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/40 dark:text-white"
                  />
                </div>

                <div className="flex items-center gap-2">
                  {subordinateDepartments.length > 1 && (
                    <select
                      value={subordinateDeptFilter}
                      onChange={(e) => setSubordinateDeptFilter(e.target.value)}
                      className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
                    >
                      <option value="all">All Departments</option>
                      {subordinateDepartments.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  )}

                  <button
                    type="button"
                    onClick={handleSelectAllSubordinates}
                    className="shrink-0 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
                  >
                    {selectedSubordinateIds.size === filteredSubordinates.length
                      ? "Deselect All"
                      : "Select All"}
                  </button>
                </div>
              </div>

              {/* Subordinate Candidates Checkbox List */}
              <div className="max-h-72 overflow-y-auto space-y-2 pr-1 rounded-2xl border border-slate-100 p-2 dark:border-slate-800">
                {filteredSubordinates.map((sub) => {
                  const isChecked = selectedSubordinateIds.has(sub.id);
                  const rank = getHierarchyRank(sub.designation, sub.role, activeSector.sector);
                  const band = classifyHierarchyBand(sub.designation, sub.role, activeSector.sector);
                  const conf = dynamicRoleBands[band];

                  return (
                    <div
                      key={sub.id}
                      onClick={() => toggleSubordinate(sub.id)}
                      className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 transition ${
                        isChecked
                          ? "border-indigo-600 bg-indigo-50/50 dark:border-indigo-500 dark:bg-indigo-950/30 shadow-sm"
                          : "border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <UserAvatar name={sub.name} src={sub.avatar} size="sm" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h5 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {sub.name}
                            </h5>
                            <span className="font-mono text-[9px] text-slate-400">
                              {sub.employeeId}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                            {sub.designation} • {sub.department}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className={`rounded-full border px-1.5 py-0.2 text-[9px] font-bold ${conf.badgeClass}`}>
                              Tier {rank} • {conf.label}
                            </span>
                            {sub.managerName && (
                              <span className="text-[10px] text-slate-400">
                                Current Mgr: {sub.managerName}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        className="h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500"
                      />
                    </div>
                  );
                })}

                {filteredSubordinates.length === 0 && (
                  <div className="py-8 text-center text-slate-400">
                    <p className="text-xs">No matching candidate personnel found.</p>
                  </div>
                )}
              </div>

              {/* Assignment Remarks */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  Assignment Remarks / Context
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Allocated under Department Head for shift supervision and reporting."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                />
              </div>
            </form>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40 sm:p-5">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck size={16} className="text-indigo-600 shrink-0" />
            <span className="text-[11px]">
              Same-branch policy enforced • No circular loops allowed
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              Cancel
            </button>

            {activeTab === "superior" ? (
              <button
                type="submit"
                form="superior-form"
                disabled={isSubmitting}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <ArrowUpRight size={14} />
                    <span>Save Reporting Superior</span>
                  </>
                )}
              </button>
            ) : (
              <button
                type="submit"
                form="subordinates-form"
                disabled={isSubmitting}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Users size={14} />
                    <span>Assign {selectedSubordinateIds.size} Subordinates</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
