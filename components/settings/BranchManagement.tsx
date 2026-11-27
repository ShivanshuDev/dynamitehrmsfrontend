"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Building2,
  MapPin,
  Plus,
  Search,
  Phone,
  Mail,
  Users,
  ShieldCheck,
  Star,
  Edit2,
  Trash2,
  Power,
  ExternalLink,
  Crown,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { CompanyBranch, BranchType } from "@/types/company";
import { settingsService } from "@/services/settings.service";
import { companyService } from "@/services/company.service";
import { employeeService } from "@/services/employee.service";
import { useAuth } from "@/providers/AuthProvider";
import { isSuperAdmin } from "@/lib/permissions";
import { BranchModal } from "./BranchModal";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import toast from "react-hot-toast";
import { useConfirm } from "@/providers/ConfirmProvider";

const TYPE_FILTER_OPTIONS: SelectOption[] = [
  { value: "all", label: "All Branch Types" },
  { value: "headquarters", label: "Headquarters (HQ)", badge: "HQ", badgeColor: "indigo" },
  { value: "regional", label: "Regional Hubs", badge: "Regional", badgeColor: "blue" },
  { value: "branch", label: "Branch Offices", badge: "Branch", badgeColor: "slate" },
  { value: "rnd", label: "R&D Centers", badge: "R&D", badgeColor: "emerald" },
  { value: "warehouse", label: "Logistics Facilities", badge: "Logistics", badgeColor: "amber" },
];

const STATUS_FILTER_OPTIONS: SelectOption[] = [
  { value: "all", label: "All Operational Statuses" },
  { value: "active", label: "Active Only", badge: "Active", badgeColor: "emerald" },
  { value: "inactive", label: "Inactive Only", badge: "Inactive", badgeColor: "rose" },
];

