"use client";

import React from "react";
import {
  Calendar,
  Star,
  Sparkles,
  Handshake,
  Download,
  Eye,
  UserCheck,
  Briefcase,
  Building2,
  FileText,
  Clock,
  ArrowRight,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import { Candidate, CandidateStage, JobOpening } from "@/types/recruitment";
import { UserAvatar } from "@/components/common/UserAvatar";
import { sanitizeCandidateRecord } from "@/services/recruitment.service";

interface CandidatePipelineTabProps {
  candidates: Candidate[];
  jobs: JobOpening[];
  onSelectCandidate: (candidate: Candidate) => void;
  onUpdateStage: (id: string, stage: CandidateStage) => void;
  onPreviewPdf: (candidate: Candidate) => void;
  onScheduleInterview: (candidate: Candidate) => void;
  onCreateOffer: (candidate: Candidate) => void;
  canManagePipeline?: boolean;
}

const STAGES: { id: CandidateStage; label: string; color: string; badgeBg: string }[] = [
  { id: "applied", label: "Applied", color: "border-slate-300 bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300", badgeBg: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300" },
  { id: "shortlisted", label: "Shortlisted", color: "border-blue-300 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300", badgeBg: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300" },
  { id: "tech_interview", label: "Tech Round", color: "border-indigo-300 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300", badgeBg: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300" },
  { id: "hr_round", label: "HR Culture", color: "border-purple-300 bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300", badgeBg: "bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300" },
  { id: "offered", label: "Offer Extended", color: "border-amber-300 bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300", badgeBg: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300" },
  { id: "hired", label: "Hired", color: "border-emerald-300 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300", badgeBg: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" },
];

export function CandidatePipelineTab({
  candidates,
  jobs,
  onSelectCandidate,
  onUpdateStage,
  onPreviewPdf,
  onScheduleInterview,
  onCreateOffer,
  canManagePipeline = true,
}: CandidatePipelineTabProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {STAGES.map((col) => {
        const stageCandidates = candidates.filter((c) => c.stage === col.id);

        return (
          <div
            key={col.id}
            className="flex flex-col rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3 dark:border-slate-800/80 dark:bg-slate-900/40"
          >
            {/* Column Header */}
            <div className="mb-3 flex items-center justify-between border-b border-slate-200/60 pb-2.5 dark:border-slate-800/60">
              <span className={`inline-flex items-center rounded-lg px-2 py-0.5 text-xs font-bold ${col.badgeBg}`}>
                {col.label}
              </span>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-200/80 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {stageCandidates.length}
              </span>
            </div>

            {/* Candidates Stack */}
            <div className="flex-1 space-y-3">
              {stageCandidates.length === 0 ? (
                <div className="flex h-32 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 p-4 text-center dark:border-slate-800">
                  <p className="text-xs text-slate-400">No applicants in this stage</p>
                </div>
              ) : (
                stageCandidates.map((rawCand) => {
                  const cand = sanitizeCandidateRecord(rawCand);
                  return (
                    <div
                      key={cand.id}
                      className="group relative rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-2xs hover:border-indigo-400 hover:shadow-md transition dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500"
                    >
                      {/* Top Header */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <UserAvatar
                            name={cand.name}
                            src={cand.avatar}
                            className="h-7 w-7 text-xs font-bold"
                          />
                          <div>
                            <button
                              type="button"
                              onClick={() => onSelectCandidate(cand)}
                              className="text-left text-xs font-bold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400 line-clamp-1 cursor-pointer"
                            >
                              {cand.name}
                            </button>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                              {cand.appliedJobTitle}
                            </p>
                          </div>
                        </div>

                        {/* Match score badge */}
                        {cand.jobMatchScore !== undefined && (
                          <span
                            className={`shrink-0 inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                              cand.jobMatchScore >= 90
                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                                : cand.jobMatchScore >= 80
                                ? "bg-blue-50 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                                : "bg-amber-50 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                            }`}
                          >
                            <Sparkles size={10} />
                            {cand.jobMatchScore}%
                          </span>
                        )}
                      </div>

                      {/* Referral Badge */}
                      {cand.isReferral && (
                        <div className="mt-2 flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                          <Handshake size={11} className="shrink-0 text-emerald-600" />
                          <span className="truncate">Ref: {cand.referralEmployeeName || "Employee"}</span>
                        </div>
                      )}

                      {/* Rating & Exp */}
                      <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <div className="flex items-center gap-1 text-amber-500">
                          <Star size={12} fill="currentColor" />
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {cand.rating || 4}.0
                          </span>
                        </div>
                        <span className="text-[10px]">{cand.experienceYears}y exp</span>
                      </div>

                      {/* Offer details preview if offered */}
                      {cand.stage === "offered" && cand.offerDetails && (
                        <div className="mt-2 rounded-lg bg-amber-50/70 p-1.5 text-[10px] font-mono text-amber-800 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-200/60 dark:border-amber-900/50">
                          CTC: ₹{(cand.offerDetails.ctc / 100000).toFixed(1)}L | Joining: {cand.offerDetails.joiningDate}
                        </div>
                      )}

                      {/* Actions footer */}
                      <div className="mt-3 flex items-center justify-between gap-1 border-t border-slate-100 pt-2 dark:border-slate-800">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onSelectCandidate(cand)}
                            title="Candidate Profile & Scorecard"
                            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400 cursor-pointer"
                          >
                            <Eye size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onPreviewPdf(cand)}
                            title="Preview Vector PDF Dossier"
                            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400 cursor-pointer"
                          >
                            <Download size={13} />
                          </button>
                        </div>

                        {canManagePipeline && (
                          <div className="flex items-center gap-1">
                            {/* Fast Action Buttons */}
                            {cand.stage === "shortlisted" && (
                              <button
                                type="button"
                                onClick={() => onScheduleInterview(cand)}
                                title="Schedule Interview"
                                className="flex items-center gap-0.5 rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300 cursor-pointer"
                              >
                                <Calendar size={10} />
                                Schedule
                              </button>
                            )}

                            {cand.stage === "tech_interview" && (
                              <button
                                type="button"
                                onClick={() => onUpdateStage(cand.id, "hr_round")}
                                title="Advance to HR Round"
                                className="flex items-center gap-0.5 rounded-md bg-purple-50 px-1.5 py-0.5 text-[10px] font-bold text-purple-700 hover:bg-purple-100 dark:bg-purple-950/60 dark:text-purple-300 cursor-pointer"
                              >
                                <ArrowRight size={10} />
                                HR Round
                              </button>
                            )}

                            {cand.stage === "hr_round" && (
                              <button
                                type="button"
                                onClick={() => onCreateOffer(cand)}
                                title="Extend Formal Offer"
                                className="flex items-center gap-0.5 rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 hover:bg-amber-100 dark:bg-amber-950/60 dark:text-amber-300 cursor-pointer"
                              >
                                <FileText size={10} />
                                Offer
                              </button>
                            )}

                            {cand.stage === "offered" && (
                              <button
                                type="button"
                                onClick={() => onUpdateStage(cand.id, "hired")}
                                title="Candidate Accepted - Mark Hired"
                                className="flex items-center gap-0.5 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 cursor-pointer"
                              >
                                <UserCheck size={10} />
                                Mark Hired
                              </button>
                            )}

                            {cand.stage === "hired" && (
                              <Link
                                href="/employee"
                                className="flex items-center gap-0.5 rounded-md bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white hover:bg-emerald-500 shadow-2xs cursor-pointer"
                              >
                                <UserPlus size={10} />
                                Onboard
                              </Link>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
