"use client";

import React from "react";
import { useAuth } from "@/providers/AuthProvider";
import { CompanyRegisterForm } from "@/components/company/CompanyRegisterForm";
import { AlertCircle, Lock } from "lucide-react";
import Link from "next/link";

export default function CompanyRegisterPage() {
  const { user } = useAuth();
  const isAuthorized =
    user?.role === "super_admin" ||
    user?.role === "admin" ||
    user?.role === "hr_manager";

  if (!isAuthorized) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center p-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400">
          <AlertCircle size={32} />
        </div>
        <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
          Restricted Portal: Admin or HR Access Required
        </h2>
        <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
          Only System Administrators and HR Managers possess executive privileges to onboard and incorporate corporate entities onto Dynamite HRMS.
        </p>
        <Link
          href="/dashboard"
          className="mt-5 flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-indigo-600/30 transition hover:bg-indigo-700"
        >
          <Lock size={14} />
          <span>Return to Safe Workspace</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl pb-16 pt-4">
      <CompanyRegisterForm />
    </div>
  );
}
