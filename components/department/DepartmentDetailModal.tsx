"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  X,
  Building2,
  Users,
  MapPin,
  Calendar,
  IndianRupee,
  CreditCard,
  ExternalLink,
  Mail,
  ShieldCheck,
  Search,
  Sparkles,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { Department } from "@/types/department";
import { Employee } from "@/types/employee";
import { employeeService } from "@/services/employee.service";
import { UserAvatar } from "@/components/common/UserAvatar";
import { formatCurrency } from "@/lib/utils";
import { getDepartmentMonogram } from "@/components/department/DepartmentCard";

interface DepartmentDetailModalProps {
  isOpen: boolean;
  department: Department | null;
  totalCompanyBudget?: number;
  onClose: () => void;
  onEdit?: (dept: Department) => void;
}

export function DepartmentDetailModal({
  isOpen,
  department,
  totalCompanyBudget = 0,
  onClose,
  onEdit,
}: DepartmentDetailModalProps) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [searchRoster, setSearchRoster] = useState("");

  useEffect(() => {
    if (!isOpen || !department) return;

    let isMounted = true;
    const fetchRoster = async () => {
      setLoadingEmployees(true);
      try {
        // Fetch all employees in this department (try by name or ID)
        const res = await employeeService.getEmployees({
          department: department.name,
          limit: 100,
        });
        if (isMounted) {
          // If response is empty, also try by department code or departmentId
          if (res.data.length === 0 && department.id) {
            const fallbackRes = await employeeService.getEmployees({
              department: department.id,
              limit: 100,
            });
            setEmployees(fallbackRes.data);
          } else {
            setEmployees(res.data);
          }
        }
      } catch {
        if (isMounted) setEmployees([]);
      } finally {
        if (isMounted) setLoadingEmployees(false);
      }
    };

    fetchRoster();

    return () => {
      isMounted = false;
    };
  }, [isOpen, department]);

  if (!isOpen || !department) return null;

  // Filtered members by search
  const filteredEmployees = employees.filter((emp) => {
    const q = searchRoster.toLowerCase();
    const name = `${emp.firstName || ""} ${emp.lastName || ""} ${emp.name || ""}`.toLowerCase();
    return name.includes(q) || (emp.employeeId || "").toLowerCase().includes(q) || (emp.designation || "").toLowerCase().includes(q);
  });

  // Calculate budget stats
  const budgetShare =
    totalCompanyBudget > 0
      ? ((department.annualBudget / totalCompanyBudget) * 100).toFixed(1)
      : null;
  const costPerHead =
    department.employeeCount > 0
      ? Math.round(department.annualBudget / department.employeeCount)
      : department.annualBudget;

  const estYear = (() => {
    if (!department.createdAt) return "2024";
    if (typeof department.createdAt === "number") {
      return new Date(department.createdAt).getFullYear();
    }
    const s = String(department.createdAt);
    if (!isNaN(Number(s)) && Number(s) > 1000000000) {
      return new Date(Number(s)).getFullYear();
    }
    return s.includes("-") ? s.split("-")[0] : s.slice(0, 4) || "2024";
  })();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dept-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/75 backdrop-blur-md transition-opacity"
        aria-hidden="true"
      />

      {/* Modal Container */}
      <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 transition-all">
        {/* Modal Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-6 py-6 text-white shadow-md">
          {/* Ambient Corner Glow */}
          <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-indigo-500/20 blur-2xl" />

          <div className="relative z-10 flex items-start justify-between">
            <div className="flex items-start gap-4 min-w-0 flex-1">
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 font-mono text-sm font-black text-white shadow-lg ring-4 ring-indigo-500/30 uppercase"
                title={`Code: ${department.code}`}
              >
                {getDepartmentMonogram(department.code, department.name)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 id="dept-modal-title" className="text-xl font-black tracking-tight text-white sm:text-2xl truncate">
                    {department.name}
                  </h2>
                  {department.code && (
                    <span className="rounded-md bg-white/20 px-2.5 py-0.5 font-mono text-xs font-bold text-white ring-1 ring-white/30 truncate max-w-[200px]">
                      {department.code}
                    </span>
                  )}
                  <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-[10px] font-bold text-indigo-300 ring-1 ring-indigo-400/30">
                    Est. {estYear}
                  </span>
                </div>
                <p className="mt-1 flex items-center gap-2 text-xs text-slate-300">
                  <span className="flex items-center gap-1">
                    <MapPin size={13} className="text-indigo-400" />
                    <span>{department.location || "Bangalore HQ"}</span>
                  </span>
                  <span>•</span>
                  <span>ID: <strong className="font-mono text-white">{department.id}</strong></span>
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              aria-label="Close Department Dossier"
              className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white transition"
            >
              <X size={20} />
            </button>
          </div>

          {/* Quick Metrics Banner */}
          <div className="relative z-10 mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-white/10 p-2.5 backdrop-blur-xs ring-1 ring-white/10">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-300">Headcount</span>
              <p className="mt-0.5 text-base font-black text-white flex items-center gap-1">
                <Users size={14} className="text-cyan-400" />
                <span>
                  {department.employeeCount} {department.employeeCount === 1 ? "Member" : "Members"}
                </span>
              </p>
            </div>
            <div className="rounded-xl bg-white/10 p-2.5 backdrop-blur-xs ring-1 ring-white/10">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-300">Annual Budget</span>
              <p className="mt-0.5 text-base font-black text-emerald-300 flex items-center gap-1">
                <IndianRupee size={14} />
                <span>{formatCurrency(department.annualBudget)}</span>
              </p>
            </div>
            <div className="rounded-xl bg-white/10 p-2.5 backdrop-blur-xs ring-1 ring-white/10">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-300">Cost / Member</span>
              <p className="mt-0.5 text-base font-black text-amber-300">
                {formatCurrency(costPerHead)}
              </p>
            </div>
            <div className="rounded-xl bg-white/10 p-2.5 backdrop-blur-xs ring-1 ring-white/10">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-300">Budget Share</span>
              <p className="mt-0.5 text-base font-black text-indigo-300">
                {budgetShare ? `${budgetShare}% of Total` : "Core Unit"}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Department Scope & Description */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Unit Mandate & Scope of Work
            </h4>
            <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {department.description || "Operational business unit responsible for strategic organizational objectives, talent operations, and enterprise delivery."}
            </p>
          </div>

          {/* Department Head Leadership Card */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50/70 to-white p-4 dark:border-indigo-950 dark:bg-slate-800/60">
            <div className="flex items-center gap-3.5">
              <UserAvatar
                name={department.headName}
                src={department.headAvatar}
                size="lg"
                shape="circle"
                className="ring-4 ring-indigo-500/20 shadow-md text-base"
              />
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-0.5 text-[9.5px] font-black uppercase text-indigo-800 dark:bg-indigo-950/80 dark:text-indigo-300">
                  <ShieldCheck size={10} /> Unit Leadership
                </span>
                <h4 className="mt-1 text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  {department.headName}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Head of {department.name}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={`mailto:${department.headName.toLowerCase().replace(/\s+/g, ".")}@weardynamite.com`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition"
              >
                <Mail size={13} className="text-indigo-600 dark:text-indigo-400" />
                <span>Contact Head</span>
              </a>
            </div>
          </div>

          {/* Team Roster Section */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                  <Users size={16} className="text-indigo-600 dark:text-indigo-400" />
                  <span>Assigned Team Roster ({employees.length || department.employeeCount})</span>
                </h3>
                <p className="text-[11px] text-slate-400">
                  Active staff members allocated to {department.name}
                </p>
              </div>

              {/* In-Roster Search */}
              <div className="relative w-full sm:w-60">
                <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter members..."
                  value={searchRoster}
                  onChange={(e) => setSearchRoster(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-100"
                />
              </div>
            </div>

            {loadingEmployees ? (
              <div className="flex flex-col items-center justify-center py-10 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                <Loader2 size={24} className="animate-spin text-indigo-600" />
                <p className="mt-2 text-xs font-semibold text-slate-400">Loading department members...</p>
              </div>
            ) : filteredEmployees.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center dark:border-slate-800">
                <Users size={32} className="mx-auto text-slate-300 dark:text-slate-600" />
                <p className="mt-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {searchRoster ? "No members match your search" : "No employees currently listed for this unit"}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Assign or onboard employees to {department.name} via the Employees tab.
                </p>
              </div>
            ) : (
              <div className="grid gap-2.5 max-h-64 overflow-y-auto pr-1">
                {filteredEmployees.map((emp) => {
                  const empName = emp.name || `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || "Staff Member";
                  return (
                    <div
                      key={emp.id}
                      className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-2.5 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:bg-slate-800"
                    >
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          name={empName}
                          src={emp.avatar}
                          size="sm"
                          shape="circle"
                          className="shadow-xs"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900 dark:text-white">
                              {empName}
                            </span>
                            <span className="font-mono text-[10px] text-slate-400">
                              {emp.employeeId}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {emp.designation || "Team Member"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                            emp.status === "active"
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                              : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                          }`}
                        >
                          {emp.status || "Active"}
                        </span>
                        <Link
                          href={`/employee/${emp.id}`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-700"
                          title="View Full Employee Profile"
                        >
                          <ExternalLink size={13} />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Modal Action Bar Footer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex items-center gap-2">
            {/* 1-Click ID Cards Shortcut */}
            <Link
              href={`/id-cards?department=${encodeURIComponent(department.name)}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/80 px-3 py-2 text-xs font-bold text-indigo-700 shadow-xs hover:bg-indigo-100 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300 transition"
            >
              <CreditCard size={14} />
              <span>Issue {department.code} ID Cards</span>
            </Link>

            {/* View In Employees */}
            <Link
              href={`/employee?department=${encodeURIComponent(department.name)}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition"
            >
              <Users size={14} />
              <span>View Directory</span>
            </Link>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(department);
                }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 shadow-xs transition"
              >
                Edit Department
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 shadow-xs transition"
            >
              Close Dossier
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