export function BranchManagement() {
  const { user } = useAuth();
  const superAdmin = isSuperAdmin(user);
  const { confirm } = useConfirm();

  const [branches, setBranches] = useState<CompanyBranch[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<CompanyBranch | null>(null);

  const loadBranches = useCallback(async () => {
    setLoading(true);
    try {
      const data = await settingsService.getBranches();
      // Count employees per branch from employee service
      const employees = employeeService.getStoredEmployees();
      const enriched = data.map((b) => ({
        ...b,
        employeeCount: employees.filter((e) => e.branchId === b.id || e.branchCompanyId === b.branchCompanyId).length,
      }));
      setBranches(enriched);
    } catch {
      toast.error("Failed to load branches");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBranches();
  }, [loadBranches]);

  // Handle Save (Create or Update)
  const handleSaveBranch = async (data: Partial<CompanyBranch>) => {
    if (data.id) {
      await settingsService.updateBranch(data.id, data);
    } else {
      await settingsService.createBranch(data as Omit<CompanyBranch, "id">);
    }
    await loadBranches();
  };

  // Set as HQ
  const handleSetHQ = async (branch: CompanyBranch) => {
    if (branch.isHeadquarters) return;
    try {
      await settingsService.setHeadquartersBranch(branch.id);
      toast.success(`${branch.branchName} is now the primary company Headquarters!`);
      await loadBranches();
    } catch {
      toast.error("Failed to reassign headquarters");
    }
  };

  // Toggle Active/Inactive
  const handleToggleStatus = async (branch: CompanyBranch) => {
    const nextStatus = branch.status === "active" ? "inactive" : "active";
    try {
      await settingsService.updateBranch(branch.id, { status: nextStatus });
      toast.success(`${branch.branchName} marked as ${nextStatus.toUpperCase()}`);
      await loadBranches();
    } catch {
      toast.error("Failed to update branch status");
    }
  };

  // Delete Branch
  const handleDelete = async (branch: CompanyBranch) => {
    if (branch.isHeadquarters) {
      toast.error("Cannot delete the Headquarters branch. Designate another branch as HQ first.");
      return;
    }
    if ((branch.employeeCount || 0) > 0) {
      const isConfirmed = await confirm({
        title: "Delete Branch with Active Employees",
        message: `Warning: Branch "${branch.branchName}" currently has ${branch.employeeCount} active employee(s) assigned. Deleting will unassign their branch association. Are you sure you wish to continue?`,
        confirmText: "Delete Anyway",
        cancelText: "Cancel",
        isDestructive: true,
      });
      if (!isConfirmed) return;
    } else {
      const isConfirmed = await confirm({
        title: "Delete Branch",
        message: `Are you sure you want to permanently delete branch "${branch.branchName}" (${branch.branchCompanyId})?`,
        confirmText: "Delete Branch",
        cancelText: "Cancel",
        isDestructive: true,
      });
      if (!isConfirmed) return;
    }

    try {
      await settingsService.deleteBranch(branch.id);
      toast.success("Branch removed successfully");
      await loadBranches();
    } catch {
      toast.error("Failed to delete branch");
    }
  };

  // Filtering
  const filteredBranches = branches.filter((b) => {
    // If not super admin, lock to assigned branch
    if (!superAdmin && user?.branchId && b.id !== user.branchId && b.branchCompanyId !== user.branchCompanyId) {
      return false;
    }

    if (typeFilter !== "all" && b.branchType !== typeFilter) return false;
    if (statusFilter !== "all" && b.status !== statusFilter) return false;

    if (search.trim()) {
      const q = search.toLowerCase();
      const match =
        b.branchName.toLowerCase().includes(q) ||
        b.branchCompanyId.toLowerCase().includes(q) ||
        b.branchCode.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.state.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  // Metrics
  const totalBranches = branches.length;
  const activeBranches = branches.filter((b) => b.status === "active").length;
  const hqBranch = branches.find((b) => b.isHeadquarters);
  const totalEmployeesAcrossBranches = branches.reduce((sum, b) => sum + (b.employeeCount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Top Banner / Permissions Callout */}
      {!superAdmin && (
        <div className="flex items-center gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4 text-xs dark:border-indigo-950 dark:bg-indigo-950/40">
          <ShieldCheck size={18} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
          <div className="text-slate-700 dark:text-slate-300">
            <span className="font-bold text-slate-900 dark:text-white">Branch Data Isolation Active: </span>
            You are authenticated with location-level administrative access. You are viewing and managing only your allocated branch:{" "}
            <span className="font-bold text-indigo-600 dark:text-indigo-400">
              {user?.branchName || "Assigned Branch"} [{user?.branchCompanyId || "CMP-..."}]
            </span>.
          </div>
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        {/* Total Branches */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Locations
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Building2 size={16} />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">{totalBranches}</span>
            <span className="text-xs text-slate-400">Branches</span>
          </div>
        </div>

        {/* Active Locations */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Active Hubs
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <CheckCircle2 size={16} />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">{activeBranches}</span>
            <span className="text-xs text-slate-400">Operational</span>
          </div>
        </div>

        {/* Corporate Headquarters */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Primary HQ
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <Star size={16} />
            </div>
          </div>
          <div className="mt-2 truncate">
            <span className="block truncate text-sm font-bold text-slate-900 dark:text-white">
              {hqBranch ? hqBranch.city : "Metropolitan HQ"}
            </span>
            <span className="font-mono text-[10px] text-indigo-600 dark:text-indigo-400">
              {hqBranch ? hqBranch.branchCompanyId : "HQ-01"}
            </span>
          </div>
        </div>

        {/* Total Assigned Staff */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Allocated Staff
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <Users size={16} />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {totalEmployeesAcrossBranches}
            </span>
            <span className="text-xs text-slate-400">Employees</span>
          </div>
        </div>
      </div>

      {/* Control Bar: Search, Filters & Provision Branch */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center">
        {/* Search */}
        <div className="relative flex-1 sm:max-w-xs">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by branch name, city, code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3.5 py-2 text-xs text-slate-900 outline-none focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/60 dark:text-white"
          />
        </div>

        {/* Filters & Action */}
        <div className="flex flex-wrap items-center gap-2.5">
          <CustomSelect
            value={typeFilter}
            onChange={(val) => setTypeFilter(val)}
            options={TYPE_FILTER_OPTIONS}
            size="sm"
            className="w-44"
          />

          <CustomSelect
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            options={STATUS_FILTER_OPTIONS}
            size="sm"
            className="w-44"
          />

          {superAdmin && (
            <button
              onClick={() => {
                setEditingBranch(null);
                setIsModalOpen(true);
              }}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-700"
            >
              <Plus size={15} />
              <span>Provision Branch</span>
            </button>
          )}
        </div>
      </div>

      {/* Branches Grid */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredBranches.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 p-12 text-center dark:border-slate-800">
            <Building2 size={36} className="text-slate-300 dark:text-slate-700" />
            <h4 className="mt-3 text-sm font-bold text-slate-800 dark:text-slate-200">
              No matching branches found
            </h4>
            <p className="mt-1 text-xs text-slate-400">
              Try adjusting your search criteria or register a new corporate location.
            </p>
          </div>
        ) : (
          filteredBranches.map((branch) => {
            const isHQ = branch.isHeadquarters;
            const isActive = branch.status === "active";

            return (
              <div
                key={branch.id}
                className={`group relative flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 ${
                  isHQ
                    ? "border-indigo-300/90 ring-1 ring-indigo-500/20 dark:border-indigo-800"
                    : "border-slate-200/90 dark:border-slate-800"
                }`}
              >
                <div>
                  {/* Top Header: Badge, Code & Status */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        {isHQ ? (
                          <span className="flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300">
                            <Star size={11} className="fill-indigo-600 text-indigo-600 dark:fill-indigo-400 dark:text-indigo-400" />
                            <span>Headquarters</span>
                          </span>
                        ) : (
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {branch.branchType || "Branch"}
                          </span>
                        )}

                        <span className="font-mono text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                          {branch.branchCompanyId}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400 transition-colors">
                        {branch.branchName}
                      </h3>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        isActive
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-emerald-500" : "bg-rose-500"}`} />
                      <span>{isActive ? "Active" : "Inactive"}</span>
                    </span>
                  </div>

                  {/* Address & Location */}
                  <div className="mt-3.5 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    <div className="flex items-start gap-2">
                      <MapPin size={14} className="mt-0.5 shrink-0 text-slate-400" />
                      <span className="line-clamp-2 leading-relaxed">
                        {branch.address}, {branch.city}, {branch.state} - {branch.postalCode}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Phone size={13} className="shrink-0 text-slate-400" />
                      <span>{branch.phone || "Not configured"}</span>
                    </div>

                    <div className="flex items-center gap-2 truncate">
                      <Mail size={13} className="shrink-0 text-slate-400" />
                      <span className="truncate">{branch.email}</span>
                    </div>

                    {branch.branchHeadName && (
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <Users size={13} className="shrink-0 text-slate-400" />
                        <span>Lead: <strong className="text-slate-800 dark:text-slate-200">{branch.branchHeadName}</strong></span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Footer: Employee Count & Actions */}
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800/80">
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="flex h-5 items-center rounded bg-slate-100 px-2 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {branch.employeeCount || 0} Staff
                    </span>
                    <span className="text-[10px] text-slate-400">Code: {branch.branchCode}</span>
                  </div>

                  {superAdmin && (
                    <div className="flex items-center gap-1">
                      {/* Set as HQ */}
                      {!isHQ && (
                        <button
                          type="button"
                          onClick={() => handleSetHQ(branch)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-950/40"
                          title="Designate as Company Headquarters"
                        >
                          <Star size={14} />
                        </button>
                      )}

                      {/* Toggle Status */}
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(branch)}
                        className={`rounded-lg p-1.5 transition ${
                          isActive
                            ? "text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                            : "text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                        }`}
                        title={isActive ? "Deactivate Branch" : "Activate Branch"}
                      >
                        <Power size={14} />
                      </button>

                      {/* Edit */}
                      <button
                        type="button"
                        onClick={() => {
                          setEditingBranch(branch);
                          setIsModalOpen(true);
                        }}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-950/40"
                        title="Edit Branch Parameters"
                      >
                        <Edit2 size={14} />
                      </button>

                      {/* Delete */}
                      {!isHQ && (
                        <button
                          type="button"
                          onClick={() => handleDelete(branch)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                          title="Delete Branch"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Branch Modal for Create / Edit */}
      <BranchModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveBranch}
        branch={editingBranch}
      />
    </div>
  );
}
export default BranchManagement;
