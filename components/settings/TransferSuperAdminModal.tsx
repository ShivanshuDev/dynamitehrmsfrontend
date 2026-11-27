"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Crown,
  AlertTriangle,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  X,
  UserCheck,
  Search,
  Sparkles,
} from "lucide-react";
import { employeeService } from "@/services/employee.service";
import { settingsService } from "@/services/settings.service";
import { useAuth } from "@/providers/AuthProvider";
import { Employee } from "@/types/employee";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import toast from "react-hot-toast";

const NEW_POST_OPTIONS: SelectOption[] = [
  { value: "Chief Technology Officer (CTO)", label: "Chief Technology Officer (CTO)" },
  { value: "Executive Director", label: "Executive Director" },
  { value: "Senior Staff Software Engineer", label: "Senior Staff Software Engineer" },
  { value: "Chief Operating Officer (COO)", label: "Chief Operating Officer (COO)" },
  { value: "Engineering Manager", label: "Engineering Manager" },
  { value: "HR Manager", label: "HR Manager" },
  { value: "Board Member & Advisor", label: "Board Member & Advisor" },
];

const NEW_ROLE_OPTIONS: SelectOption[] = [
  { value: "admin", label: "Admin (Executive & Full Control)", badge: "Admin", badgeColor: "rose" },
  { value: "hr_manager", label: "HR Manager (People Operations)", badge: "HR", badgeColor: "purple" },
  { value: "department_head", label: "Department Head / Manager", badge: "Lead", badgeColor: "blue" },
  { value: "employee", label: "Standard Employee (Self-Service)", badge: "Employee", badgeColor: "slate" },
];

interface TransferSuperAdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  availableEmployees?: Employee[];
}

