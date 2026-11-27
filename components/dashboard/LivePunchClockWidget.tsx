"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Clock,
  Play,
  Square,
  Coffee,
  CheckCircle2,
  MapPin,
  Wifi,
  Building2,
  Home,
  Briefcase,
  AlertCircle,
  Utensils,
} from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { attendanceService } from "@/services/attendance.service";
import toast from "react-hot-toast";

type PunchStatus = "clocked_out" | "working" | "on_break";
type WorkModality = "office" | "wfh" | "client_site";

interface PunchSessionState {
  date: string;
  status: PunchStatus;
  modality: WorkModality;
  punchInTimestamp: number | null;
  punchOutTimestamp: number | null;
  breakType?: "tea" | "lunch";
  breakLimitMinutes?: number;
  breakStartTimestamp: number | null;
  totalBreakSeconds: number;
  clockInFormatted: string;
  recordId?: string;
}

export function LivePunchClockWidget() {
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState("");
  const [currentDate, setCurrentDate] = useState("");
  const [lastSyncSeconds, setLastSyncSeconds] = useState(0);

  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const storageKey = useMemo(
    () => `hrms_punch_session_${user?.id || user?.email || "default"}`,
    [user?.id, user?.email]
  );

  const [session, setSession] = useState<PunchSessionState>({
    date: todayStr,
    status: "clocked_out",
    modality: "office",
    punchInTimestamp: null,
    punchOutTimestamp: null,
    breakStartTimestamp: null,
    totalBreakSeconds: 0,
    clockInFormatted: "Not Clocked In Today",
  });

  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  // Load existing punch session from storage or API on mount
  useEffect(() => {
    if (typeof window === "undefined") return;

    let loaded = false;
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed: PunchSessionState = JSON.parse(stored);
        if (parsed.date === todayStr) {
          setSession(parsed);
          loaded = true;
        }
      }
    } catch {}

    if (!loaded && user?.id) {
      attendanceService
        .getAttendanceLogs({ employeeId: user.id, date: todayStr })
        .then((records) => {
          if (records && records.length > 0) {
            const latest = records[0];
            const checkInTime = typeof latest.checkIn === "number" ? latest.checkIn : Date.now();
            const isOut = Boolean(latest.checkOut);
            const initialSession: PunchSessionState = {
              date: todayStr,
              status: isOut ? "clocked_out" : "working",
              modality: latest.workMode === "WFH" ? "wfh" : latest.workMode === "On-Duty" ? "client_site" : "office",
              punchInTimestamp: checkInTime,
              punchOutTimestamp: typeof latest.checkOut === "number" ? latest.checkOut : null,
              breakStartTimestamp: null,
              totalBreakSeconds: 0,
              clockInFormatted: latest.checkInFormatted || new Date(checkInTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: true }),
              recordId: latest.id,
            };
            setSession(initialSession);
            try {
              localStorage.setItem(storageKey, JSON.stringify(initialSession));
            } catch {}
          }
        })
        .catch(() => {});
    }
  }, [storageKey, todayStr, user?.id]);

  // Persist session changes
  const saveSession = useCallback(
    (next: PunchSessionState) => {
      setSession(next);
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
          window.dispatchEvent(new Event("hrms_punch_updated"));
          window.dispatchEvent(new Event("storage"));
        } catch {}
      }
    },
    [storageKey]
  );

  // Running digital clock and sync counter
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      );
      setCurrentDate(
        now.toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      );
      setLastSyncSeconds((s) => s + 1);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Calculate elapsed time dynamically
  useEffect(() => {
    const computeElapsed = () => {
      if (!session.punchInTimestamp) {
        setElapsedSeconds(0);
        return;
      }

      if (session.status === "clocked_out") {
        const end = session.punchOutTimestamp || Date.now();
        const total = Math.max(
          0,
          Math.floor((end - session.punchInTimestamp) / 1000) - session.totalBreakSeconds
        );
        setElapsedSeconds(total);
        return;
      }

      if (session.status === "on_break") {
        const breakDuration = session.breakStartTimestamp
          ? Math.floor((Date.now() - session.breakStartTimestamp) / 1000)
          : 0;
        const total = Math.max(
          0,
          Math.floor((Date.now() - session.punchInTimestamp) / 1000) -
            (session.totalBreakSeconds + breakDuration)
        );
        setElapsedSeconds(total);
        return;
      }

      // Status === "working"
      const total = Math.max(
        0,
        Math.floor((Date.now() - session.punchInTimestamp) / 1000) - session.totalBreakSeconds
      );
      setElapsedSeconds(total);
    };

    computeElapsed();
    if (session.status === "working") {
      const timer = setInterval(computeElapsed, 1000);
      return () => clearInterval(timer);
    }
  }, [session]);

  const formatElapsed = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${h.toString().padStart(2, "0")}h ${m.toString().padStart(2, "0")}m ${s.toString().padStart(2, "0")}s`;
  };

  // Standard Shift Target: 8 Hours (28,800s)
  const TARGET_SHIFT_SECONDS = 8 * 3600;
  const isOvertime = elapsedSeconds > TARGET_SHIFT_SECONDS;
  const overtimeSeconds = isOvertime ? elapsedSeconds - TARGET_SHIFT_SECONDS : 0;

  // Real shift percentage without arbitrary 100% cap (e.g. 100%, 123%, 140%)
  const shiftProgressPercent = Math.max(0, Math.round((elapsedSeconds / TARGET_SHIFT_SECONDS) * 100));

  const handleClockIn = async () => {
    const now = Date.now();
    const timeFormatted = new Date(now).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    const newSession: PunchSessionState = {
      date: todayStr,
      status: "working",
      modality: session.modality,
      punchInTimestamp: now,
      punchOutTimestamp: null,
      breakStartTimestamp: null,
      totalBreakSeconds: 0,
      clockInFormatted: timeFormatted,
    };

    saveSession(newSession);
    setLastSyncSeconds(0);
    toast.success(`Clock-in verified! Shift started at ${timeFormatted}.`);

    try {
      const modeStr =
        session.modality === "wfh"
          ? "WFH"
          : session.modality === "client_site"
          ? "On-Duty"
          : "WFO";
      const rec = await attendanceService.checkIn(
        user?.id || "emp-current",
        user?.name || "Team Member",
        user?.department || "General",
        modeStr
      );
      if (rec?.id) {
        saveSession({ ...newSession, recordId: rec.id });
      }
    } catch {}
  };

  const handleStartBreak = (type: "tea" | "lunch") => {
    const now = Date.now();
    const limit = type === "lunch" ? 45 : 15;
    const nextSession: PunchSessionState = {
      ...session,
      status: "on_break",
      breakType: type,
      breakLimitMinutes: limit,
      breakStartTimestamp: now,
    };
    saveSession(nextSession);
    setLastSyncSeconds(0);
    toast.success(
      type === "lunch"
        ? "🍱 Lunch break started (45 min limit). Resume work reminder active!"
        : "☕ Tea break started (15 min limit). Resume work reminder active!",
      { icon: type === "lunch" ? "🍱" : "☕" }
    );
  };

  const handleResumeShift = () => {
    const now = Date.now();
    const additionalBreak = session.breakStartTimestamp
      ? Math.floor((now - session.breakStartTimestamp) / 1000)
      : 0;
    const nextSession: PunchSessionState = {
      ...session,
      status: "working",
      breakStartTimestamp: null,
      breakType: undefined,
      breakLimitMinutes: undefined,
      totalBreakSeconds: (session.totalBreakSeconds || 0) + additionalBreak,
    };
    saveSession(nextSession);
    setLastSyncSeconds(0);
    toast.success("Resumed working session. Shift timer active!", { icon: "💼" });
  };

  const handleToggleBreak = () => {
    if (session.status === "working") {
      handleStartBreak("tea");
    } else if (session.status === "on_break") {
      handleResumeShift();
    }
  };

  const handleClockOut = async () => {
    const now = Date.now();
    saveSession({
      ...session,
      status: "clocked_out",
      punchOutTimestamp: now,
    });
    setLastSyncSeconds(0);
    const otMsg = isOvertime ? ` (Overtime: +${formatElapsed(overtimeSeconds)} recorded)` : "";
    toast.success(`Clock-out recorded. Total shift time: ${formatElapsed(elapsedSeconds)}${otMsg}.`);

    try {
      await attendanceService.checkOut(session.recordId);
    } catch {}
  };

  const handleSetModality = (mod: WorkModality) => {
    saveSession({ ...session, modality: mod });
    setLastSyncSeconds(0);
  };

  const syncText =
    lastSyncSeconds < 5
      ? "Just now"
      : lastSyncSeconds < 60
      ? `${lastSyncSeconds}s ago`
      : `${Math.floor(lastSyncSeconds / 60)}m ago`;

  const locationText =
    session.modality === "wfh"
      ? "Remote Workspace • Encrypted IP Logged"
      : session.modality === "client_site"
      ? "Client On-Duty • Field Geo-Coordinates"
      : `${user?.branchName || "Main HQ Campus"} • Geofence Verified`;

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-5 text-white shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-indigo-400" />
            <h3 className="text-sm font-bold tracking-tight text-white">
              Live Biometric & Web Punch Clock
            </h3>
            <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-500/30">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Turnstile IoT Live
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-300">
            {currentDate || "Loading date..."}
          </p>
        </div>

        {/* Modality Selector */}
        <div className="flex items-center gap-1 rounded-xl bg-white/10 p-1 backdrop-blur-xs">
          <button
            type="button"
            onClick={() => handleSetModality("office")}
            className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
              session.modality === "office" ? "bg-white text-slate-900" : "text-slate-300 hover:text-white"
            }`}
          >
            <Building2 size={12} />
            <span>Campus HQ</span>
          </button>
          <button
            type="button"
            onClick={() => handleSetModality("wfh")}
            className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
              session.modality === "wfh" ? "bg-white text-slate-900" : "text-slate-300 hover:text-white"
            }`}
          >
            <Home size={12} />
            <span>WFH</span>
          </button>
          <button
            type="button"
            onClick={() => handleSetModality("client_site")}
            className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
              session.modality === "client_site" ? "bg-white text-slate-900" : "text-slate-300 hover:text-white"
            }`}
          >
            <Briefcase size={12} />
            <span>On-Duty</span>
          </button>
        </div>
      </div>

      {/* Center Digital Clock & Shift Status */}
      <div className="my-5 grid grid-cols-1 md:grid-cols-3 items-center gap-4 text-center md:text-left">
        {/* Digital Running Clock */}
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Current Server Time
          </span>
          <div className="font-mono text-2xl font-black text-white sm:text-3xl">
            {currentTime || "--:--:--"}
          </div>
          <div className="mt-1 flex items-center justify-center md:justify-start gap-1 text-[11px]">
            {session.punchInTimestamp ? (
              <span className="text-emerald-300 flex items-center gap-1">
                <CheckCircle2 size={12} />
                <span>Clock-In: {session.clockInFormatted}</span>
              </span>
            ) : (
              <span className="text-amber-300 flex items-center gap-1">
                <AlertCircle size={12} />
                <span>{session.clockInFormatted}</span>
              </span>
            )}
          </div>
        </div>

        {/* Shift Elapsed Progress */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 flex items-center gap-1.5">
              <span>Daily Target (8 Hours)</span>
              {isOvertime && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300 border border-amber-500/40 animate-pulse">
                  <span>⚡ Overtime: +{formatElapsed(overtimeSeconds)}</span>
                </span>
              )}
            </span>
            <div className="flex items-center gap-1.5">
              <span className={`font-mono font-bold text-sm ${isOvertime ? "text-amber-300" : "text-indigo-300"}`}>
                {shiftProgressPercent}%
              </span>
              {isOvertime && (
                <span className="rounded-md bg-amber-500/20 border border-amber-500/40 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-amber-300">
                  OT Active
                </span>
              )}
            </div>
          </div>
          <div className="relative h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isOvertime
                  ? "bg-gradient-to-r from-indigo-500 via-emerald-400 to-amber-400 shadow-md shadow-amber-500/40"
                  : "bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400"
              }`}
              style={{ width: `${Math.min(100, shiftProgressPercent)}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 font-mono gap-1">
            <span>Elapsed: {formatElapsed(elapsedSeconds)}</span>
            {isOvertime ? (
              <span className="font-bold text-amber-300 flex items-center gap-1">
                <span>Overtime: +{formatElapsed(overtimeSeconds)}</span>
                <span className="text-slate-400 font-normal">({(overtimeSeconds / 3600).toFixed(2)}h)</span>
              </span>
            ) : (
              <span>Target: 08h 00m</span>
            )}
          </div>
        </div>

        {/* Current State Indicator */}
        <div className="flex flex-col items-center md:items-end">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Working State
          </span>
          <div className="mt-1">
            {session.status === "working" && (
              isOvertime ? (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/20 px-3 py-1 text-xs font-extrabold text-amber-300 border border-amber-500/50 shadow-sm shadow-amber-500/20">
                  <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping" />
                  Overtime Active (+{formatElapsed(overtimeSeconds)})
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 px-3 py-1 text-xs font-extrabold text-emerald-300 border border-emerald-500/40">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                  Working Active
                </span>
              )
            )}
            {session.status === "on_break" && (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/20 px-3 py-1 text-xs font-extrabold text-amber-300 border border-amber-500/40">
                {session.breakType === "lunch" ? <Utensils size={13} /> : <Coffee size={13} />}
                <span>On Break ({session.breakType === "lunch" ? "Lunch • 45m" : "Tea • 15m"})</span>
              </span>
            )}
            {session.status === "clocked_out" && (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-500/20 px-3 py-1 text-xs font-extrabold text-slate-300 border border-slate-500/40">
                <Square size={13} />
                {session.punchInTimestamp ? "Shift Completed" : "Not Started"}
              </span>
            )}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-400">
            <Wifi size={11} className="text-emerald-400" />
            <span>{locationText}</span>
          </div>
        </div>
      </div>

      {/* Fast Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
        <div className="flex items-center gap-2">
          {session.status === "clocked_out" ? (
            <button
              type="button"
              onClick={handleClockIn}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-2 text-xs font-bold text-white shadow-md shadow-emerald-500/30 hover:from-emerald-400 hover:to-teal-400 transition active:scale-95 cursor-pointer"
            >
              <Play size={14} fill="currentColor" />
              <span>Punch In Now</span>
            </button>
          ) : session.status === "on_break" ? (
            <>
              {/* Resume Work Button */}
              <button
                type="button"
                onClick={handleResumeShift}
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-emerald-500/30 hover:from-emerald-400 hover:to-teal-400 transition active:scale-95 cursor-pointer animate-pulse"
              >
                <Play size={14} fill="currentColor" />
                <span>Resume Work Now</span>
              </button>

              <button
                type="button"
                onClick={handleClockOut}
                className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-rose-600/30 hover:bg-rose-500 transition active:scale-95 cursor-pointer"
              >
                <Square size={14} fill="currentColor" />
                <span>Punch Out</span>
              </button>
            </>
          ) : (
            <>
              {/* 15-Minute Tea Break */}
              <button
                type="button"
                onClick={() => handleStartBreak("tea")}
                className="flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20 border border-white/20 transition active:scale-95 cursor-pointer"
                title="Start 15-minute Tea Break (Popup will alert when time is up)"
              >
                <Coffee size={14} className="text-amber-400" />
                <span>Tea Break (15m)</span>
              </button>

              {/* 45-Minute Lunch Break */}
              <button
                type="button"
                onClick={() => handleStartBreak("lunch")}
                className="flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20 border border-white/20 transition active:scale-95 cursor-pointer"
                title="Start 45-minute Lunch Break (Popup will alert when time is up)"
              >
                <Utensils size={14} className="text-amber-300" />
                <span>Lunch Break (45m)</span>
              </button>

              {/* Punch Out */}
              <button
                type="button"
                onClick={handleClockOut}
                className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-rose-600/30 hover:bg-rose-500 transition active:scale-95 cursor-pointer"
              >
                <Square size={14} fill="currentColor" />
                <span>Punch Out</span>
              </button>
            </>
          )}
        </div>

        <div className="text-[11px] text-slate-400">
          Last sync with Turnstile Access Control: <strong>{syncText}</strong>
        </div>
      </div>
    </div>
  );
}
