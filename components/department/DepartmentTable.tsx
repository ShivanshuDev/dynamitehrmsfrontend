"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  Users,
  MapPin,
  Pencil,
  Trash2,
  CreditCard,
  Eye,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ShieldCheck,
  Percent,
} from "lucide-react";
import { Department } from "@/types/department";
import { formatCurrency } from "@/lib/utils";
import { UserAvatar } from "@/components/common/UserAvatar";
import { getDepartmentMonogram } from "@/components/department/DepartmentCard";

interface DepartmentTableProps {
  departments: Department[];
  totalCompanyBudget: number;
  onSelectDepartment: (dept: Department) => void;
  onEdit: (dept: Department) => void;
  onDelete: (dept: Department) => void;
}

type SortField = "name" | "code" | "headName" | "employeeCount" | "annualBudget" | "location";

export function DepartmentTable({
  departments,
  totalCompanyBudget,
  onSelectDepartment,
  onEdit,
  onDelete,
}: DepartmentTableProps) {
  const [sortField, setSortField] = useState<SortField>("annualBudget");
  const [sortAsc, setSortAsc] = useState<boolean>(false);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(field === "name" || field === "code");
    }
  };

  const sortedDepartments = [...departments].sort((a, b) => {
    let aVal: string | number = a[sortField] ?? "";
    let bVal: string | number = b[sortField] ?? "";

    if (typeof aVal === "string") {
      const cmp = aVal.localeCompare(String(bVal));
      return sortAsc ? cmp : -cmp;
    }

    if (typeof aVal === "number" && typeof bVal === "number") {
      return sortAsc ? aVal - bVal : bVal - aVal;
    }

    return 0;
  });

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown size={12} className="opacity-40 group-hover:opacity-100 transition" />;
    }
    return sortAsc ? (
      <ArrowUp size={12} className="text-indigo-600 dark:text-indigo-400 font-bold" />
    ) : (
      <ArrowDown size={12} className="text-indigo-600 dark:text-indigo-400 font-bold" />
    );
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-700 dark:text-slate-200" role="table" aria-label="Department Roster Table">
          {/* Table Header */}
          <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
            <tr>
              <th scope="col" className="px-4 py-3.5">
                <button
                  type="button"
                  onClick={() => handleSort("name")}
                  className="group flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white"
                >
                  <span>Department & Code</span>
                  {renderSortIcon("name")}
                </button>
              </th>
              <th scope="col" className="px-4 py-3.5">
                <button
                  type="button"
                  onClick={() => handleSort("location")}
                  className="group flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white"
                >
                  <span>Location</span>
                  {renderSortIcon("location")}
                </button>
              </th>
              <th scope="col" className="px-4 py-3.5">
                <button
                  type="button"
                  onClick={() => handleSort("headName")}
                  className="group flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white"
                >
                  <span>Department Head</span>
                  {renderSortIcon("headName")}
                </button>
              </th>
              <th scope="col" className="px-4 py-3.5 text-center">
                <button
                  type="button"
                  onClick={() => handleSort("employeeCount")}
                  className="group inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white"
                >
                  <span>Headcount</span>
                  {renderSortIcon("employeeCount")}
                </button>
              </th>
              <th scope="col" className="px-4 py-3.5 text-right">
                <button
                  type="button"
                  onClick={() => handleSort("annualBudget")}
                  className="group inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white ml-auto"
                >
                  <span>Annual Budget</span>
                  {renderSortIcon("annualBudget")}
                </button>
              </th>
              <th scope="col" className="px-4 py-3.5">
                <span className="flex items-center gap-1">
                  <span>Share of Total</span>
                </span>
              </th>
              <th scope="col" className="px-4 py-3.5 text-right">
                <span>Actions</span>
              </th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {sortedDepartments.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-slate-400">
                  <Building2 size={32} className="mx-auto mb-2 opacity-40" />
                  <p className="font-semibold">No departments found matching your search</p>
                </td>
              </tr>
            ) : (
              sortedDepartments.map((dept) => {
                const shareNum =
                  totalCompanyBudget > 0
                    ? (dept.annualBudget / totalCompanyBudget) * 100
                    : 0;

                return (
                  <tr
                    key={dept.id}
                    className="group transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    {/* 1. Name & Code */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 font-mono text-xs font-black text-indigo-600 shadow-2xs dark:bg-indigo-950/70 dark:text-indigo-400 uppercase"
                          title={`Code: ${dept.code}`}
                        >
                          {getDepartmentMonogram(dept.code, dept.name)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <button
                              type="button"
                              onClick={() => onSelectDepartment(dept)}
                              className="font-bold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400 text-left transition truncate"
                            >
                              {dept.name}
                            </button>
                            {dept.code && (
                              <span className="font-mono text-[9px] font-bold px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 ring-1 ring-slate-200/80 dark:ring-slate-700/60 truncate max-w-[120px]">
                                {dept.code}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-400 line-clamp-1 max-w-[200px]">
                            {dept.description}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* 2. Location */}
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300">
                        <MapPin size={11} className="text-slate-400 shrink-0" />
                        <span className="truncate max-w-[130px]">{dept.location || "Bangalore HQ"}</span>
                      </span>
                    </td>

                    {/* 3. Department Head & Assigned HR Partner */}
                    <td className="px-4 py-3.5">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <UserAvatar
                            name={dept.headName}
                            src={dept.headAvatar}
                            size="sm"
                            shape="circle"
                            className="ring-1 ring-slate-200 dark:ring-slate-700"
                          />
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-slate-100 text-xs">
                              {dept.headName}
                            </p>
                            <span className="text-[9.5px] text-indigo-600 dark:text-indigo-400 font-semibold">
                              {dept.headDesignation || "Manager"}
                            </span>
                          </div>
                        </div>

                        {dept.hrPartnerName && (
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400 pl-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500 shrink-0" />
                            <span className="truncate max-w-[140px]">HR: {dept.hrPartnerName}</span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* 4. Headcount */}
                    <td className="px-4 py-3.5 text-center">
                      <span className="inline-flex items-center gap-1 rounded-full bg-cyan-50 px-2.5 py-0.5 text-xs font-bold text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300">
                        <Users size={11} />
                        <span>{dept.employeeCount}</span>
                      </span>
                    </td>

                    {/* 5. Annual Budget */}
                    <td className="px-4 py-3.5 text-right">
                      <span className="font-bold text-slate-900 dark:text-white font-mono text-xs">
                        {formatCurrency(dept.annualBudget)}
                      </span>
                    </td>

                    {/* 6. Budget Share % */}
                    <td className="px-4 py-3.5">
                      <div className="w-28">
                        <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 mb-1">
                          <span>{shareNum.toFixed(1)}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-500"
                            style={{ width: `${Math.min(100, Math.max(4, shareNum))}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* 7. Action Shortcuts */}
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {/* Dossier inspect button */}
                        <button
                          type="button"
                          onClick={() => onSelectDepartment(dept)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400 transition"
                          title="View Department Dossier & Team Roster"
                          aria-label={`View ${dept.name} details`}
                        >
                          <Eye size={15} />
                        </button>

                        {/* ID Cards Shortcut */}
                        <Link
                          href={`/id-cards?department=${encodeURIComponent(dept.name)}`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400 transition"
                          title={`Issue ID Cards for ${dept.code}`}
                          aria-label={`Issue ID Cards for ${dept.code}`}
                        >
                          <CreditCard size={15} />
                        </Link>

                        {/* Edit */}
                        <button
                          type="button"
                          onClick={() => onEdit(dept)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition"
                          title="Edit Department"
                          aria-label={`Edit ${dept.name}`}
                        >
                          <Pencil size={15} />
                        </button>

                        {/* Delete */}
                        <button
                          type="button"
                          onClick={() => onDelete(dept)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 transition"
                          title="Delete Department"
                          aria-label={`Delete ${dept.name}`}
                        >
                          <Trash2 size={15} />
                        </button>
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
  );
}
