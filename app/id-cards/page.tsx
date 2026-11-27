"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { employeeService } from "@/services/employee.service";
import { departmentService } from "@/services/department.service";
import { companyService } from "@/services/company.service";
import { gatePassService } from "@/services/gatepass.service";
import { Employee } from "@/types/employee";
import { Department } from "@/types/department";
import { CompanyProfile } from "@/types/company";
import {
  GatePass,
  VisitorPass,
  ContractorBadge,
  TurnstileZone,
  BlacklistedCard,
} from "@/types/gatepass";
import { IdCardModal } from "@/components/id-card/IdCardModal";
import { IdCardTemplateModal } from "@/components/id-card/IdCardTemplateModal";
import { IssueGatePassModal } from "@/components/id-card/modals/IssueGatePassModal";
import { RegisterVisitorModal } from "@/components/id-card/modals/RegisterVisitorModal";
import { GuardScanModal } from "@/components/id-card/modals/GuardScanModal";
import { EmployeeBadgesTab } from "@/components/id-card/tabs/EmployeeBadgesTab";
import { GatePassTab } from "@/components/id-card/tabs/GatePassTab";
import { VisitorManagementTab } from "@/components/id-card/tabs/VisitorManagementTab";
import { ContractorBadgesTab } from "@/components/id-card/tabs/ContractorBadgesTab";
import { TurnstileSecurityTab } from "@/components/id-card/tabs/TurnstileSecurityTab";
import {
  generateIndividualIdCardPdf,
  generateBatchPrintableSheetsPdf,
} from "@/lib/pdf/generateIdCardPdf";
import { useAuth } from "@/providers/AuthProvider";
import { hasManagementAccess } from "@/lib/permissions";
import { useIdCardTemplate } from "@/lib/idCardTemplateManager";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import {
  CreditCard,
  Search,
  X,
  Download,
  PlusCircle,
  RotateCcw,
  Sparkles,
  Loader2,
  Palette,
  Check,
  ShieldCheck,
  ShieldAlert,
  QrCode,
  HardHat,
  Lock,
  UserCheck,
  Plus,
} from "lucide-react";
import toast from "react-hot-toast";

const BLOOD_GROUP_OPTIONS: SelectOption[] = [
  { value: "all", label: "All Blood Groups" },
  { value: "O+", label: "O+ Positive" },
  { value: "O-", label: "O- Negative" },
  { value: "A+", label: "A+ Positive" },
  { value: "A-", label: "A- Negative" },
  { value: "B+", label: "B+ Positive" },
  { value: "B-", label: "B- Negative" },
  { value: "AB+", label: "AB+ Positive" },
  { value: "AB-", label: "AB- Negative" },
];

type IdCardsTab = "employees" | "gatepass" | "visitors" | "contractors" | "turnstiles";

