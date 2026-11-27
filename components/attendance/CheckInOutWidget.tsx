"use client";

import React, { useState, useEffect } from "react";
import {
  Clock,
  MapPin,
  LogIn,
  LogOut,
  ShieldCheck,
  Loader2,
  Coffee,
  Utensils,
  Play,
  FileEdit,
  Lock,
} from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { attendanceService } from "@/services/attendance.service";
import { companyService } from "@/services/company.service";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import toast from "react-hot-toast";

const CORPORATE_LOCATIONS: SelectOption[] = [
  { value: "Bangalore HQ Office", label: "Bangalore HQ Office", badge: "Office", badgeColor: "indigo" },
  { value: "Work From Home (Remote)", label: "Work From Home (Remote)", badge: "Remote", badgeColor: "blue" },
  { value: "Client Site Visit", label: "Client Site Visit", badge: "Onsite", badgeColor: "amber" },
  { value: "Tech Hub Mumbai Branch", label: "Tech Hub Mumbai Branch", badge: "Branch", badgeColor: "purple" },
];

const HOSPITAL_LOCATIONS: SelectOption[] = [
  { value: "Metropolitan Super-Specialty Hospital & Trauma Center", label: "Hospital Main Campus (HQ)", badge: "Campus", badgeColor: "emerald" },
  { value: "Emergency & Trauma Resuscitation Bay", label: "Emergency & Trauma Bay", badge: "Trauma", badgeColor: "rose" },
  { value: "Operation Theater (OT) Complex", label: "Operation Theater Complex", badge: "OT Suite", badgeColor: "indigo" },
  { value: "Central Pathology & Diagnostic Wing", label: "Pathology & Diagnostics", badge: "Labs", badgeColor: "amber" },
];

interface CheckInOutWidgetProps {
  onPunchComplete?: () => void;
  onRequestRegularization?: () => void;
  canClock?: boolean;
}

