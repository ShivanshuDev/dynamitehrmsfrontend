"use client";

import React, { useState, useEffect } from "react";
import {
  Building2,
  ShieldCheck,
  Lock,
  History,
  Save,
  Crown,
  MapPin,
} from "lucide-react";
import { settingsService } from "@/services/settings.service";
import { CompanySettings, RoleConfig, AuditLog } from "@/types/settings";
import { StatusBadge } from "@/components/common/StatusBadge";
import { SettingsSkeleton } from "@/components/common/LoadingSkeleton";
import { useAuth } from "@/providers/AuthProvider";
import { isSuperAdmin, hasManagementAccess } from "@/lib/permissions";
import { TransferSuperAdminModal } from "@/components/settings/TransferSuperAdminModal";
import { BranchManagement } from "@/components/settings/BranchManagement";
import { companyService } from "@/services/company.service";
import { getAllSectors, getCategoriesForSector } from "@/data/businessSectors";
import { Sparkles, RotateCcw, CheckCircle2, Sliders } from "lucide-react";
import toast from "react-hot-toast";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import { sectorFeatureService } from "@/services/sectorFeature.service";
import { PermissionModule } from "@/lib/permissions";

const TIMEOUT_OPTIONS: SelectOption[] = [
  { value: "15", label: "15 Minutes" },
  { value: "30", label: "30 Minutes" },
  { value: "60", label: "60 Minutes" },
];

type SettingsTab = "company" | "features" | "branches" | "roles" | "security" | "audit";

