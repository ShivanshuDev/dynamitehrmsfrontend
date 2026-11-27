"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, User, CalendarCheck, Wallet, FileText, History, Loader2 } from "lucide-react";
import { employeeService } from "@/services/employee.service";
import { Employee } from "@/types/employee";
import { EmployeeProfileHeader } from "@/components/employee/profile/EmployeeProfileHeader";
import { EmployeeOverview } from "@/components/employee/profile/EmployeeOverview";
import { EmployeeAttendance } from "@/components/employee/profile/EmployeeAttendance";
import { EmployeePayroll } from "@/components/employee/profile/EmployeePayroll";
import { EmployeeDocuments } from "@/components/employee/profile/EmployeeDocuments";
import { EmployeeTimeline } from "@/components/employee/profile/EmployeeTimeline";
import { ProfileSkeleton } from "@/components/common/LoadingSkeleton";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import toast from "react-hot-toast";

type ProfileTab = "overview" | "attendance" | "payroll" | "documents" | "timeline";

function EmployeeDetailContent() {
  const params = useParams();
  const id = params?.id as string;

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ProfileTab>("overview");

  useEffect(() => {
    if (!id) return;
    const fetchEmp = async () => {
      try {
        const data = await employeeService.getEmployeeById(id);
        setEmployee(data);
      } catch {
        toast.error("Employee record not found");
      } finally {
        setLoading(false);
      }
    };
    fetchEmp();
  }, [id]);

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (!employee) {
    return (
      <div className="p-12 text-center">
        <h2 className="text-xl font-bold">Employee Not Found</h2>
        <Link href="/employee" className="mt-4 inline-block text-xs font-semibold text-indigo-600 underline">
          Return to Directory
        </Link>
      </div>
    );
  }

  const tabs = [
    { id: "overview", label: "Overview", icon: User },
    { id: "attendance", label: "Attendance & Logs", icon: CalendarCheck },
    { id: "payroll", label: "Compensation & Payroll", icon: Wallet },
    { id: "documents", label: "Document Vault", icon: FileText },
    { id: "timeline", label: "Career Timeline", icon: History },
  ];

  return (
    <div className="space-y-6 pb-16">
      {/* Back button */}
      <div>
        <Link
          href="/employee"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
        >
          <ArrowLeft size={14} />
          <span>Back to Directory</span>
        </Link>
      </div>

      {/* 360 Profile Hero */}
      <EmployeeProfileHeader
        employee={employee}
        onEmployeeUpdated={(updated) => setEmployee(updated)}
      />

      {/* Tab Navigation */}
      <div className="flex overflow-x-auto border-b border-slate-200 dark:border-slate-800">
        <div className="flex gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as ProfileTab)}
                className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-bold transition-all ${
                  isActive
                    ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                    : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Contents */}
      <div>
        {activeTab === "overview" && (
          <EmployeeOverview
            employee={employee}
            onEmployeeUpdated={(updated) => setEmployee(updated)}
          />
        )}
        {activeTab === "attendance" && <EmployeeAttendance employee={employee} />}
        {activeTab === "payroll" && <EmployeePayroll employee={employee} />}
        {activeTab === "documents" && <EmployeeDocuments employee={employee} />}
        {activeTab === "timeline" && <EmployeeTimeline employee={employee} />}
      </div>
    </div>
  );
}

export default function EmployeeDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12">
          <LoadingSpinner
            brandCard
            text="Loading Employee Profile..."
            subtext="Fetching biographical records, payroll matrix, and attendance logs"
          />
        </div>
      }
    >
      <EmployeeDetailContent />
    </Suspense>
  );
}