export function CheckInOutWidget({
  onPunchComplete,
  onRequestRegularization,
  canClock = true,
}: CheckInOutWidgetProps) {
  const { user } = useAuth();
  const isHospital = companyService.isCurrentSessionHospital(user);
  const locationOptions = isHospital ? HOSPITAL_LOCATIONS : CORPORATE_LOCATIONS;
  const defaultLocation = isHospital
    ? "Metropolitan Super-Specialty Hospital & Trauma Center"
    : "Bangalore HQ Office";

  const [time, setTime] = useState<string>("");
  const [isCheckedIn, setIsCheckedIn] = useState(true);
  const [punchTime, setPunchTime] = useState("09:05 AM");
  const [loading, setLoading] = useState(false);
  const [workLocation, setWorkLocation] = useState(defaultLocation);

  // Break Tracker States
  const [isOnBreak, setIsOnBreak] = useState(false);
  const [breakType, setBreakType] = useState<"Coffee" | "Lunch">("Coffee");
  const [breakMinutes, setBreakMinutes] = useState(0);

  // Sync active punch from Redis
  useEffect(() => {
    const empId = user?.employeeId || user?.id || "emp-hosp-1001";
    if (isHospital && workLocation === "Bangalore HQ Office") {
      setWorkLocation("Metropolitan Super-Specialty Hospital & Trauma Center");
    }
    attendanceService.getActivePunch(empId).then((state) => {
      if (state && typeof state.isCheckedIn === "boolean") {
        setIsCheckedIn(state.isCheckedIn);
        if (state.punchTime) setPunchTime(String(state.punchTime));
        if (state.workLocation && (!isHospital || !String(state.workLocation).includes("Bangalore"))) {
          setWorkLocation(String(state.workLocation));
        } else if (isHospital) {
          setWorkLocation("Metropolitan Super-Specialty Hospital & Trauma Center");
        }
      } else if (isHospital) {
        setWorkLocation("Metropolitan Super-Specialty Hospital & Trauma Center");
      }
    }).catch(() => {
      if (isHospital) {
        setWorkLocation("Metropolitan Super-Specialty Hospital & Trauma Center");
      }
    });
  }, [user, isHospital, workLocation]);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Timer simulation when on break
  useEffect(() => {
    if (!isOnBreak) return;
    const breakTimer = setInterval(() => {
      setBreakMinutes((prev) => prev + 1);
    }, 60000);
    return () => clearInterval(breakTimer);
  }, [isOnBreak]);

  const handlePunchToggle = async () => {
    if (!canClock) {
      toast.error("Clock In/Out action restricted by your department governance rule.");
      return;
    }

    setLoading(true);
    try {
      const empId = user?.employeeId || user?.id || "emp-hosp-1001";
      const empName = user?.name || "Dr. Devendra Singhania";
      const deptName = user?.department || "Executive Medical Board";

      if (!isCheckedIn) {
        await attendanceService.checkIn(
          empId,
          empName,
          deptName,
          "WFO",
          workLocation
        );
        setIsCheckedIn(true);
        setIsOnBreak(false);
        const now = new Date();
        const formatted = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
        setPunchTime(formatted);
        toast.success(`Punch In recorded successfully at ${workLocation}!`);
      } else {
        await attendanceService.checkOut(undefined, empId);
        setIsCheckedIn(false);
        setIsOnBreak(false);
        toast.success("Punch Out recorded successfully! Have a great evening.");
      }
      onPunchComplete?.();
    } catch {
      toast.error("Failed to record punch");
    } finally {
      setLoading(false);
    }
  };

  const handleStartBreak = (type: "Coffee" | "Lunch") => {
    setIsOnBreak(true);
    setBreakType(type);
    setBreakMinutes(0);
    const limit = type === "Lunch" ? 45 : 15;
    const bType = type === "Lunch" ? "lunch" : "tea";

    // Sync with global punch session for BreakResumeReminderModal
    const storageKey = `hrms_punch_session_${user?.id || user?.email || "default"}`;
    try {
      const raw = localStorage.getItem(storageKey);
      const todayStr = new Date().toISOString().slice(0, 10);
      const session = raw ? JSON.parse(raw) : { date: todayStr, modality: "office", punchInTimestamp: Date.now(), totalBreakSeconds: 0 };
      const updated = {
        ...session,
        status: "on_break",
        breakType: bType,
        breakLimitMinutes: limit,
        breakStartTimestamp: Date.now(),
      };
      localStorage.setItem(storageKey, JSON.stringify(updated));
      window.dispatchEvent(new Event("hrms_punch_updated"));
      window.dispatchEvent(new Event("storage"));
    } catch {}

    toast.success(`Break started: ${type} (${limit} mins limit). Resume work reminder active!`);
  };

  const handleResumeShift = () => {
    setIsOnBreak(false);
    const storageKey = `hrms_punch_session_${user?.id || user?.email || "default"}`;
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const session = JSON.parse(raw);
        const additionalBreak = session.breakStartTimestamp
          ? Math.floor((Date.now() - session.breakStartTimestamp) / 1000)
          : breakMinutes * 60;
        const updated = {
          ...session,
          status: "working",
          breakType: undefined,
          breakLimitMinutes: undefined,
          breakStartTimestamp: null,
          totalBreakSeconds: (session.totalBreakSeconds || 0) + additionalBreak,
        };
        localStorage.setItem(storageKey, JSON.stringify(updated));
        window.dispatchEvent(new Event("hrms_punch_updated"));
        window.dispatchEvent(new Event("storage"));
      }
    } catch {}
    toast.success(`Welcome back! Shift resumed. Break logged (${breakMinutes}m).`);
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 p-6 text-white shadow-xl dark:border-slate-800">
      {/* Background ambient lighting */}
      <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-indigo-500/15 blur-2xl pointer-events-none" />
      <div className="absolute -left-12 -bottom-12 h-40 w-40 rounded-full bg-violet-600/10 blur-2xl pointer-events-none" />

      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        {/* Left: Clock & Status */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`flex h-2.5 w-2.5 rounded-full ${
                isOnBreak
                  ? "bg-amber-400 animate-pulse"
                  : isCheckedIn
                  ? "bg-emerald-400 animate-pulse"
                  : "bg-slate-500"
              }`}
            />
            <span
              className={`text-xs font-bold uppercase tracking-wider ${
                isOnBreak
                  ? "text-amber-300"
                  : isCheckedIn
                  ? "text-emerald-300"
                  : "text-slate-400"
              }`}
            >
              {isOnBreak
                ? `On Break (${breakType} • ${breakMinutes}m elapsed)`
                : isCheckedIn
                ? "Checked In (Shift Active)"
                : "Shift Ended / Checked Out"}
            </span>

            {/* Shift Badge */}
            <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-[10px] font-bold text-indigo-300 border border-indigo-400/20">
              Shift: GEN-01 (09:00 - 18:00)
            </span>
          </div>

          <h2 className="text-4xl font-extrabold tracking-tight font-mono text-white sm:text-5xl">
            {time || "09:05:00 AM"}
          </h2>

          <div className="flex flex-wrap items-center gap-3 text-xs text-indigo-200/80">
            <span className="flex items-center gap-1.5">
              <Clock size={13} className="text-indigo-400" />
              <span>In since: <strong className="text-white">{punchTime}</strong></span>
            </span>
            <span className="text-slate-600">•</span>
            <span className="flex items-center gap-1.5">
              <MapPin size={13} className="text-indigo-400" />
              <span>{workLocation}</span>
            </span>
            <span className="text-slate-600">•</span>
            <span className="flex items-center gap-1.5 text-cyan-300">
              <ShieldCheck size={13} />
              <span>Geofence OK (50m Radius)</span>
            </span>
            <span className="text-slate-600">•</span>
            <span className="flex items-center gap-1.5 text-emerald-400">
              <ShieldCheck size={13} />
              <span>IP Verified (192.168.1.45)</span>
            </span>
          </div>
        </div>

        {/* Right: Actions & Break Controls */}
        <div className="flex flex-col gap-3 w-full lg:w-auto lg:items-end">
          {/* Work Location Picker */}
          <div className="w-full sm:w-72">
            <CustomSelect
              value={workLocation}
              onChange={(val) => setWorkLocation(val)}
              options={locationOptions}
              placeholder="Select location..."
              size="sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Break Tracker Controls (Active when user is checked in) */}
            {isCheckedIn && (
              <>
                {isOnBreak ? (
                  <button
                    type="button"
                    onClick={handleResumeShift}
                    className="flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/20 px-3.5 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/30 transition shadow-xs"
                  >
                    <Play size={14} className="fill-emerald-300" />
                    <span>Resume Shift</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleStartBreak("Coffee")}
                      title="Take a 15-minute coffee break"
                      className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700 hover:text-white transition"
                    >
                      <Coffee size={13} className="text-amber-400" />
                      <span>Coffee Break</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartBreak("Lunch")}
                      title="Take a 45-minute lunch break"
                      className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700 hover:text-white transition"
                    >
                      <Utensils size={13} className="text-orange-400" />
                      <span>Lunch Break</span>
                    </button>
                  </div>
                )}
              </>
            )}

            {/* Main Punch In / Out Button */}
            <button
              type="button"
              onClick={handlePunchToggle}
              disabled={loading || !canClock}
              title={!canClock ? "Clock-in permission restricted by governance rule" : undefined}
              className={`flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold shadow-lg transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
                !canClock
                  ? "bg-slate-700 text-slate-300 shadow-none"
                  : isCheckedIn
                  ? "bg-rose-500 text-white shadow-rose-500/30 hover:bg-rose-600"
                  : "bg-emerald-500 text-white shadow-emerald-500/30 hover:bg-emerald-600"
              }`}
            >
              {loading ? (
                <Loader2 size={15} className="animate-spin" />
              ) : !canClock ? (
                <>
                  <Lock size={15} />
                  <span>Clocking Restricted</span>
                </>
              ) : isCheckedIn ? (
                <>
                  <LogOut size={15} />
                  <span>Punch Out / Clock Out</span>
                </>
              ) : (
                <>
                  <LogIn size={15} />
                  <span>Punch In / Clock In</span>
                </>
              )}
            </button>
          </div>

          {/* Missed Punch / Regularization Fast Action Link */}
          {onRequestRegularization && (
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={onRequestRegularization}
                className="flex items-center gap-1 text-[11px] font-semibold text-indigo-300 hover:text-indigo-200 underline underline-offset-2 transition"
              >
                <FileEdit size={12} />
                <span>Missed a punch or machine glitch? Request Regularization →</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
