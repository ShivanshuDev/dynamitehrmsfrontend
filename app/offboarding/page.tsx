"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  LogOut,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Download,
  ShieldCheck,
  Building2,
  UserCheck,
  Calendar,
  Trash2,
  FileText,
  IndianRupee,
  Layers,
  Eye,
  RefreshCw,
  ArrowUpDown,
  ChevronRight,
  CheckSquare,
  Award,
  BarChart3,
  TrendingDown,
  Users,
  Sparkles,
  X,
  CreditCard,
  Laptop,
  RotateCcw,
} from "lucide-react";
import { ExitCase, ClearanceStatus, ExitStatus, FnfBreakdown } from "@/types/offboarding";
import { offboardingService } from "@/services/offboarding.service";
import { companyService } from "@/services/company.service";
import { assetService } from "@/services/asset.service";
import { ResignationModal } from "@/components/offboarding/ResignationModal";
import { ClearanceModal } from "@/components/offboarding/ClearanceModal";
import { LetterPreviewModal } from "@/components/offboarding/LetterPreviewModal";
import { FnFModal } from "@/components/offboarding/FnFModal";
import { downloadRelievingLetter } from "@/lib/pdf/generateRelievingLetterPdf";
import { CompanyProfile } from "@/types/company";
import { UserAvatar } from "@/components/common/UserAvatar";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import { formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";
import { useConfirm } from "@/providers/ConfirmProvider";

type ActiveTab = "roster" | "noc" | "fnf" | "analytics";
type SortOption = "lwd_asc" | "lwd_desc" | "resigned_desc" | "fnf_desc" | "name_asc";

const DEPARTMENT_OPTIONS: SelectOption[] = [
  { value: "all", label: "All Departments" },
  { value: "Engineering & Tech", label: "Engineering & Tech", colorDot: "#3b82f6" },
  { value: "Finance & Payroll", label: "Finance & Payroll", colorDot: "#10b981" },
  { value: "Sales & Operations", label: "Sales & Operations", colorDot: "#f59e0b" },
  { value: "Experience & Design", label: "Experience & Design", colorDot: "#8b5cf6" },
  { value: "People & Culture", label: "People & Culture", colorDot: "#ec4899" },
];

const SORT_OPTIONS: SelectOption[] = [
  { value: "lwd_asc", label: "Last Working Day (Nearest First)" },
  { value: "lwd_desc", label: "Last Working Day (Latest First)" },
  { value: "resigned_desc", label: "Resignation Date (Recent First)" },
  { value: "fnf_desc", label: "Settlement Amount (High to Low)" },
  { value: "name_asc", label: "Employee Name (A to Z)" },
];

export default function OffboardingPage() {
  const { confirm } = useConfirm();
  const [exitCases, setExitCases] = useState<ExitCase[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>("roster");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortOption>("lwd_asc");
  const [company, setCompany] = useState<CompanyProfile | null>(null);

  // Modals
  const [isResignModalOpen, setIsResignModalOpen] = useState(false);
  const [selectedCaseForClearance, setSelectedCaseForClearance] = useState<ExitCase | null>(null);
  const [selectedCaseForLetter, setSelectedCaseForLetter] = useState<ExitCase | null>(null);
  const [selectedCaseForFnF, setSelectedCaseForFnF] = useState<ExitCase | null>(null);

  const loadData = () => {
    setExitCases(offboardingService.getExitCases());
  };

  useEffect(() => {
    loadData();
    companyService.getCurrentCompany().then((res) => {
      if (res) setCompany(res);
    });
  }, []);

  const handleCreateExit = (caseData: Partial<ExitCase>) => {
    offboardingService.submitResignation(caseData);
    toast.success("Employee exit workflow registered!");
    loadData();
  };

  const handleClearanceChange = (id: string, dept: "it" | "finance" | "hr", status: ClearanceStatus) => {
    const updated = offboardingService.updateClearance(id, dept, status);
    if (updated) {
      toast.success(`${dept.toUpperCase()} clearance set to ${status}!`);
      loadData();
      if (selectedCaseForClearance?.id === id) {
        setSelectedCaseForClearance(updated);
      }
    }
  };

  const handleUpdateFnf = (id: string, breakdown: Partial<FnfBreakdown>) => {
    const updated = offboardingService.updateFnf(id, breakdown);
    if (updated) {
      loadData();
      if (selectedCaseForFnF?.id === id) {
        setSelectedCaseForFnF(updated);
      }
    }
  };

  const handleDisburseFnf = (id: string, ref: string) => {
    const updated = offboardingService.disburseFnf(id, ref);
    if (updated) {
      loadData();
      if (selectedCaseForFnF?.id === id) {
        setSelectedCaseForFnF(updated);
      }
    }
  };

  const handleMarkRelieved = (id: string, notes?: string) => {
    const updated = offboardingService.markRelieved(id, notes);
    if (updated) {
      toast.success("Employee formally relieved! Relieving letter is ready for export.");
      loadData();
      if (selectedCaseForClearance?.id === id) {
        setSelectedCaseForClearance(updated);
      }
    }
  };

  const handleDeleteCase = async (id: string) => {
    const isConfirmed = await confirm({
      title: "Remove Offboarding Record",
      message: "Are you sure you want to permanently remove this offboarding case record? This will revert clearance tracking.",
      confirmText: "Remove Case",
      cancelText: "Cancel",
      isDestructive: true,
    });
    if (!isConfirmed) return;
    offboardingService.deleteCase(id);
    toast.success("Offboarding case removed.");
    loadData();
  };

  const handleResetToDefault = async () => {
    const isConfirmed = await confirm({
      title: "Reset Exit Cases",
      message: "Reset offboarding database back to the default sample dataset? Any unsaved local edits will be reset.",
      confirmText: "Reset Cases",
      cancelText: "Keep Current",
      isDestructive: false,
    });
    if (!isConfirmed) return;
    offboardingService.resetToDefault();
    toast.success("Database restored to default offboarding cases.");
    loadData();
  };

  // KPIs
  const totalCases = exitCases.length;
  const noticePeriodCount = exitCases.filter((c) => c.status === "notice_period").length;
  const clearancePendingCount = exitCases.filter(
    (c) => c.itClearance === "pending" || c.financeClearance === "pending" || c.hrClearance === "pending"
  ).length;
  const relievedCount = exitCases.filter((c) => c.status === "relieved").length;
  const totalDisbursedAmount = exitCases
    .filter((c) => c.status === "relieved" || c.fnfBreakdown?.paymentStatus === "disbursed")
    .reduce((sum, c) => sum + (c.fnfAmount || 0), 0);
  const totalPendingSettlementAmount = exitCases
    .filter((c) => c.status !== "relieved" && c.fnfBreakdown?.paymentStatus !== "disbursed")
    .reduce((sum, c) => sum + (c.fnfAmount || 0), 0);

  // Filtered & Sorted Cases
  const filteredCases = useMemo(() => {
    const result = exitCases.filter((item) => {
      const term = search.trim().toLowerCase();
      const matchesSearch =
        term === "" ||
        item.employeeName.toLowerCase().includes(term) ||
        item.employeeId.toLowerCase().includes(term) ||
        item.department.toLowerCase().includes(term) ||
        item.designation.toLowerCase().includes(term) ||
        item.reason.toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "all" ||
        item.status === statusFilter ||
        (statusFilter === "clearances_pending" &&
          (item.itClearance === "pending" ||
            item.financeClearance === "pending" ||
            item.hrClearance === "pending"));

      const matchesDept = departmentFilter === "all" || item.department === departmentFilter;

      return matchesSearch && matchesStatus && matchesDept;
    });

    // Sorting
    result.sort((a, b) => {
      if (sortBy === "lwd_asc") {
        return new Date(a.lastWorkingDay).getTime() - new Date(b.lastWorkingDay).getTime();
      }
      if (sortBy === "lwd_desc") {
        return new Date(b.lastWorkingDay).getTime() - new Date(a.lastWorkingDay).getTime();
      }
      if (sortBy === "resigned_desc") {
        return new Date(b.resignationDate).getTime() - new Date(a.resignationDate).getTime();
      }
      if (sortBy === "fnf_desc") {
        return (b.fnfAmount || 0) - (a.fnfAmount || 0);
      }
      if (sortBy === "name_asc") {
        return a.employeeName.localeCompare(b.employeeName);
      }
      return 0;
    });

    return result;
  }, [exitCases, search, statusFilter, departmentFilter, sortBy]);

  // Export CSV Handler
  const handleExportCsv = () => {
    if (filteredCases.length === 0) {
      toast.error("No data to export");
      return;
    }
    const headers = [
      "Case ID",
      "Employee ID",
      "Employee Name",
      "Department",
      "Designation",
      "Resignation Date",
      "Last Working Day",
      "Status",
      "IT Clearance",
      "Finance Clearance",
      "HR Clearance",
      "FnF Amount (INR)",
      "Payment Status",
      "Reason",
    ];
    const rows = filteredCases.map((c) => [
      c.id,
      c.employeeId,
      `"${c.employeeName}"`,
      `"${c.department}"`,
      `"${c.designation}"`,
      c.resignationDate,
      c.lastWorkingDay,
      c.status,
      c.itClearance,
      c.financeClearance,
      c.hrClearance,
      c.fnfAmount,
      c.fnfBreakdown?.paymentStatus || "pending",
      `"${c.reason.replace(/"/g, '""')}"`,
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `offboarding_report_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Offboarding register exported as CSV!");
  };

  // Helper to format remaining days
  const getDaysRemainingBadge = (lwdStr: string, status: ExitStatus) => {
    if (status === "relieved") {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40">
          <CheckCircle2 size={11} /> Relieved
        </span>
      );
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const lwd = new Date(lwdStr);
    lwd.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((lwd.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays <= 0) {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700 dark:bg-rose-950/50 dark:text-rose-400 border border-rose-200 dark:border-rose-800/40">
          LWD Reached (Today)
        </span>
      );
    }
    if (diffDays <= 7) {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-950/50 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40">
          <Clock size={11} /> {diffDays}d remaining
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/40">
        <Clock size={11} /> {diffDays} days left
      </span>
    );
  };

  const getStatusBadge = (status: ExitStatus) => {
    switch (status) {
      case "relieved":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/40">
            <CheckCircle2 size={12} className="text-emerald-600 dark:text-emerald-400" />
            <span>Relieved &amp; Settled</span>
          </span>
        );
      case "clearance_in_progress":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/40">
            <ShieldCheck size={12} className="text-indigo-600 dark:text-indigo-400" />
            <span>Clearance Active</span>
          </span>
        );
      case "notice_period":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800/40">
            <Clock size={12} className="text-amber-600 dark:text-amber-400" />
            <span>Notice Period</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {status}
          </span>
        );
    }
  };

  const getNocPill = (status: ClearanceStatus, deptName: string, icon: React.ReactNode, onClick: () => void) => {
    const isApproved = status === "approved";
    const isRejected = status === "rejected";

    return (
      <button
        type="button"
        onClick={onClick}
        title={`Click to view/manage ${deptName} NOC checklist`}
        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold transition cursor-pointer border ${
          isApproved
            ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-800/40"
            : isRejected
            ? "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100 dark:bg-rose-950/50 dark:text-rose-400 dark:border-rose-800/40"
            : "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100 dark:bg-amber-950/50 dark:text-amber-400 dark:border-amber-800/40"
        }`}
      >
        {icon}
        <span>{deptName}:</span>
        <span className="capitalize">{status === "approved" ? "OK" : status}</span>
      </button>
    );
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Breadcrumb & Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400 mb-1">
            <span>Talent &amp; Lifecycle</span>
            <ChevronRight size={12} />
            <span className="text-indigo-400 font-semibold">Exit &amp; Offboarding</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
            Exit &amp; Offboarding Management
            <span className="rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2.5 py-0.5 text-xs font-semibold">
              {totalCases} Cases
            </span>
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Manage employee resignations, notice periods, multi-department NOC clearance pipelines, and official Relieving Letter generation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-750 transition cursor-pointer"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setIsResignModalOpen(true)}
            className="flex items-center gap-2 rounded-2xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-rose-600/30 transition hover:bg-rose-700 cursor-pointer"
          >
            <Plus size={16} />
            <span>Record Resignation / Exit</span>
          </button>
        </div>
      </div>

      {/* KPI Cards (Interactive Filters) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Separations */}
        <div
          onClick={() => setStatusFilter("all")}
          className={`rounded-2xl border p-5 shadow-sm transition-all cursor-pointer ${
            statusFilter === "all"
              ? "border-indigo-500 bg-indigo-50/20 ring-2 ring-indigo-500/30 dark:bg-indigo-950/20"
              : "border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Separations
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <LogOut size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{totalCases}</span>
            <span className="text-xs text-slate-500">recorded cases</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400 flex items-center gap-1">
            <span>Click to view all separation records</span>
          </div>
        </div>

        {/* Notice Period Active */}
        <div
          onClick={() => setStatusFilter("notice_period")}
          className={`rounded-2xl border p-5 shadow-sm transition-all cursor-pointer ${
            statusFilter === "notice_period"
              ? "border-amber-500 bg-amber-50/20 ring-2 ring-amber-500/30 dark:bg-amber-950/20"
              : "border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-500">
              Notice Period Active
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <Clock size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-amber-600 dark:text-amber-400">
              {noticePeriodCount}
            </span>
            <span className="text-xs text-slate-500">serving handover</span>
          </div>
          <div className="mt-2 text-[11px] text-amber-600 dark:text-amber-400 flex items-center gap-1">
            <span>Knowledge transfer in progress</span>
          </div>
        </div>

        {/* Clearances Pending */}
        <div
          onClick={() => setStatusFilter("clearances_pending")}
          className={`rounded-2xl border p-5 shadow-sm transition-all cursor-pointer ${
            statusFilter === "clearances_pending"
              ? "border-indigo-500 bg-indigo-50/20 ring-2 ring-indigo-500/30 dark:bg-indigo-950/20"
              : "border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-500">
              Clearances Pending
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <ShieldCheck size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
              {clearancePendingCount}
            </span>
            <span className="text-xs text-slate-500">NOC in progress</span>
          </div>
          <div className="mt-2 text-[11px] text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
            <span>IT, Finance &amp; HR sign-offs</span>
          </div>
        </div>

        {/* Relieved & Settled */}
        <div
          onClick={() => setStatusFilter("relieved")}
          className={`rounded-2xl border p-5 shadow-sm transition-all cursor-pointer ${
            statusFilter === "relieved"
              ? "border-emerald-500 bg-emerald-50/20 ring-2 ring-emerald-500/30 dark:bg-emerald-950/20"
              : "border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-500">
              Relieved &amp; Settled
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <CheckCircle2 size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {relievedCount}
            </span>
            <span className="text-xs text-slate-500">FnF disbursed</span>
          </div>
          <div className="mt-2 text-[11px] font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <span>Total Settled: ₹{totalDisbursedAmount.toLocaleString("en-IN")}</span>
          </div>
        </div>
      </div>

      {/* Primary Section Tabs (Standardized with other modules) */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab("roster")}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === "roster"
              ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <FileText size={16} />
          <span>Exit Cases Directory</span>
          <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-extrabold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            {totalCases} Cases
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("noc")}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === "noc"
              ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <ShieldCheck size={16} />
          <span>Department NOC Matrix</span>
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
            {clearancePendingCount} In Progress
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("fnf")}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === "fnf"
              ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <IndianRupee size={16} />
          <span>FnF Settlement Hub</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("analytics")}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-bold transition whitespace-nowrap cursor-pointer ${
            activeTab === "analytics"
              ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <BarChart3 size={16} />
          <span>Exit Analytics &amp; Insights</span>
        </button>
      </div>      {/* ================= TAB 1: ROSTER & PIPELINE ================= */}
      {activeTab === "roster" && (
        <div className="space-y-4">
          {/* Filter Toolbar (Clean Responsive 2-Tier Layout) */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
            {/* Search */}
            <div className="relative w-full">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by employee name, ID, role, department, or exit reason..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-10 text-xs text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white placeholder:text-slate-400"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Filter Dropdowns in clean responsive grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 items-center">
              <CustomSelect
                value={statusFilter}
                onChange={(val) => setStatusFilter(val)}
                options={[
                  { value: "all", label: "All Phases" },
                  { value: "notice_period", label: "Notice Period", badge: "Serving", badgeColor: "amber" },
                  { value: "clearance_in_progress", label: "Clearance Active", badge: "NOC Pending", badgeColor: "indigo" },
                  { value: "relieved", label: "Relieved & Settled", badge: "Completed", badgeColor: "emerald" },
                ]}
                placeholder="Filter Phase..."
                size="sm"
                className="w-full"
              />

              <CustomSelect
                value={departmentFilter}
                onChange={(val) => setDepartmentFilter(val)}
                options={DEPARTMENT_OPTIONS}
                placeholder="Filter Department..."
                size="sm"
                className="w-full"
              />

              <CustomSelect
                value={sortBy}
                onChange={(val) => setSortBy(val as SortOption)}
                options={SORT_OPTIONS}
                placeholder="Sort by..."
                size="sm"
                className="w-full"
              />

              {(search || statusFilter !== "all" || departmentFilter !== "all" || sortBy !== "lwd_asc") ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("all");
                    setDepartmentFilter("all");
                    setSortBy("lwd_asc");
                  }}
                  className="flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/80 px-3 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-400 dark:hover:bg-rose-900/60 cursor-pointer"
                  title="Reset Filters"
                >
                  <RotateCcw size={13} />
                  <span>Reset Filters</span>
                </button>
              ) : (
                <div className="hidden xl:flex h-9 items-center justify-center rounded-xl border border-dashed border-slate-200 px-3 text-[11px] font-medium text-slate-400 dark:border-slate-800">
                  <span>Filtered Status (All Active)</span>
                </div>
              )}
            </div>
          </div>

          {/* Main Table Container (Exact standard matching Employee & Payroll tables) */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            {/* Table Header Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Separation &amp; Offboarding Directory
                </h3>
                <p className="text-xs text-slate-400">
                  Employee notice periods, multi-department NOC sign-offs, and settlement status
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Showing {filteredCases.length} of {totalCases} records
                </span>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  <Download size={13} />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                  <tr>
                    <th className="px-6 py-3.5">Separating Employee</th>
                    <th className="px-6 py-3.5">Department &amp; Branch</th>
                    <th className="px-6 py-3.5">Separation Dates</th>
                    <th className="px-6 py-3.5">NOC Clearances</th>
                    <th className="px-6 py-3.5">FnF Settlement</th>
                    <th className="px-6 py-3.5">Phase Status</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredCases.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-16 text-center text-slate-400">
                        <LogOut size={38} className="mx-auto text-slate-300 dark:text-slate-700 mb-2" />
                        <p className="font-semibold text-slate-600 dark:text-slate-300">No offboarding cases found.</p>
                        <p className="text-xs text-slate-400 mt-1">Try adjusting your search criteria or phase filters.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredCases.map((item) => {
                      const approvedCount = [item.itClearance, item.financeClearance, item.hrClearance].filter((s) => s === "approved").length;
                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          {/* Employee Column */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <UserAvatar name={item.employeeName} size="md" className="ring-2 ring-indigo-500/10 shrink-0" />
                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="font-bold text-slate-900 dark:text-white text-xs">
                                    {item.employeeName}
                                  </p>
                                  <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                                    {item.employeeId}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
                                  {item.designation}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Department & Branch */}
                          <td className="px-6 py-4">
                            <p className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                              {item.department}
                            </p>
                            <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5">
                              <Building2 size={12} className="text-slate-400" />
                              <span>{item.branchName || "HQ Branch"}</span>
                            </div>
                          </td>

                          {/* Dates & Countdown */}
                          <td className="px-6 py-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5 text-xs text-slate-800 dark:text-slate-200">
                                <Calendar size={12} className="text-slate-400 shrink-0" />
                                <span className="font-semibold">{item.lastWorkingDay}</span>
                                <span className="text-[10px] text-slate-400">(LWD)</span>
                              </div>
                              <div className="text-[11px] text-slate-400">
                                Resigned: {item.resignationDate}
                              </div>
                              <div className="pt-0.5">
                                {getDaysRemainingBadge(item.lastWorkingDay, item.status)}
                              </div>
                            </div>
                          </td>

                          {/* NOC Status Pills */}
                          <td className="px-6 py-4">
                            <div className="flex flex-col gap-1.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {getNocPill(
                                  item.itClearance,
                                  "IT",
                                  <Laptop size={11} />,
                                  () => setSelectedCaseForClearance(item)
                                )}
                                {getNocPill(
                                  item.financeClearance,
                                  "Fin",
                                  <CreditCard size={11} />,
                                  () => setSelectedCaseForClearance(item)
                                )}
                                {getNocPill(
                                  item.hrClearance,
                                  "HR",
                                  <UserCheck size={11} />,
                                  () => setSelectedCaseForClearance(item)
                                )}
                              </div>
                              <div className="flex items-center gap-2 text-[10px] text-slate-400 font-medium">
                                <div className="w-20 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full transition-all ${
                                      approvedCount === 3
                                        ? "bg-emerald-500"
                                        : approvedCount > 0
                                        ? "bg-indigo-500"
                                        : "bg-amber-500"
                                    }`}
                                    style={{ width: `${(approvedCount / 3) * 100}%` }}
                                  />
                                </div>
                                <span>{approvedCount}/3 Approved</span>
                              </div>
                            </div>
                          </td>

                          {/* FnF Settlement */}
                          <td className="px-6 py-4">
                            <div className="font-mono font-bold text-slate-900 dark:text-white text-xs">
                              ₹{item.fnfAmount.toLocaleString("en-IN")}
                            </div>
                            <div className="mt-1">
                              <button
                                type="button"
                                onClick={() => setSelectedCaseForFnF(item)}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer transition border ${
                                  item.fnfBreakdown?.paymentStatus === "disbursed"
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-800/40"
                                    : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-400 dark:border-amber-800/40 hover:bg-amber-100"
                                }`}
                              >
                                <span className={`h-1.5 w-1.5 rounded-full ${item.fnfBreakdown?.paymentStatus === "disbursed" ? "bg-emerald-500" : "bg-amber-500"}`} />
                                <span>{item.fnfBreakdown?.paymentStatus === "disbursed" ? "Disbursed" : "Pending Audit"}</span>
                              </button>
                            </div>
                          </td>

                          {/* Phase */}
                          <td className="px-6 py-4">{getStatusBadge(item.status)}</td>

                          {/* Actions */}
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* NOC Matrix Button */}
                              <button
                                type="button"
                                onClick={() => setSelectedCaseForClearance(item)}
                                className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-indigo-600 hover:text-white dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-indigo-600 dark:hover:text-white cursor-pointer"
                                title="Review Department NOC Clearances"
                              >
                                <ShieldCheck size={13} />
                                <span>NOC</span>
                              </button>

                              {/* Letter Preview Button */}
                              <button
                                type="button"
                                onClick={() => setSelectedCaseForLetter(item)}
                                className="inline-flex items-center justify-center h-8 w-8 rounded-xl border border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50 dark:border-slate-800 dark:text-slate-400 dark:hover:border-indigo-800 dark:hover:text-indigo-300 dark:hover:bg-indigo-950/30 transition cursor-pointer"
                                title="Preview Official Relieving Certificate"
                              >
                                <FileText size={14} />
                              </button>

                              {/* FnF Settlement Button */}
                              <button
                                type="button"
                                onClick={() => setSelectedCaseForFnF(item)}
                                className="inline-flex items-center justify-center h-8 w-8 rounded-xl border border-slate-200 text-slate-600 hover:border-emerald-300 hover:text-emerald-600 hover:bg-emerald-50 dark:border-slate-800 dark:text-slate-400 dark:hover:border-emerald-800 dark:hover:text-emerald-300 dark:hover:bg-emerald-950/30 transition cursor-pointer"
                                title="Full & Final Settlement Calculator & Disbursal"
                              >
                                <IndianRupee size={14} />
                              </button>

                              {/* Delete Button */}
                              <button
                                type="button"
                                onClick={() => handleDeleteCase(item.id)}
                                className="inline-flex items-center justify-center h-8 w-8 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                                title="Delete Offboarding Case"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: NOC CLEARANCE MATRIX ================= */}
      {activeTab === "noc" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-4 dark:border-indigo-900/60 dark:bg-indigo-950/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShieldCheck size={24} className="text-indigo-600 dark:text-indigo-400" />
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Inter-Departmental No-Objection Certificate (NOC) Pipelines
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  All 3 clearances (IT hardware custody, Finance expense audit, and HR exit survey) must be approved before generating formal relieving letters.
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-indigo-100 dark:border-indigo-900 shadow-2xs">
              {clearancePendingCount} Cases in Progress
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* 1. IT Department Pipeline Column */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                    <Laptop size={16} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">IT Clearance</h4>
                    <p className="text-[10px] text-slate-400">Hardware &amp; IAM Access</p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 font-mono">
                  {exitCases.filter((c) => c.itClearance === "approved").length}/{totalCases} OK
                </span>
              </div>

              <div className="space-y-2.5">
                {exitCases.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 rounded-xl border border-slate-100 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/50 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 dark:text-white text-xs">{c.employeeName}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        c.itClearance === "approved"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/40"
                          : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/40"
                      }`}>
                        {c.itClearance.toUpperCase()}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                      {c.itChecklist?.notes || "Laptop returned, Google Workspace & AWS IAM suspended"}
                    </p>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-200/50 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 font-mono">{c.employeeId}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedCaseForClearance(c)}
                        className="text-[11px] font-bold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 cursor-pointer"
                      >
                        Checklist &rarr;
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Finance Department Pipeline Column */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                    <CreditCard size={16} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">Finance NOC</h4>
                    <p className="text-[10px] text-slate-400">Cards &amp; Expense Audit</p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                  {exitCases.filter((c) => c.financeClearance === "approved").length}/{totalCases} OK
                </span>
              </div>

              <div className="space-y-2.5">
                {exitCases.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 rounded-xl border border-slate-100 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/50 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 dark:text-white text-xs">{c.employeeName}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        c.financeClearance === "approved"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/40"
                          : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/40"
                      }`}>
                        {c.financeClearance.toUpperCase()}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                      {c.financeChecklist?.notes || "Corporate card, travel advances & Form 16 audit"}
                    </p>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-200/50 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 font-mono">FnF: ₹{c.fnfAmount.toLocaleString("en-IN")}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedCaseForClearance(c)}
                        className="text-[11px] font-bold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 cursor-pointer"
                      >
                        Audit &rarr;
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. HR Operations Pipeline Column */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400">
                    <UserCheck size={16} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">People &amp; HR NOC</h4>
                    <p className="text-[10px] text-slate-400">KT &amp; Exit Interview</p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-purple-600 dark:text-purple-400 font-mono">
                  {exitCases.filter((c) => c.hrClearance === "approved").length}/{totalCases} OK
                </span>
              </div>

              <div className="space-y-2.5">
                {exitCases.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 rounded-xl border border-slate-100 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/50 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 dark:text-white text-xs">{c.employeeName}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        c.hrClearance === "approved"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/40"
                          : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/40"
                      }`}>
                        {c.hrClearance.toUpperCase()}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                      {c.hrChecklist?.notes || "ID badge surrender & knowledge transfer completion"}
                    </p>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-200/50 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400">LWD: {c.lastWorkingDay}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedCaseForClearance(c)}
                        className="text-[11px] font-bold text-purple-600 hover:text-purple-500 dark:text-purple-400 cursor-pointer"
                      >
                        Survey &rarr;
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: FNF SETTLEMENT HUB ================= */}
      {activeTab === "fnf" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Total Settlement Disbursed
              </span>
              <p className="text-2xl font-mono font-extrabold text-emerald-600 dark:text-emerald-400 mt-2">
                ₹{totalDisbursedAmount.toLocaleString("en-IN")}
              </p>
              <span className="text-[11px] text-slate-500 mt-1 block">Successfully reconciled via NEFT/RTGS</span>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Pending Final Disbursal
              </span>
              <p className="text-2xl font-mono font-extrabold text-amber-600 dark:text-amber-400 mt-2">
                ₹{totalPendingSettlementAmount.toLocaleString("en-IN")}
              </p>
              <span className="text-[11px] text-slate-500 mt-1 block">Awaiting final finance NOC audit</span>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Average Settlement Per Employee
              </span>
              <p className="text-2xl font-mono font-extrabold text-indigo-600 dark:text-indigo-400 mt-2">
                ₹{Math.round((totalDisbursedAmount + totalPendingSettlementAmount) / (totalCases || 1)).toLocaleString("en-IN")}
              </p>
              <span className="text-[11px] text-slate-500 mt-1 block">Including leave encashment &amp; bonuses</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Itemized FnF Payroll Reconciliation Roster
                </h3>
                <p className="text-xs text-slate-400">
                  Manage salary payouts, leave encashment, and deduction adjustments
                </p>
              </div>
              <span className="text-xs font-medium text-slate-400">
                Click &quot;Calculate / Disburse&quot; to review itemized audit
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                  <tr>
                    <th className="px-6 py-3.5">Employee</th>
                    <th className="px-6 py-3.5">Base Salary</th>
                    <th className="px-6 py-3.5">Leave Encashment</th>
                    <th className="px-6 py-3.5">Deductions</th>
                    <th className="px-6 py-3.5">Net Payable</th>
                    <th className="px-6 py-3.5">Disbursal Status</th>
                    <th className="px-6 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {exitCases.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <UserAvatar name={c.employeeName} size="md" className="ring-2 ring-indigo-500/10 shrink-0" />
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-bold text-slate-900 dark:text-white text-xs">{c.employeeName}</p>
                              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                                {c.employeeId}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-medium">{c.department}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-mono font-semibold text-slate-800 dark:text-slate-200">
                        ₹{(c.fnfBreakdown?.baseSalary || c.fnfAmount).toLocaleString("en-IN")}
                      </td>
                      <td className="px-6 py-4 text-emerald-600 dark:text-emerald-400 font-mono font-semibold">
                        +₹{(c.fnfBreakdown?.leaveEncashmentAmount || 0).toLocaleString("en-IN")}{" "}
                        <span className="text-[10px] text-slate-400">({c.fnfBreakdown?.leaveEncashmentDays || 0}d)</span>
                      </td>
                      <td className="px-6 py-4 text-rose-600 dark:text-rose-400 font-mono font-semibold">
                        -₹{(
                          (c.fnfBreakdown?.taxDeduction || 0) +
                          (c.fnfBreakdown?.noticeBuyoutDeduction || 0) +
                          (c.fnfBreakdown?.assetDamageDeduction || 0)
                        ).toLocaleString("en-IN")}
                      </td>
                      <td className="px-6 py-4 font-mono font-bold text-slate-900 dark:text-white text-xs">
                        ₹{c.fnfAmount.toLocaleString("en-IN")}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          c.fnfBreakdown?.paymentStatus === "disbursed"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-800/40"
                            : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-400 dark:border-amber-800/40"
                        }`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${c.fnfBreakdown?.paymentStatus === "disbursed" ? "bg-emerald-500" : "bg-amber-500"}`} />
                          <span>{c.fnfBreakdown?.paymentStatus === "disbursed" ? "Disbursed" : "Audit Pending"}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedCaseForFnF(c)}
                          className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-emerald-600 hover:text-white dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-emerald-600 dark:hover:text-white cursor-pointer"
                        >
                          <IndianRupee size={13} />
                          <span>Calculate / Disburse</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 4: EXIT ANALYTICS ================= */}
      {activeTab === "analytics" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Turnover Reasons Card */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Primary Reasons for Separation
                </span>
                <span className="text-xs text-indigo-400 font-semibold">{totalCases} Exit Surveys</span>
              </div>

              <div className="space-y-2.5 text-xs">
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-slate-700 dark:text-slate-300 font-medium">Higher Studies &amp; Relocation</span>
                    <span className="font-mono font-bold text-indigo-400">25% (1 case)</span>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 rounded-full w-1/4" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-slate-700 dark:text-slate-300 font-medium">Founding Startup / Entrepreneurship</span>
                    <span className="font-mono font-bold text-purple-400">25% (1 case)</span>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-500 rounded-full w-1/4" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-slate-700 dark:text-slate-300 font-medium">International Remote Opportunities</span>
                    <span className="font-mono font-bold text-emerald-400">25% (1 case)</span>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full w-1/4" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-slate-700 dark:text-slate-300 font-medium">Consulting &amp; Enterprise Growth</span>
                    <span className="font-mono font-bold text-amber-400">25% (1 case)</span>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500 rounded-full w-1/4" />
                  </div>
                </div>
              </div>
            </div>

            {/* Knowledge Transfer Health Score */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Knowledge Transfer (KT) Health &amp; Handover
                </span>
                <span className="text-xs text-emerald-400 font-bold">88% Avg Completion</span>
              </div>

              <div className="space-y-3 text-xs">
                {exitCases.map((c) => {
                  const pct = c.exitInterview?.ktCompletionPct ?? (c.status === "relieved" ? 100 : 70);
                  return (
                    <div key={c.id}>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{c.employeeName}</span>
                        <span className="font-mono text-slate-400">
                          Handover to: {c.exitInterview?.ktRecipientName || "Team"} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            pct === 100 ? "bg-emerald-500" : pct > 60 ? "bg-indigo-500" : "bg-amber-500"
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODALS ================= */}
      {/* 1. Resignation Initiation Modal */}
      <ResignationModal
        isOpen={isResignModalOpen}
        onSubmit={handleCreateExit}
        onClose={() => setIsResignModalOpen(false)}
      />

      {/* 2. Department NOC Clearance Matrix Modal */}
      <ClearanceModal
        isOpen={!!selectedCaseForClearance}
        exitCase={selectedCaseForClearance}
        onClearanceChange={handleClearanceChange}
        onMarkRelieved={handleMarkRelieved}
        onPreviewLetter={(item) => setSelectedCaseForLetter(item)}
        onClose={() => setSelectedCaseForClearance(null)}
      />

      {/* 3. Official Relieving & Experience Letter Preview Modal */}
      <LetterPreviewModal
        isOpen={!!selectedCaseForLetter}
        exitCase={selectedCaseForLetter}
        onClose={() => setSelectedCaseForLetter(null)}
      />

      {/* 4. Full & Final (FnF) Settlement Hub Modal */}
      <FnFModal
        isOpen={!!selectedCaseForFnF}
        exitCase={selectedCaseForFnF}
        onUpdateFnf={handleUpdateFnf}
        onDisburseFnf={handleDisburseFnf}
        onClose={() => setSelectedCaseForFnF(null)}
      />
    </div>
  );
}
