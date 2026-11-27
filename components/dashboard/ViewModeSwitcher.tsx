"use client";

import React from "react";
import { LayoutDashboard, UserCheck, Shield, Sparkles } from "lucide-react";

export type DashboardViewMode = "executive" | "self_service";

interface ViewModeSwitcherProps {
  mode: DashboardViewMode;
  onChangeMode: (mode: DashboardViewMode) => void;
  userRole?: string;
  canAccessExecutiveView?: boolean;
}

export function ViewModeSwitcher({
  mode,
  onChangeMode,
  userRole = "employee",
  canAccessExecutiveView = true,
}: ViewModeSwitcherProps) {
  if (!canAccessExecutiveView) return null;

  return (
    <div className="flex items-center gap-1.5 rounded-2xl border border-slate-200/90 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-900/80 shadow-2xs">
      <button
        type="button"
        onClick={() => onChangeMode("executive")}
        className={`flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-bold transition active:scale-95 cursor-pointer ${
          mode === "executive"
            ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
            : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
        }`}
      >
        <LayoutDashboard size={14} className={mode === "executive" ? "text-indigo-600 dark:text-indigo-400" : ""} />
        <span>Executive Command</span>
        <span className="hidden sm:inline-block rounded-md bg-indigo-50 px-1.5 py-0.2 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300">
          Org Wide
        </span>
      </button>

      <button
        type="button"
        onClick={() => onChangeMode("self_service")}
        className={`flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-bold transition active:scale-95 cursor-pointer ${
          mode === "self_service"
            ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
            : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
        }`}
      >
        <UserCheck size={14} className={mode === "self_service" ? "text-emerald-600 dark:text-emerald-400" : ""} />
        <span>My Workspace</span>
        <span className="hidden sm:inline-block rounded-md bg-emerald-50 px-1.5 py-0.2 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300">
          My Day
        </span>
      </button>
    </div>
  );
}
