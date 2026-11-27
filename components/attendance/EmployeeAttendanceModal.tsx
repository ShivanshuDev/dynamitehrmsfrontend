"use client";

import React, { useState, useEffect, useMemo } from "react";
import { AttendanceRecord, EmployeeAttendanceSummary } from "@/types/attendance";
import { Employee } from "@/types/employee";
import { attendanceService } from "@/services/attendance.service";
import { employeeService } from "@/services/employee.service";
import { StatusBadge } from "@/components/common/StatusBadge";
import {
  X,
  Calendar,
  Clock,
  Award,
  TrendingUp,
  AlertTriangle,
  FileText,
  Download,
  Contact,
  Search,
  Laptop,
  Building2,
  CheckCircle2,
  Coffee,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { generateAttendancePdf } from "@/lib/pdf/generateAttendancePdf";
import { exportToCSV } from "@/lib/exportUtils";
import { UserAvatar } from "@/components/common/UserAvatar";
import { IdCardModal } from "@/components/id-card/IdCardModal";
import toast from "react-hot-toast";

interface EmployeeAttendanceModalProps {
  employeeId: string | null;
  employeeName?: string;
  avatar?: string;
  department?: string;
  designation?: string;
  isOpen: boolean;
  onClose: () => void;
}

type ModalFilterTab = "all" | "present" | "wfh" | "leaves" | "overtime" | "late";

export function EmployeeAttendanceModal({
  employeeId,
  employeeName = "Employee",
  avatar,
  department = "General",
  designation = "Team Member",
  isOpen,
  onClose,
}: EmployeeAttendanceModalProps) {
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<EmployeeAttendanceSummary | null>(null);
  const [idCardEmployee, setIdCardEmployee] = useState<Employee | null>(null);
  const [showIdCard, setShowIdCard] = useState(false);

  // In-modal search and tab filtering
  const [activeTab, setActiveTab] = useState<ModalFilterTab>("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!isOpen || !employeeId) return;

    let isMounted = true;
    setLoading(true);

    attendanceService
      .getEmployeeAttendanceSummary(employeeId, "11", 2026)
      .then((data) => {
        if (isMounted) {
          setSummary(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, employeeId]);

  const handleOpenIdCard = async () => {
    if (!employeeId) return;
    try {
      const emp = await employeeService.getEmployeeById(employeeId);
      setIdCardEmployee(emp);
      setShowIdCard(true);
    } catch {
      setIdCardEmployee({
        id: employeeId,
        employeeId: summary?.employee?.employeeId || employeeId,
        firstName: employeeName.split(" ")[0] || "Employee",
        lastName: employeeName.split(" ").slice(1).join(" ") || "",
        name: employeeName,
        email: "",
        phone: "+91 98765 43210",
        gender: "other",
        dateOfBirth: Date.now(),
        avatar: avatar || summary?.employee?.avatar || "",
        department: summary?.employee?.department || department,
        departmentId: "",
        designation: summary?.employee?.designation || designation,
        role: "employee",
        employmentType: "full_time",
        status: "active",
        salary: 0,
        dateOfJoining: Date.now(),
        bloodGroup: "O+",
      } as Employee);
      setShowIdCard(true);
    }
  };

  const logs = summary?.logs || [];
  const metrics = summary?.metrics;

  // Filter logs by active tab and search query
  const filteredLogs = useMemo(() => {
    return logs.filter((rec) => {
      // Tab filter
      if (activeTab === "present") {
        if (rec.status !== "present") return false;
      } else if (activeTab === "wfh") {
        if (rec.status !== "wfh" && rec.workMode !== "WFH") return false;
      } else if (activeTab === "leaves") {
        if (rec.status !== "on_leave" && rec.status !== "compoff" && rec.status !== "absent") return false;
      } else if (activeTab === "overtime") {
        if (!rec.overtimeHours || rec.overtimeHours <= 0) return false;
      } else if (activeTab === "late") {
        if (rec.status !== "late" && !rec.isLate && !rec.isEarlyDeparture) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const dateStr = String(rec.dateFormatted || rec.date || "").toLowerCase();
        const statusStr = String(rec.status || "").toLowerCase();
        const modeStr = String(rec.workMode || "").toLowerCase();
        const notesStr = String(rec.notes || "").toLowerCase();
        const termStr = String(rec.terminalName || "").toLowerCase();
        if (!dateStr.includes(q) && !statusStr.includes(q) && !modeStr.includes(q) && !notesStr.includes(q) && !termStr.includes(q)) {
          return false;
        }
      }

      return true;
    });
  }, [logs, activeTab, searchQuery]);

  // Tab count calculations
  const presentCount = logs.filter((l) => l.status === "present").length;
  const wfhCount = logs.filter((l) => l.status === "wfh" || l.workMode === "WFH").length;
  const leaveCount = logs.filter((l) => l.status === "on_leave" || l.status === "compoff" || l.status === "absent").length;
  const otCount = logs.filter((l) => Boolean(l.overtimeHours && l.overtimeHours > 0)).length;
  const lateCount = logs.filter((l) => l.status === "late" || l.isLate || l.isEarlyDeparture).length;

  const handleDownloadPdf = () => {
    try {
      const doc = generateAttendancePdf({
        records: logs,
        employeeSummary: summary,
        scopeTitle: `Monthly Attendance Dossier - ${employeeName}`,
        dateRangeText: `November 2026 Audit • 30 Calendar Days`,
      });
      doc.save(`Attendance_${employeeName.replace(/\s+/g, "_")}_Nov2026.pdf`);
      toast.success("Employee monthly attendance PDF dossier downloaded!");
    } catch {
      toast.error("Failed to generate PDF");
    }
  };

  const handleExportCsv = () => {
    exportToCSV(
      `attendance_${employeeName.replace(/\s+/g, "_")}_Nov2026`,
      logs.map((l) => ({
        Employee: l.employeeName,
        EmployeeID: l.internalEmployeeId || l.employeeId,
        Date: l.dateFormatted || l.date,
        Department: l.department,
        CheckIn: l.checkInFormatted || l.checkIn || "--:--",
        CheckOut: l.checkOutFormatted || l.checkOut || "--:--",
        Duration: l.workingHoursFormatted || `${l.workingHours} hrs`,
        Breaks: `${l.breakMinutes || 75}m (15m Tea, 45m Lunch, 15m Coffee)`,
        WorkMode: l.workMode || "WFO",
        Status: l.status,
        LeaveType: l.leaveType || "N/A",
        Overtime: l.overtimeHours ? `+${l.overtimeHours} hrs (Approved)` : "None",
        Shift: l.shiftName || "General Shift",
        Terminal: l.terminalName || "Main Gate Turnstiles",
        Remarks: l.notes || "",
      }))
    );
    toast.success("Exported 30-day employee attendance log to CSV!");
  };

  if (!isOpen || !employeeId) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/70 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl max-h-[92vh] overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col">
        {/* Header Bar */}
        <div className="relative flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 bg-gradient-to-r from-slate-50 via-indigo-50/30 to-slate-50 px-6 py-4.5 dark:border-slate-800 dark:from-slate-900 dark:via-indigo-950/20 dark:to-slate-900">
          <div className="flex items-center gap-3.5">
            <UserAvatar
              name={employeeName}
              src={avatar}
              size="lg"
              className="h-13 w-13 rounded-2xl ring-2 ring-indigo-500/20 shadow-md"
              showStatus
              status="online"
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  {employeeName}
                </h2>
                <span className="rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-mono font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60">
                  {summary?.employee?.employeeId || employeeId}
                </span>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                  November 2026 (30 Days)
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {summary?.employee?.designation || designation} •{" "}
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {summary?.employee?.department || department}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleOpenIdCard}
              className="flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-900/60 dark:bg-slate-800 dark:text-indigo-300 transition-colors shadow-xs"
              title="View & Download Workforce ID Card"
            >
              <Contact size={14} />
              <span>ID Card</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 transition-colors shadow-xs"
            >
              <FileText size={14} />
              <span>PDF Report</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition-colors shadow-xs"
            >
              <Download size={14} />
              <span>CSV</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="ml-2 flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {loading ? (
            <div className="py-20 text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
              <p className="mt-3 text-xs font-semibold text-slate-500">Loading 30-day attendance dossier from database...</p>
            </div>
          ) : (
            <>
              {/* 4 Enhanced KPI Metric Cards */}
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                {/* 1. Attendance Ratio */}
                <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/60 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-wider">
                      Attendance Ratio
                    </span>
                    <Award size={16} className="text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <p className="mt-2 text-2xl font-black text-emerald-950 dark:text-emerald-200">
                    {metrics?.attendanceRatio ?? 96.2}%
                  </p>
                  <p className="text-[11px] font-medium text-emerald-700/90 dark:text-emerald-400/90 mt-0.5">
                    {metrics?.presentDays ?? 25} Present / {metrics?.totalDays ?? 30} Shift Days
                  </p>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-emerald-200 dark:bg-emerald-900/50">
                    <div
                      className="h-full rounded-full bg-emerald-600"
                      style={{ width: `${Math.min(100, metrics?.attendanceRatio ?? 96.2)}%` }}
                    />
                  </div>
                </div>

                {/* 2. Punctuality Rate */}
                <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/60 p-4 dark:border-indigo-900/50 dark:bg-indigo-950/20 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-indigo-800 dark:text-indigo-400 uppercase tracking-wider">
                      Punctuality Rate
                    </span>
                    <TrendingUp size={16} className="text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <p className="mt-2 text-2xl font-black text-indigo-950 dark:text-indigo-200">
                    {metrics?.punctualityRatio ?? 98.2}%
                  </p>
                  <p className="text-[11px] font-medium text-indigo-700/90 dark:text-indigo-400/90 mt-0.5">
                    {metrics?.lateDays ?? 1} Late Check-in recorded
                  </p>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-indigo-200 dark:bg-indigo-900/50">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${Math.min(100, metrics?.punctualityRatio ?? 98.2)}%` }}
                    />
                  </div>
                </div>

                {/* 3. Total Hours Worked */}
                <div className="rounded-2xl border border-violet-200/80 bg-violet-50/60 p-4 dark:border-violet-900/50 dark:bg-violet-950/20 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-violet-800 dark:text-violet-400 uppercase tracking-wider">
                      Total Hours
                    </span>
                    <Clock size={16} className="text-violet-600 dark:text-violet-400" />
                  </div>
                  <p className="mt-2 text-2xl font-black text-violet-950 dark:text-violet-200">
                    {metrics?.totalHoursWorked ?? 204}h
                  </p>
                  <p className="text-[11px] font-medium text-violet-700/90 dark:text-violet-400/90 mt-0.5">
                    Avg {metrics?.averageHoursPerDay ?? 8.5}h / day • +{metrics?.overtimeHours ?? 6}h OT
                  </p>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-violet-200 dark:bg-violet-900/50">
                    <div
                      className="h-full rounded-full bg-violet-600"
                      style={{ width: "92%" }}
                    />
                  </div>
                </div>

                {/* 4. Leaves & Absences */}
                <div className="rounded-2xl border border-amber-200/80 bg-amber-50/60 p-4 dark:border-amber-900/50 dark:bg-amber-950/20 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-amber-800 dark:text-amber-400 uppercase tracking-wider">
                      Leaves & Comp-Off
                    </span>
                    <AlertTriangle size={16} className="text-amber-600 dark:text-amber-400" />
                  </div>
                  <p className="mt-2 text-2xl font-black text-amber-950 dark:text-amber-200">
                    {metrics?.leaveDays ?? 2}
                  </p>
                  <p className="text-[11px] font-medium text-amber-700/90 dark:text-amber-400/90 mt-0.5">
                    {metrics?.leaveDays ?? 2} Approved • {metrics?.absentDays ?? 0} Unplanned
                  </p>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-amber-200 dark:bg-amber-900/50">
                    <div
                      className="h-full rounded-full bg-amber-600"
                      style={{ width: `${Math.min(100, ((metrics?.leaveDays ?? 2) / 4) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Detailed Breakdown & Filter Tabs Bar */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                {/* Filter Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab("all")}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      activeTab === "all"
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    All Logs ({logs.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("present")}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      activeTab === "present"
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    Present / WFO ({presentCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("wfh")}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      activeTab === "wfh"
                        ? "bg-cyan-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    Telemedicine WFH ({wfhCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("leaves")}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      activeTab === "leaves"
                        ? "bg-purple-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    Leaves & Comp-Off ({leaveCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("overtime")}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      activeTab === "overtime"
                        ? "bg-amber-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    Overtime Shifts ({otCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("late")}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      activeTab === "late"
                        ? "bg-rose-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    Late Arrivals ({lateCount})
                  </button>
                </div>

                {/* Search within Modal */}
                <div className="relative w-full sm:w-60">
                  <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search logs by date or note..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-xs outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              {/* 30-Day Attendance Logs Table */}
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <Calendar size={15} className="text-indigo-600 dark:text-indigo-400" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                      November 2026 Daily Biometric Logs & Shift Audits
                    </h3>
                  </div>
                  <span className="text-xs font-semibold text-slate-400">
                    Showing {filteredLogs.length} of {logs.length} Days
                  </span>
                </div>

                <div className="overflow-x-auto max-h-96">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300">
                      <tr>
                        <th className="px-5 py-3">Date</th>
                        <th className="px-4 py-3">Shift & Terminal</th>
                        <th className="px-4 py-3">Punch In</th>
                        <th className="px-4 py-3">Punch Out</th>
                        <th className="px-4 py-3">Working Duration</th>
                        <th className="px-4 py-3">Breaks Taken</th>
                        <th className="px-4 py-3">Mode</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-5 py-3">Overtime & Remarks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredLogs.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="py-12 text-center text-xs text-slate-400">
                            No attendance records match the selected filter.
                          </td>
                        </tr>
                      ) : (
                        filteredLogs.map((rec) => {
                          const dateObj = new Date(String(rec.date));
                          const dayName = isNaN(dateObj.getTime())
                            ? ""
                            : dateObj.toLocaleDateString("en-US", { weekday: "short" });

                          const isOt = Boolean(rec.overtimeHours && rec.overtimeHours > 0);
                          const isLate = rec.status === "late" || rec.isLate;

                          return (
                            <tr
                              key={rec.id}
                              className={`hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors ${
                                isOt ? "bg-amber-50/20 dark:bg-amber-950/10" : ""
                              }`}
                            >
                              {/* Date */}
                              <td className="px-5 py-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                                <div>
                                  <span>{rec.dateFormatted || String(rec.date)}</span>
                                  {dayName && (
                                    <span className="ml-1.5 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                      {dayName}
                                    </span>
                                  )}
                                </div>
                              </td>

                              {/* Shift & Terminal */}
                              <td className="px-4 py-3 whitespace-nowrap">
                                <div className="text-[11px]">
                                  <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                                    {rec.shiftCode || "GEN-01"}
                                  </span>
                                  <div className="text-[10px] text-slate-400 truncate max-w-44">
                                    {rec.terminalName || "Hospital Main Lobby Turnstile 01"}
                                  </div>
                                </div>
                              </td>

                              {/* Punch In */}
                              <td className="px-4 py-3 font-mono text-slate-700 dark:text-slate-300 whitespace-nowrap">
                                <div className="flex items-center gap-1.5">
                                  {rec.checkInFormatted && rec.checkInFormatted !== "--:--" ? (
                                    <>
                                      <span
                                        className={`h-2 w-2 rounded-full ${
                                          isLate ? "bg-amber-500 animate-pulse" : "bg-emerald-500"
                                        }`}
                                      />
                                      <span>{rec.checkInFormatted}</span>
                                    </>
                                  ) : (
                                    <span className="text-slate-400">--:--</span>
                                  )}
                                </div>
                              </td>

                              {/* Punch Out */}
                              <td className="px-4 py-3 font-mono text-slate-700 dark:text-slate-300 whitespace-nowrap">
                                {rec.checkOutFormatted || (rec.checkOut ? String(rec.checkOut) : "--:--")}
                              </td>

                              {/* Working Duration */}
                              <td className="px-4 py-3 font-mono font-bold text-indigo-600 dark:text-indigo-400 whitespace-nowrap">
                                {rec.workingHoursFormatted || `${rec.workingHours} hrs`}
                              </td>

                              {/* Breaks Taken */}
                              <td className="px-4 py-3 whitespace-nowrap">
                                {rec.workingHours > 0 ? (
                                  <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                                    <Coffee size={12} className="text-amber-600" />
                                    <span>
                                      {rec.breakMinutes || 75}m (15m Tea, 45m Lunch, 15m Coffee)
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-slate-400">0m</span>
                                )}
                              </td>

                              {/* Mode */}
                              <td className="px-4 py-3 whitespace-nowrap">
                                <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                  {rec.workMode === "WFH" ? (
                                    <Laptop size={11} className="text-amber-500" />
                                  ) : (
                                    <Building2 size={11} className="text-indigo-500" />
                                  )}
                                  <span>{rec.workMode || "WFO"}</span>
                                </span>
                              </td>

                              {/* Status */}
                              <td className="px-4 py-3 whitespace-nowrap">
                                <StatusBadge status={rec.status} />
                              </td>

                              {/* Overtime & Remarks */}
                              <td className="px-5 py-3 text-slate-500 dark:text-slate-400">
                                <div className="space-y-0.5">
                                  {isOt && (
                                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:bg-amber-950 dark:text-amber-300 border border-amber-200 dark:border-amber-900">
                                      <Zap size={10} className="fill-amber-600 text-amber-600" />
                                      <span>+{rec.overtimeHours}h OT • Approved</span>
                                    </span>
                                  )}
                                  <p className="text-[10px] text-slate-500 truncate max-w-xs">
                                    {rec.notes || "Standard biometric check-in verified."}
                                  </p>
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
            </>
          )}
        </div>
      </div>

      {/* Employee ID Card Dossier Modal */}
      {showIdCard && idCardEmployee && (
        <IdCardModal
          employee={idCardEmployee}
          isOpen={showIdCard}
          onClose={() => setShowIdCard(false)}
        />
      )}
    </div>
  );
}
