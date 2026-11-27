"use client";

import React, { useState } from "react";
import {
  Gift,
  UserPlus,
  IndianRupee,
  Briefcase,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Search,
  Users,
} from "lucide-react";
import { EmployeeReferral, JobOpening } from "@/types/recruitment";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";

interface ReferralPortalTabProps {
  referrals: EmployeeReferral[];
  jobs: JobOpening[];
  onOpenSubmitReferralModal: (preselectedJobId?: string) => void;
  isEmployeeOnly?: boolean;
}

export function ReferralPortalTab({
  referrals,
  jobs,
  onOpenSubmitReferralModal,
  isEmployeeOnly = false,
}: ReferralPortalTabProps) {
  const [search, setSearch] = useState("");

  const activeJobs = jobs.filter((j) => j.status === "active");

  const filteredReferrals = referrals.filter((r) => {
    return (
      search.trim() === "" ||
      r.candidateName.toLowerCase().includes(search.toLowerCase()) ||
      r.targetJobTitle.toLowerCase().includes(search.toLowerCase()) ||
      r.referrerName.toLowerCase().includes(search.toLowerCase())
    );
  });

  const totalReferred = referrals.length;
  const inPipelineCount = referrals.filter((r) => r.stage !== "hired" && r.stage !== "rejected").length;
  const hiredCount = referrals.filter((r) => r.stage === "hired").length;
  const totalBonusPaid = referrals
    .filter((r) => r.bonusStatus === "paid")
    .reduce((sum, r) => sum + r.bonusAmount, 0);

  return (
    <div className="space-y-6">
      {/* Hero Announcement Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-700 p-6 text-white shadow-lg shadow-emerald-900/20">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-xs">
              <Gift size={13} className="text-emerald-200" />
              <span>Corporate Talent Sourcing Program</span>
            </div>
            <h2 className="text-xl font-black sm:text-2xl">
              Refer Exceptional Peers & Earn ₹50,000 Referral Bonus
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
              Help build our high-performing team. Refer your former colleagues, university alumni, and direct connections to open requisitions and receive a corporate bonus upon their 90-day retention.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenSubmitReferralModal()}
            className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-extrabold text-emerald-800 shadow-lg hover:bg-emerald-50 transition active:scale-95 cursor-pointer shrink-0"
          >
            <UserPlus size={16} />
            <span>Submit New Referral</span>
          </button>
        </div>

        {/* Ambient background decoration */}
        <div className="absolute -right-8 -bottom-8 h-48 w-48 rounded-full bg-white/10 blur-2xl pointer-events-none" />
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Referred</span>
          <p className="mt-1.5 text-2xl font-black text-slate-900 dark:text-white">{totalReferred}</p>
          <p className="mt-0.5 text-[11px] text-slate-400">Peers in talent database</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">In ATS Pipeline</span>
          <p className="mt-1.5 text-2xl font-black text-slate-900 dark:text-white">{inPipelineCount}</p>
          <p className="mt-0.5 text-[11px] text-slate-400">Under active evaluation</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Successfully Hired</span>
          <p className="mt-1.5 text-2xl font-black text-emerald-600 dark:text-emerald-400">{hiredCount}</p>
          <p className="mt-0.5 text-[11px] text-slate-400">Joined our company</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Disbursed Bonus</span>
          <p className="mt-1.5 text-2xl font-black text-emerald-600 dark:text-emerald-400">
            ₹{totalBonusPaid.toLocaleString("en-IN")}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">Paid out to date</p>
        </div>
      </div>

      {/* Referrals Ledger Table */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {isEmployeeOnly ? "My Submitted Referrals & Status" : "Enterprise Referral Submissions Ledger"}
          </h3>

          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search referrals..."
              className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-1.5 text-xs text-slate-900 shadow-2xs focus:border-emerald-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400">
                  <th className="px-5 py-3.5">Candidate Name</th>
                  <th className="px-5 py-3.5">Target Role</th>
                  {!isEmployeeOnly && <th className="px-5 py-3.5">Referred By</th>}
                  <th className="px-5 py-3.5">Relationship</th>
                  <th className="px-5 py-3.5">Pipeline Stage</th>
                  <th className="px-5 py-3.5 text-right">Referral Bonus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs dark:divide-slate-800">
                {filteredReferrals.length === 0 ? (
                  <tr>
                    <td colSpan={isEmployeeOnly ? 5 : 6} className="px-5 py-10 text-center text-slate-400">
                      <Users size={28} className="mx-auto mb-2 text-slate-300 dark:text-slate-700" />
                      <p className="font-semibold text-slate-700 dark:text-slate-300">No Referrals Recorded</p>
                      <p className="text-xs text-slate-400 mt-0.5">Click &ldquo;Submit New Referral&rdquo; to introduce your contacts.</p>
                    </td>
                  </tr>
                ) : (
                  filteredReferrals.map((ref) => (
                    <tr key={ref.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-slate-900 dark:text-white">{ref.candidateName}</div>
                        <div className="text-[11px] text-slate-500">{ref.candidateEmail}</div>
                      </td>
                      <td className="px-5 py-3.5 font-medium text-slate-700 dark:text-slate-300">
                        {ref.targetJobTitle}
                      </td>
                      {!isEmployeeOnly && (
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-400">
                          {ref.referrerName} ({ref.referrerDepartment})
                        </td>
                      )}
                      <td className="px-5 py-3.5 text-slate-500">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {ref.relationship}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            ref.stage === "hired"
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                              : ref.stage === "offered"
                              ? "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                              : "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                          }`}
                        >
                          {ref.stage.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="font-bold text-emerald-600 dark:text-emerald-400">
                          ₹{ref.bonusAmount.toLocaleString("en-IN")}
                        </div>
                        <span
                          className={`inline-block mt-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            ref.bonusStatus === "paid"
                              ? "text-emerald-600"
                              : ref.bonusStatus === "eligible_on_90d"
                              ? "text-blue-600"
                              : "text-amber-600"
                          }`}
                        >
                          {ref.bonusStatus.replace(/_/g, " ")}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Quick Requisitions Ready for Referrals */}
      <div className="space-y-3 pt-2">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Active Job Requisitions Ready for Referrals
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {activeJobs.slice(0, 4).map((job) => (
            <div
              key={job.id}
              className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs hover:border-emerald-400 transition dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between"
            >
              <div>
                <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  {job.department}
                </span>
                <h4 className="mt-2 text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                  {job.title}
                </h4>
                <p className="mt-1 text-[11px] text-slate-500 font-mono">
                  {job.salaryRange}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onOpenSubmitReferralModal(job.id)}
                className="mt-3 flex items-center justify-center gap-1 rounded-lg bg-slate-100 py-1.5 text-[11px] font-bold text-slate-800 hover:bg-emerald-50 hover:text-emerald-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300 transition cursor-pointer"
              >
                <span>Refer Peer for Role</span>
                <ArrowRight size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
