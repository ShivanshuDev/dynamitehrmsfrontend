"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Coffee,
  Utensils,
  Clock,
  Play,
  BellRing,
  AlertTriangle,
  X,
  Timer,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import toast from "react-hot-toast";

interface StoredPunchSession {
  date: string;
  status: "clocked_out" | "working" | "on_break";
  modality: "office" | "wfh" | "client_site";
  punchInTimestamp: number | null;
  punchOutTimestamp: number | null;
  breakType?: "tea" | "lunch";
  breakLimitMinutes?: number;
  breakStartTimestamp: number | null;
  totalBreakSeconds: number;
  clockInFormatted: string;
  recordId?: string;
}

export function BreakResumeReminderModal() {
  const { user, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [breakType, setBreakType] = useState<"tea" | "lunch">("tea");
  const [breakElapsedSeconds, setBreakElapsedSeconds] = useState(0);
  const [limitMinutes, setLimitMinutes] = useState(15);
  const [snoozeUntilTimestamp, setSnoozeUntilTimestamp] = useState<number | null>(null);

  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const storageKey = useMemo(
    () => `hrms_punch_session_${user?.id || user?.email || "default"}`,
    [user?.id, user?.email]
  );

  // Play subtle audible notification chime using Web Audio API
  const playAlertChime = useCallback(() => {
    try {
      if (typeof window === "undefined") return;
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15); // A5

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch {}
  }, []);

  // Monitor break timer every second
  useEffect(() => {
    if (!isAuthenticated || !user) return;

    const checkBreakTimer = () => {
      try {
        const raw = localStorage.getItem(storageKey);
        if (!raw) {
          if (isOpen) setIsOpen(false);
          return;
        }

        const session: StoredPunchSession = JSON.parse(raw);

        // Only active if user is currently on break for today
        if (session.date === todayStr && session.status === "on_break" && session.breakStartTimestamp) {
          const elapsed = Math.floor((Date.now() - session.breakStartTimestamp) / 1000);
          setBreakElapsedSeconds(elapsed);

          const type: "tea" | "lunch" = session.breakType === "lunch" ? "lunch" : "tea";
          const limit = session.breakLimitMinutes || (type === "lunch" ? 45 : 15);
          setBreakType(type);
          setLimitMinutes(limit);

          const limitSec = limit * 60;

          // Check if snoozed
          if (snoozeUntilTimestamp && Date.now() < snoozeUntilTimestamp) {
            return;
          }

          // Check if limit reached or exceeded
          if (elapsed >= limitSec) {
            if (!isOpen) {
              setIsOpen(true);
              playAlertChime();
            }
          }
        } else {
          // If no longer on break, ensure modal is closed
          if (isOpen) setIsOpen(false);
        }
      } catch {}
    };

    checkBreakTimer();
    const interval = setInterval(checkBreakTimer, 1000);
    return () => clearInterval(interval);
  }, [isAuthenticated, user, storageKey, todayStr, isOpen, snoozeUntilTimestamp, playAlertChime]);

  // Handle Resume Work action
  const handleResumeWork = () => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const session: StoredPunchSession = JSON.parse(raw);
        const now = Date.now();
        const additionalBreak = session.breakStartTimestamp
          ? Math.floor((now - session.breakStartTimestamp) / 1000)
          : 0;

        const updated: StoredPunchSession = {
          ...session,
          status: "working",
          breakStartTimestamp: null,
          breakType: undefined,
          breakLimitMinutes: undefined,
          totalBreakSeconds: (session.totalBreakSeconds || 0) + additionalBreak,
        };

        localStorage.setItem(storageKey, JSON.stringify(updated));
        window.dispatchEvent(new Event("hrms_punch_updated"));
        window.dispatchEvent(new Event("storage"));
      }

      setIsOpen(false);
      setSnoozeUntilTimestamp(null);
      toast.success(
        `Break ended! Shift timer resumed. Logged ${Math.round(breakElapsedSeconds / 60)} minutes break time.`,
        { icon: "💼" }
      );
    } catch {
      toast.error("Failed to resume shift timer");
    }
  };

  // Handle Snooze action (reminds again in 5 minutes)
  const handleSnooze = () => {
    const snoozeDurationMs = 5 * 60 * 1000; // 5 minutes
    setSnoozeUntilTimestamp(Date.now() + snoozeDurationMs);
    setIsOpen(false);
    toast("Reminder snoozed for 5 minutes. Please wrap up and resume work soon! ☕", {
      icon: "⏰",
    });
  };

  if (!isOpen) return null;

  const limitSeconds = limitMinutes * 60;
  const isOverdue = breakElapsedSeconds > limitSeconds;
  const overdueSeconds = Math.max(0, breakElapsedSeconds - limitSeconds);

  const formatMinsSecs = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}m ${s.toString().padStart(2, "0")}s`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Non-dismissible Backdrop Overlay (Strict policy: outside clicks do NOT dismiss) */}
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md transition-opacity" />

      {/* Modal Dialog Card */}
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Ambient Top Glow */}
        <div
          className={`absolute -top-24 left-1/2 h-44 w-72 -translate-x-1/2 rounded-full blur-3xl pointer-events-none ${
            breakType === "lunch" ? "bg-amber-500/20" : "bg-indigo-500/20"
          }`}
        />

        {/* Header with Close X (Explicit Dismissal) */}
        <div className="flex items-start justify-between relative z-10">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                breakType === "lunch"
                  ? "bg-amber-100 text-amber-600 dark:bg-amber-950/80 dark:text-amber-400"
                  : "bg-indigo-100 text-indigo-600 dark:bg-indigo-950/80 dark:text-indigo-400"
              }`}
            >
              {breakType === "lunch" ? <Utensils size={24} /> : <Coffee size={24} />}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                    breakType === "lunch"
                      ? "bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20"
                      : "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20"
                  }`}
                >
                  {breakType === "lunch" ? "🍱 Lunch Break Limit" : "☕ Tea Break Limit"}
                </span>
                <span className="flex h-2 w-2 rounded-full bg-rose-500 animate-ping" />
              </div>
              <h3 className="mt-1 text-base font-black text-slate-900 dark:text-white">
                Break Time Limit Reached ({limitMinutes}m)
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
            title="Dismiss notification"
          >
            <X size={18} />
          </button>
        </div>

        {/* Break Elapsed Duration Box */}
        <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/50">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
              <Timer size={14} className="text-slate-400" />
              <span>Break Duration Elapsed</span>
            </span>
            <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">
              {formatMinsSecs(breakElapsedSeconds)}
            </span>
          </div>

          {/* Progress bar visual */}
          <div className="mt-2.5 h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isOverdue
                  ? "bg-gradient-to-r from-amber-500 to-rose-500"
                  : "bg-indigo-600"
              }`}
              style={{ width: "100%" }}
            />
          </div>

          <div className="mt-2.5 flex items-center justify-between text-[11px] font-mono">
            <span className="text-slate-500 dark:text-slate-400">
              Allocated Limit: {limitMinutes} min
            </span>
            {isOverdue && (
              <span className="font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                <AlertTriangle size={12} />
                <span>Over-break: +{formatMinsSecs(overdueSeconds)}</span>
              </span>
            )}
          </div>
        </div>

        {/* Descriptive message */}
        <p className="mt-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          Your scheduled <strong className="text-slate-900 dark:text-white">{limitMinutes}-minute {breakType === "lunch" ? "lunch recess" : "tea break"}</strong> has elapsed. Please resume your active working shift so your work hours, task milestones, and overtime ledger continue tracking accurately.
        </p>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={handleResumeWork}
            className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-600/25 hover:from-emerald-500 hover:to-teal-500 transition active:scale-95 cursor-pointer"
          >
            <Play size={14} fill="currentColor" />
            <span>Resume Work Now</span>
          </button>

          <button
            type="button"
            onClick={handleSnooze}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
          >
            <Clock size={14} />
            <span>Snooze (5m)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
