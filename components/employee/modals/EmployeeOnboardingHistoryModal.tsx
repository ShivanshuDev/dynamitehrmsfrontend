"use client";

import React, { useState } from "react";
import {
  X,
  FileSearch,
  UserCheck,
  FileSignature,
  Send,
  CheckCircle2,
  PlayCircle,
  FileText,
  ShieldCheck,
  Laptop,
  KeyRound,
  Contact,
  Rocket,
  Clock,
  Building2,
  Calendar,
  User,
  Shield,
  Printer,
  Copy,
  ExternalLink,
  Sparkles,
  ArrowRight,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Employee } from "@/types/employee";
import { onboardingHistoryService } from "@/services/onboardingHistory.service";
import {
  OnboardingHistoryItem,
  EmployeeOnboardingProfile,
} from "@/types/onboardingHistory";
import { UserAvatar } from "@/components/common/UserAvatar";
import { formatDate } from "@/lib/utils";
import toast from "react-hot-toast";

interface EmployeeOnboardingHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee: Employee | null;
  onSetPassword?: (emp: Employee) => void;
}

export function EmployeeOnboardingHistoryModal({
  isOpen,
  onClose,
  employee,
  onSetPassword,
}: EmployeeOnboardingHistoryModalProps) {
  const [filterTab, setFilterTab] = useState<"all" | "recruitment" | "onboarding" | "provisioning">("all");
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);

  if (!isOpen || !employee) return null;

  const profile: EmployeeOnboardingProfile = onboardingHistoryService.getOnboardingProfile(employee);

  const getStepIcon = (iconName: string) => {
    const props = { size: 16 };
    switch (iconName) {
      case "FileSearch":
        return <FileSearch {...props} className="text-emerald-500" />;
      case "UserCheck":
        return <UserCheck {...props} className="text-indigo-500" />;
      case "FileSignature":
        return <FileSignature {...props} className="text-purple-500" />;
      case "Send":
        return <Send {...props} className="text-blue-500" />;
      case "CheckCircle2":
        return <CheckCircle2 {...props} className="text-emerald-500" />;
      case "PlayCircle":
        return <PlayCircle {...props} className="text-indigo-500" />;
      case "FileText":
        return <FileText {...props} className="text-emerald-500" />;
      case "ShieldCheck":
        return <ShieldCheck {...props} className="text-emerald-500" />;
      case "Laptop":
        return <Laptop {...props} className="text-indigo-500" />;
      case "KeyRound":
        return <KeyRound {...props} className="text-amber-500" />;
      case "Contact":
        return <Contact {...props} className="text-emerald-500" />;
      case "Rocket":
        return <Rocket {...props} className="text-rose-500" />;
      default:
        return <CheckCircle2 {...props} className="text-emerald-500" />;
    }
  };

  const filteredTimeline = profile.timeline.filter((item) => {
    if (filterTab === "recruitment") {
      return [
        "resume_screening",
        "interview_cleared",
        "offer_created",
        "offer_sent",
        "offer_accepted",
      ].includes(item.stage);
    }
    if (filterTab === "onboarding") {
      return ["onboarding_started", "form_filled", "documents_verified"].includes(
        item.stage
      );
    }
    if (filterTab === "provisioning") {
      return [
        "assets_assigned",
        "password_generated",
        "badge_issued",
        "induction_completed",
      ].includes(item.stage);
    }
    return true;
  });

  const handleCopyAuditTrail = () => {
    const trailText = profile.timeline
      .map(
        (t, idx) =>
          `${idx + 1}. [${new Date(t.timestamp).toLocaleDateString()}] ${t.title} (${t.status.toUpperCase()}) - ${t.actorName} (${t.actorRole})\n   ${t.description}`
      )
      .join("\n\n");

    const fullReport = `==========================================================\nWEARDYNAMITE ENTERPRISE ONBOARDING AUDIT TRAIL\nEmployee: ${profile.employeeName} (${profile.employeeId})\nRole: ${profile.designation} - ${profile.department}\nJoining Date: ${profile.dateOfJoining}\nStatus: ${profile.overallStatus.toUpperCase()} (${profile.completionPercentage}% Complete)\n==========================================================\n\n${trailText}`;

    navigator.clipboard.writeText(fullReport);
    toast.success("Complete onboarding audit trail copied to clipboard!");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs transition-opacity"
      />

      {/* Modal Dialog */}
      <div className="relative z-10 w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 flex flex-col">
        {/* Top Control Header */}
        <div className="flex items-center justify-between border-b border-slate-200/90 bg-slate-50/80 px-6 py-4 dark:border-slate-800 dark:bg-slate-950/40">
          <div className="flex items-center gap-3.5">
            <UserAvatar
              src={profile.avatar}
              name={profile.employeeName}
              size="lg"
              className="border-2 border-indigo-500 shadow-sm"
            />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {profile.employeeName}
                </h3>
                <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 dark:bg-indigo-950/60 dark:text-indigo-400 border border-indigo-200/70 dark:border-indigo-900/50 px-2 py-0.5 rounded-full">
                  {profile.employeeId}
                </span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900/40">
                  {profile.overallStatus === "completed" ? "Onboarding Verified" : "Onboarding Active"}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                <span>{profile.designation}</span>
                <span>•</span>
                <span>{profile.department}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Building2 size={12} className="text-slate-400" />
                  {profile.branchName}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyAuditTrail}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition"
              title="Copy complete audit log to clipboard"
            >
              <Copy size={13} />
              <span>Copy Audit Trail</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition"
              title="Print dossier report"
            >
              <Printer size={13} />
              <span>Print</span>
            </button>
            <button
              onClick={onClose}
              className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Progress & Milestone KPI Summary Banner */}
        <div className="border-b border-slate-200/80 bg-gradient-to-r from-slate-50 via-indigo-50/30 to-slate-50 p-4 dark:border-slate-800 dark:from-slate-900 dark:via-indigo-950/20 dark:to-slate-900">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles size={15} className="text-indigo-600 dark:text-indigo-400" />
                <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Lifecycle Onboarding & Pre-Hire Verification Trail
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                End-to-end audit: resume screening ➔ offer letter ➔ KYC ➔ asset custody ➔ password provisioning ➔ live induction.
              </p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="text-right">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  {profile.completedStepsCount} of {profile.totalStepsCount} Steps
                </span>
                <span className="ml-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  ({profile.completionPercentage}%)
                </span>
                <div className="mt-1 h-2 w-32 rounded-full bg-slate-200 overflow-hidden dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500"
                    style={{ width: `${profile.completionPercentage}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Filter Tabs */}
          <div className="mt-3.5 flex items-center gap-1.5 overflow-x-auto pt-1 scrollbar-thin">
            {[
              { id: "all", label: `All Milestones (${profile.totalStepsCount})` },
              { id: "recruitment", label: "1. Pre-Hire & Offers (5)" },
              { id: "onboarding", label: "2. Form & KYC (3)" },
              { id: "provisioning", label: "3. Provisioning & Day-1 (4)" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  filterTab === tab.id
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:text-white dark:border-slate-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Timeline Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          {filteredTimeline.map((item, index) => {
            const isLast = index === filteredTimeline.length - 1;
            const isExpanded = expandedItemId === item.id;
            const isCompleted = item.status === "completed";
            const isPending = item.status === "pending";

            return (
              <div key={item.id} className="relative flex gap-4">
                {/* Connecting Vertical Track */}
                {!isLast && (
                  <div
                    className={`absolute left-[19px] top-9 bottom-[-18px] w-[2px] transition-colors ${
                      isCompleted ? "bg-emerald-300 dark:bg-emerald-900/60" : "bg-slate-200 dark:bg-slate-800"
                    }`}
                  />
                )}

                {/* Step Circle Icon */}
                <div
                  className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border transition shadow-xs ${
                    isCompleted
                      ? "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40"
                      : isPending
                      ? "border-amber-300 bg-amber-50 animate-pulse dark:border-amber-700 dark:bg-amber-950/40"
                      : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-800"
                  }`}
                >
                  {getStepIcon(item.iconName)}
                </div>

                {/* Step Card */}
                <div
                  className={`flex-1 rounded-2xl border transition p-4 cursor-pointer ${
                    isExpanded
                      ? "border-indigo-300 bg-indigo-50/20 shadow-md dark:border-indigo-800 dark:bg-indigo-950/20"
                      : "border-slate-200/90 bg-white hover:border-slate-300 hover:bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-slate-700"
                  }`}
                  onClick={() => setExpandedItemId(isExpanded ? null : item.id)}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] font-bold text-slate-400 uppercase">
                          Step #{index + 1}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                          {item.title}
                        </h4>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            isCompleted
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800"
                              : isPending
                              ? "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800"
                              : "bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-400"
                          }`}
                        >
                          {item.badgeText}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                        {item.subtitle}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 text-right shrink-0">
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        <Clock size={12} className="text-slate-400" />
                        <span>
                          {new Date(item.timestamp).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </span>
                      {isExpanded ? (
                        <ChevronUp size={16} className="text-slate-400" />
                      ) : (
                        <ChevronDown size={16} className="text-slate-400" />
                      )}
                    </div>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.description}
                  </p>

                  {/* Responsible Actor */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800/80 text-[11px]">
                    <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                      <User size={12} className="text-slate-400" />
                      <span>Certified by:</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {item.actorName}
                      </span>
                      <span className="text-[10px] text-slate-400">({item.actorRole})</span>
                    </div>

                    {item.stage === "password_generated" && isPending && onSetPassword && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onClose();
                          onSetPassword(employee);
                        }}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-[10px] transition shadow-xs"
                      >
                        <KeyRound size={11} />
                        <span>Generate Password Now</span>
                      </button>
                    )}
                  </div>

                  {/* Expandable Technical Metadata Chips */}
                  {isExpanded && item.metadata && Object.keys(item.metadata).length > 0 && (
                    <div className="mt-3 rounded-xl border border-indigo-100 bg-indigo-50/40 p-3 dark:border-indigo-900/40 dark:bg-indigo-950/20 animate-in fade-in duration-200">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 mb-2">
                        Audit Trail Verification Details:
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {Object.entries(item.metadata).map(([key, value]) => {
                          if (value === undefined || value === null) return null;
                          return (
                            <div
                              key={key}
                              className="flex items-center justify-between rounded-lg bg-white/80 px-2.5 py-1.5 border border-indigo-100/80 dark:bg-slate-900/80 dark:border-indigo-900/30 font-mono text-[11px]"
                            >
                              <span className="text-slate-500 dark:text-slate-400 capitalize">
                                {key.replace(/([A-Z])/g, " $1")}:
                              </span>
                              <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[180px]">
                                {Array.isArray(value) ? value.join(", ") : String(value)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-200/90 bg-slate-50/80 px-6 py-3.5 dark:border-slate-800 dark:bg-slate-950/40">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck size={14} className="text-emerald-500" />
            <span>Immutable ISO 27001 Workforce Lifecycle Ledger</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 transition shadow-sm cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
