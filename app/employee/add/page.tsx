"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import EmployeeForm from "@/components/employee/form/EmployeeForm";

export default function AddEmployeePage() {
  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center gap-3">
        <Link
          href="/employee"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-slate-50 hover:text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
        >
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Onboard New Employee
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Create employee record, assign department, and establish payroll baselines
          </p>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="py-12">
            <LoadingSpinner
              brandCard
              text="Initializing Onboarding Form..."
              subtext="Loading department structures, payroll tiers, and statutory rules"
            />
          </div>
        }
      >
        <EmployeeForm />
      </Suspense>
    </div>
  );
}
