"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import EmployeeForm from "@/components/employee/form/EmployeeForm";
import { employeeService } from "@/services/employee.service";
import { Employee } from "@/types/employee";
import toast from "react-hot-toast";

function EditEmployeeContent() {
  const params = useParams();
  const id = params?.id as string;

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchEmp = async () => {
      try {
        const data = await employeeService.getEmployeeById(id);
        setEmployee(data);
      } catch {
        toast.error("Failed to load employee details");
      } finally {
        setLoading(false);
      }
    };
    fetchEmp();
  }, [id]);

  if (loading) {
    return (
      <div className="py-12">
        <LoadingSpinner
          brandCard
          text="Retrieving Employee Profile..."
          subtext="Loading personnel records and historical payroll configurations"
        />
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-lg font-bold">Employee Not Found</h2>
        <Link href="/employee" className="mt-4 inline-block text-xs font-semibold text-indigo-600 underline">
          Back to Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center gap-3">
        <Link
          href={`/employee/${employee.id}`}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-slate-50 hover:text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
        >
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Edit Employee Profile
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Updating records for {employee.name} ({employee.employeeId})
          </p>
        </div>
      </div>

      <EmployeeForm initialData={employee} isEditing />
    </div>
  );
}

export default function EditEmployeePage() {
  return (
    <Suspense
      fallback={
        <div className="py-12">
          <LoadingSpinner
            brandCard
            text="Loading Employee Editor..."
            subtext="Preparing modification form and permission gates"
          />
        </div>
      }
    >
      <EditEmployeeContent />
    </Suspense>
  );
}
