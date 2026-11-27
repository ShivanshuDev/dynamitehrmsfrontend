"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Plus,
  Search,
  CheckCircle2,
  Clock,
  UserCheck,
  RotateCcw,
  Pencil,
  Trash2,
  ShieldCheck,
  Package,
  Eye,
  Printer,
  Download,
  Sparkles,
  LayoutGrid,
  TableProperties,
  X,
  Copy,
  Check,
  BarChart3,
  ChevronDown,
  AlertTriangle,
  Shield,
  Layers,
  Building2,
  MapPin,
  SlidersHorizontal,
} from "lucide-react";
import { AssetItem, AssetStatus, AssetCondition, AssetCategoryDef, IndustryType } from "@/types/asset";
import { assetService } from "@/services/asset.service";
import { companyService } from "@/services/company.service";
import { CompanyBranch } from "@/types/company";
import { useAuth } from "@/providers/AuthProvider";
import { AssetModal } from "@/components/asset/AssetModal";
import { AssetAssignModal } from "@/components/asset/AssetAssignModal";
import { AssetReturnModal } from "@/components/asset/AssetReturnModal";
import { AssetDetailModal } from "@/components/asset/AssetDetailModal";
import { AssetPrintTagModal } from "@/components/asset/AssetPrintTagModal";
import { AssetRequisitionModal } from "@/components/asset/AssetRequisitionModal";
import { AssetRequisitionPipeline } from "@/components/asset/AssetRequisitionPipeline";
import { AssetCategoryManagerModal, getCategoryIconByName } from "@/components/asset/AssetCategoryManagerModal";
import { downloadAssetTagPdf } from "@/lib/pdf/generateAssetTagPdf";
import { AssetCardView } from "@/components/asset/AssetCardView";
import { UserAvatar } from "@/components/common/UserAvatar";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import { formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

export default function AssetsPage() {
  const { user } = useAuth();

  // Navigation tab state
  const [activeTab, setActiveTab] = useState<"inventory" | "requisitions" | "registry">("inventory");

  // Multi-branch filter state
  const [branchFilter, setBranchFilter] = useState<string>("all");
  const [branches, setBranches] = useState<CompanyBranch[]>([]);

  // Asset inventory state
  const [assets, setAssets] = useState<AssetItem[]>([]);
  const [categories, setCategories] = useState<AssetCategoryDef[]>([]);
  const [activeIndustry, setActiveIndustry] = useState<IndustryType>("technology");
  const [registrySectorFilter, setRegistrySectorFilter] = useState<IndustryType | "all">("technology");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [showAnalytics, setShowAnalytics] = useState(false);

  // Requisitions & Approvals pipeline state
  const [requisitionsCount, setRequisitionsCount] = useState<number>(0);
  const [pendingApprovalsCount, setPendingApprovalsCount] = useState<number>(0);

  // Modals state
  const [isAssetModalOpen, setIsAssetModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<AssetItem | null>(null);

  const [assigningAsset, setAssigningAsset] = useState<AssetItem | null>(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);

  const [returningAsset, setReturningAsset] = useState<AssetItem | null>(null);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);

  const [viewingAsset, setViewingAsset] = useState<AssetItem | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const [printingAsset, setPrintingAsset] = useState<AssetItem | null>(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  const [isReqModalOpen, setIsReqModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  // Deletion confirm dialog
  const [deletingAssetId, setDeletingAssetId] = useState<string | null>(null);

  // Serial copied feedback
  const [copiedSerialId, setCopiedSerialId] = useState<string | null>(null);

  const isSuperAdmin = user?.role === "super_admin";
  const isAdminOrHR = isSuperAdmin || user?.role === "admin" || user?.role === "hr_manager";
  const isManager = isAdminOrHR || user?.role === "manager" || user?.role === "department_head";

  const loadData = React.useCallback(() => {
    const currentInd = assetService.getActiveIndustry();
    setActiveIndustry(currentInd);
    setRegistrySectorFilter(currentInd);

    const loadedAssets = assetService.getAssets(user || undefined, branchFilter, currentInd);
    setAssets(loadedAssets);

    const loadedCategories = assetService.getCategories("all");
    setCategories(loadedCategories);

    const companyBranches = companyService.getCurrentCompanySync().branches || [];
    setBranches(companyBranches);

    const reqs = assetService.getRequisitions(user || undefined, branchFilter);
    setRequisitionsCount(reqs.length);

    // Compute pending approvals targeted at current user
    let pending = 0;
    if (isSuperAdmin) {
      pending = reqs.filter((r) => r.status === "pending_manager" || r.status === "pending_admin").length;
    } else if (isAdminOrHR) {
      pending = reqs.filter((r) => r.status === "pending_admin" || r.status === "approved").length;
    } else if (isManager) {
      pending = reqs.filter((r) => r.status === "pending_manager").length;
    }
    setPendingApprovalsCount(pending);
  }, [user, branchFilter, isSuperAdmin, isAdminOrHR, isManager]);

  useEffect(() => {
    loadData();
    const handleSectorChange = () => loadData();
    window.addEventListener("sectorChange", handleSectorChange);
    window.addEventListener("hrms_asset_industry_changed", handleSectorChange);
    window.addEventListener("hrms_assets_updated", handleSectorChange);
    return () => {
      window.removeEventListener("sectorChange", handleSectorChange);
      window.removeEventListener("hrms_asset_industry_changed", handleSectorChange);
      window.removeEventListener("hrms_assets_updated", handleSectorChange);
    };
  }, [loadData]);

  // Save / Create Hardware Record
  const handleSaveAsset = (asset: Partial<AssetItem>) => {
    if (asset.id) {
      assetService.updateAsset(asset.id, asset);
      toast.success("Equipment record updated successfully!");
    } else {
      assetService.createAsset(asset);
      toast.success("New equipment asset registered in fleet inventory!");
    }
    loadData();
  };

  // Handover Allocation
  const handleAssignAsset = (
    assetId: string,
    empId: string,
    empName: string,
    dept?: string,
    email?: string,
    avatar?: string
  ) => {
    assetService.allocateAsset(assetId, empId, empName, dept, email, avatar);
    toast.success(`Asset allocated to ${empName} (${empId})!`);
    loadData();
  };

  // Return Check-in
  const handleConfirmReturn = (
    assetId: string,
    options: {
      condition: AssetCondition;
      destinationStatus: AssetStatus;
      notes: string;
    }
  ) => {
    assetService.returnAsset(assetId, options);
    toast.success(
      options.destinationStatus === "maintenance"
        ? "Equipment checked-in and routed for calibration/maintenance."
        : "Equipment returned to inventory storage vault."
    );
    loadData();
  };

  // Deletion
  const confirmDelete = () => {
    if (deletingAssetId) {
      assetService.deleteAsset(deletingAssetId);
      toast.success("Asset decommissioned and removed from fleet.");
      setDeletingAssetId(null);
      loadData();
    }
  };

  // Reset / Seed Demo Fleet
  const handleSeedFleet = () => {
    const list = assetService.seedDemoFleet();
    setAssets(list);
    toast.success("Universal multi-industry demo fleet reloaded!");
  };

  // Export CSV
  const handleExportCsv = () => {
    const csvContent = assetService.exportToCsv(assets);
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `Enterprise_Equipment_Fleet_${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Inventory audit report exported as CSV!");
  };

  // Copy Serial Number
  const handleCopySerial = (id: string, sn: string) => {
    navigator.clipboard.writeText(sn);
    setCopiedSerialId(id);
    toast.success("Serial number copied to clipboard!");
    setTimeout(() => setCopiedSerialId(null), 2000);
  };

  // Dynamic Category Filter Options (strictly scoped to active company industry)
  const dynamicCategoryOptions: SelectOption[] = useMemo(() => {
    const opts: SelectOption[] = [{ value: "all", label: "All Categories" }];
    const activeCats = categories.filter((c) => c.industry === activeIndustry || c.isCustom);
    activeCats.forEach((c) => {
      opts.push({
        value: c.name,
        label: c.name,
        colorDot: c.color || "#6366f1",
      });
    });
    return opts;
  }, [categories, activeIndustry]);

  // Financial and KPI Metrics
  const totalAssets = assets.length;
  const allocatedAssets = useMemo(() => assets.filter((a) => a.status === "allocated"), [assets]);
  const availableAssets = useMemo(() => assets.filter((a) => a.status === "available"), [assets]);
  const maintenanceAssets = useMemo(() => assets.filter((a) => a.status === "maintenance"), [assets]);
  const retiredAssets = useMemo(() => assets.filter((a) => a.status === "retired"), [assets]);

  const allocationPercent = totalAssets > 0 ? Math.round((allocatedAssets.length / totalAssets) * 100) : 0;

  const totalCapitalValue = useMemo(() => {
    return assets.reduce((acc, curr) => acc + (Number(curr.purchaseCost) || 0), 0);
  }, [assets]);

  const totalCurrentBookValue = useMemo(() => {
    return assets.reduce((acc, curr) => {
      const dep = assetService.calculateDepreciation(curr);
      return acc + dep.currentBookValue;
    }, 0);
  }, [assets]);

  const totalDepreciation = totalCapitalValue - totalCurrentBookValue;

  // Filtered Assets for Table/Grid view
  const filteredAssets = useMemo(() => {
    return assets.filter((a) => {
      const term = search.trim().toLowerCase();
      const matchesSearch =
        term === "" ||
        a.name.toLowerCase().includes(term) ||
        a.assetTag.toLowerCase().includes(term) ||
        a.serialNumber.toLowerCase().includes(term) ||
        (a.model && a.model.toLowerCase().includes(term)) ||
        (a.specs && a.specs.toLowerCase().includes(term)) ||
        (a.assignedToEmployeeName && a.assignedToEmployeeName.toLowerCase().includes(term)) ||
        (a.assignedToEmployeeId && a.assignedToEmployeeId.toLowerCase().includes(term)) ||
        (a.assignedToDepartment && a.assignedToDepartment.toLowerCase().includes(term)) ||
        (a.location && a.location.toLowerCase().includes(term)) ||
        (a.branchName && a.branchName.toLowerCase().includes(term)) ||
        (a.roomOrBay && a.roomOrBay.toLowerCase().includes(term));

      const matchesStatus = statusFilter === "all" || a.status === statusFilter;
      const matchesCategory = categoryFilter === "all" || a.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [assets, search, statusFilter, categoryFilter]);

  return (
    <div className="space-y-6 pb-16">
      {/* Top Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Universal Asset &amp; Equipment Lifecycle
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
              <Shield size={12} />
              <span>Multi-Sector Enterprise Fleet</span>
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            Unified equipment governance for Technology, Hospitals, Colleges, and Manufacturing Plants
          </p>
        </div>

        {/* Global Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSeedFleet}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 transition active:scale-95 cursor-pointer"
            title="Reload universal multi-industry demonstration fleet"
          >
            <Sparkles size={14} className="text-amber-500" />
            <span className="hidden md:inline">Seed Universal Fleet</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 transition active:scale-95 cursor-pointer"
            title="Export complete inventory to CSV"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingAsset(null);
              setIsAssetModalOpen(true);
            }}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 hover:from-indigo-500 hover:to-violet-500 transition active:scale-95 cursor-pointer"
          >
            <Plus size={16} />
            <span>Procure Equipment</span>
          </button>
        </div>
      </div>

      {/* Role & Multi-Branch Governance Pill Banner */}
      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 shadow-sm dark:bg-slate-900/90 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            Active Governance Scope:
          </span>

          {isSuperAdmin ? (
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-500/30">
                🌐 Super Admin (Global Cross-Branch View)
              </span>
              <div className="flex items-center gap-1">
                <span className="text-slate-500 dark:text-slate-400">Filter Location:</span>
                <select
                  value={branchFilter}
                  onChange={(e) => setBranchFilter(e.target.value)}
                  className="bg-white border border-slate-200 text-slate-800 dark:bg-slate-800 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs dark:text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="all">🌐 All Company Branches (Global Fleet)</option>
                  {branches.map((b) => (
                    <option key={b.id || b.branchCompanyId} value={b.branchCompanyId}>
                      {b.branchName} ({b.branchCompanyId})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                {user?.branchName || "Assigned Facility"} ({user?.branchCompanyId || "MAIN-01"})
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden lg:inline">
                Strict Multi-Branch Privacy: Scoped to your assigned facility &amp; department.
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs">
          <span>Logged as:</span>
          <span className="font-semibold text-slate-900 dark:text-white">{user?.name || "User"}</span>
          <span className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-indigo-300 dark:border-slate-700 text-[10px] font-mono uppercase">
            {user?.role || "Employee"}
          </span>
        </div>
      </div>

      {/* Primary Top Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab("inventory")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === "inventory"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
              : "bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 dark:bg-slate-800/60 dark:hover:bg-slate-800 dark:text-slate-400 dark:hover:text-white dark:border-slate-800"
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Fleet &amp; Equipment Inventory</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
            activeTab === "inventory" ? "bg-indigo-700/60 text-white" : "bg-slate-100 text-slate-700 dark:bg-slate-900/60 dark:text-slate-300"
          }`}>
            {totalAssets}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("requisitions")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all relative ${
            activeTab === "requisitions"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
              : "bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 dark:bg-slate-800/60 dark:hover:bg-slate-800 dark:text-slate-400 dark:hover:text-white dark:border-slate-800"
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Requisitions &amp; 2-Level Approvals</span>
          {pendingApprovalsCount > 0 ? (
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-500 text-slate-950 font-black animate-pulse">
              {pendingApprovalsCount} Actionable
            </span>
          ) : (
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
              activeTab === "requisitions" ? "bg-indigo-700/60 text-white" : "bg-slate-100 text-slate-700 dark:bg-slate-900/60 dark:text-slate-300"
            }`}>
              {requisitionsCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("registry")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === "registry"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
              : "bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 dark:bg-slate-800/60 dark:hover:bg-slate-800 dark:text-slate-400 dark:hover:text-white dark:border-slate-800"
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Industry &amp; Category Registry</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30 font-bold uppercase">
            {activeIndustry}
          </span>
        </button>
      </div>

      {/* ==================== TAB 1: FLEET INVENTORY ==================== */}
      {activeTab === "inventory" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Top 4 Elevated KPI Cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {/* Total Fleet */}
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-4.5 shadow-xs transition hover:border-indigo-300/80 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Fleet</span>
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 shadow-inner dark:bg-indigo-950/70 dark:text-indigo-400">
                  <Package size={17} />
                </div>
              </div>
              <p className="mt-2 text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                {totalAssets} <span className="text-sm font-semibold text-slate-400">Equipment</span>
              </p>
              <div className="mt-2 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Tracked Units</span>
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">100% active</span>
              </div>
            </div>

            {/* Active Allocations with Progress Bar */}
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-4.5 shadow-xs transition hover:border-blue-300/80 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Allocated</span>
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 shadow-inner dark:bg-blue-950/70 dark:text-blue-400">
                  <UserCheck size={17} />
                </div>
              </div>
              <p className="mt-2 text-2xl sm:text-3xl font-black text-blue-600 dark:text-blue-400">
                {allocatedAssets.length} <span className="text-sm font-semibold text-slate-400">In Custody</span>
              </p>
              <div className="mt-2">
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Fleet Utilization</span>
                  <span className="font-bold text-blue-600 dark:text-blue-400">{allocationPercent}%</span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
                    style={{ width: `${allocationPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Deployable Stock Buffer */}
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-4.5 shadow-xs transition hover:border-emerald-300/80 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Deployable Spares</span>
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 shadow-inner dark:bg-emerald-950/70 dark:text-emerald-400">
                  <CheckCircle2 size={17} />
                </div>
              </div>
              <p className="mt-2 text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">
                {availableAssets.length} <span className="text-sm font-semibold text-slate-400">In Storage</span>
              </p>
              <div className="mt-2 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Readiness</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Ready to Assign
                </span>
              </div>
            </div>

            {/* Capital Base & Current Book Value */}
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-4.5 shadow-xs transition hover:border-amber-300/80 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Capital Base</span>
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 shadow-inner dark:bg-amber-950/70 dark:text-amber-400">
                  <ShieldCheck size={17} />
                </div>
              </div>
              <p className="mt-2 text-xl sm:text-2xl font-black font-mono text-slate-900 dark:text-white truncate">
                {formatCurrency(totalCapitalValue)}
              </p>
              <div className="mt-2 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Book Value:</span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(totalCurrentBookValue)}
                </span>
              </div>
            </div>
          </div>

          {/* Fleet Intelligence Toggle Banner */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setShowAnalytics(!showAnalytics)}
              className="flex w-full items-center justify-between p-3.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/50 transition cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <BarChart3 size={15} className="text-indigo-600 dark:text-indigo-400" />
                <span>Multi-Sector Fleet Intelligence &amp; Depreciation Breakdown</span>
                <span className="rounded-full bg-indigo-50 px-2 py-0.2 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                  Insights
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-400 text-[11px] font-normal">
                <span>{showAnalytics ? "Hide Breakdown" : "View Breakdown"}</span>
                <ChevronDown size={14} className={`transition-transform ${showAnalytics ? "rotate-180" : ""}`} />
              </div>
            </button>

            {showAnalytics && (
              <div className="border-t border-slate-100 p-4 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {/* Category Breakdown */}
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Top Equipment Categories
                    </span>
                    <div className="mt-2.5 space-y-1.5 text-xs">
                      {categories.slice(0, 5).map((cat) => (
                        <div key={cat.id} className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 truncate max-w-[180px]">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: cat.color || "#6366f1" }}
                            />
                            {cat.name}
                          </span>
                          <span className="font-bold text-slate-900 dark:text-white">
                            {assets.filter((a) => a.category === cat.name).length} Units
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Financial Depreciation Matrix */}
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Depreciation &amp; Valuation
                    </span>
                    <div className="mt-2.5 space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Total Purchase Cost</span>
                        <span className="font-mono font-bold text-slate-900 dark:text-white">
                          {formatCurrency(totalCapitalValue)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Cumulative Depreciation</span>
                        <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                          -{formatCurrency(totalDepreciation)}
                        </span>
                      </div>
                      <div className="border-t border-slate-100 pt-1.5 flex justify-between dark:border-slate-800">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">Current Net Book Value</span>
                        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          {formatCurrency(totalCurrentBookValue)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Custody Locations */}
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Locations &amp; Custody
                    </span>
                    <div className="mt-2.5 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                      <div className="flex justify-between">
                        <span>Available in Vault / Storage</span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          {availableAssets.length} In Stock
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Active Employee Custody</span>
                        <span className="font-bold text-indigo-600 dark:text-indigo-400">
                          {allocatedAssets.length} Deployed
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Calibration &amp; Maintenance</span>
                        <span className="font-bold text-amber-600 dark:text-amber-400">
                          {maintenanceAssets.length} Under Service
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quick Status Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200/80 pb-2 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                statusFilter === "all"
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              }`}
            >
              <span>All Equipment</span>
              <span className="rounded-full bg-slate-200 px-1.5 py-0.2 text-[10px] font-black text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                {totalAssets}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter("allocated")}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                statusFilter === "allocated"
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-indigo-400" />
              <span>In Use (Allocated)</span>
              <span className="rounded-full bg-indigo-100 px-1.5 py-0.2 text-[10px] font-black text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                {allocatedAssets.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter("available")}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                statusFilter === "available"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>Available in Stock</span>
              <span className="rounded-full bg-emerald-100 px-1.5 py-0.2 text-[10px] font-black text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                {availableAssets.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter("maintenance")}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                statusFilter === "maintenance"
                  ? "bg-amber-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              <span>Under Calibration / Service</span>
              <span className="rounded-full bg-amber-100 px-1.5 py-0.2 text-[10px] font-black text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                {maintenanceAssets.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter("retired")}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                statusFilter === "retired"
                  ? "bg-slate-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              }`}
            >
              <span>Decommissioned</span>
              <span className="rounded-full bg-slate-200 px-1.5 py-0.2 text-[10px] font-black text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                {retiredAssets.length}
              </span>
            </button>
          </div>

          {/* Filter & Search Toolbar + View Toggle */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
            {/* Top: Full-Width Search */}
            <div className="relative w-full">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by tag, model, serial no, assignee, branch, room/bay, or specs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-10 text-xs text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Bottom: Aligned Filters, Reset & View Switcher */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 items-center">
              {/* Category Filter */}
              <CustomSelect
                value={categoryFilter}
                onChange={(val) => setCategoryFilter(val)}
                options={dynamicCategoryOptions}
                size="sm"
                className="w-full"
              />

              {/* View Toggle */}
              <div className="flex h-9 items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 dark:border-slate-800 dark:bg-slate-800/50">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">View Mode</span>
                <div className="flex items-center rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className={`flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-bold transition cursor-pointer ${
                      viewMode === "grid"
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                    }`}
                    title="Grid View"
                  >
                    <LayoutGrid size={13} />
                    <span>Grid</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("table")}
                    className={`flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-bold transition cursor-pointer ${
                      viewMode === "table"
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                    }`}
                    title="Table View"
                  >
                    <TableProperties size={13} />
                    <span>Table</span>
                  </button>
                </div>
              </div>

              {/* Reset Filters button */}
              {(search || statusFilter !== "all" || categoryFilter !== "all") ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("all");
                    setCategoryFilter("all");
                  }}
                  className="flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/80 px-3 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-400 dark:hover:bg-rose-900/60 cursor-pointer"
                >
                  <RotateCcw size={13} />
                  <span>Reset Filters</span>
                </button>
              ) : (
                <div className="hidden lg:flex h-9 items-center justify-center rounded-xl border border-dashed border-slate-200 px-3 text-[11px] font-medium text-slate-400 dark:border-slate-800">
                  <span>Filtered Status (All Active)</span>
                </div>
              )}
            </div>
          </div>

          {/* Main Content View (Grid or Table) */}
          {viewMode === "grid" ? (
            <AssetCardView
              assets={filteredAssets}
              onSelectAsset={(asset) => {
                setViewingAsset(asset);
                setIsDetailModalOpen(true);
              }}
              onAllocate={(asset) => {
                setAssigningAsset(asset);
                setIsAssignModalOpen(true);
              }}
              onReturn={(asset) => {
                setReturningAsset(asset);
                setIsReturnModalOpen(true);
              }}
              onEdit={(asset) => {
                setEditingAsset(asset);
                setIsAssetModalOpen(true);
              }}
              onPrintTag={(asset) => {
                setPrintingAsset(asset);
                setIsPrintModalOpen(true);
              }}
              onDelete={(id) => setDeletingAssetId(id)}
            />
          ) : (
            /* Table View */
            <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700 dark:text-slate-200">
                  <thead className="border-b border-slate-200/90 bg-slate-50/90 text-[11px] font-black uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-300">
                    <tr>
                      <th className="px-4 py-3.5">Tag &amp; Category</th>
                      <th className="px-4 py-3.5">Equipment / Model</th>
                      <th className="px-4 py-3.5">Serial / Location</th>
                      <th className="px-4 py-3.5">Value (INR)</th>
                      <th className="px-4 py-3.5">Digital Custody (Assignee)</th>
                      <th className="px-4 py-3.5 text-center">Status</th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredAssets.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-12 text-center text-slate-400">
                          <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No equipment assets found</p>
                          <p className="mt-1 text-xs">Try adjusting your active search keywords or filter criteria</p>
                        </td>
                      </tr>
                    ) : (
                      filteredAssets.map((asset) => (
                        <tr
                          key={asset.id}
                          className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition group"
                        >
                          {/* Tag & Category */}
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-black text-indigo-600 dark:text-indigo-400">
                                {asset.assetTag}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-400 block mt-0.5">
                              {asset.category}
                            </span>
                          </td>

                          {/* Equipment Name & Model */}
                          <td className="px-4 py-3.5 max-w-xs">
                            <div className="font-bold text-slate-900 dark:text-white truncate">
                              {asset.name}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                              <span>{asset.model || "Standard"}</span>
                              {asset.roomOrBay && (
                                <span className="text-indigo-400 text-[10px]">
                                  &bull; {asset.roomOrBay}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Serial & Branch Location */}
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-slate-700 dark:text-slate-300">
                              <span>{asset.serialNumber}</span>
                              <button
                                type="button"
                                onClick={() => handleCopySerial(asset.id, asset.serialNumber)}
                                className="text-slate-400 hover:text-indigo-600"
                                title="Copy Serial Number"
                              >
                                {copiedSerialId === asset.id ? (
                                  <Check size={12} className="text-emerald-500" />
                                ) : (
                                  <Copy size={12} />
                                )}
                              </button>
                            </div>
                            <span className="text-[10px] text-emerald-500 block mt-0.5">
                              {asset.branchName || "Bangalore Global Tech HQ"}
                            </span>
                          </td>

                          {/* Value */}
                          <td className="px-4 py-3.5 whitespace-nowrap font-mono font-bold text-slate-900 dark:text-white">
                            {formatCurrency(asset.purchaseCost)}
                          </td>

                          {/* Custody (Assignee) */}
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            {asset.assignedToEmployeeName ? (
                              <div className="flex items-center gap-2">
                                <UserAvatar name={asset.assignedToEmployeeName} size="sm" shape="circle" />
                                <div>
                                  <div className="font-semibold text-slate-900 dark:text-white">
                                    {asset.assignedToEmployeeName}
                                  </div>
                                  <div className="text-[10px] text-slate-400">
                                    {asset.assignedToDepartment || "Corporate Team"}
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-400 italic text-[11px]">Unassigned (In Vault)</span>
                            )}
                          </td>

                          {/* Status */}
                          <td className="px-4 py-3.5 whitespace-nowrap text-center">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                asset.status === "allocated"
                                  ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                                  : asset.status === "available"
                                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                                  : asset.status === "maintenance"
                                  ? "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                                  : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400"
                              }`}
                            >
                              {asset.status === "available" ? "In Stock" : asset.status}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="px-4 py-3.5 whitespace-nowrap text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* Detail Drawer */}
                              <button
                                type="button"
                                onClick={() => {
                                  setViewingAsset(asset);
                                  setIsDetailModalOpen(true);
                                }}
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                title="View Dossier & Lifecycle"
                              >
                                <Eye size={14} />
                              </button>

                              {/* Print Barcode Label */}
                              <button
                                type="button"
                                onClick={() => {
                                  setPrintingAsset(asset);
                                  setIsPrintModalOpen(true);
                                }}
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                title="Print Physical Barcode Thermal Sticker"
                              >
                                <Printer size={14} />
                              </button>

                              {/* Download PDF */}
                              <button
                                type="button"
                                onClick={() => {
                                  downloadAssetTagPdf(asset, "Dynamite Technologies");
                                  toast.success("Thermal Tag PDF downloaded!");
                                }}
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-950 dark:hover:text-indigo-300"
                                title="Direct Download 3.5x2 Label PDF"
                              >
                                <Download size={14} />
                              </button>

                              {/* Allocate or Return */}
                              {asset.status === "available" ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAssigningAsset(asset);
                                    setIsAssignModalOpen(true);
                                  }}
                                  className="rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/60"
                                  title="Allocate to Employee"
                                >
                                  <UserCheck size={14} />
                                </button>
                              ) : asset.status === "allocated" ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReturningAsset(asset);
                                    setIsReturnModalOpen(true);
                                  }}
                                  className="rounded-lg p-1.5 text-amber-600 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/60"
                                  title="Check-in / Return Asset"
                                >
                                  <RotateCcw size={14} />
                                </button>
                              ) : null}

                              {/* Edit */}
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingAsset(asset);
                                  setIsAssetModalOpen(true);
                                }}
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                title="Edit Asset Record"
                              >
                                <Pencil size={13} />
                              </button>

                              {/* Delete */}
                              <button
                                type="button"
                                onClick={() => setDeletingAssetId(asset.id)}
                                className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/60"
                                title="Decommission Asset"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: REQUISITIONS & 2-LEVEL APPROVALS ==================== */}
      {activeTab === "requisitions" && (
        <div className="animate-in fade-in duration-200">
          <AssetRequisitionPipeline
            user={user}
            branchFilter={branchFilter}
            onRequestNew={() => setIsReqModalOpen(true)}
          />
        </div>
      )}

      {/* ==================== TAB 3: INDUSTRY & CATEGORY REGISTRY ==================== */}
      {activeTab === "registry" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm dark:bg-slate-900 dark:border-slate-800 dark:shadow-xl space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  Universal Multi-Industry Architecture
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30">
                    Active Sector: {activeIndustry.toUpperCase()}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Enables dynamic cataloging across Healthcare / Hospitals, Colleges &amp; Schools, Manufacturing Plants, and Corporate Tech.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-xs font-semibold shadow-md shadow-indigo-600/30 flex items-center gap-2 transition-all cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Configure Industry &amp; Add Categories
              </button>
            </div>

            {/* Company Sector Scope Notice Banner */}
            <div className="rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50/70 via-purple-50/40 to-slate-50 p-4 dark:border-indigo-900/60 dark:from-indigo-950/60 dark:via-purple-950/30 dark:to-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 border border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-400 dark:border-indigo-500/30 flex items-center justify-center shrink-0">
                  <Building2 size={18} />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-slate-900 dark:text-white text-xs">
                      Registered Company Sector: {companyService.getActiveBusinessSector().sector}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30">
                      ✓ Active Operations
                    </span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">
                    Equipment categories are dynamically scoped to your registered business sector. Hospital, surgery, and heavy plant equipment are omitted by default.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(true)}
                  className="px-3 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/10 dark:hover:bg-indigo-500/20 dark:text-indigo-300 text-xs font-semibold shrink-0 transition cursor-pointer"
                >
                  Change Industry Preset
                </button>
              </div>
            </div>

            {/* Sector Tabs Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-slate-100 dark:border-slate-800">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Equipment Categories (
                  {categories.filter((c) => registrySectorFilter === "all" || c.industry === registrySectorFilter).length}
                  )
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Showing categories for{" "}
                  <span className="text-indigo-600 dark:text-indigo-400 font-semibold">
                    {registrySectorFilter === "all" ? "All Sectors" : registrySectorFilter.toUpperCase()}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {[
                  { id: "technology", label: "Corporate & Tech" },
                  { id: "healthcare", label: "Hospitals & Healthcare" },
                  { id: "education", label: "Colleges & Schools" },
                  { id: "manufacturing", label: "Manufacturing" },
                ].map((ind) => {
                  const isCurrentActive = activeIndustry === ind.id;
                  const isSelected = registrySectorFilter === ind.id;
                  return (
                    <button
                      key={ind.id}
                      type="button"
                      onClick={() => setRegistrySectorFilter(ind.id as IndustryType)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                        isSelected
                          ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800"
                      }`}
                    >
                      {isCurrentActive && (
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                      )}
                      <span>{ind.label}</span>
                      {isCurrentActive && (
                        <span className="text-[9px] px-1 py-0.2 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 font-bold">
                          Active
                        </span>
                      )}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setRegistrySectorFilter("all")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 cursor-pointer ${
                    registrySectorFilter === "all"
                      ? "bg-slate-800 text-white font-semibold dark:bg-slate-700"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800"
                  }`}
                >
                  All Sectors ({categories.length})
                </button>
              </div>
            </div>

            {/* Quick Overview Grid of Registered Categories (Filtered by Selected Sector Tab) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
              {categories
                .filter((cat) => registrySectorFilter === "all" || cat.industry === registrySectorFilter)
                .map((cat) => {
                  const IconComponent = getCategoryIconByName(cat.iconName);
                  return (
                    <div
                      key={cat.id}
                      className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/80 hover:border-slate-300 dark:bg-slate-800/40 dark:border-slate-700/60 dark:hover:border-slate-600 flex items-start gap-3 transition-colors"
                    >
                      <div
                        className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: `${cat.color || "#6366f1"}20`,
                          borderColor: `${cat.color || "#6366f1"}40`,
                          color: cat.color || "#6366f1",
                        }}
                      >
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-slate-900 dark:text-white truncate">{cat.name}</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-200 text-slate-700 border border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 capitalize">
                            {cat.industry}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                          {cat.description || "Standard industry equipment classification"}
                        </p>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODALS ==================== */}

      {/* Asset Procurement / Edit Modal */}
      {isAssetModalOpen && (
        <AssetModal
          isOpen={isAssetModalOpen}
          asset={editingAsset}
          onSave={handleSaveAsset}
          onClose={() => setIsAssetModalOpen(false)}
          defaultBranchCompanyId={user?.branchCompanyId || branches[0]?.branchCompanyId}
        />
      )}

      {/* Employee Asset Requisition Submission Modal */}
      {isReqModalOpen && (
        <AssetRequisitionModal
          isOpen={isReqModalOpen}
          onClose={() => setIsReqModalOpen(false)}
          onSubmitSuccess={loadData}
          user={user}
        />
      )}

      {/* Universal Category Manager & Industry Preset Modal */}
      {isCategoryModalOpen && (
        <AssetCategoryManagerModal
          isOpen={isCategoryModalOpen}
          onClose={() => setIsCategoryModalOpen(false)}
          onCategoriesUpdated={loadData}
        />
      )}

      {/* Asset Assignment / Allocation Modal */}
      {isAssignModalOpen && assigningAsset && (
        <AssetAssignModal
          isOpen={isAssignModalOpen}
          asset={assigningAsset}
          onAssign={handleAssignAsset}
          onClose={() => setIsAssignModalOpen(false)}
        />
      )}

      {/* Asset Return Check-in Modal */}
      {isReturnModalOpen && returningAsset && (
        <AssetReturnModal
          isOpen={isReturnModalOpen}
          asset={returningAsset}
          onConfirmReturn={handleConfirmReturn}
          onClose={() => setIsReturnModalOpen(false)}
        />
      )}

      {/* Hardware Asset Dossier Detail Modal */}
      {isDetailModalOpen && viewingAsset && (
        <AssetDetailModal
          isOpen={isDetailModalOpen}
          asset={viewingAsset}
          onAllocate={(asset) => {
            setAssigningAsset(asset);
            setIsAssignModalOpen(true);
          }}
          onReturn={(asset) => {
            setReturningAsset(asset);
            setIsReturnModalOpen(true);
          }}
          onEdit={(asset) => {
            setEditingAsset(asset);
            setIsAssetModalOpen(true);
          }}
          onPrintTag={(asset) => {
            setPrintingAsset(asset);
            setIsPrintModalOpen(true);
          }}
          onClose={() => setIsDetailModalOpen(false)}
        />
      )}

      {/* Print Physical Barcode Modal */}
      {isPrintModalOpen && printingAsset && (
        <AssetPrintTagModal
          isOpen={isPrintModalOpen}
          asset={printingAsset}
          onClose={() => setIsPrintModalOpen(false)}
        />
      )}

      {/* Decommission / Delete Confirmation Dialog */}
      {deletingAssetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs"
            onClick={() => setDeletingAssetId(null)}
          />
          <div className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <AlertTriangle size={24} />
            </div>
            <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
              Decommission Equipment Asset?
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              This action will remove this device from the active fleet registry. This cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeletingAssetId(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 shadow-md shadow-rose-600/30"
              >
                Confirm Decommission
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
