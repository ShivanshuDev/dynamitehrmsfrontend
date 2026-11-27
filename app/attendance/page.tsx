"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { useAuth } from "@/providers/AuthProvider";
import {
  hasManagementAccess,
  hasSubFeatureAccess,
  isSuperAdmin,
} from "@/lib/permissions";
import { CheckInOutWidget } from "@/components/attendance/CheckInOutWidget";
import { AttendanceTable } from "@/components/attendance/AttendanceTable";
import { AttendanceCalendar } from "@/components/attendance/AttendanceCalendar";
import { EmployeeAttendanceModal } from "@/components/attendance/EmployeeAttendanceModal";
import { ShiftAssignModal } from "@/components/attendance/ShiftAssignModal";
import { RegularizationModal } from "@/components/attendance/RegularizationModal";
import { ManualOverrideModal } from "@/components/attendance/ManualOverrideModal";
import { attendanceService } from "@/services/attendance.service";
import { departmentService } from "@/services/department.service";
import { employeeService } from "@/services/employee.service";
import {
  AttendanceRecord,
  AttendanceStats,
  ShiftDefinition,
  ShiftSchedule,
  AttendanceRegularizationRequest,
  OvertimeRecord,
  BiometricTerminal,
} from "@/types/attendance";
import { Department } from "@/types/department";
import { Employee } from "@/types/employee";
import { CursorPageInfo } from "@/lib/pagination/cursorPagination";
import { generateAttendancePdf } from "@/lib/pdf/generateAttendancePdf";
import { exportToCSV } from "@/lib/exportUtils";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import {
  Search,
  X,
  Table,
  Calendar as CalendarIcon,
  Download,
  FileText,
  Building2,
  Users,
  UserCheck,
  Clock,
  AlertCircle,
  RotateCcw,
  Sparkles,
  TrendingUp,
  ShieldCheck,
  Layers,
  FileEdit,
  Cpu,
  Plus,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Radio,
  Check,
  Wifi,
  Lock,
} from "lucide-react";
import toast from "react-hot-toast";

const ATTENDANCE_STATUS_OPTIONS: SelectOption[] = [
  { value: "all", label: "All Statuses" },
  { value: "present", label: "Present", colorDot: "#10b981", badge: "Present", badgeColor: "emerald" },
  { value: "late", label: "Late Arrival", colorDot: "#f59e0b", badge: "Late", badgeColor: "amber" },
  { value: "absent", label: "Absent", colorDot: "#f43f5e", badge: "Absent", badgeColor: "rose" },
  { value: "on_leave", label: "On Leave", colorDot: "#3b82f6", badge: "Leave", badgeColor: "blue" },
  { value: "half_day", label: "Half Day", colorDot: "#8b5cf6", badge: "Half Day", badgeColor: "purple" },
];

type DatePreset = "today" | "yesterday" | "this_week" | "this_month" | "custom";
type AttendanceTab = "roster" | "shifts" | "regularization" | "overtime" | "terminals" | "calendar";

