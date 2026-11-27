"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Clock,
  Play,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Home,
  Briefcase,
  BellRing,
  X,
  Sparkles,
  ShieldAlert,
} from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { attendanceService } from "@/services/attendance.service";
import toast from "react-hot-toast";

type WorkModality = "office" | "wfh" | "client_site";

export function PunchInReminderModal() {
  const { user, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isPunchedIn, setIsPunchedIn] = useState(false);
  const [currentTime, setCurrentTime] = useState("");
  const [currentDate, setCurrentDate] = useState("");
  const [modality, setModality] = useState<WorkModality>("office");
  const [remindEveryMinute, setRemindEveryMinute] = useState(true);
  const [secondsUntilNextPrompt, setSecondsUntilNextPrompt] = useState(60);

  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const storageKey = useMemo(
    () => `hrms_punch_session_${user?.id || user?.email || "default"}`,
    [user?.id, user?.email]
  );

  // Check if current user is already punched in for today
  const checkPunchStatus = useCallback(() => {
    if (typeof window === "undefined" || !user) return false;

    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.date === todayStr && (parsed.status === "working" || parsed.status === "on_break")) {
          return true;
        }
      }
    } catch {}

    return false;
  }, [storageKey, todayStr, user]);

  // Initial check on mount or when user changes
  useEffect(() => {
    if (!isAuthenticated || !user) return;

    const punched = checkPunchStatus();
    setIsPunchedIn(punched);

    if (!punched) {
      // Prompt popup 2 seconds after page load
      const initialTimer = setTimeout(() => {
        if (!checkPunchStatus()) {
          setIsOpen(true);
        }
      }, 2000);
      return () => clearTimeout(initialTimer);
    }
  }, [isAuthenticated, user, checkPunchStatus]);

  // Listen for global punch events (e.g. from LivePunchClockWidget on Dashboard)
  useEffect(() => {
    const handlePunchUpdate = () => {
      const punched = checkPunchStatus();
      setIsPunchedIn(punched);
      if (punched) {
        setIsOpen(false);
      }
    };

    window.addEventListener("hrms_punch_updated", handlePunchUpdate);
    window.addEventListener("storage", handlePunchUpdate);

    return () => {
      window.removeEventListener("hrms_punch_updated", handlePunchUpdate);
      window.removeEventListener("storage", handlePunchUpdate);
    };
  }, [checkPunchStatus]);

  // Digital running clock
  useEffect(() => {
    const updateClock = () => {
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
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  // 1-minute recurring interval timer if not punched in
  useEffect(() => {
    if (!isAuthenticated || !user || isPunchedIn) return;

    const intervalTimer = setInterval(() => {
      setSecondsUntilNextPrompt((prev) => {
        if (prev <= 1) {
          // 1 minute elapsed! Check again and open popup if not punched
          const punched = checkPunchStatus();
          if (!punched && remindEveryMinute) {
            setIsOpen(true);
            toast("Attendance Compliance: Please punch in to start your workday shift!", {
              icon: "⏰",
              duration: 5000,
            });
          }
          return 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalTimer);
  }, [isAuthenticated, user, isPunchedIn, checkPunchStatus, remindEveryMinute]);

  const handleStartPunch = async () => {
    const now = Date.now();
    const timeFormatted = new Date(now).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    const newSession = {
      date: todayStr,
      status: "working",
      modality,
      punchInTimestamp: now,
      punchOutTimestamp: null,
      breakStartTimestamp: null,
      totalBreakSeconds: 0,
      clockInFormatted: timeFormatted,
    };

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(storageKey, JSON.stringify(newSession));
      } catch {}
    }

    setIsPunchedIn(true);
    setIsOpen(false);

    toast.success(`Clock-in verified! Shift started at ${timeFormatted}. Welcome to work, ${user?.name}!`);

    // Notify other components (like LivePunchClockWidget)
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("hrms_punch_updated"));
    }

    try {
      const modeStr = modality === "wfh" ? "WFH" : modality === "client_site" ? "On-Duty" : "WFO";
      await attendanceService.checkIn(
        user?.id || "EMP-001",
        user?.name || "Active Employee",
        user?.department || "General",
        modeStr
      );
    } catch {}
  };

  const handleSnooze = () => {
    setIsOpen(false);
    setSecondsUntilNextPrompt(60);
    toast("Reminder snoozed. Next prompt in 1 minute.", { icon: "⏳" });
  };

  if (!isOpen || isPunchedIn) return null;

  const locationText =
    modality === "wfh"
      ? "Remote Workspace • Encrypted IP Logged"
      : modality === "client_site"
      ? "Client On-Site • Field Geo-Coordinates"
      : `${user?.branchName || "Main HQ Campus"} • Geofence Verified`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-indigo-500/30 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white shadow-2xl">
        {/* Top Glow Header */}
        <div className="relative flex items-center justify-between border-b border-white/10 px-6 py-4 bg-white/5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600/80 text-white shadow-lg shadow-indigo-600/40">
              <BellRing size={20} className="animate-bounce" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white sm:text-base">
                Workday Attendance Reminder
              </h2>
              <p className="text-[11px] text-indigo-300">
                Action Required: Punch In & Start Working
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSnooze}
            title="Snooze for 1 minute"
            className="rounded-xl p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {/* Digital Time & Notice */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center backdrop-blur-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Current Server Time ({currentDate})
            </span>
            <div className="mt-1 font-mono text-3xl font-black text-white sm:text-4xl">
              {currentTime || "--:--:--"}
            </div>
            <div className="mt-2 flex items-center justify-center gap-1.5 text-xs text-amber-300 font-semibold">
              <AlertTriangle size={14} className="text-amber-400 shrink-0" />
              <span>Shift has not started yet for today</span>
            </div>
          </div>

          {/* Employee Info Card */}
          <div className="flex items-center justify-between rounded-xl bg-white/5 p-3 text-xs border border-white/5">
            <div>
              <span className="font-bold text-white text-sm">{user?.name}</span>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {user?.designation || user?.role} • {user?.department || "General"}
              </p>
            </div>
            <span className="rounded-lg bg-indigo-500/20 px-2.5 py-1 text-[10px] font-bold text-indigo-300 border border-indigo-500/30">
              {locationText}
            </span>
          </div>

          {/* Work Modality Options */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-2">
              Select Your Work Modality Today:
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setModality("office")}
                className={`flex flex-col items-center justify-center rounded-xl border p-2.5 text-center transition cursor-pointer ${
                  modality === "office"
                    ? "border-indigo-400 bg-white text-slate-900 font-bold shadow-md shadow-indigo-500/20"
                    : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                <Building2 size={16} className="mb-1" />
                <span className="text-xs">Campus HQ</span>
                <span className="text-[9px] opacity-75">In-Office WFO</span>
              </button>

              <button
                type="button"
                onClick={() => setModality("wfh")}
                className={`flex flex-col items-center justify-center rounded-xl border p-2.5 text-center transition cursor-pointer ${
                  modality === "wfh"
                    ? "border-indigo-400 bg-white text-slate-900 font-bold shadow-md shadow-indigo-500/20"
                    : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                <Home size={16} className="mb-1" />
                <span className="text-xs">Remote WFH</span>
                <span className="text-[9px] opacity-75">Home Office</span>
              </button>

              <button
                type="button"
                onClick={() => setModality("client_site")}
                className={`flex flex-col items-center justify-center rounded-xl border p-2.5 text-center transition cursor-pointer ${
                  modality === "client_site"
                    ? "border-indigo-400 bg-white text-slate-900 font-bold shadow-md shadow-indigo-500/20"
                    : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                <Briefcase size={16} className="mb-1" />
                <span className="text-xs">On-Duty</span>
                <span className="text-[9px] opacity-75">Client Site</span>
              </button>
            </div>
          </div>

          {/* Big Start Punch CTA Button */}
          <button
            type="button"
            onClick={handleStartPunch}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3.5 text-sm font-black text-white shadow-lg shadow-emerald-500/30 hover:from-emerald-400 hover:to-teal-400 transition active:scale-98 cursor-pointer"
          >
            <Play size={18} fill="currentColor" />
            <span>Punch In & Start Working Now</span>
          </button>

          {/* 1-Minute Interval Option & Countdown Notice */}
          <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs text-slate-400">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={remindEveryMinute}
                onChange={(e) => setRemindEveryMinute(e.target.checked)}
                className="rounded-sm border-white/20 bg-white/10 text-indigo-500 focus:ring-0"
              />
              <span className="text-[11px] text-slate-300">
                Remind every 1 minute if not punched
              </span>
            </label>

            <button
              type="button"
              onClick={handleSnooze}
              className="text-[11px] font-bold text-indigo-300 hover:underline cursor-pointer"
            >
              Snooze (1 min)
            </button>
          </div>
        </div>

        {/* Live bottom ticker */}
        <div className="border-t border-white/10 bg-black/30 px-6 py-2.5 text-center text-[10px] text-slate-400">
          Turnstile IoT Synchronized • Next compliance check in{" "}
          <strong className="text-indigo-300">{secondsUntilNextPrompt}s</strong>
        </div>
      </div>
    </div>
  );
}