export function TransferSuperAdminModal({
  isOpen,
  onClose,
  onSuccess,
  availableEmployees,
}: TransferSuperAdminModalProps) {
  const { user } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [newPost, setNewPost] = useState("Executive Director");
  const [newRole, setNewRole] = useState("admin");
  const [confirmPhrase, setConfirmPhrase] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchingEmployees, setFetchingEmployees] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setSelectedEmployeeId("");
      setConfirmPhrase("");
      setValidationError(null);
      setSearchQuery("");
      return;
    }

    // 1. If availableEmployees was passed in, use it directly
    if (availableEmployees && availableEmployees.length > 0) {
      const others = availableEmployees.filter(
        (e) => e.email.toLowerCase() !== (user?.email || "").toLowerCase()
      );
      setEmployees(others);
      if (others.length > 0 && !selectedEmployeeId) {
        setSelectedEmployeeId(others[0].id);
      }
      return;
    }

    // 2. Fallback: Fetch employees
    setFetchingEmployees(true);
    employeeService
      .getEmployees({ limit: 100 })
      .then((res) => {
        const others = (res.data || []).filter(
          (e) => e.email.toLowerCase() !== (user?.email || "").toLowerCase()
        );
        setEmployees(others);
        if (others.length > 0 && !selectedEmployeeId) {
          setSelectedEmployeeId(others[0].id);
        }
      })
      .catch((err) => {
        toast.error("Failed to load employee list for transfer");
      })
      .finally(() => {
        setFetchingEmployees(false);
      });
  }, [isOpen, availableEmployees, user?.email]);

  if (!isOpen) return null;

  const selectedTarget = employees.find((e) => e.id === selectedEmployeeId);

  // Filtered employees based on search
  const filteredEmployees = employees.filter((e) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      e.name.toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q) ||
      (e.designation || "").toLowerCase().includes(q) ||
      (e.employeeId || "").toLowerCase().includes(q)
    );
  });

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!selectedEmployeeId) {
      setValidationError("Please select a target employee to receive Super Admin authority.");
      toast.error("Please select a target employee from the list.");
      return;
    }

    if (confirmPhrase.trim().toUpperCase() !== "TRANSFER") {
      setValidationError("Please type 'TRANSFER' in all uppercase letters to confirm single-occupancy succession.");
      toast.error("Type 'TRANSFER' to confirm single-occupancy succession.");
      return;
    }

    setLoading(true);
    try {
      const res = await settingsService.transferSuperAdmin({
        targetEmployeeId: selectedEmployeeId,
        newPostForCaller: newPost,
        newRoleForCaller: newRole,
      });

      toast.success(res.message || "Super Admin authority transferred successfully!");

      // Store updated token and user in localStorage
      if (res.newToken) {
        localStorage.setItem("token", res.newToken);
        localStorage.setItem("auth_token", res.newToken);
      }
      if (res.updatedCaller) {
        localStorage.setItem("currentUser", JSON.stringify(res.updatedCaller));
      }

      if (onSuccess) onSuccess();
      onClose();

      // Reload to ensure all fresh role permissions, headers, and UI re-initialize cleanly
      setTimeout(() => {
        window.location.reload();
      }, 800);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || "Failed to transfer Super Admin authority";
      setValidationError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:p-7">
        {/* Close Button */}
        <button
          onClick={onClose}
          type="button"
          className="absolute right-5 top-5 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
        >
          <X size={18} />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 text-white shadow-md shadow-amber-500/30">
            <Crown size={22} />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Transfer Super Admin Role
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Strict Single-Occupancy Policy: Hand off root authority to an employee
            </p>
          </div>
        </div>

        {/* Warning Policy Alert */}
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
          <div className="flex items-start gap-2.5">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold">Strict Rule: Only One Super Admin Per Company</p>
              <p className="mt-1 text-[11px] leading-relaxed text-amber-800 dark:text-amber-300">
                You are currently the sole Super Admin of <span className="font-bold">{user?.companyName || "the organization"}</span>. Upon transferring, your Super Admin title will be removed, and you will transition to your selected new post.
              </p>
            </div>
          </div>
        </div>

        {/* Validation Error Banner */}
        {validationError && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
            <ShieldAlert size={16} className="shrink-0 text-rose-600" />
            <span>{validationError}</span>
          </div>
        )}

        <form onSubmit={handleTransfer} className="mt-4 space-y-4">
          {/* Step 1: Select Target Employee */}
          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                1. Select New Super Admin *
              </label>
              <span className="text-[10px] text-slate-400">
                {employees.length} available employees
              </span>
            </div>

            {/* Quick search filter */}
            {employees.length > 5 && (
              <div className="relative mt-1.5">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Quick search employee by name or role..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                />
              </div>
            )}

            {/* Select Dropdown */}
            <div className="mt-1.5">
              <CustomSelect
                value={selectedEmployeeId}
                onChange={(val) => {
                  setSelectedEmployeeId(val);
                  setValidationError(null);
                }}
                options={filteredEmployees.map((emp) => ({
                  value: emp.id,
                  label: emp.name,
                  badge: emp.designation || emp.role,
                  badgeColor: "indigo" as const,
                  description: emp.email,
                }))}
                searchable={true}
                placeholder={`-- Choose employee from ${user?.companyName || "organization"} --`}
                size="md"
              />
            </div>

            {/* Quick Recommendation Chips */}
            {employees.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-semibold text-slate-400">Quick pick:</span>
                {employees.slice(0, 3).map((emp) => (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => {
                      setSelectedEmployeeId(emp.id);
                      setValidationError(null);
                    }}
                    className={`rounded-lg px-2 py-0.5 text-[10px] font-medium transition ${
                      selectedEmployeeId === emp.id
                        ? "bg-amber-500 text-white shadow-sm"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {emp.name} ({emp.designation?.split(" ")[0] || "Staff"})
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Step 2: Choose Your New Post & System Role */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                2. Your New Post / Title *
              </label>
              <CustomSelect
                value={newPost}
                onChange={(val) => setNewPost(val)}
                options={NEW_POST_OPTIONS}
                placeholder="Select new post..."
                size="md"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                3. Your New System Role *
              </label>
              <CustomSelect
                value={newRole}
                onChange={(val) => setNewRole(val)}
                options={NEW_ROLE_OPTIONS}
                placeholder="Select new role..."
                size="md"
              />
            </div>
          </div>

          {/* Transfer Preview Summary */}
          {selectedTarget && (
            <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-3.5 text-xs dark:border-amber-900/40 dark:bg-amber-950/30">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                    Next Sole Super Admin
                  </span>
                  <p className="font-bold text-slate-900 dark:text-white">{selectedTarget.name}</p>
                  <p className="text-[11px] text-slate-500">{selectedTarget.email}</p>
                </div>
                <ArrowRight size={18} className="text-amber-500" />
                <div className="text-right">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Your New Status
                  </span>
                  <p className="font-bold text-slate-900 dark:text-white">{newPost}</p>
                  <p className="text-[11px] text-slate-500 capitalize">Role: {newRole}</p>
                </div>
              </div>
            </div>
          )}

          {/* Safety Confirm Input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Type <span className="font-mono text-rose-600">TRANSFER</span> to confirm *
            </label>
            <input
              type="text"
              value={confirmPhrase}
              onChange={(e) => {
                setConfirmPhrase(e.target.value);
                setValidationError(null);
              }}
              placeholder="TRANSFER"
              className={`mt-1 w-full rounded-xl border bg-white px-3.5 py-2 text-xs font-mono font-bold text-slate-900 outline-none transition focus:border-rose-500 dark:bg-slate-800 dark:text-white ${
                confirmPhrase.toUpperCase() === "TRANSFER"
                  ? "border-emerald-500 bg-emerald-50/30 text-emerald-900 dark:border-emerald-500 dark:text-emerald-200"
                  : "border-slate-200 dark:border-slate-800"
              }`}
            />
          </div>

          {/* Actions */}
          <div className="mt-6 flex items-center justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-md transition ${
                selectedEmployeeId && confirmPhrase.toUpperCase() === "TRANSFER"
                  ? "bg-gradient-to-r from-amber-500 to-orange-600 shadow-amber-500/25 hover:from-amber-600 hover:to-orange-700"
                  : "bg-slate-400 hover:bg-slate-500 dark:bg-slate-700"
              }`}
            >
              <Crown size={14} />
              <span>{loading ? "Transferring..." : "Confirm Role Transfer"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
