"use client";

import React from "react";
import {
  UserPlus,
  CalendarCheck,
  FileText,
  Briefcase,
  Wallet,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { companyService } from "@/services/company.service";

const itActivities = [
  {
    id: 1,
    title: "New Team Member Onboarded",
    description: "Kabir Singh joined as Software Engineer Intern in Engineering squad.",
    time: "15 mins ago",
    icon: UserPlus,
    color: "bg-blue-100 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400",
  },
  {
    id: 2,
    title: "Daily Attendance Synchronized",
    description: "94.2% workforce attendance logged across Bangalore and Mumbai hubs.",
    time: "45 mins ago",
    icon: CalendarCheck,
    color: "bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
  },
  {
    id: 3,
    title: "Medical Leave Approved",
    description: "Aarav Sharma approved 4-day medical leave for Rohan Verma.",
    time: "2 hours ago",
    icon: FileText,
    color: "bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
  },
  {
    id: 4,
    title: "November Payroll Batched",
    description: "₹1.84 Cr disbursed across 144 accounts with complete tax deduction slips.",
    time: "3 hours ago",
    icon: Wallet,
    color: "bg-purple-100 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400",
  },
  {
    id: 5,
    title: "Department Budget Revised",
    description: "Engineering Q4 budget updated to ₹2.4 Cr by Finance lead.",
    time: "Yesterday",
    icon: Briefcase,
    color: "bg-pink-100 text-pink-600 dark:bg-pink-950/60 dark:text-pink-400",
  },
  {
    id: 6,
    title: "Security Audit Completed",
    description: "Zero vulnerability flags reported in monthly RBAC credential scan.",
    time: "Yesterday",
    icon: CheckCircle2,
    color: "bg-teal-100 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400",
  },
];

const hospitalActivities = [
  {
    id: 1,
    title: "Clinical Staff Onboarded",
    description: "Dr. Arvind Swaminathan, MD joined as Senior Emergency Physician in Casualty & Trauma Bay.",
    time: "20 mins ago",
    icon: UserPlus,
    color: "bg-blue-100 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400",
  },
  {
    id: 2,
    title: "Shift Attendance Synchronized",
    description: "93.8% clinical staff shift attendance clocked across ICU, OT, and Ward complexes.",
    time: "45 mins ago",
    icon: CalendarCheck,
    color: "bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
  },
  {
    id: 3,
    title: "Statutory Leave Approved",
    description: "Deputy Med Supt approved 3-day NABH conclave duty leave for Dr. Ananya Deshmukh.",
    time: "2 hours ago",
    icon: FileText,
    color: "bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
  },
  {
    id: 4,
    title: "Clinical Payroll Disbursed",
    description: "₹2.84 Cr credited across 437 doctors, nursing officers, ward boys, and paramedical staff.",
    time: "3 hours ago",
    icon: Wallet,
    color: "bg-purple-100 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400",
  },
  {
    id: 5,
    title: "Biomedical Equipment Calibrated",
    description: "Hamilton-C6 ICU Ventilator and Laparoscopic Tower passed NABH biomedical audit.",
    time: "Yesterday",
    icon: Briefcase,
    color: "bg-pink-100 text-pink-600 dark:bg-pink-950/60 dark:text-pink-400",
  },
  {
    id: 6,
    title: "Code-Blue Response Drills Verified",
    description: "Emergency Crash Cart defibrillator tests validated by Chief Medical Officer.",
    time: "Yesterday",
    icon: CheckCircle2,
    color: "bg-teal-100 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400",
  },
];

export default function RecentActivities() {
  const { user } = useAuth();
  const isHospital = companyService.isCurrentSessionHospital(user);
  const activities = isHospital ? hospitalActivities : itActivities;
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4 sm:px-6 dark:border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Operational Audit Trail
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time HRMS actions & system events
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          Live Feed
        </span>
      </div>

      <div className="max-h-[460px] overflow-y-auto p-6">
        {activities.map((activity, index) => {
          const Icon = activity.icon;
          return (
            <div key={activity.id} className="relative flex gap-4 pb-6 last:pb-0">
              {index !== activities.length - 1 && (
                <div className="absolute left-[19px] top-10 h-full w-[2px] bg-slate-200 dark:bg-slate-800" />
              )}
              <div
                className={`z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm ${activity.color}`}
              >
                <Icon size={18} />
              </div>
              <div className="flex-1 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 transition hover:shadow-sm dark:border-slate-800/80 dark:bg-slate-800/40">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    {activity.title}
                  </h3>
                  <span className="text-[10px] text-slate-400">
                    {activity.time}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {activity.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}