export default function SettingsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<SettingsTab>("company");
  const [company, setCompany] = useState<CompanySettings | null>(null);
  const [roles, setRoles] = useState<RoleConfig[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);

  // Business Sector & Category
  const [selectedSector, setSelectedSector] = useState("5. Information Technology (IT)");
  const [selectedCategory, setSelectedCategory] = useState("Software Development");
  const [sectorModules, setSectorModules] = useState<
    Array<{ module: PermissionModule; title: string; badge: string | null; enabled: boolean }>
  >([]);

  // Security toggles
  const [twoFactor, setTwoFactor] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState(30);

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const [comp, rls, logs] = await Promise.all([
          settingsService.getCompanySettings(),
          settingsService.getRolesConfig(),
          settingsService.getAuditLogs(),
        ]);
        setCompany(comp);
        setRoles(rls);
        setAuditLogs(logs);

        const activeSec = companyService.getActiveBusinessSector();
        setSelectedSector(activeSec.sector);
        setSelectedCategory(activeSec.category);
        setSectorModules(sectorFeatureService.getAllModulesForSector(activeSec.sector));
      } catch {
        toast.error("Failed to load settings");
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSaveCompany = (e: React.FormEvent) => {
    e.preventDefault();
    companyService.setActiveBusinessSector(selectedSector, selectedCategory);
    setSectorModules(sectorFeatureService.getAllModulesForSector(selectedSector));
    toast.success("Company settings and business sector updated successfully!");
  };

  const handleToggleModuleFeature = (moduleKey: PermissionModule) => {
    const updated = sectorModules.map((m) =>
      m.module === moduleKey ? { ...m, enabled: !m.enabled } : m
    );
    setSectorModules(updated);
    const overrides: Partial<Record<PermissionModule, boolean>> = {};
    updated.forEach((m) => {
      overrides[m.module] = m.enabled;
    });
    sectorFeatureService.saveCustomFeatureOverrides(overrides);
    toast.success(`Module visibility updated in sector feature engine`);
  };

  const handleResetModuleFeatures = () => {
    sectorFeatureService.resetCustomFeatureOverrides();
    setSectorModules(sectorFeatureService.getAllModulesForSector(selectedSector));
    toast.success("Reset all module features to sector defaults");
  };

  const handleTogglePermission = (roleIndex: number, permIndex: number, action: "canView" | "canCreate" | "canEdit" | "canDelete") => {
    const nextRoles = [...roles];
    const perm = nextRoles[roleIndex].permissions[permIndex];
    perm[action] = !perm[action];
    setRoles(nextRoles);
    toast.success("Permission updated in RBAC cache");
  };

  const tabs = [
    { id: "company", label: "Company Information", icon: Building2 },
    { id: "features", label: "Sector Features & Modules", icon: Sparkles },
    { id: "branches", label: "Branches & Locations", icon: MapPin },
    { id: "roles", label: "Roles & RBAC Matrix", icon: ShieldCheck },
    { id: "security", label: "Security & Authentication", icon: Lock },
    { id: "audit", label: "System Audit Logs", icon: History },
  ];

  if (loading) {
    return (
      <div className="space-y-6 pb-12">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            System Administration & Settings
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            Corporate profile, role-based access control (RBAC), security policies, and audit logs
          </p>
        </div>
        <SettingsSkeleton />
      </div>
    );
  }

  if (!hasManagementAccess(user)) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
          <Lock size={28} />
        </div>
        <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Access Restricted</h2>
        <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
          System Administration & Settings is restricted to Super Admin, Admin, and Executive Leadership.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          System Administration & Settings
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
          Corporate profile, role-based access control (RBAC), security policies, and audit logs
        </p>
      </div>

      {/* Tabs Bar */}
      <div className="flex overflow-x-auto border-b border-slate-200 dark:border-slate-800">
        <div className="flex gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as SettingsTab)}
                className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-bold transition-all ${
                  isActive
                    ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                    : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab: Company Info */}
      {activeTab === "company" && company && (
        <form onSubmit={handleSaveCompany} className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Corporate Entity & Registration
              </h3>
              <p className="text-xs text-slate-400">Official company parameters reflected in all payslips and documentation</p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {/* Business Sector & Category Selector (50 Business Sectors) */}
            <div className="sm:col-span-2 rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50/70 via-purple-50/40 to-white p-4 dark:border-indigo-900/60 dark:bg-gradient-to-r dark:from-slate-900 dark:via-indigo-950/20 dark:to-slate-900">
              <div className="flex items-center gap-2 mb-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-600 text-white text-[11px] font-bold">
                  50
                </span>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    Active Industry Sector & Specialization Domain
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Switching the business sector dynamically adapts job designations, departments, and reporting hierarchy bands throughout the system.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-200">
                    Business Sector (1 of 50 Sectors)
                  </label>
                  <select
                    value={selectedSector}
                    onChange={(e) => {
                      const newSector = e.target.value;
                      setSelectedSector(newSector);
                      const newCats = getCategoriesForSector(newSector);
                      if (newCats.length > 0 && !newCats.includes(selectedCategory)) {
                        setSelectedCategory(newCats[0]);
                      }
                    }}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-900 outline-none transition focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800 dark:text-white shadow-xs cursor-pointer"
                  >
                    {getAllSectors().map((sec) => (
                      <option key={sec.id} value={sec.name}>
                        {sec.name} ({sec.categories.length} categories)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-200">
                    Sector Category / Specialization
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-900 outline-none transition focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800 dark:text-white shadow-xs cursor-pointer"
                  >
                    {getCategoriesForSector(selectedSector).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 rounded-lg bg-white/80 p-2.5 border border-indigo-100/80 text-[11px] text-indigo-900 dark:border-slate-800 dark:bg-slate-800/80 dark:text-indigo-200">
                <Sparkles size={14} className="text-amber-500 shrink-0" />
                <span>
                  <strong>Active Configuration:</strong> Operating as <strong>{selectedSector}</strong> ➔ <strong>{selectedCategory}</strong>. Job posts, departments, and reporting hierarchy bands reflect this domain.
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Company Brand Name
              </label>
              <input
                defaultValue={company.companyName}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Legal Entity Name
              </label>
              <input
                defaultValue={company.legalEntity}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                GSTIN / Tax ID
              </label>
              <input
                defaultValue={company.taxId}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs font-mono font-semibold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Contact Corporate Email
              </label>
              <input
                defaultValue={company.contactEmail}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Registered Global Headquarters Address
              </label>
              <input
                defaultValue={company.address}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="submit"
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/30 hover:bg-indigo-700"
            >
              <Save size={15} />
              <span>Save Configuration</span>
            </button>
          </div>
        </form>
      )}

      {/* Tab: Sector Features & Modules */}
      {activeTab === "features" && (
        <div className="space-y-6">
          {/* Header Card */}
          <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/90 via-purple-50/50 to-white p-6 shadow-sm dark:border-indigo-900/60 dark:bg-slate-900">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
                    <Sparkles size={16} />
                  </span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Industry Sector Module Orchestration & Feature Gating
                  </h3>
                </div>
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  Active Domain: <strong className="text-indigo-600 dark:text-indigo-400">{selectedSector}</strong> ({selectedCategory}). Modules irrelevant to your business sector are hidden across the entire application navigation, dashboards, and workflows.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetModuleFeatures}
                className="flex items-center gap-2 self-start sm:self-auto rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition"
              >
                <RotateCcw size={14} />
                <span>Reset Sector Defaults</span>
              </button>
            </div>
          </div>

          {/* Module Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {sectorModules.map((item) => {
              return (
                <div
                  key={item.module}
                  className={`flex flex-col justify-between rounded-2xl border p-5 transition-all shadow-xs ${
                    item.enabled
                      ? "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                      : "border-slate-200/60 bg-slate-50/70 opacity-60 dark:border-slate-800/60 dark:bg-slate-900/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {item.title}
                        </span>
                        {item.badge && (
                          <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                        Module: {item.module}
                      </p>
                    </div>

                    <label className="relative inline-flex cursor-pointer items-center">
                      <input
                        type="checkbox"
                        checked={item.enabled}
                        onChange={() => handleToggleModuleFeature(item.module)}
                        className="peer sr-only"
                      />
                      <div className="h-6 w-11 rounded-full bg-slate-200 peer-checked:bg-indigo-600 dark:bg-slate-700 after:absolute after:top-[2px] after:left-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white"></div>
                    </label>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 dark:text-slate-400">
                      Status:{" "}
                      <strong className={item.enabled ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"}>
                        {item.enabled ? "Active & Visible" : "Disabled / Hidden"}
                      </strong>
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {item.enabled ? "Shown in Sidebar" : "Suppressed"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab: Branches & Locations */}
      {activeTab === "branches" && <BranchManagement />}

      {/* Tab: Roles & RBAC Matrix */}
      {activeTab === "roles" && (
        <div className="space-y-6">
          {/* Super Admin Single-Occupancy & Transfer Card */}
          <div className="rounded-2xl border border-amber-200/90 bg-gradient-to-r from-amber-50/80 via-orange-50/60 to-amber-50/80 p-5 dark:border-amber-900/60 dark:bg-slate-900">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/20">
                  <Crown size={22} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Super Admin Single-Occupancy Governance
                    </h4>
                    <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-400">
                      1 Active Super Admin
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Company policy guarantees exactly one Super Admin in {user?.companyName || "the organization"}. Root authority can only be transferred by the current Super Admin.
                  </p>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setIsTransferModalOpen(true)}
                  disabled={!isSuperAdmin(user)}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-amber-500/20 transition hover:from-amber-600 hover:to-orange-700 disabled:cursor-not-allowed disabled:opacity-40"
                  title={isSuperAdmin(user) ? "Initiate Super Admin transfer" : "Only the active Super Admin can transfer authority"}
                >
                  <Crown size={15} />
                  <span>Transfer Super Admin</span>
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Role-Based Access Control (RBAC) Matrix
              </h3>
              <p className="text-xs text-slate-400">
                Toggle module permissions (View, Create, Edit, Delete) across system roles
              </p>
            </div>

            <div className="mt-6 space-y-6">
              {roles.map((r, rIdx) => (
                <div key={r.role} className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white capitalize">
                        {r.name} ({r.role})
                      </h4>
                      <p className="text-xs text-slate-400">{r.description}</p>
                    </div>
                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400">
                      {r.userCount} Assigned Users
                    </span>
                  </div>

                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        <tr>
                          <th className="py-2">Module</th>
                          <th className="py-2 text-center">Can View</th>
                          <th className="py-2 text-center">Can Create</th>
                          <th className="py-2 text-center">Can Edit</th>
                          <th className="py-2 text-center">Can Delete</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {r.permissions.map((p, pIdx) => (
                          <tr key={p.module}>
                            <td className="py-2.5 font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                              {p.module}
                            </td>
                            {(["canView", "canCreate", "canEdit", "canDelete"] as const).map((act) => (
                              <td key={act} className="py-2.5 text-center">
                                <input
                                  type="checkbox"
                                  checked={p[act]}
                                  onChange={() => handleTogglePermission(rIdx, pIdx, act)}
                                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Security */}
      {activeTab === "security" && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Enterprise Security & Session Policies
            </h3>
            <p className="text-xs text-slate-400">Session lifespans, two-factor authentication, and IP fencing</p>
          </div>

          <div className="mt-6 space-y-6">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4 dark:bg-slate-800/40">
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                  Mandatory Two-Factor Authentication (2FA)
                </h4>
                <p className="text-[11px] text-slate-400">
                  Enforces 6-digit OTP code verification for all employee logins.
                </p>
              </div>
              <input
                type="checkbox"
                checked={twoFactor}
                onChange={() => {
                  setTwoFactor(!twoFactor);
                  toast.success("2FA policy updated");
                }}
                className="h-5 w-5 rounded border-slate-300 text-indigo-600"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4 dark:bg-slate-800/40">
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                  Idle Session Timeout (Minutes)
                </h4>
                <p className="text-[11px] text-slate-400">
                  Automatically terminates active sessions after inactivity.
                </p>
              </div>

              <div className="w-36">
                <CustomSelect
                  value={String(sessionTimeout)}
                  onChange={(val) => {
                    setSessionTimeout(Number(val));
                    toast.success("Session timeout updated");
                  }}
                  options={TIMEOUT_OPTIONS}
                  size="sm"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: System Audit Logs */}
      {activeTab === "audit" && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Immutable System Audit Logs
            </h3>
            <p className="text-xs text-slate-400">Complete historical security and operational log</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3.5">User</th>
                  <th className="px-6 py-3.5">Action</th>
                  <th className="px-6 py-3.5">Module</th>
                  <th className="px-6 py-3.5">Timestamp</th>
                  <th className="px-6 py-3.5">IP Address</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-6 py-3.5">
                      <p className="font-bold text-slate-900 dark:text-white">{log.userName}</p>
                      <span className="text-[10px] text-slate-400">{log.userEmail}</span>
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-slate-800 dark:text-slate-200">
                      {log.action}
                    </td>
                    <td className="px-6 py-3.5">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {log.module}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 font-mono text-slate-500">{log.timestamp}</td>
                    <td className="px-6 py-3.5 font-mono text-slate-500">{log.ipAddress}</td>
                    <td className="px-6 py-3.5">
                      <StatusBadge status={log.status} />
                    </td>
                    <td className="px-6 py-3.5 max-w-xs truncate text-slate-500" title={log.details}>
                      {log.details || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Transfer Super Admin Modal */}
      <TransferSuperAdminModal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
      />
    </div>
  );
}
