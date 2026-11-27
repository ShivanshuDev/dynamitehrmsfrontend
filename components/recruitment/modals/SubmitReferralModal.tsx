"use client";

import React, { useState } from "react";
import { X, UserPlus, Gift, Briefcase, Mail, Phone, HeartHandshake, ShieldCheck } from "lucide-react";
import { JobOpening, EmployeeReferral } from "@/types/recruitment";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import toast from "react-hot-toast";

interface SubmitReferralModalProps {
  isOpen: boolean;
  jobs: JobOpening[];
  currentUser?: {
    id?: string;
    name?: string;
    department?: string;
  };
  onSubmit: (ref: Partial<EmployeeReferral>) => void;
  onClose: () => void;
}

const RELATIONSHIP_OPTIONS: SelectOption[] = [
  { value: "Former Colleague", label: "Former Colleague", badge: "Direct Work History", badgeColor: "blue" },
  { value: "University Alumni", label: "University Alumni", badge: "College / Alma Mater", badgeColor: "purple" },
  { value: "Direct Network", label: "Direct Professional Network", badge: "LinkedIn / Meetup", badgeColor: "indigo" },
  { value: "Other", label: "Other Personal Connection", badge: "Personal", badgeColor: "amber" },
];

export function SubmitReferralModal({
  isOpen,
  jobs,
  currentUser,
  onSubmit,
  onClose,
}: SubmitReferralModalProps) {
  const activeJobs = jobs.filter((j) => j.status === "active");

  const [candidateName, setCandidateName] = useState("");
  const [candidateEmail, setCandidateEmail] = useState("");
  const [candidatePhone, setCandidatePhone] = useState("+91 ");
  const [targetJobId, setTargetJobId] = useState(activeJobs[0]?.id || "JOB-101");
  const [relationship, setRelationship] = useState<EmployeeReferral["relationship"]>("Former Colleague");
  const [referralNotes, setReferralNotes] = useState("");

  if (!isOpen) return null;

  const jobOptions: SelectOption[] = activeJobs.map((j) => ({
    value: j.id,
    label: `${j.title} (${j.department})`,
    badge: j.salaryRange,
    badgeColor: "emerald",
  }));

  const selectedJob = activeJobs.find((j) => j.id === targetJobId) || activeJobs[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateName.trim() || !candidateEmail.trim()) {
      toast.error("Please fill in candidate's name and email.");
      return;
    }

    onSubmit({
      referrerId: (currentUser as any)?.employeeId || currentUser?.id || "EMP-001",
      referrerName: currentUser?.name || "Active Employee",
      referrerDepartment: currentUser?.department || "Operations",
      candidateName: candidateName.trim(),
      candidateEmail: candidateEmail.trim(),
      candidatePhone: candidatePhone.trim(),
      targetJobId: selectedJob?.id || "JOB-101",
      targetJobTitle: selectedJob?.title || "Senior Software Engineer",
      relationship,
      referralNotes: referralNotes.trim(),
    });

    toast.success(`Referral for ${candidateName} submitted! Candidate queued in ATS pipeline.`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400">
              <Gift size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Submit Employee Referral
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Earn ₹50,000 corporate referral bonus upon successful 90-day hire completion
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Target Job */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Open Requisition / Target Role
            </label>
            <CustomSelect
              options={jobOptions}
              value={targetJobId}
              onChange={(val) => setTargetJobId(val)}
              placeholder="Select active role..."
            />
          </div>

          {/* Candidate Name */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Referred Candidate Full Name
            </label>
            <input
              type="text"
              required
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              placeholder="e.g. Radhika Sharma"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 shadow-2xs focus:border-emerald-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-950 dark:text-white"
            />
          </div>

          {/* Email & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Candidate Email
              </label>
              <div className="relative">
                <Mail size={14} className="absolute left-3 top-3 text-slate-400 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={candidateEmail}
                  onChange={(e) => setCandidateEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-emerald-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Candidate Phone
              </label>
              <div className="relative">
                <Phone size={14} className="absolute left-3 top-3 text-slate-400 pointer-events-none" />
                <input
                  type="tel"
                  required
                  value={candidatePhone}
                  onChange={(e) => setCandidatePhone(e.target.value)}
                  placeholder="+91 98450 00000"
                  className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-emerald-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Relationship */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Professional Relationship
            </label>
            <CustomSelect
              options={RELATIONSHIP_OPTIONS}
              value={relationship}
              onChange={(val) => setRelationship(val as EmployeeReferral["relationship"])}
            />
          </div>

          {/* Recommendation Notes */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Why do you recommend this candidate? (Endorsement & Key Strengths)
            </label>
            <textarea
              rows={3}
              required
              value={referralNotes}
              onChange={(e) => setReferralNotes(e.target.value)}
              placeholder="e.g. Worked closely for 2 years at previous employer. Unsurpassed knowledge in microservice reliability, quick problem solver, and a terrific team player."
              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-900 shadow-2xs focus:border-emerald-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-950 dark:text-white"
            />
          </div>

          {/* Bonus callout */}
          <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 dark:border-emerald-900/40 dark:bg-emerald-950/20">
            <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div className="text-[11px] text-emerald-800 dark:text-emerald-300">
              <span className="font-bold">Referral Policy:</span> Once your referred peer joins and completes the mandatory 90-day retention period, your ₹50,000 bonus will be automatically credited to your payroll cycle.
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-emerald-600/30 hover:from-emerald-500 hover:to-teal-500 transition active:scale-95 cursor-pointer"
            >
              <UserPlus size={14} />
              Submit Referral
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
