"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  X,
  User,
  Mail,
  Phone,
  Briefcase,
  Building2,
  Calendar,
  Star,
  FileCheck2,
  UserCheck,
  ArrowRight,
  ExternalLink,
  Sparkles,
  Handshake,
  Download,
  Eye,
  CheckCircle2,
  AlertCircle,
  FileText,
  TableProperties,
} from "lucide-react";
import {
  Candidate,
  CandidateStage,
  JobOpening,
  CandidateEvaluations,
  DEFAULT_EVALUATION_CRITERIA,
} from "@/types/recruitment";
import { UserAvatar } from "@/components/common/UserAvatar";
import { downloadCandidateProfilePdf } from "@/lib/pdf/generateCandidateProfilePdf";
import { sanitizeCandidateRecord } from "@/services/recruitment.service";
import { CandidatePdfPreviewModal } from "./CandidatePdfPreviewModal";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import toast from "react-hot-toast";

interface CandidateModalProps {
  isOpen: boolean;
  candidate: Candidate | null;
  job?: JobOpening | null;
  onUpdateStage: (id: string, stage: CandidateStage) => void;
  onSaveCandidate: (cand: Partial<Candidate>) => void;
  onClose: () => void;
}

export function CandidateModal({
  isOpen,
  candidate,
  job,
  onUpdateStage,
  onSaveCandidate,
  onClose,
}: CandidateModalProps) {
  const c = candidate ? sanitizeCandidateRecord(candidate) : null;

  const [stage, setStage] = useState<CandidateStage>("applied");
  const [rating, setRating] = useState(4);
  const [notes, setNotes] = useState("");
  const [evaluations, setEvaluations] = useState<CandidateEvaluations>(() => candidate?.evaluations || {});
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);

  useEffect(() => {
    if (candidate) {
      const clean = sanitizeCandidateRecord(candidate);
      setStage(clean.stage);
      setRating(clean.rating || 4);
      setNotes(clean.notes || "");
      setEvaluations(clean.evaluations || {});
    }
  }, [candidate]);

  if (!isOpen || !c) return null;

  const ratedEntries = Object.entries(evaluations).filter(
    ([k, v]) => k !== "recommendation" && typeof v === "number" && (v as number) >= 1 && (v as number) <= 5
  );

  const totalScore = ratedEntries.reduce((sum, [, v]) => sum + (v as number), 0);
  const hasEvaluations = ratedEntries.length > 0;
  const totalPercentage = hasEvaluations ? Math.round((totalScore / 40) * 100) : 0;

  const handleSetCriterionLevel = (key: keyof CandidateEvaluations, level: number) => {
    setEvaluations((prev) => {
      const isAlreadySelected = prev[key] === level;
      const updated: CandidateEvaluations = {
        ...prev,
        [key]: isAlreadySelected ? undefined : level,
      };

      const remainingRated = Object.entries(updated)
        .filter(([k, v]) => k !== "recommendation" && typeof v === "number" && (v as number) >= 1 && (v as number) <= 5)
        .map(([, v]) => v as number);

      if (remainingRated.length === 0) {
        return { ...updated, recommendation: undefined };
      }

      const score = remainingRated.reduce((sum, v) => sum + v, 0);
      const avg = score / remainingRated.length;
      const rec =
        avg >= 4.2
          ? "Strong Hire"
          : avg >= 3.2
          ? "Hire"
          : avg >= 2.5
          ? "Hold / Re-evaluate"
          : "Do Not Hire";

      // Also sync rating star value
      const computedRating = Math.min(5, Math.max(1, Math.round(avg)));
      setRating(computedRating);

      return { ...updated, recommendation: rec };
    });
  };

  const handleSaveNotes = () => {
    onSaveCandidate({
      id: c.id,
      name: c.name,
      email: c.email,
      phone: c.phone,
      education: c.education,
      skills: c.skills,
      stage,
      rating,
      notes,
      evaluations,
    });
    onClose();
  };

  const candidateWithEvaluations: Candidate = {
    ...c,
    stage,
    rating,
    notes,
    evaluations,
  };

  const handleDirectDownloadPdf = () => {
    try {
      downloadCandidateProfilePdf(candidateWithEvaluations, job);
      toast.success(`Dossier PDF downloaded for ${c.name}`);
    } catch (err) {
      toast.error("Failed to generate PDF download.");
    }
  };

  const stages: SelectOption[] = [
    { value: "applied", label: "1. New Applicant", colorDot: "#6366f1", badge: "Inbox", badgeColor: "indigo" },
    { value: "shortlisted", label: "2. Shortlisted", colorDot: "#3b82f6", badge: "Review", badgeColor: "blue" },
    { value: "tech_interview", label: "3. Technical Interview", colorDot: "#8b5cf6", badge: "Live", badgeColor: "purple" },
    { value: "hr_round", label: "4. HR Culture Round", colorDot: "#06b6d4", badge: "Culture", badgeColor: "blue" },
    { value: "offered", label: "5. Offer Extended", colorDot: "#f59e0b", badge: "Offer", badgeColor: "amber" },
    { value: "hired", label: "6. Hired & Onboarded", colorDot: "#10b981", badge: "Hired", badgeColor: "emerald" },
    { value: "rejected", label: "Archived / Rejected", colorDot: "#f43f5e", badge: "Archived", badgeColor: "rose" },
  ];

  const matchScore = c.jobMatchScore ?? 85;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs" />
        <div className="relative w-full max-w-3xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 flex flex-col max-h-[92vh]">
          {/* Header */}
          <div className="flex items-start justify-between border-b border-slate-100 p-5 dark:border-slate-800 shrink-0">
            <div className="flex items-center gap-3.5">
              <UserAvatar name={c.name} size="lg" shape="circle" className="ring-2 ring-indigo-500/20" />
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {c.name}
                  </h3>
                  <span className="font-mono text-[10px] text-slate-400">
                    {c.id}
                  </span>
                  {c.jobMatchScore !== undefined && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      <Sparkles size={11} />
                      {matchScore}% Match
                    </span>
                  )}
                  {c.isReferral && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                      <Handshake size={11} />
                      Ref: {c.referralEmployeeId}
                    </span>
                  )}
                </div>
                <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold mt-0.5">
                  Applied for: {c.appliedJobTitle} • {c.department}
                </p>
              </div>
            </div>
            <button onClick={onClose} className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
              <X size={18} />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="p-5 space-y-4 overflow-y-auto flex-1">
            {/* Executive PDF Dossier Actions Card */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/90 via-purple-50/70 to-pink-50/50 p-3.5 dark:border-indigo-900/60 dark:bg-slate-800/90">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/30">
                  <FileText size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    Candidate Profile Dossier PDF
                  </h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    Includes AI Match, Employee Referral & 8-Parameter Interview Evaluation Matrix Table
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPdfModalOpen(true)}
                  className="flex items-center gap-1 rounded-xl border border-indigo-200 bg-white px-3.5 py-1.5 text-xs font-bold text-indigo-700 shadow-2xs hover:bg-indigo-50 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300 transition"
                >
                  <Eye size={13} />
                  <span>View PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleDirectDownloadPdf}
                  className="flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-indigo-700 transition"
                >
                  <Download size={13} />
                  <span>Download PDF</span>
                </button>
              </div>
            </div>

            {/* AI Job Match & Skill Compatibility Section */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Sparkles size={14} className="text-indigo-500" />
                  AI Job Match & Compatibility
                </span>
                <span
                  className={`text-xs font-black ${
                    matchScore >= 80
                      ? "text-emerald-600 dark:text-emerald-400"
                      : matchScore >= 60
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-indigo-600 dark:text-indigo-400"
                  }`}
                >
                  {matchScore}% Match
                </span>
              </div>

              {/* Match Progress Bar */}
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    matchScore >= 80
                      ? "bg-emerald-500"
                      : matchScore >= 60
                      ? "bg-amber-500"
                      : "bg-indigo-500"
                  }`}
                  style={{ width: `${matchScore}%` }}
                />
              </div>

              {/* Matched vs Missing Skills */}
              <div className="mt-3 space-y-2">
                {c.matchedSkills && c.matchedSkills.length > 0 && (
                  <div>
                    <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                      ✓ Matched Role Competencies ({c.matchedSkills.length}):
                    </span>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {c.matchedSkills.map((sk: string) => (
                        <span
                          key={sk}
                          className="rounded-md bg-emerald-100/80 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {c.missingSkills && c.missingSkills.length > 0 && (
                  <div>
                    <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-400">
                      Skill Gaps for Role ({c.missingSkills.length}):
                    </span>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {c.missingSkills.map((sk: string) => (
                        <span
                          key={sk}
                          className="rounded-md bg-amber-100/80 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Candidate's Full Extracted Skills */}
                {c.skills && c.skills.length > 0 && (
                  <div className="border-t border-slate-200/60 pt-2 dark:border-slate-700/60">
                    <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                      Candidate Skill Portfolio:
                    </span>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {c.skills.map((sk: string) => (
                        <span
                          key={sk}
                          className="rounded-md bg-slate-200/80 px-2 py-0.5 text-[10px] font-medium text-slate-800 dark:bg-slate-700 dark:text-slate-200"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* INTERVIEWER EVALUATION MATRIX TABLE (Table Form • 5 Options per Field) */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900/80">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                    <TableProperties size={15} className="text-indigo-600" />
                    Interviewer Assessment Matrix (Table Form • 5 Options)
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Click any level (1–5) to rate candidate. Ratings directly generate the PDF table.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-mono font-bold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                    {hasEvaluations ? `Score: ${totalScore} / 40 (${totalPercentage}%)` : "Score: -- / 40 (Not Evaluated)"}
                  </span>
                  <span
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                      !hasEvaluations
                        ? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                        : totalScore >= 34
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : totalScore >= 28
                        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                        : totalScore >= 22
                        ? "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                        : "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                    }`}
                  >
                    {evaluations.recommendation || (hasEvaluations ? "Under Review" : "Pending Evaluation")}
                  </span>
                </div>
              </div>

              {/* Matrix Table */}
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-[10px] uppercase font-bold text-slate-500">
                      <th className="py-2.5 px-3 min-w-[150px]">Competency Parameter</th>
                      <th className="py-2.5 px-2 text-center min-w-[65px]">1: Novice</th>
                      <th className="py-2.5 px-2 text-center min-w-[65px]">2: Basic</th>
                      <th className="py-2.5 px-2 text-center min-w-[70px]">3: Proficient</th>
                      <th className="py-2.5 px-2 text-center min-w-[70px]">4: Advanced</th>
                      <th className="py-2.5 px-2 text-center min-w-[65px]">5: Expert</th>
                      <th className="py-2.5 px-3 text-right min-w-[95px]">Assessed Level</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {DEFAULT_EVALUATION_CRITERIA.map((criterion) => {
                      const currentVal = evaluations[criterion.key];
                      const isRated = typeof currentVal === "number" && currentVal >= 1 && currentVal <= 5;
                      const levelName = isRated ? criterion.levels[currentVal - 1]?.split(" - ")[1] : "Unrated";

                      return (
                        <tr key={criterion.key} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
                          <td className="py-2.5 px-3">
                            <span className="font-bold text-slate-900 dark:text-slate-100 block text-xs">
                              {criterion.label}
                            </span>
                            <span className="text-[10px] text-slate-400 block truncate max-w-[200px]">
                              {criterion.description}
                            </span>
                          </td>

                          {/* 5 Selectable Options */}
                          {[1, 2, 3, 4, 5].map((lvl) => {
                            const isSelected = isRated && currentVal === lvl;
                            return (
                              <td key={lvl} className="py-2 px-1 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleSetCriterionLevel(criterion.key, lvl)}
                                  title={criterion.levels[lvl - 1]}
                                  className={`w-full py-1.5 px-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                                    isSelected
                                      ? "bg-indigo-600 text-white shadow-xs scale-105 ring-2 ring-indigo-500/30"
                                      : "bg-slate-100 hover:bg-slate-200 text-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300"
                                  }`}
                                >
                                  {lvl}
                                </button>
                              </td>
                            );
                          })}

                          <td className="py-2.5 px-3 text-right">
                            {isRated ? (
                              <span
                                className={`inline-block font-mono text-[10px] font-bold px-2 py-0.5 rounded-md ${
                                  currentVal >= 4
                                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                    : currentVal === 3
                                    ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                                    : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                                }`}
                              >
                                Lvl {currentVal} ({levelName})
                              </span>
                            ) : (
                              <span className="inline-block font-mono text-[10px] font-medium text-slate-400 dark:text-slate-500 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800">
                                Unrated
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Recommendation Selector */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Panel Hiring Recommendation:
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {(["Strong Hire", "Hire", "Hold / Re-evaluate", "Do Not Hire"] as const).map((rec) => (
                    <button
                      key={rec}
                      type="button"
                      onClick={() => setEvaluations((prev) => ({ ...prev, recommendation: rec }))}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                        evaluations.recommendation === rec
                          ? rec === "Strong Hire"
                            ? "bg-emerald-600 text-white shadow-xs"
                            : rec === "Hire"
                            ? "bg-indigo-600 text-white shadow-xs"
                            : rec === "Hold / Re-evaluate"
                            ? "bg-amber-500 text-white shadow-xs"
                            : "bg-rose-600 text-white shadow-xs"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {rec}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Internal Employee Referral Card */}
            {c.isReferral && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5 dark:border-amber-900/60 dark:bg-amber-950/30">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 dark:text-amber-300">
                    <Handshake size={15} className="text-amber-600 dark:text-amber-400" />
                    <span>Internal Employee Referral</span>
                  </div>
                  <span className="rounded-md bg-amber-200 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-900 dark:bg-amber-900 dark:text-amber-200">
                    ID: {c.referralEmployeeId}
                  </span>
                </div>
                <div className="mt-2 text-xs text-amber-900 dark:text-amber-200">
                  <p>
                    <strong>Referred by:</strong> {c.referralEmployeeName || "Employee"} •{" "}
                    {c.referralDepartment || "Department"}
                  </p>
                  {c.referralNotes && (
                    <p className="mt-1 rounded-xl bg-amber-100/70 p-2 text-[11px] text-amber-900 italic dark:bg-amber-900/40 dark:text-amber-200">
                      "{c.referralNotes}"
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Demographics */}
            <div className="grid grid-cols-2 gap-2.5 rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800/50 text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Email Address</span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 truncate mt-0.5">
                  {c.email}
                </p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Contact Phone</span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 truncate mt-0.5">
                  {c.phone}
                </p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Experience & Company</span>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">
                  {c.experienceYears} Years • {c.currentCompany || "N/A"}
                </p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Education</span>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5 truncate">
                  {c.education || "Bachelor of Technology in Computer Science"}
                </p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Current Salary</span>
                <p className="font-bold text-slate-700 dark:text-slate-300 mt-0.5 font-mono">
                  {c.currentSalary || "INR 18,00,000"}
                </p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Expected CTC</span>
                <p className="font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 font-mono">
                  {c.expectedSalary || "INR 24,00,000"}
                </p>
              </div>
              <div className="col-span-2">
                <span className="text-[10px] uppercase font-bold text-slate-400">Notice Period</span>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">
                  {c.noticePeriod || "30 Days"}
                </p>
              </div>
            </div>

            {/* Pipeline Stage Select */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 block mb-1">
                Pipeline Stage
              </label>
              <CustomSelect
                value={stage}
                onChange={(val) => {
                  const s = val as CandidateStage;
                  setStage(s);
                  onUpdateStage(c.id, s);
                }}
                options={stages}
                placeholder="Select stage..."
                size="md"
              />
            </div>

            {/* Rating */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Overall Candidate Rating
              </label>
              <div className="mt-1 flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`p-1 transition ${
                      star <= rating ? "text-amber-400 fill-amber-400" : "text-slate-300 dark:text-slate-600"
                    }`}
                  >
                    <Star size={18} className={star <= rating ? "fill-amber-400" : ""} />
                  </button>
                ))}
                <span className="ml-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                  {rating} of 5 Stars ({evaluations.recommendation || "Hire"})
                </span>
              </div>
            </div>

            {/* Interview & Review Notes */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Interviewer & Evaluation Notes
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Candidate strengths, code review feedback, cultural fit, salary negotiation notes..."
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>

            {/* Quick Workflow Action Shortcuts */}
            <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-3.5 dark:border-indigo-950 dark:bg-slate-800/80">
              <span className="text-[10px] font-bold uppercase text-indigo-700 dark:text-indigo-400">
                Automated Lifecycle Actions
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link
                  href={`/employee/add?candidateId=${encodeURIComponent(c.id)}&name=${encodeURIComponent(c.name)}&email=${encodeURIComponent(
                    c.email || ""
                  )}&phone=${encodeURIComponent(c.phone || "")}&department=${encodeURIComponent(
                    c.department
                  )}&designation=${encodeURIComponent(
                    c.appliedJobTitle
                  )}&salary=${encodeURIComponent(
                    (c.expectedSalary || c.currentSalary || "1800000").replace(/[^0-9]/g, "")
                  )}`}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-700 transition"
                >
                  <UserCheck size={14} />
                  <span>Onboard Employee</span>
                </Link>

                <Link
                  href="/employee?tab=offer"
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-white py-2 text-xs font-bold text-indigo-700 shadow-2xs hover:bg-indigo-50 dark:border-indigo-900 dark:bg-slate-900 dark:text-indigo-300 transition"
                >
                  <FileCheck2 size={14} />
                  <span>Issue Offer Letter</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-between items-center gap-2.5 border-t border-slate-100 p-4 dark:border-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => setIsPdfModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 cursor-pointer"
            >
              <Eye size={14} className="text-indigo-500" />
              <span>Preview PDF Dossier</span>
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveNotes}
                className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 cursor-pointer shadow-md"
              >
                Save Evaluation
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* PDF Dossier Preview Modal */}
      {isPdfModalOpen && c && (
        <CandidatePdfPreviewModal
          isOpen={isPdfModalOpen}
          candidate={candidateWithEvaluations}
          job={job}
          onClose={() => setIsPdfModalOpen(false)}
        />
      )}
    </>
  );
}
