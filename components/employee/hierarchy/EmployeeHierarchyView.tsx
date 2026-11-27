"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Users,
  Building2,
  ChevronRight,
  ChevronDown,
  UserCheck,
  Search,
  Filter,
  ShieldCheck,
  Layers,
  GitBranch,
  Sparkles,
  ArrowRight,
  User,
  Crown,
  Briefcase,
  GraduationCap,
  Laptop,
  CheckCircle2,
  RefreshCw,
  Info,
  TrendingUp,
  ArrowUpRight,
  UserPlus,
} from "lucide-react";
import { Employee } from "@/types/employee";
import {
  HierarchyNode,
  HierarchyRoleBand,
  ROLE_BAND_CONFIGS,
  RoleBandConfig,
  classifyHierarchyBand,
  getDynamicRoleBandConfigs,
} from "@/types/hierarchy";
import { getSectorHierarchyLabels } from "@/data/businessSectors";
import { employeeService } from "@/services/employee.service";
import { companyService } from "@/services/company.service";
import { CompanyBranch } from "@/types/company";
import { useAuth } from "@/providers/AuthProvider";
import { canManageHierarchy, canAccessAllBranches } from "@/lib/permissions";
import { UserAvatar } from "@/components/common/UserAvatar";
import { AssignManagerModal } from "./AssignManagerModal";
import { PromoteEmployeeModal } from "../modals/PromoteEmployeeModal";


