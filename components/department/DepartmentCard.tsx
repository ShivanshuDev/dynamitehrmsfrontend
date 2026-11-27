"use client";

import React from "react";
import Link from "next/link";
import { Department } from "@/types/department";
import { formatCurrency } from "@/lib/utils";
import {
  Building2,
  Users,
  MapPin,
  Pencil,
  Trash2,
  CreditCard,
  Eye,
  Percent,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { UserAvatar } from "@/components/common/UserAvatar";

interface DepartmentCardProps {
  department: Department;
  totalCompanyBudget?: number;
  onSelectDepartment?: (dept: Department) => void;
  onEdit: (dept: Department) => void;
  onDelete: (dept: Department) => void;
}

// Helper: Extract clean 2-4 letter monogram without vertical wrapping
export function getDepartmentMonogram(code?: string, name?: string): string {
  const rawCode = (code || "").trim();
  if (rawCode) {
    if (rawCode.includes("-")) {
      return rawCode.split("-")[0].slice(0, 4).toUpperCase();
    }
    if (rawCode.length <= 4) return rawCode.toUpperCase();
  }
  const rawName = (name || "").trim();
  const words = rawName.split(/[\s&/-]+/).filter(Boolean);
  if (words.length >= 2) {
    return words.map((w) => w[0]).join("").toUpperCase().slice(0, 3);
  }
  return rawName.slice(0, 3).toUpperCase() || "DEP";
}

// Helper: Department Code Theme Palette
function getDepartmentTheme(code: string) {
  const c = (code || "").toUpperCase();
  if (c.includes("ENG") || c.includes("TECH")) {
    return {
      badgeBg: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300 ring-indigo-500/30",
      topAccent: "from-indigo-600 via-blue-600 to-cyan-500",
      barGrad: "from-indigo-500 to-cyan-400",
      iconColor: "text-indigo-600 dark:text-indigo-400",
    };
  }
  if (c.includes("EXEC") || c.includes("BOARD")) {
    return {
      badgeBg: "bg-purple-50 text-purple-700 dark:bg-purple-950/80 dark:text-purple-300 ring-purple-500/30",
      topAccent: "from-purple-600 via-indigo-600 to-amber-500",
      barGrad: "from-purple-500 to-amber-400",
      iconColor: "text-purple-600 dark:text-purple-400",
    };
  }
  if (c.includes("DES") || c.includes("UX") || c.includes("UI")) {
    return {
      badgeBg: "bg-pink-50 text-pink-700 dark:bg-pink-950/80 dark:text-pink-300 ring-pink-500/30",
      topAccent: "from-pink-600 via-rose-500 to-indigo-500",
      barGrad: "from-pink-500 to-rose-400",
      iconColor: "text-pink-600 dark:text-pink-400",
    };
  }
  if (c.includes("FIN") || c.includes("ACC") || c.includes("PAY")) {
    return {
      badgeBg: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300 ring-emerald-500/30",
      topAccent: "from-emerald-600 via-teal-600 to-cyan-500",
      barGrad: "from-emerald-500 to-teal-400",
      iconColor: "text-emerald-600 dark:text-emerald-400",
    };
  }
  if (c.includes("MKT") || c.includes("GROW") || c.includes("SALES")) {
    return {
      badgeBg: "bg-amber-50 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300 ring-amber-500/30",
      topAccent: "from-amber-600 via-orange-500 to-yellow-500",
      barGrad: "from-amber-500 to-orange-400",
      iconColor: "text-amber-600 dark:text-amber-400",
    };
  }
  if (c.includes("HR") || c.includes("PEOP")) {
    return {
      badgeBg: "bg-rose-50 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300 ring-rose-500/30",
      topAccent: "from-rose-600 via-pink-600 to-red-500",
      barGrad: "from-rose-500 to-pink-400",
      iconColor: "text-rose-600 dark:text-rose-400",
    };
  }
  // Default Blue/Indigo
  return {
    badgeBg: "bg-blue-50 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300 ring-blue-500/30",
    topAccent: "from-blue-600 via-indigo-600 to-cyan-500",
    barGrad: "from-blue-500 to-cyan-400",
    iconColor: "text-blue-600 dark:text-blue-400",
  };
}

export function DepartmentCard({
  department,
  totalCompanyBudget = 0,
  onSelectDepartment,
  onEdit,
  onDelete,
}: DepartmentCardProps) {
  const theme = getDepartmentTheme(department.code);
  const budgetShare =
    totalCompanyBudget > 0
      ? (department.annualBudget / totalCompanyBudget) * 100
      : 0;

  const monogram = getDepartmentMonogram(department.code, department.name);

  const handleCardClick = (e: React.MouseEvent) => {
    // Only open dossier if not clicking on action buttons or links
    if ((e.target as HTMLElement).closest("button, a")) return;
    onSelectDepartment?.(department);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      if ((e.target as HTMLElement).closest("button, a")) return;
      e.preventDefault();
      onSelectDepartment?.(department);
    }
  };

  const hasHrPartner =
    department.hrPartnerName &&
    department.hrPartnerName.trim() !== "" &&
    department.hrPartnerName.toLowerCase() !== "unassigned";

  return (
    <div
      tabIndex={0}
      role="article"
      aria-label={`${department.name} department card. Click to view team roster and details.`}
      onClick={handleCardClick}
      onKeyDown={handleKeyDown}
      className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1.5 hover:shadow-xl hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
    >
      {/* Top Colorful Accent Line */}
      <div className={`absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r ${theme.topAccent}`} />

      <div>
        {/* Header Block */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {/* Monogram Badge (clean, non-wrapping) */}
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-mono text-xs font-black shadow-xs ring-1 uppercase ${theme.badgeBg}`}
              title={`Code: ${department.code}`}
            >
              {monogram}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
                  {department.name}
                </h3>
                {department.code && (
                  <span
                    className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 ring-1 ring-slate-200/80 dark:ring-slate-700/60 truncate max-w-[170px] shrink-0"
                    title={department.code}
                  >
                    {department.code}
                  </span>
                )}
              </div>
              <p className="flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
                <MapPin size={11} className="text-slate-400 shrink-0" />
                <span className="truncate max-w-[180px]">{department.location || "Bangalore HQ"}</span>
              </p>
            </div>
          </div>

          {/* Top Mini Actions */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(department);
              }}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400 transition"
              title="Edit Department"
              aria-label={`Edit ${department.name}`}
            >
              <Pencil size={14} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(department);
              }}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 transition"
              title="Delete Department"
              aria-label={`Delete ${department.name}`}
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>

        {/* Description */}
        <p className="mt-3.5 text-xs leading-relaxed text-slate-500 line-clamp-2 min-h-[2.5rem] dark:text-slate-400">
          {department.description || "Operational unit delivering corporate milestones, product roadmaps, and business solutions."}
        </p>

        {/* Key Metrics Grid (Pluralized Correctly) */}
        <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-slate-50/90 p-3.5 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/60">
          <div>
            <span className="flex items-center gap-1 text-[11px] font-medium text-slate-400">
              <Users size={12} className={theme.iconColor} />
              <span>Headcount</span>
            </span>
            <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
              {department.employeeCount} {department.employeeCount === 1 ? "Member" : "Members"}
            </p>
          </div>
          <div>
            <span className="text-[11px] font-medium text-slate-400">Annual Budget</span>
            <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white font-mono">
              {formatCurrency(department.annualBudget)}
            </p>
          </div>
        </div>

        {/* Budget Share Progress Bar */}
        {totalCompanyBudget > 0 && (
          <div className="mt-3 px-1">
            <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1 font-medium">
              <span>Fiscal Allocation Share</span>
              <span className="font-bold text-slate-600 dark:text-slate-300">
                {budgetShare.toFixed(1)}%
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${theme.barGrad} transition-all duration-500`}
                style={{ width: `${Math.min(100, Math.max(5, budgetShare))}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Card Footer: Head Profile + Quick Action Buttons */}
      <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-800 space-y-3">
        {/* Department Leadership & Assigned HR Partner */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {/* Head of Department */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onEdit(department);
            }}
            title="Click to change department manager"
            className="flex items-center gap-2 rounded-xl bg-slate-50/80 p-2 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 transition cursor-pointer"
          >
            <UserAvatar
              name={department.headName || "Manager"}
              src={department.headAvatar}
              size="sm"
              shape="circle"
              className="ring-1 ring-slate-200 dark:ring-slate-700 shadow-2xs shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="font-bold text-slate-800 dark:text-slate-200 text-[11px] truncate">
                {department.headName || "Unassigned"}
              </p>
              <span className="text-[9px] font-semibold text-indigo-600 dark:text-indigo-400 block truncate">
                {department.headDesignation || "Department Manager"}
              </span>
            </div>
          </div>

          {/* Assigned HR Partner */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              onEdit(department);
            }}
            title="Click to assign or change HR Partner"
            className="flex items-center gap-2 rounded-xl bg-slate-50/80 p-2 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 hover:border-rose-300 dark:hover:border-rose-700 transition cursor-pointer"
          >
            <UserAvatar
              name={hasHrPartner ? department.hrPartnerName : "HR"}
              src={department.hrPartnerAvatar}
              size="sm"
              shape="circle"
              className={`ring-1 shadow-2xs shrink-0 ${
                hasHrPartner
                  ? "ring-rose-200 dark:ring-rose-800"
                  : "ring-slate-200 dark:ring-slate-700 opacity-60"
              }`}
            />
            <div className="min-w-0 flex-1">
              <p
                className={`font-bold text-[11px] truncate ${
                  hasHrPartner
                    ? "text-slate-800 dark:text-slate-200"
                    : "text-slate-400 italic"
                }`}
              >
                {hasHrPartner ? department.hrPartnerName : "Assign HR Partner"}
              </p>
              <span
                className={`text-[9px] font-semibold block truncate ${
                  hasHrPartner
                    ? "text-rose-600 dark:text-rose-400"
                    : "text-slate-400"
                }`}
              >
                {hasHrPartner ? "Assigned HR Partner" : "Click to assign"}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons Row */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          {/* View Team Roster */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectDepartment?.(department);
            }}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 text-[11px] font-bold text-slate-700 shadow-2xs hover:bg-slate-50 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-indigo-400 transition"
          >
            <Eye size={13} />
            <span>Team Roster</span>
          </button>

          {/* 1-Click ID Cards Shortcut */}
          <Link
            href={`/id-cards?department=${encodeURIComponent(department.name)}`}
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 py-2 text-[11px] font-bold text-indigo-700 shadow-2xs hover:bg-indigo-100 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-950 transition"
            title={`Issue ID Cards for ${department.name}`}
          >
            <CreditCard size={13} />
            <span>ID Cards</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
