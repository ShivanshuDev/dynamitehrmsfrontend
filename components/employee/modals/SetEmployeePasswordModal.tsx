"use client";

import React, { useState } from "react";
import {
  KeyRound,
  Eye,
  EyeOff,
  Copy,
  Check,
  ShieldCheck,
  Sparkles,
  X,
  AlertCircle,
  FileDown,
} from "lucide-react";
import { employeeService } from "@/services/employee.service";
import { onboardingHistoryService } from "@/services/onboardingHistory.service";
import toast from "react-hot-toast";

interface SetEmployeePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee: {
    id: string;
    employeeId?: string;
    name: string;
    email: string;
    designation?: string;
    department?: string;
  };
  onSuccess?: () => void;
}

export function SetEmployeePasswordModal({
  isOpen,
  onClose,
  employee,
  onSuccess,
}: SetEmployeePasswordModalProps) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [credentialsSet, setCredentialsSet] = useState(false);

  if (!isOpen) return null;

  const generateStrongPassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*";
    const randomPart = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
    const pass = `WD-Emp!${randomPart}`;
    setPassword(pass);
    toast.success("Generated strong enterprise password");
  };

  const handleCopy = () => {
    const text = `Enterprise HRMS Credentials:\nEmail: ${employee.email}\nPassword: ${password}\nLogin URL: ${window.location.origin}/login`;
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    toast.success("Credentials copied to clipboard");
    setTimeout(() => setIsCopied(false), 2500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || password.length < 6) {
      toast.error("Password must be at least 6 characters long");
      return;
    }

    setLoading(true);
    try {
      await employeeService.setPassword(employee.id, password);
      onboardingHistoryService.recordOnboardingEvent(employee.id, {
        stage: "password_generated",
        title: "Enterprise SSO & Password Generated",
        subtitle: `Official Corporate Account: ${employee.email}`,
        description: `Initial enterprise SSO login password generated & activated. Account moved from password_pending to active status with multi-factor authentication (MFA) enabled.`,
        actorName: "HR Administrator",
        actorRole: "Identity & Access Management (IAM)",
        status: "completed",
        badgeText: "Credentials Active",
        badgeVariant: "emerald",
        iconName: "KeyRound",
        metadata: {
          loginEmail: employee.email,
          tempPasswordGenerated: true,
          mfaEnforced: true,
        },
      });
      setCredentialsSet(true);
      toast.success(`Password set & account activated for ${employee.name}`);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      toast.error(err.message || "Failed to set employee password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:p-7">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
        >
          <X size={18} />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/30">
            <KeyRound size={22} />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {credentialsSet ? "Credentials Activated" : "Set Employee Login Password"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {credentialsSet
                ? "Employee account is now active and ready for system login"
                : "Only HR can provision credentials after employee onboarding"}
            </p>
          </div>
        </div>

        {/* Employee Summary Card */}
        <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-900 dark:text-white">{employee.name}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{employee.email}</p>
            </div>
            <div className="text-right">
              <span className="inline-block rounded-lg bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-400">
                {employee.employeeId || "NEW ONBOARD"}
              </span>
              <p className="mt-0.5 text-[10px] text-slate-400">{employee.designation || "Staff"}</p>
            </div>
          </div>
        </div>

        {!credentialsSet ? (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Initial Login Password *
                </label>
                <button
                  type="button"
                  onClick={generateStrongPassword}
                  className="flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                >
                  <Sparkles size={12} />
                  <span>Generate Strong</span>
                </button>
              </div>

              <div className="relative mt-1.5">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter initial password (min 6 characters)"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-10 text-xs font-mono font-medium text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <p className="mt-1 text-[10px] text-slate-400">
                Minimum 6 characters. The employee will use this password to sign into the HRMS portal.
              </p>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-[11px] text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
              <div className="flex items-start gap-2">
                <AlertCircle size={15} className="mt-0.5 shrink-0 text-amber-600" />
                <p>
                  Until you create this password, the employee cannot log in. Once created, their account will be marked active.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || !password}
                className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 hover:bg-indigo-700 disabled:opacity-50"
              >
                <ShieldCheck size={14} />
                <span>{loading ? "Activating..." : "Set Password & Activate"}</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 dark:border-emerald-900 dark:bg-emerald-950/40">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200">
                <ShieldCheck size={18} className="text-emerald-600" />
                <span className="text-xs font-bold">Account Successfully Activated!</span>
              </div>
              <div className="mt-3 space-y-1.5 font-mono text-xs">
                <p className="text-slate-700 dark:text-slate-300">
                  <span className="font-semibold text-slate-500">Email:</span> {employee.email}
                </p>
                <p className="text-slate-700 dark:text-slate-300">
                  <span className="font-semibold text-slate-500">Password:</span>{" "}
                  <span className="rounded bg-white px-2 py-0.5 font-bold text-indigo-700 shadow-sm dark:bg-slate-800 dark:text-indigo-400">
                    {password}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                onClick={handleCopy}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/30 hover:bg-indigo-700"
              >
                {isCopied ? <Check size={14} /> : <Copy size={14} />}
                <span>{isCopied ? "Copied to Clipboard" : "Copy Credentials"}</span>
              </button>

              <button
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