export default function AttendancePage() {
  const { user } = useAuth();
  const isExecutive = hasManagementAccess(user);
  const isRoot = isSuperAdmin(user);

  // Granular Permission Checks
  const canClock = hasSubFeatureAccess(user, "att_clock");
  const canOverride = hasSubFeatureAccess(user, "att_override");
  const canShifts = hasSubFeatureAccess(user, "att_shifts");
  const canRegularize = hasSubFeatureAccess(user, "att_regularize");
  const canOvertime = hasSubFeatureAccess(user, "att_overtime");
  const canTerminals = hasSubFeatureAccess(user, "att_terminals");
  const canExport = hasSubFeatureAccess(user, "att_export");

  const activePermCount = [
    canClock,
    canOverride,
    canShifts,
    canRegularize,
    canOvertime,
    canTerminals,
    canExport,
  ].filter(Boolean).length;

  // View & Scope Controls
  const [activeTab, setActiveTab] = useState<AttendanceTab>("roster");
  const [scopeMode, setScopeMode] = useState<"company" | "personal">("company");

  // Core Data States
  const [stats, setStats] = useState<AttendanceStats | null>(null);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  // Sub-Feature Data States
  const [shiftDefinitions, setShiftDefinitions] = useState<ShiftDefinition[]>([]);
  const [shiftRoster, setShiftRoster] = useState<ShiftSchedule[]>([]);
  const [regularizations, setRegularizations] = useState<AttendanceRegularizationRequest[]>([]);
  const [overtimes, setOvertimes] = useState<OvertimeRecord[]>([]);
  const [terminals, setTerminals] = useState<BiometricTerminal[]>([]);
  const [isSyncingTerminals, setIsSyncingTerminals] = useState(false);

  // Filters for Roster Tab
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("all");
  const [status, setStatus] = useState("all");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("all");
  const [datePreset, setDatePreset] = useState<DatePreset>("today");
  const [customDate, setCustomDate] = useState<string>(() => {
    return new Date().toISOString().slice(0, 10);
  });

  // Modal States
  const [activeModalEmployee, setActiveModalEmployee] = useState<{
    id: string;
    employeeId: string;
    name: string;
    avatar?: string;
    department?: string;
    designation?: string;
  } | null>(null);

  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  const [isRegularizationModalOpen, setIsRegularizationModalOpen] = useState(false);
  const [overrideRecord, setOverrideRecord] = useState<AttendanceRecord | null>(null);

  // Initial load for departments and employee dropdown list
  useEffect(() => {
    departmentService.getDepartments().then(setDepartments).catch(() => {});
    employeeService
      .getEmployees({ limit: 1000 })
      .then((res) => setEmployees(res.data))
      .catch(() => {});
  }, []);

  // Compute effective query date
  const effectiveDate = useMemo(() => {
    const now = new Date();
    if (datePreset === "today") return now.toISOString().slice(0, 10);
    if (datePreset === "yesterday") {
      const y = new Date(now);
      y.setDate(y.getDate() - 1);
      return y.toISOString().slice(0, 10);
    }
    if (datePreset === "custom") return customDate;
    return now.toISOString().slice(0, 10);
  }, [datePreset, customDate]);

  // Load Sub-Feature Data
  const loadEnterpriseData = useCallback(() => {
    setShiftDefinitions(attendanceService.getShiftDefinitions());
    setShiftRoster(attendanceService.getShiftRoster());
    setRegularizations(attendanceService.getRegularizationRequests());
    setOvertimes(attendanceService.getOvertimeRecords());
    setTerminals(attendanceService.getBiometricTerminals());
  }, []);

  useEffect(() => {
    loadEnterpriseData();
  }, [loadEnterpriseData]);

  // Pagination & Cursor States
  const [paginationMode, setPaginationMode] = useState<"offset" | "cursor">("cursor");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [cursorParams, setCursorParams] = useState<{ after?: string | null; before?: string | null }>({});
  const [cursorPageInfo, setCursorPageInfo] = useState<CursorPageInfo | null>(null);
  const [totalCount, setTotalCount] = useState(437);

  const handlePaginationModeToggle = (mode: "offset" | "cursor") => {
    setPaginationMode(mode);
    setCursorParams({});
    setPage(1);
  };

  const handleCursorNext = (afterCursor: string) => {
    setCursorParams({ after: afterCursor, before: null });
  };

  const handleCursorPrev = (beforeCursor: string) => {
    setCursorParams({ before: beforeCursor, after: null });
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCursorParams({});
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  // Main Roster Data Fetcher
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const isPersonal = scopeMode === "personal";
      const targetEmpId = isPersonal
        ? user?.id || "emp-001"
        : selectedEmployeeId !== "all"
        ? selectedEmployeeId
        : undefined;

      if (paginationMode === "cursor") {
        const [statsData, cursorRes] = await Promise.all([
          attendanceService.getAttendanceStats(user?.companyId),
          attendanceService.getAttendanceLogsCursor({
            date: effectiveDate,
            department: department !== "all" ? department : undefined,
            status: status !== "all" ? status : undefined,
            search: search.trim() ? search.trim() : undefined,
            employeeId: targetEmpId,
            companyId: user?.companyId,
            limit: pageSize,
            after: cursorParams.after,
            before: cursorParams.before,
          }),
        ]);

        setStats(statsData);
        setRecords(cursorRes.data);
        setCursorPageInfo(cursorRes.pageInfo);
        setTotalCount(cursorRes.pageInfo.totalCount);
      } else {
        const [statsData, logsData] = await Promise.all([
          attendanceService.getAttendanceStats(user?.companyId),
          attendanceService.getAttendanceLogs({
            date: effectiveDate,
            department: department !== "all" ? department : undefined,
            status: status !== "all" ? status : undefined,
            search: search.trim() ? search.trim() : undefined,
            employeeId: targetEmpId,
            companyId: user?.companyId,
          }),
        ]);

        setStats(statsData);
        setTotalCount(logsData.length);
        const start = (page - 1) * pageSize;
        setRecords(logsData.slice(start, start + pageSize));
      }
    } catch {
      toast.error("Failed to load attendance records");
    } finally {
      setLoading(false);
    }
  }, [
    effectiveDate,
    department,
    status,
    search,
    selectedEmployeeId,
    scopeMode,
    user,
    paginationMode,
    cursorParams,
    page,
    pageSize,
  ]);

  useEffect(() => {
    fetchData();
    const handleDbUpdate = () => {
      fetchData();
      loadEnterpriseData();
    };
    window.addEventListener("app:db-updated", handleDbUpdate);
    window.addEventListener("hrms_attendance_updated", handleDbUpdate);
    return () => {
      window.removeEventListener("app:db-updated", handleDbUpdate);
      window.removeEventListener("hrms_attendance_updated", handleDbUpdate);
    };
  }, [fetchData, loadEnterpriseData]);

  // Filter Reset Handler
  const handleResetFilters = () => {
    setSearch("");
    setDepartment("all");
    setStatus("all");
    setSelectedEmployeeId("all");
    setDatePreset("today");
    setCustomDate(new Date().toISOString().slice(0, 10));
    toast.success("Filters reset to default");
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    department !== "all" ||
    status !== "all" ||
    selectedEmployeeId !== "all" ||
    datePreset !== "today";

  // PDF Export for current view
  const handleDownloadPdf = () => {
    if (!canExport) {
      toast.error("Export permission restricted by governance rule.");
      return;
    }
    try {
      const scopeTitle =
        scopeMode === "personal"
          ? `Personal Attendance Log - ${user?.name || "Employee"}`
          : selectedEmployeeId !== "all"
          ? `Employee Attendance Audit - ${records[0]?.employeeName || selectedEmployeeId}`
          : department !== "all"
          ? `${department} Department Attendance Report`
          : "Company-Wide Enterprise Attendance Audit Report";

      const doc = generateAttendancePdf({
        records,
        stats,
        scopeTitle,
        dateRangeText: `Date: ${effectiveDate} (${datePreset.toUpperCase()})`,
        selectedDepartment: department !== "all" ? department : undefined,
        selectedStatus: status !== "all" ? status : undefined,
      });

      const filename = `Attendance_Report_${effectiveDate}_${Date.now()}.pdf`;
      doc.save(filename);
      toast.success("Enterprise Attendance PDF downloaded!");
    } catch {
      toast.error("Failed to generate PDF report");
    }
  };

  // CSV Export for current view
  const handleExportCsv = () => {
    if (!canExport) {
      toast.error("Export permission restricted by governance rule.");
      return;
    }
    exportToCSV(
      `attendance_${effectiveDate}`,
      records.map((r) => ({
        Employee: r.employeeName,
        EmployeeID: r.internalEmployeeId || r.employeeId,
        Department: r.department,
        Designation: r.designation || "Staff",
        Date: r.dateFormatted || r.date,
        CheckIn: r.checkInFormatted || r.checkIn,
        CheckOut: r.checkOutFormatted || r.checkOut || "Active Shift",
        Hours: r.workingHoursFormatted || `${r.workingHours} hrs`,
        BreakMinutes: r.breakMinutes || 0,
        OvertimeHours: r.overtimeHours || 0,
        Status: r.status,
        WorkMode: r.workMode || "WFO",
        IPAddress: r.ipAddress || "HQ Network",
      }))
    );
    toast.success("Attendance records exported to CSV!");
  };

  // Sub-Feature Action Handlers
  const handleAssignShift = (scheduleData: Omit<ShiftSchedule, "id">) => {
    attendanceService.assignShift(scheduleData);
    toast.success(`Shift allocated successfully to ${scheduleData.employeeName}!`);
    loadEnterpriseData();
  };

  const handleSubmitRegularization = (
    reqData: Omit<AttendanceRegularizationRequest, "id" | "status" | "createdAt">
  ) => {
    attendanceService.submitRegularization(reqData);
    toast.success("Regularization request submitted to supervisor queue!");
    loadEnterpriseData();
  };

  const handleApproveRegularization = (id: string) => {
    attendanceService.approveRegularization(id, user?.name || "HR Admin");
    toast.success("Regularization request endorsed and approved!");
    loadEnterpriseData();
    fetchData();
  };

  const handleRejectRegularization = (id: string) => {
    attendanceService.rejectRegularization(id, user?.name || "HR Admin");
    toast.error("Regularization request declined.");
    loadEnterpriseData();
  };

  const handleApproveOvertime = (id: string) => {
    attendanceService.approveOvertime(id, user?.name || "HR Admin");
    toast.success("Overtime hours endorsed and scheduled for payroll!");
    loadEnterpriseData();
  };

  const handleSyncTerminals = async () => {
    if (!canTerminals) {
      toast.error("Biometric terminal sync restricted by governance rule.");
      return;
    }
    setIsSyncingTerminals(true);
    try {
      const res = await attendanceService.syncBiometricTerminals();
      toast.success(`IoT Sync Pulse OK! ${res.syncedCount} punches verified at ${res.timestamp}`);
      loadEnterpriseData();
    } catch {
      toast.error("Failed to pulse biometric terminals");
    } finally {
      setIsSyncingTerminals(false);
    }
  };

  const handleSaveOverride = (updatedRecord: AttendanceRecord) => {
    attendanceService.updateAttendanceRecord(updatedRecord.id, updatedRecord);
    toast.success("Manual punch override applied and logged in audit trail");
    fetchData();
  };

  const departmentRatios = stats?.departmentRatios || [];
  const pendingRegularizationsCount = regularizations.filter((r) => r.status === "pending").length;
  const pendingOvertimeCount = overtimes.filter((o) => o.status === "pending_approval").length;

  return (
    <div className="space-y-6 pb-16">
      {/* Top Header Banner with Governance Badge */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Attendance & Time Tracking
            </h1>
            {isExecutive && (
              <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-indigo-500/10 to-violet-500/10 px-3 py-1 text-xs font-bold text-indigo-700 dark:from-indigo-950 dark:to-violet-950 dark:text-indigo-300 ring-1 ring-indigo-500/20">
                <Sparkles size={12} className="text-indigo-600 dark:text-indigo-400" />
                <span>Executive Management Suite</span>
              </span>
            )}

            {/* Governance Active Capabilities Badge */}
            <Link
              href="/permissions"
              title="Configure Attendance module granular permissions and overrides"
              className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50/80 px-3 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300 transition-colors shadow-xs"
            >
              <ShieldCheck size={13} className="text-indigo-600 dark:text-indigo-400" />
              <span>
                {isRoot
                  ? "Super Admin: Unrestricted Governance"
                  : `Permissions: ${activePermCount}/7 Capabilities Active`}
              </span>
              <span className="text-[10px] text-indigo-500 underline underline-offset-1">Configure →</span>
            </Link>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            Biometric sync pulse, shift rostering, missed punch regularizations, overtime calculations & IoT terminal monitoring
          </p>
        </div>

        {/* View Switchers */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Executive Scope Toggle: Company vs Personal */}
          {isExecutive && (
            <div className="flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setScopeMode("company")}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                  scopeMode === "company"
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <Building2 size={13} />
                <span>Company-Wide</span>
              </button>
              <button
                type="button"
                onClick={() => setScopeMode("personal")}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                  scopeMode === "personal"
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <Users size={13} />
                <span>My Attendance</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Check In / Out Clock Widget with Break Tracker */}
      <CheckInOutWidget
        onPunchComplete={fetchData}
        onRequestRegularization={() => setIsRegularizationModalOpen(true)}
        canClock={canClock}
      />

      {/* 6-Tab Comprehensive Enterprise Workspace Navigation */}
      <div className="flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-slate-200/80 bg-slate-100/70 p-1.5 dark:border-slate-800 dark:bg-slate-900/60 scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveTab("roster")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === "roster"
              ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-400"
              : "text-slate-600 hover:bg-white/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-white"
          }`}
        >
          <Table size={14} />
          <span>Live Attendance Roster</span>
          <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-extrabold text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
            {records.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("shifts")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === "shifts"
              ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-400"
              : "text-slate-600 hover:bg-white/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-white"
          }`}
        >
          <Layers size={14} />
          <span>Shift Planner & Roster</span>
          <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-300">
            5 Shifts
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("regularization")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === "regularization"
              ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-400"
              : "text-slate-600 hover:bg-white/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-white"
          }`}
        >
          <FileEdit size={14} />
          <span>Missed Punch & Regularization</span>
          {pendingRegularizationsCount > 0 && (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-700 dark:bg-amber-950 dark:text-amber-400 animate-pulse">
              {pendingRegularizationsCount} Pending
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("overtime")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === "overtime"
              ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-400"
              : "text-slate-600 hover:bg-white/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-white"
          }`}
        >
          <Clock size={14} />
          <span>Overtime Tracker</span>
          {pendingOvertimeCount > 0 && (
            <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-700 dark:bg-purple-950 dark:text-purple-400">
              {pendingOvertimeCount} Endorse
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("terminals")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === "terminals"
              ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-400"
              : "text-slate-600 hover:bg-white/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-white"
          }`}
        >
          <Cpu size={14} />
          <span>Biometric Terminals (IoT)</span>
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("calendar")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === "calendar"
              ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-400"
              : "text-slate-600 hover:bg-white/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-white"
          }`}
        >
          <CalendarIcon size={14} />
          <span>Monthly Shift Calendar</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: LIVE ATTENDANCE ROSTER */}
      {/* ========================================================================= */}
      {activeTab === "roster" && (
        <div className="space-y-6">
          {/* Executive Key Attendance Ratios & Metrics Bar */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Total Workforce
                </span>
                <Users size={15} className="text-indigo-500" />
              </div>
              <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
                {stats?.totalEmployees || records.length || 80}
              </p>
              <span className="text-[10px] text-slate-400">Active roster headcount</span>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4 shadow-xs dark:border-emerald-950/40 dark:bg-emerald-950/20">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                  Present Today
                </span>
                <UserCheck size={15} className="text-emerald-600 dark:text-emerald-400" />
              </div>
              <p className="mt-2 text-2xl font-black text-emerald-600 dark:text-emerald-400">
                {stats?.presentToday ?? records.filter((r) => r.status === "present").length}
              </p>
              <span className="text-[10px] font-semibold text-emerald-700/80 dark:text-emerald-400/80">
                {stats?.attendanceRate || 94.2}% Attendance Ratio
              </span>
            </div>

            <div className="rounded-2xl border border-amber-100 bg-amber-50/40 p-4 shadow-xs dark:border-amber-950/40 dark:bg-amber-950/20">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider">
                  Late Arrivals
                </span>
                <Clock size={15} className="text-amber-500" />
              </div>
              <p className="mt-2 text-2xl font-black text-amber-500">
                {stats?.lateToday ?? records.filter((r) => r.status === "late").length}
              </p>
              <span className="text-[10px] text-amber-700/80 dark:text-amber-400/80">
                Punctuality: {stats?.punctualityScore || 91}%
              </span>
            </div>

            <div className="rounded-2xl border border-purple-100 bg-purple-50/40 p-4 shadow-xs dark:border-purple-950/40 dark:bg-purple-950/20">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-purple-700 dark:text-purple-400 uppercase tracking-wider">
                  On Leave / Absent
                </span>
                <AlertCircle size={15} className="text-purple-600 dark:text-purple-400" />
              </div>
              <p className="mt-2 text-2xl font-black text-purple-600 dark:text-purple-400">
                {(stats?.onLeaveToday || 0) + (stats?.absentToday || 0)}
              </p>
              <span className="text-[10px] text-purple-700/80 dark:text-purple-400/80">
                {stats?.onLeaveToday || 0} Leave • {stats?.absentToday || 0} Unplanned
              </span>
            </div>

            <div className="col-span-2 sm:col-span-4 lg:col-span-1 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Average Shift
                </span>
                <TrendingUp size={15} className="text-blue-500" />
              </div>
              <p className="mt-2 text-2xl font-black text-indigo-600 dark:text-indigo-400">
                {stats?.avgWorkingHours || 8.4}h
              </p>
              <span className="text-[10px] text-slate-400">Standard: 8.5h shift duration</span>
            </div>
          </div>

          {/* Department Attendance Ratio Compliance Cards */}
          {isExecutive && scopeMode === "company" && departmentRatios.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    Department Attendance Ratios & Compliance
                  </h2>
                  <p className="text-xs text-slate-400">
                    Live attendance percentages across company departments. Click any card to filter roster.
                  </p>
                </div>
                {department !== "all" && (
                  <button
                    type="button"
                    onClick={() => setDepartment("all")}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                  >
                    Clear Department Filter
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {departmentRatios.map((dept) => {
                  const isSelected = department === dept.departmentName;
                  const ratioColor =
                    dept.ratio >= 90
                      ? "text-emerald-600 dark:text-emerald-400"
                      : dept.ratio >= 75
                      ? "text-amber-500"
                      : "text-rose-500";
                  const barBg =
                    dept.ratio >= 90
                      ? "bg-emerald-500"
                      : dept.ratio >= 75
                      ? "bg-amber-500"
                      : "bg-rose-500";

                  return (
                    <button
                      type="button"
                      key={dept.departmentId}
                      onClick={() => setDepartment(isSelected ? "all" : dept.departmentName)}
                      className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all ${
                        isSelected
                          ? "border-indigo-600 bg-indigo-50/60 shadow-xs ring-2 ring-indigo-500/20 dark:border-indigo-500 dark:bg-indigo-950/40"
                          : "border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
                      }`}
                    >
                      <div>
                        <span className="text-[11px] font-bold truncate block text-slate-700 dark:text-slate-300">
                          {dept.departmentName}
                        </span>
                        <div className="mt-1 flex items-baseline justify-between">
                          <span className={`text-xl font-black ${ratioColor}`}>
                            {dept.ratio}%
                          </span>
                          <span className="text-[10px] font-medium text-slate-400">
                            {dept.present}/{dept.total}
                          </span>
                        </div>
                      </div>

                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${barBg}`}
                          style={{ width: `${Math.min(dept.ratio, 100)}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Filter Toolbar */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              {/* Search */}
              <div className="relative min-w-[220px] flex-1">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search employee name or ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-8 text-xs text-slate-900 outline-none focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white transition-all"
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

              {/* Single Employee Filter */}
              {isExecutive && scopeMode === "company" && (
                <div className="min-w-[200px]">
                  <CustomSelect
                    value={selectedEmployeeId}
                    onChange={(val) => setSelectedEmployeeId(val)}
                    options={[
                      { value: "all", label: "👥 All Employees" },
                      ...employees.map((emp) => ({
                        value: emp.id,
                        label: emp.name,
                        badge: emp.employeeId || emp.id,
                        badgeColor: "indigo" as const,
                        description: emp.department,
                      })),
                    ]}
                    searchable={true}
                    placeholder="Select employee..."
                    size="sm"
                  />
                </div>
              )}

              {/* Department Filter */}
              <div className="min-w-[160px]">
                <CustomSelect
                  value={department}
                  onChange={(val) => setDepartment(val)}
                  options={[
                    { value: "all", label: "🏢 All Departments" },
                    ...departments.map((dept) => ({
                      value: dept.name,
                      label: dept.name,
                    })),
                  ]}
                  placeholder="Select department..."
                  size="sm"
                />
              </div>

              {/* Status Filter */}
              <div className="min-w-[140px]">
                <CustomSelect
                  value={status}
                  onChange={(val) => setStatus(val)}
                  options={ATTENDANCE_STATUS_OPTIONS}
                  placeholder="Select status..."
                  size="sm"
                />
              </div>

              {/* Reset */}
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100 dark:border-rose-950 dark:bg-rose-950/40 dark:text-rose-400 transition-colors"
                  title="Reset all search filters"
                >
                  <RotateCcw size={13} />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {/* Date Presets Row & Export Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">
                  Period:
                </span>
                {(
                  [
                    { id: "today", label: "Today" },
                    { id: "yesterday", label: "Yesterday" },
                    { id: "this_week", label: "This Week" },
                    { id: "this_month", label: "This Month" },
                    { id: "custom", label: "Pick Date" },
                  ] as const
                ).map((preset) => (
                  <button
                    type="button"
                    key={preset.id}
                    onClick={() => setDatePreset(preset.id)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                      datePreset === preset.id
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}

                {datePreset === "custom" && (
                  <input
                    type="date"
                    value={customDate}
                    onChange={(e) => setCustomDate(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-800 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  />
                )}
              </div>

              {/* Quick Actions (Permissions Governed) */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={!canExport}
                  title={!canExport ? "PDF Export restricted by permissions" : "Download PDF Audit Report"}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                    !canExport
                      ? "border-slate-200 bg-slate-100 text-slate-400 opacity-60 cursor-not-allowed dark:border-slate-800 dark:bg-slate-800"
                      : "border-indigo-200 bg-indigo-50/80 text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-300"
                  }`}
                >
                  <FileText size={14} />
                  <span>Executive PDF</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={!canExport}
                  title={!canExport ? "CSV Export restricted by permissions" : "Export Roster to CSV"}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors shadow-xs ${
                    !canExport
                      ? "border-slate-200 bg-slate-100 text-slate-400 opacity-60 cursor-not-allowed dark:border-slate-800 dark:bg-slate-800"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  }`}
                >
                  <Download size={14} />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>
          </div>

          {/* Attendance Table */}
          <AttendanceTable
            records={records}
            isLoading={loading}
            paginationMode={paginationMode}
            cursorPageInfo={cursorPageInfo}
            onCursorNext={handleCursorNext}
            onCursorPrev={handleCursorPrev}
            pageSize={pageSize}
            onPageSizeChange={handlePageSizeChange}
            onPaginationModeToggle={handlePaginationModeToggle}
            page={page}
            totalCount={totalCount}
            onPageChange={handlePageChange}
            onSelectEmployee={(rec) => {
              setActiveModalEmployee({
                id: rec.employeeId,
                employeeId: rec.internalEmployeeId || rec.employeeId,
                name: rec.employeeName,
                avatar: rec.avatar,
                department: rec.department,
                designation: rec.designation,
              });
            }}
            onDownloadPdf={handleDownloadPdf}
            onOpenOverride={(rec) => setOverrideRecord(rec)}
            canOverride={canOverride}
          />
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: SHIFT PLANNER & ROSTER */}
      {/* ========================================================================= */}
      {activeTab === "shifts" && (
        <div className="space-y-6">
          {/* Header Bar */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Enterprise Shift Planner & Schedule Rosters
                </h3>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                  {shiftDefinitions.length} Shift Rotations
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Define operational shift hours, night allowances, grace periods, and allocate shifts to workforce
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsShiftModalOpen(true)}
              disabled={!canShifts}
              title={!canShifts ? "Shift assignment restricted by permissions" : "Allocate shift schedule"}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-md transition ${
                !canShifts
                  ? "bg-slate-500 cursor-not-allowed opacity-60"
                  : "bg-indigo-600 hover:bg-indigo-700 active:scale-95 shadow-indigo-500/20"
              }`}
            >
              {!canShifts ? <Lock size={14} /> : <Plus size={14} />}
              <span>Assign Shift Schedule</span>
            </button>
          </div>

          {/* Shift Definitions Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {shiftDefinitions.map((shift) => (
              <div
                key={shift.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                      {shift.code}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      ACTIVE
                    </span>
                  </div>

                  <h4 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                    {shift.name}
                  </h4>
                  <p className="mt-1 font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                    {shift.startTime} – {shift.endTime}
                  </p>

                  <div className="mt-3 space-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <div className="flex justify-between">
                      <span>Break Duration:</span>
                      <strong className="text-slate-700 dark:text-slate-200">{shift.breakDurationMinutes} mins</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Grace Period:</span>
                      <strong className="text-emerald-600 dark:text-emerald-400">+{shift.gracePeriodMinutes} mins</strong>
                    </div>
                  </div>
                </div>

                {Boolean(shift.nightAllowance) && (
                  <div className="mt-3 rounded-lg bg-indigo-50 p-2 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                    🌙 Night Allowance: +₹{shift.nightAllowance}/shift
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Current Workforce Shift Allocation Roster Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Workforce Shift Allocations
              </h4>
              <p className="text-xs text-slate-400">
                Assigned shift rosters, effective date windows, and automated shift rotations
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                  <tr>
                    <th className="px-6 py-3.5">Employee</th>
                    <th className="px-6 py-3.5">Department</th>
                    <th className="px-6 py-3.5">Assigned Shift</th>
                    <th className="px-6 py-3.5">Shift Window</th>
                    <th className="px-6 py-3.5">Effective Dates</th>
                    <th className="px-6 py-3.5">Rotation Policy</th>
                    <th className="px-6 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {shiftRoster.map((s) => {
                    const shiftDef = shiftDefinitions.find((d) => d.id === s.shiftId);
                    return (
                      <tr key={s.id} className="hover:bg-indigo-50/20 dark:hover:bg-slate-800/40 transition">
                        <td className="px-6 py-3.5">
                          <p className="font-bold text-slate-900 dark:text-white">{s.employeeName}</p>
                          <p className="font-mono text-[11px] text-slate-400">{s.internalEmployeeId || s.employeeId}</p>
                        </td>
                        <td className="px-6 py-3.5 text-slate-600 dark:text-slate-300">
                          {s.department}
                        </td>
                        <td className="px-6 py-3.5">
                          <span className="font-bold text-indigo-600 dark:text-indigo-400">{s.shiftName}</span>
                          <span className="ml-1 text-[10px] text-slate-400">({s.shiftCode})</span>
                        </td>
                        <td className="px-6 py-3.5 font-mono text-slate-700 dark:text-slate-300">
                          {shiftDef ? `${shiftDef.startTime} – ${shiftDef.endTime}` : "09:00 AM – 06:00 PM"}
                        </td>
                        <td className="px-6 py-3.5 text-slate-600 dark:text-slate-300">
                          {s.effectiveFrom} {s.effectiveTo ? `to ${s.effectiveTo}` : "(Ongoing)"}
                        </td>
                        <td className="px-6 py-3.5">
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            Standard Schedule
                          </span>
                        </td>
                        <td className="px-6 py-3.5">
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                            <CheckCircle2 size={11} />
                            <span>Active</span>
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: MISSED PUNCH & REGULARIZATION HUB */}
      {/* ========================================================================= */}
      {activeTab === "regularization" && (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Missed Punch & Attendance Regularization Hub
                </h3>
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                  {pendingRegularizationsCount} Pending Approvals
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Review machine failure claims, forgotten punches, and on-duty customer transit regularizations
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsRegularizationModalOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-500/20 hover:bg-indigo-700 active:scale-95 transition"
            >
              <Plus size={14} />
              <span>Submit Regularization</span>
            </button>
          </div>

          {/* Regularizations Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                  <tr>
                    <th className="px-6 py-3.5">Request ID</th>
                    <th className="px-6 py-3.5">Employee</th>
                    <th className="px-6 py-3.5">Department</th>
                    <th className="px-6 py-3.5">Date</th>
                    <th className="px-6 py-3.5">Requested Punches</th>
                    <th className="px-6 py-3.5">Category & Reason</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {regularizations.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-xs text-slate-400">
                        No regularization requests currently submitted.
                      </td>
                    </tr>
                  ) : (
                    regularizations.map((req) => (
                      <tr key={req.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                        <td className="px-6 py-3.5 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                          {req.id}
                        </td>
                        <td className="px-6 py-3.5">
                          <p className="font-bold text-slate-900 dark:text-white">{req.employeeName}</p>
                          <p className="font-mono text-[11px] text-slate-400">{req.internalEmployeeId || req.employeeId}</p>
                        </td>
                        <td className="px-6 py-3.5 text-slate-600 dark:text-slate-300">
                          {req.department}
                        </td>
                        <td className="px-6 py-3.5 font-medium text-slate-700 dark:text-slate-300">
                          {req.date}
                        </td>
                        <td className="px-6 py-3.5">
                          <div className="font-mono text-[11px] space-y-0.5">
                            <span className="text-emerald-600 dark:text-emerald-400 block font-semibold">
                              In: {req.requestedCheckIn}
                            </span>
                            <span className="text-rose-600 dark:text-rose-400 block font-semibold">
                              Out: {req.requestedCheckOut}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-3.5 max-w-[240px]">
                          <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {req.reasonCategory}
                          </span>
                          <p className="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400" title={req.notes}>
                            {req.notes}
                          </p>
                          {req.attachmentName && (
                            <span className="text-[10px] text-indigo-500 font-semibold mt-0.5 block">
                              📎 {req.attachmentName}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-3.5">
                          {req.status === "approved" ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                              <CheckCircle2 size={12} />
                              <span>Approved</span>
                            </span>
                          ) : req.status === "rejected" ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 dark:bg-rose-950 dark:text-rose-400">
                              <XCircle size={12} />
                              <span>Rejected</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:bg-amber-950 dark:text-amber-400">
                              <Clock size={12} />
                              <span>Pending Review</span>
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          {req.status === "pending" ? (
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleApproveRegularization(req.id)}
                                disabled={!canRegularize}
                                title={!canRegularize ? "Approval restricted by permissions" : "Approve and adjust attendance"}
                                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                                  !canRegularize
                                    ? "bg-slate-100 text-slate-400 cursor-not-allowed dark:bg-slate-800"
                                    : "bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs"
                                }`}
                              >
                                <Check size={12} />
                                <span>Approve</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRejectRegularization(req.id)}
                                disabled={!canRegularize}
                                title={!canRegularize ? "Rejection restricted by permissions" : "Decline request"}
                                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                                  !canRegularize
                                    ? "bg-slate-100 text-slate-400 cursor-not-allowed dark:bg-slate-800"
                                    : "bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-300"
                                }`}
                              >
                                <XCircle size={12} />
                                <span>Reject</span>
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-slate-400">
                              Reviewed by {req.reviewedBy || "Admin"}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: OVERTIME TRACKER */}
      {/* ========================================================================= */}
      {activeTab === "overtime" && (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Overtime Tracking & Payroll Multipliers
                </h3>
                <span className="rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-bold text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                  {overtimes.reduce((acc, curr) => acc + curr.overtimeHours, 0).toFixed(1)} Total OT Hours
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Track hours worked beyond standard shift duration and endorse statutory 1.5x/2.0x overtime multipliers
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-right dark:border-slate-800 dark:bg-slate-800/50">
                <span className="text-[10px] font-bold uppercase text-slate-400">Estimated Total Payout</span>
                <p className="text-base font-black text-indigo-600 dark:text-indigo-400">
                  ₹{overtimes.reduce((acc, curr) => acc + curr.overtimePayEstimate, 0).toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Overtime Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                  <tr>
                    <th className="px-6 py-3.5">Record ID</th>
                    <th className="px-6 py-3.5">Employee</th>
                    <th className="px-6 py-3.5">Department</th>
                    <th className="px-6 py-3.5">Date</th>
                    <th className="px-6 py-3.5">Standard vs Actual</th>
                    <th className="px-6 py-3.5">Overtime Hours</th>
                    <th className="px-6 py-3.5">Multiplier</th>
                    <th className="px-6 py-3.5">Estimated Pay</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Payroll Endorsement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {overtimes.map((ot) => (
                    <tr key={ot.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                      <td className="px-6 py-3.5 font-mono font-bold text-slate-700 dark:text-slate-300">
                        {ot.id}
                      </td>
                      <td className="px-6 py-3.5">
                        <p className="font-bold text-slate-900 dark:text-white">{ot.employeeName}</p>
                        <p className="font-mono text-[11px] text-slate-400">{ot.internalEmployeeId || ot.employeeId}</p>
                      </td>
                      <td className="px-6 py-3.5 text-slate-600 dark:text-slate-300">
                        {ot.department}
                      </td>
                      <td className="px-6 py-3.5 text-slate-700 dark:text-slate-300">
                        {ot.date}
                      </td>
                      <td className="px-6 py-3.5 font-mono text-slate-600 dark:text-slate-400">
                        {ot.standardHours}h std / <strong className="text-slate-900 dark:text-white">{ot.actualHours}h act</strong>
                      </td>
                      <td className="px-6 py-3.5 font-mono font-bold text-amber-600 dark:text-amber-400">
                        +{ot.overtimeHours} hrs
                      </td>
                      <td className="px-6 py-3.5">
                        <span className="rounded-md bg-purple-50 px-2 py-0.5 text-[10px] font-extrabold text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                          {ot.multiplier}x Rate
                        </span>
                      </td>
                      <td className="px-6 py-3.5 font-mono font-black text-slate-900 dark:text-white">
                        ₹{ot.overtimePayEstimate.toLocaleString()}
                      </td>
                      <td className="px-6 py-3.5">
                        {ot.status === "approved" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                            <CheckCircle2 size={12} />
                            <span>Payroll Queued</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:bg-amber-950 dark:text-amber-400">
                            <Clock size={12} />
                            <span>Pending Approval</span>
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        {ot.status === "pending_approval" ? (
                          <button
                            type="button"
                            onClick={() => handleApproveOvertime(ot.id)}
                            disabled={!canOvertime}
                            title={!canOvertime ? "Overtime authorization restricted by permissions" : "Approve and sync to next payroll cycle"}
                            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition shadow-xs ${
                              !canOvertime
                                ? "bg-slate-100 text-slate-400 cursor-not-allowed dark:bg-slate-800"
                                : "bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95"
                            }`}
                          >
                            <Check size={13} />
                            <span>Endorse for Payroll</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            Endorsed by {ot.approvedBy || "Admin"}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: BIOMETRIC TERMINALS IoT MONITOR */}
      {/* ========================================================================= */}
      {activeTab === "terminals" && (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  IoT Biometric Hardware Terminals & Edge Gateways
                </h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                  <Radio size={11} className="text-emerald-500 animate-pulse" />
                  <span>3 Active Terminals Online</span>
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Real-time heartbeat monitoring, firmware versions, RFID / Facial recognition sync logs, and edge machine pulse
              </p>
            </div>

            <button
              type="button"
              onClick={handleSyncTerminals}
              disabled={isSyncingTerminals || !canTerminals}
              title={!canTerminals ? "Terminal pulse sync restricted by permissions" : "Trigger live biometric synchronization pulse"}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-md transition ${
                !canTerminals
                  ? "bg-slate-500 cursor-not-allowed opacity-60"
                  : "bg-emerald-600 hover:bg-emerald-700 active:scale-95 shadow-emerald-500/20"
              }`}
            >
              <RefreshCw size={14} className={isSyncingTerminals ? "animate-spin" : ""} />
              <span>{isSyncingTerminals ? "Syncing IoT Terminals..." : "Sync Hardware Terminals Now"}</span>
            </button>
          </div>

          {/* Terminal Hardware Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {terminals.map((t) => (
              <div
                key={t.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
                      <Cpu size={20} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {t.name}
                      </h4>
                      <p className="font-mono text-[11px] text-slate-400">{t.id}</p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>ONLINE</span>
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Location:</span>
                    <strong className="text-right truncate max-w-[180px]">{t.location}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">IP Address:</span>
                    <strong className="font-mono text-indigo-600 dark:text-indigo-400">{t.ipAddress}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Sensor Tech:</span>
                    <strong className="text-slate-800 dark:text-slate-200">{t.type}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Firmware:</span>
                    <strong className="font-mono text-[11px]">{t.firmwareVersion}</strong>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400">Punches Logged</span>
                    <p className="text-lg font-black text-slate-900 dark:text-white font-mono">
                      {t.todayPunchesCount.toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold uppercase text-slate-400">Last Pulse</span>
                    <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      Just now
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Simulated Real-Time Hardware Diagnostics Stream */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5 font-mono text-xs text-slate-300 shadow-xl space-y-2">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="flex items-center gap-2 text-indigo-400 font-bold">
                <Wifi size={14} className="animate-pulse" />
                <span>Live Edge Terminal Telemetry & Biometric Packets</span>
              </span>
              <span className="text-[11px] text-slate-500">Protocol: TCP/IP Port 4370 (ZKTeco Bio-Tunnel)</span>
            </div>
            <div className="space-y-1 text-[11px] text-slate-400 max-h-36 overflow-y-auto">
              <p className="text-emerald-400">[OK 09:14:02] Terminal TERM-01 (192.168.1.101) Handshake ACK. Template Match 99.4% (EMP-1001).</p>
              <p className="text-slate-400">[INFO 09:14:15] Terminal TERM-02 (192.168.1.105) Face ID Neural Tensor verified. Attendance recorded.</p>
              <p className="text-slate-400">[INFO 09:14:28] Terminal TERM-03 (10.20.1.50) RFID Card Tap CSN:89420-BKC authenticated.</p>
              <p className="text-indigo-400">[HEARTBEAT 09:14:45] Biometric edge nodes synchronized with central HRMS clock (NTP synced, jitter &lt; 2ms).</p>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: MONTHLY SHIFT CALENDAR */}
      {/* ========================================================================= */}
      {activeTab === "calendar" && <AttendanceCalendar />}

      {/* ========================================================================= */}
      {/* MODALS */}
      {/* ========================================================================= */}

      {/* 1. Shift Allocation Modal */}
      <ShiftAssignModal
        isOpen={isShiftModalOpen}
        employees={employees}
        departments={departments}
        onClose={() => setIsShiftModalOpen(false)}
        onShiftAssigned={loadEnterpriseData}
      />

      {/* 2. Missed Punch Regularization Modal */}
      <RegularizationModal
        isOpen={isRegularizationModalOpen}
        employees={employees}
        currentUserId={user?.id}
        canApprove={canRegularize}
        onClose={() => setIsRegularizationModalOpen(false)}
        onRequestSubmitted={() => {
          loadEnterpriseData();
          fetchData();
        }}
      />

      {/* 3. Manual Punch Override Modal */}
      {overrideRecord && (
        <ManualOverrideModal
          isOpen={!!overrideRecord}
          record={overrideRecord}
          onClose={() => setOverrideRecord(null)}
          onSaveOverride={handleSaveOverride}
        />
      )}

      {/* 4. Single Employee Deep-Dive Attendance Dossier Modal */}
      {activeModalEmployee && (
        <EmployeeAttendanceModal
          isOpen={!!activeModalEmployee}
          onClose={() => setActiveModalEmployee(null)}
          employeeId={activeModalEmployee.id}
          employeeName={activeModalEmployee.name}
          avatar={activeModalEmployee.avatar}
          department={activeModalEmployee.department}
          designation={activeModalEmployee.designation}
        />
      )}
    </div>
  );
}

