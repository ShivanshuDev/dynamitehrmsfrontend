"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, X, Users, ArrowRight } from "lucide-react";
import { employeeService } from "@/services/employee.service";
import { departmentService } from "@/services/department.service";
import { Employee } from "@/types/employee";
import { Department } from "@/types/department";
import { NAVIGATION_ITEMS } from "@/constants/navigation";
import { UserAvatar } from "@/components/common/UserAvatar";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);

  useEffect(() => {
    if (isOpen) {
      employeeService.getEmployees({ limit: 10 }).then((res) => setEmployees(res.data)).catch(() => {});
      departmentService.getDepartments().then((depts) => setDepartments(depts)).catch(() => {});
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = query.toLowerCase().trim();

  const filteredNav = NAVIGATION_ITEMS.filter((item) =>
    item.title.toLowerCase().includes(q)
  );

  const filteredEmployees = employees
    .filter(
      (emp) =>
        emp.name.toLowerCase().includes(q) ||
        emp.email.toLowerCase().includes(q) ||
        emp.designation.toLowerCase().includes(q)
    )
    .slice(0, 4);

  const filteredDepts = departments
    .filter(
      (dept) =>
        dept.name.toLowerCase().includes(q) || dept.code.toLowerCase().includes(q)
    )
    .slice(0, 3);

  const navigateTo = (path: string) => {
    onClose();
    router.push(path);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-20">
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
      />

      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Search header */}
        <div className="flex items-center border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
          <Search size={20} className="text-slate-400" />
          <input
            autoFocus
            type="text"
            placeholder="Search pages, employees, or departments... (Esc to close)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent px-3 text-base text-slate-800 placeholder-slate-400 outline-none dark:text-slate-100"
          />
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto p-3">
          {/* Pages */}
          {filteredNav.length > 0 && (
            <div className="mb-4">
              <p className="px-3 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Pages & Navigation
              </p>
              <div className="space-y-1">
                {filteredNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.href}
                      onClick={() => navigateTo(item.href)}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-600 dark:text-slate-300 dark:hover:bg-indigo-950/40 dark:hover:text-indigo-400"
                    >
                      <div className="flex items-center gap-3">
                        <Icon size={18} />
                        <span className="font-medium">{item.title}</span>
                      </div>
                      <ArrowRight size={14} className="opacity-40" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Employees */}
          {filteredEmployees.length > 0 && (
            <div className="mb-4">
              <p className="px-3 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Employees
              </p>
              <div className="space-y-1">
                {filteredEmployees.map((emp) => (
                  <button
                    key={emp.id}
                    onClick={() => navigateTo(`/employee/${emp.id}`)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-600 dark:text-slate-300 dark:hover:bg-indigo-950/40 dark:hover:text-indigo-400"
                  >
                    <div className="flex items-center gap-3">
                      <UserAvatar
                        name={emp.name}
                        src={emp.avatar}
                        size="xs"
                        shape="circle"
                        className="h-7 w-7"
                      />
                      <div className="text-left">
                        <p className="font-medium leading-none">{emp.name}</p>
                        <p className="mt-1 text-xs text-slate-400">{emp.designation} • {emp.department}</p>
                      </div>
                    </div>
                    <span className="text-xs text-indigo-500">View 360° Profile</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Departments */}
          {filteredDepts.length > 0 && (
            <div>
              <p className="px-3 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Departments
              </p>
              <div className="space-y-1">
                {filteredDepts.map((dept) => (
                  <button
                    key={dept.id}
                    onClick={() => navigateTo("/department")}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-600 dark:text-slate-300 dark:hover:bg-indigo-950/40 dark:hover:text-indigo-400"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-100 text-xs font-bold text-indigo-600 dark:bg-indigo-900 dark:text-indigo-300">
                        {dept.code}
                      </div>
                      <span className="font-medium">{dept.name}</span>
                    </div>
                    <span className="text-xs text-slate-400">{dept.employeeCount} Members</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