export default function IdCardsPage() {
  const { user } = useAuth();
  const isPrivileged = hasManagementAccess(user);
  const { currentTemplate, setTemplate, templates, activeConfig } = useIdCardTemplate();

  // Tab State
  const [activeTab, setActiveTab] = useState<IdCardsTab>("employees");

  // Data States
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [company, setCompany] = useState<CompanyProfile | null>(null);
  const [gatePasses, setGatePasses] = useState<GatePass[]>([]);
  const [visitors, setVisitors] = useState<VisitorPass[]>([]);
  const [contractors, setContractors] = useState<ContractorBadge[]>([]);
  const [turnstileZones, setTurnstileZones] = useState<TurnstileZone[]>([]);
  const [blacklistedCards, setBlacklistedCards] = useState<BlacklistedCard[]>([]);

  const [loading, setLoading] = useState(true);
  const [downloadingBatch, setDownloadingBatch] = useState(false);

  // Filters for Employee Badges
  const [search, setSearch] = useState("");
  const [selectedDept, setSelectedDept] = useState("all");
  const [selectedDesig, setSelectedDesig] = useState("all");
  const [selectedBloodGroup, setSelectedBloodGroup] = useState("all");
  const [fromJoiningDate, setFromJoiningDate] = useState("");
  const [toJoiningDate, setToJoiningDate] = useState("");

  // View state for Employee Badges
  const [viewLayout, setViewLayout] = useState<"grid" | "table">("grid");
  const [cardDisplayMode, setCardDisplayMode] = useState<"flip" | "side-by-side">("flip");

  // Modals state
  const [inspectedEmployee, setInspectedEmployee] = useState<Employee | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [isIssueGatePassModalOpen, setIsIssueGatePassModalOpen] = useState(false);
  const [isRegisterVisitorModalOpen, setIsRegisterVisitorModalOpen] = useState(false);
  const [isGuardScanModalOpen, setIsGuardScanModalOpen] = useState(false);

  // Fetch initial data
  const fetchData = React.useCallback(async () => {
    setLoading(true);
    try {
      const isHospital = companyService.isCurrentSessionHospital(user);
      const targetCompId = isHospital ? "comp-hospital-01" : user?.companyId;
      const [empRes, deptRes, compRes] = await Promise.all([
        employeeService.getEmployees({ limit: 1000, companyId: targetCompId }),
        departmentService.getDepartments(targetCompId).catch(() => []),
        companyService.getCompanyProfile(user).catch(() => null),
      ]);
      setEmployees(empRes.data || []);
      setDepartments(deptRes || []);
      setCompany(compRes);

      // Load Gate Pass & Security data
      setGatePasses(gatePassService.getGatePasses());
      setVisitors(gatePassService.getVisitors());
      setContractors(gatePassService.getContractors());
      setTurnstileZones(gatePassService.getTurnstileZones());
      setBlacklistedCards(gatePassService.getBlacklistedCards());
    } catch (err) {
      console.error("Error loading ID Cards data:", err);
      toast.error("Failed to load employee identity cards");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Pre-select tab or department from URL query parameter if present
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab") as IdCardsTab | null;
      if (tabParam && ["employees", "gatepass", "visitors", "contractors", "turnstiles"].includes(tabParam)) {
        setActiveTab(tabParam);
      }
      const dept = params.get("department");
      if (dept) {
        setSelectedDept(dept);
      }
    }
  }, []);

  // Filtered employees calculation
  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      if (search.trim()) {
        const q = search.toLowerCase();
        const nameMatch = (emp.name || `${emp.firstName} ${emp.lastName}`).toLowerCase().includes(q);
        const idMatch = (emp.employeeId || "").toLowerCase().includes(q);
        if (!nameMatch && !idMatch) return false;
      }

      if (selectedDept !== "all") {
        const deptStr = typeof emp.department === "string" ? emp.department : (emp.department as { name?: string })?.name;
        if (emp.departmentId !== selectedDept && deptStr !== selectedDept) {
          return false;
        }
      }

      if (selectedDesig !== "all") {
        if ((emp.designation || "").trim() !== selectedDesig) {
          return false;
        }
      }

      if (selectedBloodGroup !== "all") {
        const bg = emp.bloodGroup || "O+";
        if (bg !== selectedBloodGroup) {
          return false;
        }
      }

      if (fromJoiningDate || toJoiningDate) {
        const joinEpoch = Number(emp.dateOfJoining) || new Date(emp.dateOfJoining).getTime();
        if (fromJoiningDate) {
          const fromEpoch = new Date(fromJoiningDate).getTime();
          if (joinEpoch < fromEpoch) return false;
        }
        if (toJoiningDate) {
          const toEpoch = new Date(toJoiningDate).setHours(23, 59, 59, 999);
          if (joinEpoch > toEpoch) return false;
        }
      }

      return true;
    });
  }, [
    employees,
    search,
    selectedDept,
    selectedDesig,
    selectedBloodGroup,
    fromJoiningDate,
    toJoiningDate,
  ]);

  const uniqueDesignations = useMemo(() => {
    const desigs = new Set<string>();
    employees.forEach((e) => {
      if (e.designation) desigs.add(e.designation.trim());
    });
    return Array.from(desigs).sort();
  }, [employees]);

  // Reset Filters
  const handleResetFilters = () => {
    setSearch("");
    setSelectedDept("all");
    setSelectedDesig("all");
    setSelectedBloodGroup("all");
    setFromJoiningDate("");
    setToJoiningDate("");
  };

  // Date Range Quick Presets
  const applyDatePreset = (preset: "all" | "30d" | "quarter" | "year") => {
    const now = new Date();
    if (preset === "all") {
      setFromJoiningDate("");
      setToJoiningDate("");
      return;
    }
    setToJoiningDate(now.toISOString().split("T")[0]);

    if (preset === "30d") {
      const past = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      setFromJoiningDate(past.toISOString().split("T")[0]);
    } else if (preset === "quarter") {
      const past = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      setFromJoiningDate(past.toISOString().split("T")[0]);
    } else if (preset === "year") {
      const past = new Date(now.getFullYear(), 0, 1);
      setFromJoiningDate(past.toISOString().split("T")[0]);
    }
  };

  // Single PDF Download
  const handleDownloadSinglePdf = (emp: Employee) => {
    try {
      const doc = generateIndividualIdCardPdf(emp, company, currentTemplate);
      const safeName = (emp.name || emp.firstName || "Employee").replace(/\s+/g, "_");
      doc.save(`ID_Card_${emp.employeeId || "EMP"}_${safeName}.pdf`);
      toast.success(`Downloaded ID Card for ${emp.name}!`);
    } catch (err) {
      console.error("Single PDF download error:", err);
      toast.error("Failed to generate employee ID Card");
    }
  };

  // Batch PDF Download for All Filtered Employees
  const handleDownloadBatchPdf = () => {
    if (filteredEmployees.length === 0) {
      toast.error("No employee cards available to print");
      return;
    }
    setDownloadingBatch(true);
    try {
      const doc = generateBatchPrintableSheetsPdf(filteredEmployees, company, currentTemplate);
      const today = new Date().toISOString().split("T")[0];
      doc.save(`Employee_ID_Cards_Batch_${today}_(${filteredEmployees.length}_Cards).pdf`);
      toast.success(
        `Generated printable batch PDF with ${filteredEmployees.length} employee ID cards (${activeConfig.name})!`
      );
    } catch (err) {
      console.error("Batch PDF error:", err);
      toast.error("Failed to generate batch ID Cards PDF");
    } finally {
      setDownloadingBatch(false);
    }
  };

  const handleOpenInspect = (emp: Employee) => {
    setInspectedEmployee(emp);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400">
              Corporate Credentials & Physical Security
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Identity, Gate Pass & Visitor Badging
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            Workforce RFID badges, digital material gate passes, visitor reception management, and physical turnstile kill-switch.
          </p>
        </div>

        {/* Global Action Toolbar */}
        <div className="flex flex-wrap items-center gap-2.5">
          {activeTab === "employees" && (
            <>
              <button
                type="button"
                onClick={() => setIsTemplateModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-indigo-200/80 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition hover:border-indigo-400 hover:bg-indigo-50/50 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
                title="Open ID Card Design Templates Popup Modal"
              >
                <Palette size={15} className="text-indigo-600 dark:text-indigo-400" />
                <span>Change Template</span>
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-extrabold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                  {activeConfig.name}
                </span>
              </button>

              <button
                type="button"
                onClick={handleDownloadBatchPdf}
                disabled={downloadingBatch || filteredEmployees.length === 0}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-500/25 transition hover:from-indigo-700 hover:to-violet-700 active:scale-95 disabled:opacity-50"
              >
                {downloadingBatch ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Download size={15} />
                )}
                <span>Download All ID Cards (PDF)</span>
                <span className="rounded-full bg-white/20 px-1.5 py-0.2 text-[10px]">
                  {filteredEmployees.length}
                </span>
              </button>

              {isPrivileged && (
                <Link
                  href="/employee/add"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
                >
                  <PlusCircle size={15} className="text-indigo-600" />
                  <span>Create / Onboard</span>
                </Link>
              )}
            </>
          )}

          {activeTab === "gatepass" && (
            <>
              <button
                type="button"
                onClick={() => setIsGuardScanModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3.5 py-2.5 text-xs font-bold text-indigo-700 shadow-sm hover:bg-indigo-50 dark:border-slate-800 dark:bg-slate-800 dark:text-indigo-300"
              >
                <QrCode size={15} />
                <span>Guardhouse Scanner</span>
              </button>

              <button
                type="button"
                onClick={() => setIsIssueGatePassModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-500/25 transition hover:from-indigo-700 hover:to-violet-700"
              >
                <Plus size={15} />
                <span>Issue Gate Pass</span>
              </button>
            </>
          )}

          {activeTab === "visitors" && (
            <>
              <button
                type="button"
                onClick={() => setIsGuardScanModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3.5 py-2.5 text-xs font-bold text-indigo-700 shadow-sm hover:bg-indigo-50 dark:border-slate-800 dark:bg-slate-800 dark:text-indigo-300"
              >
                <QrCode size={15} />
                <span>Guardhouse Scanner</span>
              </button>

              <button
                type="button"
                onClick={() => setIsRegisterVisitorModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-purple-500/25 transition hover:from-purple-700 hover:to-indigo-700"
              >
                <Plus size={15} />
                <span>Register Visitor</span>
              </button>
            </>
          )}

          {activeTab === "turnstiles" && (
            <button
              type="button"
              onClick={() => {
                const rfid = prompt("Enter RFID Tag to instantly trigger Emergency Kill-Switch:");
                if (rfid) {
                  gatePassService.activateKillSwitch(
                    rfid.toUpperCase(),
                    "Manual Admin Emergency Revocation",
                    "EMPLOYEE",
                    "REPORTED_LOST",
                    user?.name || "Super Admin"
                  );
                  toast.error(`Card ${rfid} revoked immediately!`, { icon: "🚨" });
                  fetchData();
                }
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-black text-white shadow-md shadow-rose-600/30 transition hover:bg-rose-700 cursor-pointer"
            >
              <ShieldAlert size={15} />
              <span>Emergency Kill-Switch</span>
            </button>
          )}
        </div>
      </div>

      {/* Enterprise Suite Navigation Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
        {[
          {
            id: "employees",
            label: "Workforce Badges",
            icon: CreditCard,
            badge: employees.length.toString(),
            color: "text-indigo-600",
          },
          {
            id: "gatepass",
            label: "Digital Gate Pass",
            icon: ShieldCheck,
            badge: gatePasses.length.toString(),
            color: "text-blue-600",
          },
          {
            id: "visitors",
            label: "Visitor Management (VMS)",
            icon: UserCheck,
            badge: visitors.filter((v) => v.status === "CHECKED_IN").length + " Inside",
            color: "text-purple-600",
          },
          {
            id: "contractors",
            label: "Contractor Badges",
            icon: HardHat,
            badge: contractors.length.toString(),
            color: "text-amber-600",
          },
          {
            id: "turnstiles",
            label: "Turnstiles & Kill-Switch",
            icon: Lock,
            badge: blacklistedCards.length > 0 ? `${blacklistedCards.length} Revoked` : "Active",
            color: "text-rose-600",
          },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as IdCardsTab)}
              className={`flex items-center gap-2.5 px-4 py-3 text-xs font-bold whitespace-nowrap border-b-2 transition cursor-pointer ${
                isActive
                  ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                  : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              <Icon size={16} className={isActive ? tab.color : "text-slate-400"} />
              <span>{tab.label}</span>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                isActive
                  ? "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300"
                  : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
              }`}>
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: WORKFORCE BADGES */}
      {activeTab === "employees" && (
        <div className="space-y-6">
          {/* Active Template Showcase Banner */}
          <div className="flex flex-col gap-4 rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50/70 via-purple-50/50 to-white p-4.5 sm:flex-row sm:items-center sm:justify-between dark:border-indigo-950/60 dark:bg-slate-900">
            <div className="flex items-center gap-3.5">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${activeConfig.badgeBg} text-white shadow-md shadow-indigo-500/20`}
              >
                <Sparkles size={20} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Active ID Card Template
                  </span>
                  <span className="rounded bg-indigo-100 dark:bg-indigo-950 px-1.5 py-0.2 text-[9px] font-mono font-bold text-indigo-700 dark:text-indigo-300">
                    Global System Default
                  </span>
                </div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {activeConfig.name}{" "}
                  <span className="font-normal text-slate-500">— {activeConfig.tagline}</span>
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden text-xs text-slate-400 lg:inline">Available Designs:</span>
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {templates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setTemplate(tpl.id);
                      toast.success(`Active Template switched to: ${tpl.name}!`);
                    }}
                    className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      currentTemplate === tpl.id
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: tpl.accentColor }}
                    />
                    <span>{tpl.name}</span>
                    {currentTemplate === tpl.id && <Check size={11} />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Filters Bar */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm space-y-3 dark:border-slate-800 dark:bg-slate-900">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by name or ID (EMP-100X)..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-8 pr-8 py-2 text-xs text-slate-800 outline-none transition focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              <div>
                <CustomSelect
                  value={selectedDept}
                  onChange={(val) => setSelectedDept(val)}
                  options={[
                    { value: "all", label: "All Departments" },
                    ...departments.map((d) => ({
                      value: d.id,
                      label: d.name,
                    })),
                  ]}
                  size="sm"
                  className="w-full"
                />
              </div>

              <div>
                <CustomSelect
                  value={selectedDesig}
                  onChange={(val) => setSelectedDesig(val)}
                  options={[
                    { value: "all", label: "All Designations" },
                    ...uniqueDesignations.map((desig) => ({
                      value: desig,
                      label: desig,
                    })),
                  ]}
                  size="sm"
                  className="w-full"
                />
              </div>

              <div>
                <CustomSelect
                  options={BLOOD_GROUP_OPTIONS}
                  value={selectedBloodGroup}
                  onChange={(val) => setSelectedBloodGroup(val)}
                  placeholder="Select Blood Group"
                  size="sm"
                  className="w-full"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-slate-400 font-medium">Joined Date:</span>
                <input
                  type="date"
                  value={fromJoiningDate}
                  onChange={(e) => setFromJoiningDate(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
                />
                <span className="text-slate-400">to</span>
                <input
                  type="date"
                  value={toJoiningDate}
                  onChange={(e) => setToJoiningDate(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
                />

                <div className="flex items-center gap-1 ml-2">
                  <button
                    type="button"
                    onClick={() => applyDatePreset("all")}
                    className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                  >
                    All Time
                  </button>
                  <button
                    type="button"
                    onClick={() => applyDatePreset("30d")}
                    className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                  >
                    Last 30 Days
                  </button>
                  <button
                    type="button"
                    onClick={() => applyDatePreset("quarter")}
                    className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                  >
                    Quarter
                  </button>
                  <button
                    type="button"
                    onClick={() => applyDatePreset("year")}
                    className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                  >
                    This Year
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetFilters}
                className="flex items-center gap-1.5 text-slate-500 hover:text-indigo-600 font-semibold"
              >
                <RotateCcw size={12} />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Render Employee Badges Component */}
          <EmployeeBadgesTab
            employees={employees}
            filteredEmployees={filteredEmployees}
            company={company}
            currentTemplate={currentTemplate}
            cardDisplayMode={cardDisplayMode}
            setCardDisplayMode={setCardDisplayMode}
            viewLayout={viewLayout}
            setViewLayout={setViewLayout}
            onOpenInspect={handleOpenInspect}
            onDownloadSinglePdf={handleDownloadSinglePdf}
            loading={loading}
          />
        </div>
      )}

      {/* TAB 2: DIGITAL GATE PASS */}
      {activeTab === "gatepass" && (
        <GatePassTab
          gatePasses={gatePasses}
          company={company}
          onRefresh={fetchData}
          onOpenIssueModal={() => setIsIssueGatePassModalOpen(true)}
          onOpenScanModal={() => setIsGuardScanModalOpen(true)}
        />
      )}

      {/* TAB 3: VISITOR MANAGEMENT SYSTEM */}
      {activeTab === "visitors" && (
        <VisitorManagementTab
          visitors={visitors}
          company={company}
          onRefresh={fetchData}
          onOpenRegisterModal={() => setIsRegisterVisitorModalOpen(true)}
          onOpenScanModal={() => setIsGuardScanModalOpen(true)}
        />
      )}

      {/* TAB 4: CONTRACTOR BADGES */}
      {activeTab === "contractors" && (
        <ContractorBadgesTab contractors={contractors} company={company} />
      )}

      {/* TAB 5: TURNSTILES & KILL-SWITCH */}
      {activeTab === "turnstiles" && (
        <TurnstileSecurityTab
          zones={turnstileZones}
          blacklistedCards={blacklistedCards}
          onRefresh={fetchData}
        />
      )}

      {/* MODALS */}
      <IdCardModal
        employee={inspectedEmployee}
        company={company}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      <IdCardTemplateModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        company={company}
      />

      <IssueGatePassModal
        isOpen={isIssueGatePassModalOpen}
        onClose={() => setIsIssueGatePassModalOpen(false)}
        onCreated={fetchData}
      />

      <RegisterVisitorModal
        isOpen={isRegisterVisitorModalOpen}
        onClose={() => setIsRegisterVisitorModalOpen(false)}
        onCreated={fetchData}
        employees={employees}
      />

      <GuardScanModal
        isOpen={isGuardScanModalOpen}
        onClose={() => setIsGuardScanModalOpen(false)}
        onActionComplete={fetchData}
      />
    </div>
  );
}