export function EmployeeHierarchyView() {
  const { user } = useAuth();
  const isGlobal = canAccessAllBranches(user);
  const canManage = canManageHierarchy(user);

  const [activeSectorInfo, setActiveSectorInfo] = useState(() => companyService.getActiveBusinessSector());

  useEffect(() => {
    const handleSectorUpdate = () => {
      setActiveSectorInfo(companyService.getActiveBusinessSector());
    };
    window.addEventListener("sectorChange", handleSectorUpdate);
    return () => window.removeEventListener("sectorChange", handleSectorUpdate);
  }, []);

  const roleBandConfigs = useMemo(() => {
    return getDynamicRoleBandConfigs(activeSectorInfo.sector);
  }, [activeSectorInfo.sector]);

  const sectorLabels = useMemo(() => {
    return getSectorHierarchyLabels(activeSectorInfo.sector);
  }, [activeSectorInfo.sector]);

  const [branches, setBranches] = useState<CompanyBranch[]>([]);
  const [selectedBranchId, setSelectedBranchId] = useState<string>(
    () => user?.branchId || companyService.getStoredBranches()[0]?.id || "all"
  );
  const [viewMode, setViewMode] = useState<"tree" | "teams">("tree");
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [hierarchyTree, setHierarchyTree] = useState<HierarchyNode[]>([]);
  const [collapsedNodes, setCollapsedNodes] = useState<Set<string>>(new Set());

  // Assign & Promote Modals State
  const [assignTargetEmployee, setAssignTargetEmployee] = useState<Employee | null>(null);
  const [assignModalMode, setAssignModalMode] = useState<"superior" | "subordinates">("superior");
  const [promoteTargetEmployee, setPromoteTargetEmployee] = useState<Employee | null>(null);

  const loadData = useCallback(() => {
    const loadedBranches = companyService.getStoredBranches();
    setBranches(loadedBranches);

    const all = employeeService.getStoredEmployees();
    const branchEmps = selectedBranchId && selectedBranchId !== "all"
      ? all.filter((e) => e.branchId === selectedBranchId || e.branchCompanyId === selectedBranchId)
      : all;
    setEmployees(branchEmps);

    const tree = employeeService.getBranchHierarchyTree(selectedBranchId);
    setHierarchyTree(tree);
  }, [selectedBranchId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const handleDbUpdate = () => {
      loadData();
    };
    window.addEventListener("app:db-updated", handleDbUpdate);
    window.addEventListener("sectorChange", handleDbUpdate);
    return () => {
      window.removeEventListener("app:db-updated", handleDbUpdate);
      window.removeEventListener("sectorChange", handleDbUpdate);
    };
  }, [loadData]);


  const activeBranch = branches.find((b) => b.id === selectedBranchId) || branches[0] || {
    id: selectedBranchId,
    branchCompanyId: user?.branchCompanyId || "HQ-01",
    name: user?.branchName || user?.companyName || "Corporate Headquarters",
    city: "Metropolitan",
    state: "Central",
  };

  const toggleCollapse = (empId: string) => {
    setCollapsedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(empId)) next.delete(empId);
      else next.add(empId);
      return next;
    });
  };

  // Branch-wide Role Band Metrics
  const bandCounts = useMemo(() => {
    const counts: Record<HierarchyRoleBand, number> = {
      executive: 0,
      manager: 0,
      team_lead: 0,
      sde_2: 0,
      sde_1: 0,
      intern: 0,
    };
    employees.forEach((e) => {
      const band = classifyHierarchyBand(e.designation, e.role);
      counts[band] = (counts[band] || 0) + 1;
    });
    return counts;
  }, [employees]);

  // Unique departments in current branch
  const departments = useMemo(() => {
    return Array.from(new Set(employees.map((e) => e.department))).filter(Boolean);
  }, [employees]);

  // Managers & Team Leads for Team Breakdown Cards
  const managersAndLeads = useMemo(() => {
    return employees.filter((e) => {
      const band = classifyHierarchyBand(e.designation, e.role);
      const directReports = employees.filter((r) => r.managerId === e.id);
      return (
        band === "executive" ||
        band === "manager" ||
        band === "team_lead" ||
        directReports.length > 0
      );
    });
  }, [employees]);

  return (
    <div className="space-y-6">
      {/* Header & Location Strip */}
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl flex items-center gap-2">
              <GitBranch className="text-indigo-600 dark:text-indigo-400" size={22} />
              <span>Org Hierarchy & Team Breakdown</span>
            </h2>
            <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 border border-indigo-200/80 px-2 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-900/50">
              <Building2 size={12} />
              <span className="font-mono">{activeBranch.branchCompanyId}</span>
              <span>• {activeBranch.name}</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-purple-50 border border-purple-200/80 px-2.5 py-0.5 text-xs font-bold text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-900/50">
              <Sparkles size={12} className="text-amber-500" />
              <span>{activeSectorInfo.sector.replace(/^\d+\.\s*/, '')}</span>
              {activeSectorInfo.category && <span>• {activeSectorInfo.category}</span>}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Reporting lines, supervisor assignments, and role breakdowns ({sectorLabels.managerLabel} ➔ {sectorLabels.leadLabel} ➔ {sectorLabels.specialistLabel} ➔ {sectorLabels.associateLabel} ➔ {sectorLabels.traineeLabel})
          </p>
        </div>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Super Admin Branch Switcher */}
          {isGlobal && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400">Location:</span>
              <select
                value={selectedBranchId}
                onChange={(e) => setSelectedBranchId(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name || (b as any).branchName} ({b.branchCompanyId})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* View Mode Toggle */}
          <div className="flex items-center rounded-2xl border border-slate-200/80 bg-slate-100/70 p-1 dark:border-slate-800 dark:bg-slate-800/60">
            <button
              type="button"
              onClick={() => setViewMode("tree")}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                viewMode === "tree"
                  ? "bg-white text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-400"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <GitBranch size={13} />
              <span>Org Tree</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("teams")}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                viewMode === "teams"
                  ? "bg-white text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-400"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <Layers size={13} />
              <span>Team Breakdown</span>
            </button>
          </div>
        </div>
      </div>

      {/* Role Band Metric Strip (Manager, Lead, Specialist, Associate, Trainee) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
        {/* Total Workforce */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Total Workforce</span>
            <Users size={15} />
          </div>
          <p className="mt-1.5 text-2xl font-black text-slate-900 dark:text-white">
            {employees.length}
          </p>
          <span className="text-[10px] text-slate-400">Allocated to branch</span>
        </div>

        {/* Managers & Directors */}
        <div className="rounded-2xl border border-purple-200/80 bg-purple-50/50 p-4 shadow-sm dark:border-purple-900/50 dark:bg-purple-950/20">
          <div className="flex items-center justify-between text-purple-600 dark:text-purple-400">
            <span className="text-[10px] font-bold uppercase tracking-wider truncate" title={sectorLabels.managerLabel}>
              {sectorLabels.managerLabel}
            </span>
            <Crown size={15} />
          </div>
          <p className="mt-1.5 text-2xl font-black text-purple-700 dark:text-purple-300">
            {bandCounts.manager + bandCounts.executive}
          </p>
          <span className="text-[10px] text-purple-600/80 dark:text-purple-400/80 truncate block">
            {roleBandConfigs.manager.label}
          </span>
        </div>

        {/* Senior Team Leads */}
        <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/50 p-4 shadow-sm dark:border-indigo-900/50 dark:bg-indigo-950/20">
          <div className="flex items-center justify-between text-indigo-600 dark:text-indigo-400">
            <span className="text-[10px] font-bold uppercase tracking-wider truncate" title={sectorLabels.leadLabel}>
              {sectorLabels.leadLabel}
            </span>
            <Briefcase size={15} />
          </div>
          <p className="mt-1.5 text-2xl font-black text-indigo-700 dark:text-indigo-300">
            {bandCounts.team_lead}
          </p>
          <span className="text-[10px] text-indigo-600/80 dark:text-indigo-400/80 truncate block">
            {roleBandConfigs.team_lead.label}
          </span>
        </div>

        {/* Specialists / SDE 2 */}
        <div className="rounded-2xl border border-blue-200/80 bg-blue-50/50 p-4 shadow-sm dark:border-blue-900/50 dark:bg-blue-950/20">
          <div className="flex items-center justify-between text-blue-600 dark:text-blue-400">
            <span className="text-[10px] font-bold uppercase tracking-wider truncate" title={sectorLabels.specialistLabel}>
              {sectorLabels.specialistLabel}
            </span>
            <Laptop size={15} />
          </div>
          <p className="mt-1.5 text-2xl font-black text-blue-700 dark:text-blue-300">
            {bandCounts.sde_2}
          </p>
          <span className="text-[10px] text-blue-600/80 dark:text-blue-400/80 truncate block">
            {roleBandConfigs.sde_2.label}
          </span>
        </div>

        {/* Associates / SDE 1 */}
        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-4 shadow-sm dark:border-emerald-900/50 dark:bg-emerald-950/20">
          <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
            <span className="text-[10px] font-bold uppercase tracking-wider truncate" title={sectorLabels.associateLabel}>
              {sectorLabels.associateLabel}
            </span>
            <CheckCircle2 size={15} />
          </div>
          <p className="mt-1.5 text-2xl font-black text-emerald-700 dark:text-emerald-300">
            {bandCounts.sde_1}
          </p>
          <span className="text-[10px] text-emerald-600/80 dark:text-emerald-400/80 truncate block">
            {roleBandConfigs.sde_1.label}
          </span>
        </div>

        {/* Interns / Trainees */}
        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/50 p-4 shadow-sm dark:border-amber-900/50 dark:bg-amber-950/20">
          <div className="flex items-center justify-between text-amber-600 dark:text-amber-400">
            <span className="text-[10px] font-bold uppercase tracking-wider truncate" title={sectorLabels.traineeLabel}>
              {sectorLabels.traineeLabel}
            </span>
            <GraduationCap size={15} />
          </div>
          <p className="mt-1.5 text-2xl font-black text-amber-700 dark:text-amber-300">
            {bandCounts.intern}
          </p>
          <span className="text-[10px] text-amber-600/80 dark:text-amber-400/80 truncate block">
            {roleBandConfigs.intern.label}
          </span>
        </div>
      </div>

      {/* Permissions / Role Notice */}
      <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-5 py-3 text-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
          <ShieldCheck size={16} className="text-indigo-600 dark:text-indigo-400" />
          <span>
            {canManage ? (
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                You have administrative authority to assign reporting managers within {activeBranch.name}.
              </span>
            ) : (
              <span>
                You are viewing the organizational structure for <strong>{activeBranch.name}</strong>. Manager assignments can be modified by HR and Managers.
              </span>
            )}
          </span>
        </div>

        {/* Search & Dept filters */}
        <div className="flex items-center gap-2">
          <div className="relative min-w-[180px]">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search member..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-1.5 pl-8 pr-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/40 dark:text-white"
            />
          </div>

          {departments.length > 1 && (
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
            >
              <option value="all">All Departments</option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* VIEW MODE 1: Interactive Org Tree */}
      {viewMode === "tree" && (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Interactive Organizational Chart
              </h3>
              <p className="text-xs text-slate-400">
                Click any manager or team lead to expand/collapse their reporting line
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (collapsedNodes.size > 0) setCollapsedNodes(new Set());
                else {
                  const allIds = new Set(employees.map((e) => e.id));
                  setCollapsedNodes(allIds);
                }
              }}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              {collapsedNodes.size > 0 ? "Expand All Teams" : "Collapse All Teams"}
            </button>
          </div>

          {hierarchyTree.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <Users size={32} className="mx-auto mb-2 opacity-50" />
              <p className="text-sm font-bold">No organizational records found</p>
              <p className="text-xs">No employees assigned to {activeBranch.name}</p>
            </div>
          ) : (
            <div className="space-y-6">
              {hierarchyTree.map((rootNode) => (
                <TreeNodeCard
                  key={rootNode.employee.id}
                  node={rootNode}
                  collapsedNodes={collapsedNodes}
                  onToggleCollapse={toggleCollapse}
                  canManage={canManage}
                  onAssignManager={(emp, mode) => {
                    setAssignModalMode(mode || "superior");
                    setAssignTargetEmployee(emp);
                  }}
                  onPromote={(emp) => setPromoteTargetEmployee(emp)}
                  searchQuery={search}
                  departmentFilter={departmentFilter}
                  roleBandConfigs={roleBandConfigs}
                  sectorLabels={sectorLabels}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW MODE 2: Team Breakdown Cards */}
      {viewMode === "teams" && (
        <div className="space-y-4">
          {managersAndLeads.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center text-slate-400 dark:border-slate-800 dark:bg-slate-900">
              <Users size={32} className="mx-auto mb-2 opacity-50" />
              <p className="text-sm font-bold">No managers or team leads found in this branch</p>
            </div>
          ) : (
            managersAndLeads.map((mgr) => {
              const directReports = employees.filter((e) => e.managerId === mgr.id);
              if (directReports.length === 0 && classifyHierarchyBand(mgr.designation, mgr.role) === "sde_1") {
                return null;
              }

              // Counts under this manager
              const leadCount = directReports.filter(
                (r) => classifyHierarchyBand(r.designation, r.role) === "team_lead"
              ).length;
              const sde2Count = directReports.filter(
                (r) => classifyHierarchyBand(r.designation, r.role) === "sde_2"
              ).length;
              const sde1Count = directReports.filter(
                (r) => classifyHierarchyBand(r.designation, r.role) === "sde_1"
              ).length;
              const internCount = directReports.filter(
                (r) => classifyHierarchyBand(r.designation, r.role) === "intern"
              ).length;

              const roleBand = classifyHierarchyBand(mgr.designation, mgr.role);
              const conf = roleBandConfigs[roleBand];

              return (
                <div
                  key={mgr.id}
                  className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900 sm:p-6"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
                    {/* Manager Details */}
                    <div className="flex items-center gap-3.5">
                      <UserAvatar name={mgr.name} src={mgr.avatar} size="lg" />
                      <div>
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/employee/${mgr.id}`}
                            className="font-extrabold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400 text-sm"
                          >
                            {mgr.name}
                          </Link>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${conf.badgeClass}`}
                          >
                            {conf.label}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {mgr.designation} • {mgr.department}
                        </p>
                        <span className="font-mono text-[10px] text-slate-400">
                          ID: {mgr.employeeId}
                        </span>
                      </div>
                    </div>

                    {/* Team Breakdown Counters */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {directReports.length} Direct Reports
                      </span>
                      {leadCount > 0 && (
                        <span className="rounded-xl border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300">
                          {leadCount} {sectorLabels.leadLabel}
                        </span>
                      )}
                      {sde2Count > 0 && (
                        <span className="rounded-xl border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
                          {sde2Count} {sectorLabels.specialistLabel}
                        </span>
                      )}
                      {sde1Count > 0 && (
                        <span className="rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                          {sde1Count} {sectorLabels.associateLabel}
                        </span>
                      )}
                      {internCount > 0 && (
                        <span className="rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                          {internCount} {sectorLabels.traineeLabel}
                        </span>
                      )}

                      {canManage && (
                        <div className="flex items-center gap-1.5 ml-2">
                          <button
                            type="button"
                            onClick={() => setPromoteTargetEmployee(mgr)}
                            className="flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50/80 px-2.5 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                            title="Promote manager to higher executive tier"
                          >
                            <TrendingUp size={12} className="text-emerald-500" />
                            <span>Promote</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAssignModalMode("superior");
                              setAssignTargetEmployee(mgr);
                            }}
                            className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            Assign Superior
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAssignModalMode("subordinates");
                              setAssignTargetEmployee(mgr);
                            }}
                            className="flex items-center gap-1 rounded-xl border border-purple-200 bg-purple-50/80 px-2.5 py-1.5 text-xs font-bold text-purple-700 hover:bg-purple-100 dark:border-purple-800 dark:bg-purple-950/40 dark:text-purple-300"
                          >
                            <UserPlus size={12} className="text-purple-500" />
                            <span>Subordinates</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Team Members List */}
                  {directReports.length === 0 ? (
                    <p className="mt-4 text-xs italic text-slate-400">
                      No direct reports assigned to this manager yet.
                    </p>
                  ) : (
                    <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                      {directReports.map((member) => {
                        const mBand = classifyHierarchyBand(member.designation, member.role);
                        const mConf = roleBandConfigs[mBand];
                        return (
                          <div
                            key={member.id}
                            className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/70 p-3 transition hover:bg-slate-100/70 dark:border-slate-800/80 dark:bg-slate-800/40 dark:hover:bg-slate-800/70"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <UserAvatar name={member.name} src={member.avatar} size="sm" />
                              <div className="min-w-0">
                                <Link
                                  href={`/employee/${member.id}`}
                                  className="font-bold text-xs text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400 truncate block"
                                >
                                  {member.name}
                                </Link>
                                <span className="text-[10px] text-slate-400 truncate block">
                                  {member.designation}
                                </span>
                                <span
                                  className={`mt-0.5 inline-block rounded-full border px-1.5 py-0.2 text-[9px] font-bold ${mConf.badgeClass}`}
                                >
                                  {mConf.label}
                                </span>
                              </div>
                            </div>

                            {canManage && (
                              <button
                                type="button"
                                onClick={() => {
                                  setAssignModalMode("superior");
                                  setAssignTargetEmployee(member);
                                }}
                                title="Assign Higher Post / Superior"
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-slate-700"
                              >
                                <ArrowUpRight size={14} />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Assign Manager Modal */}
      {assignTargetEmployee && (
        <AssignManagerModal
          isOpen={!!assignTargetEmployee}
          employee={assignTargetEmployee}
          initialMode={assignModalMode}
          onClose={() => setAssignTargetEmployee(null)}
          onSuccess={() => {
            loadData();
          }}
        />
      )}

      {/* Promote Employee Modal */}
      {promoteTargetEmployee && (
        <PromoteEmployeeModal
          isOpen={!!promoteTargetEmployee}
          employee={promoteTargetEmployee}
          onClose={() => setPromoteTargetEmployee(null)}
          onSuccess={() => {
            loadData();
          }}
        />
      )}
    </div>
  );
}

// ==========================================
// Subcomponent: Recursive Tree Node Card
// ==========================================
interface TreeNodeCardProps {
  node: HierarchyNode;
  level?: number;
  collapsedNodes: Set<string>;
  onToggleCollapse: (id: string) => void;
  canManage: boolean;
  onAssignManager: (emp: Employee, mode?: "superior" | "subordinates") => void;
  onPromote?: (emp: Employee) => void;
  searchQuery?: string;
  departmentFilter?: string;
  roleBandConfigs?: Record<HierarchyRoleBand, RoleBandConfig>;
  sectorLabels?: any;
}

function TreeNodeCard({
  node,
  level = 0,
  collapsedNodes,
  onToggleCollapse,
  canManage,
  onAssignManager,
  onPromote,
  searchQuery = "",
  departmentFilter = "all",
  roleBandConfigs,

  sectorLabels,
}: TreeNodeCardProps) {
  const { employee, roleBand, directReports, metrics } = node;
  const isCollapsed = collapsedNodes.has(employee.id);
  const conf = (roleBandConfigs || ROLE_BAND_CONFIGS)[roleBand];

  const hasReports = directReports.length > 0;

  // Filter matching
  const matchesSearch =
    !searchQuery ||
    employee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    employee.designation.toLowerCase().includes(searchQuery.toLowerCase()) ||
    employee.employeeId.toLowerCase().includes(searchQuery.toLowerCase());

  const matchesDept =
    departmentFilter === "all" ||
    employee.department.toLowerCase() === departmentFilter.toLowerCase();

  return (
    <div className={`relative ${level > 0 ? "ml-6 sm:ml-10 mt-3" : "mt-4"}`}>
      {/* Connecting Branch Line */}
      {level > 0 && (
        <div className="absolute -left-6 sm:-left-10 top-6 h-[2px] w-6 sm:w-10 bg-slate-200 dark:bg-slate-800" />
      )}

      {/* Card Content */}
      <div
        className={`flex flex-col gap-3 rounded-2xl border p-4 transition-all sm:flex-row sm:items-center sm:justify-between ${
          !matchesSearch || !matchesDept ? "opacity-40" : ""
        } ${
          roleBand === "executive"
            ? "border-rose-200 bg-rose-50/30 dark:border-rose-900/40 dark:bg-rose-950/10"
            : roleBand === "manager"
            ? "border-purple-200 bg-purple-50/30 dark:border-purple-900/40 dark:bg-purple-950/10"
            : roleBand === "team_lead"
            ? "border-indigo-200 bg-indigo-50/30 dark:border-indigo-900/40 dark:bg-indigo-950/10"
            : roleBand === "sde_2"
            ? "border-blue-200 bg-blue-50/20 dark:border-blue-900/40 dark:bg-blue-950/10"
            : roleBand === "sde_1"
            ? "border-emerald-200 bg-emerald-50/20 dark:border-emerald-900/40 dark:bg-emerald-950/10"
            : "border-amber-200 bg-amber-50/20 dark:border-amber-900/40 dark:bg-amber-950/10"
        }`}
      >
        {/* Left: Avatar + Details */}
        <div className="flex items-center gap-3 min-w-0">
          {/* Collapse/Expand Toggle */}
          {hasReports ? (
            <button
              type="button"
              onClick={() => onToggleCollapse(employee.id)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              title={isCollapsed ? "Expand Team" : "Collapse Team"}
            >
              {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
            </button>
          ) : (
            <div className="h-7 w-7 shrink-0 flex items-center justify-center text-slate-300 dark:text-slate-700">
              •
            </div>
          )}

          <UserAvatar name={employee.name} src={employee.avatar} size="md" />

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/employee/${employee.id}`}
                className="font-bold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400 text-xs sm:text-sm truncate"
              >
                {employee.name}
              </Link>
              <span
                className={`rounded-full border px-2 py-0.5 text-[9px] font-bold ${conf.badgeClass}`}
              >
                {conf.label}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {employee.designation} • {employee.department}
            </p>
            <span className="font-mono text-[9px] text-slate-400">
              {employee.employeeId}
            </span>
          </div>
        </div>

        {/* Right: Team Breakdown Counts & Action Button */}
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          {hasReports && (
            <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
              <span className="font-extrabold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                {directReports.length} Direct Reports
              </span>
              {metrics.teamLeadsCount > 0 && (
                <span className="font-bold text-indigo-700 bg-indigo-50 dark:bg-indigo-950 dark:text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-200/80">
                  {metrics.teamLeadsCount} {sectorLabels?.leadLabel || "Leads"}
                </span>
              )}
              {metrics.sde2Count > 0 && (
                <span className="font-bold text-blue-700 bg-blue-50 dark:bg-blue-950 dark:text-blue-300 px-1.5 py-0.5 rounded border border-blue-200/80">
                  {metrics.sde2Count} {sectorLabels?.specialistLabel || "SDE 2"}
                </span>
              )}
              {metrics.sde1Count > 0 && (
                <span className="font-bold text-emerald-700 bg-emerald-50 dark:bg-emerald-950 dark:text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-200/80">
                  {metrics.sde1Count} {sectorLabels?.associateLabel || "SDE 1"}
                </span>
              )}
              {metrics.internsCount > 0 && (
                <span className="font-bold text-amber-700 bg-amber-50 dark:bg-amber-950 dark:text-amber-300 px-1.5 py-0.5 rounded border border-amber-200/80">
                  {metrics.internsCount} {sectorLabels?.traineeLabel || "Interns"}
                </span>
              )}
            </div>
          )}

          {canManage && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onPromote?.(employee)}
                className="flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50/80 px-2.5 py-1 text-[11px] font-bold text-emerald-700 shadow-sm transition hover:bg-emerald-100 hover:text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                title="Promote employee to higher designation"
              >
                <TrendingUp size={12} className="text-emerald-500" />
                <span>Promote</span>
              </button>

              {roleBand === "executive" ? (
                /* Apex executive: assign subordinates */
                <button
                  type="button"
                  onClick={() => onAssignManager(employee, "subordinates")}
                  className="flex items-center gap-1 rounded-xl border border-purple-200 bg-purple-50/80 px-2.5 py-1 text-[11px] font-bold text-purple-700 shadow-sm transition hover:bg-purple-100 hover:text-purple-800 dark:border-purple-800 dark:bg-purple-950/40 dark:text-purple-300"
                  title="Assign direct subordinates under this executive"
                >
                  <UserPlus size={12} className="text-purple-500" />
                  <span>Assign Subordinates</span>
                </button>
              ) : roleBand === "intern" || roleBand === "sde_1" ? (
                /* Lower post: can assign any higher post */
                <button
                  type="button"
                  onClick={() => onAssignManager(employee, "superior")}
                  className="flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50/80 px-2.5 py-1 text-[11px] font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-100 hover:text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-300"
                  title="Assign any higher post (Tier 6 Executive, Tier 5 HOD, Tier 4 Senior Consultant, Tier 3 Doctor) as reporting head"
                >
                  <ArrowUpRight size={12} className="text-indigo-600" />
                  <span>Assign Higher Post</span>
                </button>
              ) : (
                /* Middle ranks (Specialist, Consultant, Lead, HOD): both options available */
                <>
                  <button
                    type="button"
                    onClick={() => onAssignManager(employee, "superior")}
                    className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    title="Assign higher post supervisor"
                  >
                    <ArrowUpRight size={12} className="text-slate-500" />
                    <span>Assign Superior</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAssignManager(employee, "subordinates")}
                    className="flex items-center gap-1 rounded-xl border border-purple-200 bg-purple-50/80 px-2 py-1 text-[11px] font-bold text-purple-700 shadow-sm transition hover:bg-purple-100 dark:border-purple-800 dark:bg-purple-950/40 dark:text-purple-300"
                    title="Manage subordinates reporting under this lead"
                  >
                    <UserPlus size={12} className="text-purple-500" />
                    <span>Subordinates</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Children Nodes (Direct Reports) */}
      {hasReports && !isCollapsed && (
        <div className="relative border-l-2 border-slate-200 dark:border-slate-800 ml-3 sm:ml-4 pl-1">
          {directReports.map((childNode) => (
            <TreeNodeCard
              key={childNode.employee.id}
              node={childNode}
              level={level + 1}
              collapsedNodes={collapsedNodes}
              onToggleCollapse={onToggleCollapse}
              canManage={canManage}
              onAssignManager={onAssignManager}
              onPromote={onPromote}
              searchQuery={searchQuery}
              departmentFilter={departmentFilter}
              roleBandConfigs={roleBandConfigs}
              sectorLabels={sectorLabels}
            />
          ))}
        </div>
      )}
    </div>
  );
}
