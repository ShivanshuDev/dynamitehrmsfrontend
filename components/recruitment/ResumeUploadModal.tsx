"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  UploadCloud,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  Users,
  Building2,
  Star,
  UserCheck,
  ArrowRight,
  Download,
  Eye,
  TableProperties,
} from "lucide-react";
import {
  JobOpening,
  Candidate,
  CandidateStage,
  CandidateEvaluations,
  DEFAULT_EVALUATION_CRITERIA,
} from "@/types/recruitment";
import {
  parseResumeText,
  matchCandidateWithJob,
  SAMPLE_RESUMES,
  JobMatchResult,
} from "@/lib/resumeParser";
import { downloadCandidateProfilePdf } from "@/lib/pdf/generateCandidateProfilePdf";
import { CandidatePdfPreviewModal } from "./CandidatePdfPreviewModal";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import toast from "react-hot-toast";

interface ResumeUploadModalProps {
  isOpen: boolean;
  jobs: JobOpening[];
  onCandidateCreated: (candidateData: Partial<Candidate>) => void;
  onClose: () => void;
}

const SAMPLE_REFERRING_EMPLOYEES = [
  { id: "WD-1001", name: "Shivanshu Mishra", dept: "Engineering & Tech" },
  { id: "WD-1002", name: "Ananya Deshmukh", dept: "Finance & Payroll" },
  { id: "WD-1003", name: "Karthik Nair", dept: "Growth & Brand" },
  { id: "WD-1004", name: "Aarav Sharma", dept: "People & Culture" },
  { id: "WD-1009", name: "Rohan Verma", dept: "Experience & Design" },
];

const REFERRAL_OPTIONS: SelectOption[] = SAMPLE_REFERRING_EMPLOYEES.map((emp) => ({
  value: emp.id,
  label: `${emp.name} (${emp.id})`,
  badge: emp.dept,
  badgeColor: "purple",
}));

const INITIAL_STAGE_OPTIONS: SelectOption[] = [
  { value: "applied", label: "1. Applied", colorDot: "#6366f1" },
  { value: "shortlisted", label: "2. Shortlisted", colorDot: "#3b82f6" },
  { value: "tech_interview", label: "3. Technical Round", colorDot: "#8b5cf6" },
  { value: "hr_round", label: "4. HR Culture Round", colorDot: "#06b6d4" },
  { value: "offered", label: "5. Offer Extended", colorDot: "#f59e0b" },
  { value: "hired", label: "6. Hired", colorDot: "#10b981" },
];

export function ResumeUploadModal({
  isOpen,
  jobs,
  onCandidateCreated,
  onClose,
}: ResumeUploadModalProps) {
  const [selectedJobId, setSelectedJobId] = useState<string>(jobs[0]?.id || "JOB-101");
  const [resumeText, setResumeText] = useState<string>("");
  const [resumeFileName, setResumeFileName] = useState<string>("");
  const [matchResult, setMatchResult] = useState<JobMatchResult | null>(null);

  const jobOptions: SelectOption[] = jobs.map((j) => ({
    value: j.id,
    label: `${j.title} (${j.department})`,
    badge: j.experience,
    badgeColor: "indigo" as const,
    description: j.salaryRange,
  }));

  // Form Fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [experienceYears, setExperienceYears] = useState<number>(3);
  const [currentCompany, setCurrentCompany] = useState("");
  const [currentSalary, setCurrentSalary] = useState("");
  const [expectedSalary, setExpectedSalary] = useState("");
  const [noticePeriod, setNoticePeriod] = useState("30 Days");
  const [education, setEducation] = useState("Bachelor of Technology");
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [stage, setStage] = useState<CandidateStage>("shortlisted");
  const [rating, setRating] = useState<number>(4);
  const [notes, setNotes] = useState("");

  // Referral State
  const [isReferral, setIsReferral] = useState(false);
  const [selectedReferralEmpId, setSelectedReferralEmpId] = useState(
    SAMPLE_REFERRING_EMPLOYEES[0].id
  );
  const [referralNotes, setReferralNotes] = useState("");
  const [isPreviewPdfOpen, setIsPreviewPdfOpen] = useState(false);
  const [evaluations, setEvaluations] = useState<CandidateEvaluations>({});

  // Update selected job when jobs prop updates
  useEffect(() => {
    if (jobs.length > 0 && !jobs.some((j) => j.id === selectedJobId)) {
      setSelectedJobId(jobs[0].id);
    }
  }, [jobs, selectedJobId]);

  // Selected job entity
  const targetJob = jobs.find((j) => j.id === selectedJobId) || jobs[0];

  // Recalculate match when skills, exp or target job changes
  useEffect(() => {
    if (targetJob && skills.length > 0) {
      const match = matchCandidateWithJob(skills, experienceYears, targetJob);
      setMatchResult(match);
      setStage(match.recommendedStage);
    }
  }, [skills, experienceYears, targetJob]);

  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setResumeFileName(file.name);
    const toastId = toast.loading(`Parsing ${file.name}...`);

    try {
      const formData = new FormData();
      formData.append("file", file);
      if (targetJob) {
        formData.append("targetJob", JSON.stringify(targetJob));
      }

      const res = await fetch("/api/mcp/resume-parser", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const json = await res.json();
        const payload = json.data?.parsedData || json.data || {};
        const matchRes = json.data?.matchResult || payload.matchResult;
        
        if (payload.name || payload.email || payload.skills?.length > 0) {
          setName(payload.name || "");
          setEmail(payload.email || "");
          setPhone(payload.phone || "");
          setExperienceYears(payload.experienceYears || 3);
          setCurrentCompany(payload.currentCompany || "");
          setEducation(payload.education || "Bachelor of Technology");
          setSkills(payload.skills || []);
          if (payload.currentSalary) setCurrentSalary(payload.currentSalary);
          if (payload.expectedSalary) setExpectedSalary(payload.expectedSalary);
          if (payload.noticePeriod) setNoticePeriod(payload.noticePeriod);
          setNotes(payload.summary || "");
          setResumeText(payload.rawText || "");

          if (matchRes) {
            setMatchResult(matchRes);
            setStage(matchRes.recommendedStage || "shortlisted");
            setRating(matchRes.score >= 90 ? 5 : matchRes.score >= 75 ? 4 : 3);
          } else if (targetJob) {
            const match = matchCandidateWithJob(payload.skills, payload.experienceYears, targetJob);
            setMatchResult(match);
            setStage(match.recommendedStage);
            setRating(match.score >= 90 ? 5 : match.score >= 75 ? 4 : 3);
          }

          toast.success(`MCP parsed & matched profile for ${payload.name || file.name}!`, { id: toastId });
          return;
        }
      }
    } catch (err) {
      console.warn("Server parse failed:", err);
    }

    // Only fallback to FileReader for plain text files (.txt, .md), never binary PDFs
    const isTextFile = file.name.endsWith(".txt") || file.name.endsWith(".md");
    if (isTextFile) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        if (content) {
          setResumeText(content);
          processResume(content, file.name);
        }
        toast.dismiss(toastId);
      };
      reader.readAsText(file);
    } else {
      toast.dismiss(toastId);
      toast.error(`Could not parse ${file.name}. Please upload a standard PDF or text resume.`);
    }
  };

  const handleLoadSample = (sample: (typeof SAMPLE_RESUMES)[0]) => {
    setResumeFileName(`${sample.role.replace(/\s+/g, "_")}_Resume.pdf`);
    setResumeText(sample.text);
    processResume(sample.text, `${sample.role}_Resume.pdf`);
    toast.success(`Loaded sample: ${sample.label}`);
  };

  const processResume = (text: string, fileName?: string) => {
    const parsed = parseResumeText(text, fileName);
    setName(parsed.name || "");
    setEmail(parsed.email || "");
    setPhone(parsed.phone || "");
    setExperienceYears(parsed.experienceYears || 3);
    setCurrentCompany(parsed.currentCompany || "");
    setEducation(parsed.education || "Bachelor of Technology");
    setSkills(parsed.skills || []);
    if (parsed.currentSalary) setCurrentSalary(parsed.currentSalary);
    if (parsed.expectedSalary) setExpectedSalary(parsed.expectedSalary);
    if (parsed.noticePeriod) setNoticePeriod(parsed.noticePeriod);
    setNotes(parsed.summary || "");

    if (targetJob) {
      const match = matchCandidateWithJob(parsed.skills, parsed.experienceYears, targetJob);
      setMatchResult(match);
      setStage(match.recommendedStage);
      setRating(match.score >= 90 ? 5 : match.score >= 75 ? 4 : 3);
    }
  };

  const handleAddSkill = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && skillInput.trim()) {
      e.preventDefault();
      if (!skills.includes(skillInput.trim())) {
        setSkills([...skills, skillInput.trim()]);
      }
      setSkillInput("");
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const getDraftCandidate = (): Candidate => {
    const referringEmp = isReferral
      ? SAMPLE_REFERRING_EMPLOYEES.find((emp) => emp.id === selectedReferralEmpId) ||
        SAMPLE_REFERRING_EMPLOYEES[0]
      : null;

    return {
      id: "CAND-DRAFT",
      name: name.trim() || "Prospective Candidate",
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      appliedJobId: targetJob?.id || "JOB-101",
      appliedJobTitle: targetJob?.title || "Software Engineer",
      department: targetJob?.department || "Engineering & Tech",
      experienceYears: Number(experienceYears) || 0,
      currentCompany: currentCompany.trim() || undefined,
      currentSalary: currentSalary.trim() || undefined,
      expectedSalary: expectedSalary.trim() || undefined,
      noticePeriod: noticePeriod.trim() || undefined,
      education: education.trim() || undefined,
      skills,
      matchedSkills: matchResult?.matchedSkills || [],
      missingSkills: matchResult?.missingSkills || [],
      jobMatchScore: matchResult?.score || 85,
      isReferral,
      referralEmployeeId: referringEmp?.id,
      referralEmployeeName: referringEmp?.name,
      referralDepartment: referringEmp?.dept,
      referralNotes: isReferral ? referralNotes : undefined,
      resumeFileName: resumeFileName || "Uploaded_Resume.pdf",
      resumeText,
      stage,
      rating,
      notes,
      evaluations,
      appliedDate: new Date().toISOString().split("T")[0],
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Candidate Name is required");
      return;
    }

    const referringEmp = isReferral
      ? SAMPLE_REFERRING_EMPLOYEES.find((emp) => emp.id === selectedReferralEmpId) ||
        SAMPLE_REFERRING_EMPLOYEES[0]
      : null;

    const candidatePayload: Partial<Candidate> = {
      name: name.trim(),
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      appliedJobId: targetJob?.id || "JOB-101",
      appliedJobTitle: targetJob?.title || "Software Engineer",
      department: targetJob?.department || "Engineering & Tech",
      experienceYears: Number(experienceYears) || 0,
      currentCompany: currentCompany.trim() || undefined,
      currentSalary: currentSalary.trim() || undefined,
      expectedSalary: expectedSalary.trim() || undefined,
      noticePeriod: noticePeriod.trim() || undefined,
      education: education.trim() || undefined,
      skills,
      matchedSkills: matchResult?.matchedSkills || [],
      missingSkills: matchResult?.missingSkills || [],
      jobMatchScore: matchResult?.score || 85,
      isReferral,
      referralEmployeeId: referringEmp?.id,
      referralEmployeeName: referringEmp?.name,
      referralDepartment: referringEmp?.dept,
      referralNotes: isReferral ? referralNotes : undefined,
      resumeFileName: resumeFileName || "Uploaded_Resume.pdf",
      resumeText,
      stage,
      rating,
      notes,
      evaluations,
    };

    onCandidateCreated(candidatePayload);
    toast.success(`Candidate profile for ${name.trim()} created and added to pipeline!`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs" />
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/25">
              <Sparkles size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Add Candidate & AI Resume Matcher
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-400 dark:border-emerald-800">
                  Free MCP Server
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Model Context Protocol engine: Auto-extracts contact, experience, skills & matches job requisitions
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Body */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4 overflow-y-auto pr-1 flex-1 text-xs">
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-3.5 dark:border-indigo-900/60 dark:bg-indigo-950/40">
            <label className="text-[11px] font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-300 flex items-center gap-1.5 mb-1.5">
              <Briefcase size={14} className="text-indigo-600 dark:text-indigo-400" />
              1. Select Target Job Opening to Match *
            </label>
            <CustomSelect
              value={selectedJobId}
              onChange={(val) => setSelectedJobId(val)}
              options={jobOptions}
              searchable={true}
              placeholder="Select target job..."
              size="md"
            />
          </div>

          {/* Resume Upload / Sample Presets Box */}
          <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800 dark:bg-slate-900/60 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <UploadCloud size={15} className="text-indigo-500" />
                2. Upload Resume or Paste Text
              </label>
              {resumeFileName && (
                <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                  ✓ {resumeFileName}
                </span>
              )}
            </div>

            {/* Quick Demo Sample Resume Buttons */}
            <div>
              <span className="text-[10px] text-slate-400 font-medium">
                Instant Demo Presets (Click to Auto-Parse):
              </span>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {SAMPLE_RESUMES.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleLoadSample(sample)}
                    className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-900 dark:bg-slate-800 dark:text-indigo-300 transition-colors cursor-pointer"
                  >
                    ⚡ {sample.role}
                  </button>
                ))}
              </div>
            </div>

            {/* File Dropzone */}
            <div className="relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/75 p-3 text-center transition-colors hover:bg-slate-100/60 dark:border-slate-700 dark:bg-slate-800/40">
              <input
                type="file"
                accept=".txt,.pdf,.doc,.docx"
                onChange={handleFileUpload}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <FileText size={22} className="text-slate-400 mb-1" />
              <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                Click or drag & drop resume file (.txt, .pdf, .docx)
              </p>
              <p className="text-[10px] text-slate-400">
                AI parser will instantly extract contact, skills, and work history
              </p>
            </div>
          </div>

          {/* AI Match Result Card (Shown once processed) */}
          {matchResult && (
            <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 dark:border-sky-900/60 dark:bg-sky-950/40 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-sky-900 dark:text-sky-300 flex items-center gap-1.5">
                  <Sparkles size={14} className="text-sky-600 dark:text-sky-400" />
                  AI Job Alignment Score:
                </span>
                <span className="text-lg font-black text-sky-700 dark:text-sky-300 font-mono">
                  {matchResult.score}% Match
                </span>
              </div>

              {/* Progress Bar */}
              <div className="h-2 w-full rounded-full bg-sky-200 dark:bg-sky-900 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    matchResult.score >= 80 ? "bg-emerald-500" : "bg-sky-500"
                  }`}
                  style={{ width: `${matchResult.score}%` }}
                />
              </div>

              <p className="text-[11px] text-sky-800 dark:text-sky-200 font-medium leading-relaxed">
                {matchResult.matchSummary}
              </p>

              {/* Matched Skills Chips */}
              <div className="pt-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                  Matched Requirements:
                </span>
                <div className="mt-1 flex flex-wrap gap-1">
                  {matchResult.matchedSkills.map((sk) => (
                    <span
                      key={sk}
                      className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                    >
                      <CheckCircle2 size={10} /> {sk}
                    </span>
                  ))}
                  {matchResult.missingSkills.map((sk) => (
                    <span
                      key={sk}
                      className="rounded-md bg-slate-200 px-2 py-0.5 text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    >
                      Missing: {sk}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Internal Employee Referral Section */}
          <div className="rounded-2xl border border-purple-200 bg-purple-50/60 p-4 dark:border-purple-900/60 dark:bg-purple-950/30 space-y-3">
            <div className="flex items-center justify-between">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={isReferral}
                  onChange={(e) => setIsReferral(e.target.checked)}
                  className="h-4 w-4 rounded border-purple-300 text-purple-600 focus:ring-purple-500 cursor-pointer"
                />
                <span className="text-xs font-bold text-purple-950 dark:text-purple-200 flex items-center gap-1.5">
                  <Users size={14} className="text-purple-600 dark:text-purple-400" />
                  3. Is this candidate an internal employee referral?
                </span>
              </label>
              {isReferral && (
                <span className="rounded-full bg-purple-200 px-2.5 py-0.5 text-[10px] font-bold text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                  Referral Active 🤝
                </span>
              )}
            </div>

            {isReferral && (
              <div className="space-y-3 pt-1 border-t border-purple-200/60 dark:border-purple-800/60">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-purple-900 dark:text-purple-300 block mb-1">
                    Referring Employee ID & Name *
                  </label>
                  <CustomSelect
                    value={selectedReferralEmpId}
                    onChange={(val) => setSelectedReferralEmpId(val)}
                    options={REFERRAL_OPTIONS}
                    searchable={true}
                    placeholder="Select referring employee..."
                    size="md"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-purple-900 dark:text-purple-300">
                    Referral Endorsement Notes
                  </label>
                  <input
                    type="text"
                    value={referralNotes}
                    onChange={(e) => setReferralNotes(e.target.value)}
                    placeholder="e.g. Worked with candidate at previous organization. Strong system design and team leadership."
                    className="mt-1 w-full rounded-xl border border-purple-200 bg-white p-2 text-xs text-slate-900 outline-none dark:border-purple-800 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Candidate Profile Details (Auto-populated / Editable) */}
          <div className="space-y-3 pt-2">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              4. Review & Verify Candidate Profile Fields
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase">
                  Candidate Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aakash Singhania"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs font-bold text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase">
                  Email Address (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. candidate@example.com (Optional)"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase">
                  Phone Number (Optional)
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +91 98450 12345 (Optional)"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase">
                  Experience (Years)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(parseFloat(e.target.value) || 0)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase">
                  Current Company
                </label>
                <input
                  type="text"
                  value={currentCompany}
                  onChange={(e) => setCurrentCompany(e.target.value)}
                  placeholder="e.g. Zerodha Labs"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase">
                  Current CTC (Optional)
                </label>
                <input
                  type="text"
                  value={currentSalary}
                  onChange={(e) => setCurrentSalary(e.target.value)}
                  placeholder="e.g. ₹18,00,000 (Optional)"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase">
                  Expected CTC (Optional)
                </label>
                <input
                  type="text"
                  value={expectedSalary}
                  onChange={(e) => setExpectedSalary(e.target.value)}
                  placeholder="e.g. ₹24,00,000 (Optional)"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase">
                  Notice Period
                </label>
                <input
                  type="text"
                  value={noticePeriod}
                  onChange={(e) => setNoticePeriod(e.target.value)}
                  placeholder="e.g. 30 Days"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            {/* Skills Tag Box */}
            <div>
              <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase">
                Skills & Technologies (Type & Press Enter to add)
              </label>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-800">
                {skills.map((sk) => (
                  <span
                    key={sk}
                    className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-800 shadow-2xs dark:bg-slate-700 dark:text-slate-200"
                  >
                    {sk}
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(sk)}
                      className="text-slate-400 hover:text-rose-500 cursor-pointer"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={handleAddSkill}
                  placeholder="Add skill..."
                  className="min-w-[100px] flex-1 bg-transparent text-xs text-slate-900 outline-none dark:text-white"
                />
              </div>
            </div>

            {/* Interviewer Evaluation & Competency Matrix Table */}
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <TableProperties size={14} className="text-indigo-600" />
                  Interviewer Assessment Matrix (Table Form • 5 Options)
                </label>
                <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-mono font-bold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                  {evaluations.recommendation || "Pending Evaluation"}
                </span>
              </div>

              <div className="mt-2.5 overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-[10px] uppercase font-bold text-slate-500">
                      <th className="py-1.5 px-2">Competency Parameter</th>
                      <th className="py-1.5 px-1 text-center w-12">1: Novice</th>
                      <th className="py-1.5 px-1 text-center w-12">2: Basic</th>
                      <th className="py-1.5 px-1 text-center w-14">3: Proficient</th>
                      <th className="py-1.5 px-1 text-center w-14">4: Advanced</th>
                      <th className="py-1.5 px-1 text-center w-12">5: Expert</th>
                      <th className="py-1.5 px-2 text-right">Rating</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {DEFAULT_EVALUATION_CRITERIA.map((criterion) => {
                      const currentVal = evaluations[criterion.key];
                      const isRated = typeof currentVal === "number" && currentVal >= 1 && currentVal <= 5;
                      return (
                        <tr key={criterion.key} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                          <td className="py-1.5 px-2 font-medium text-slate-800 dark:text-slate-200 text-[11px]">
                            {criterion.label}
                          </td>
                          {[1, 2, 3, 4, 5].map((lvl) => {
                            const isSelected = isRated && currentVal === lvl;
                            return (
                              <td key={lvl} className="py-1 px-1 text-center">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEvaluations((prev) => {
                                      const updated: CandidateEvaluations = {
                                        ...prev,
                                        [criterion.key]: isSelected ? undefined : lvl,
                                      };
                                      const ratedVals = Object.entries(updated)
                                        .filter(([k, v]) => k !== "recommendation" && typeof v === "number")
                                        .map(([, v]) => v as number);
                                      if (ratedVals.length === 0) {
                                        return { ...updated, recommendation: undefined };
                                      }
                                      const sum = ratedVals.reduce((a, b) => a + b, 0);
                                      const avg = sum / ratedVals.length;
                                      const rec =
                                        avg >= 4.2 ? "Strong Hire" : avg >= 3.2 ? "Hire" : avg >= 2.5 ? "Hold / Re-evaluate" : "Do Not Hire";
                                      return { ...updated, recommendation: rec };
                                    })
                                  }
                                  className={`w-full py-1 rounded text-[10px] font-bold cursor-pointer transition ${
                                    isSelected
                                      ? "bg-indigo-600 text-white shadow-xs"
                                      : "bg-slate-100 hover:bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                                  }`}
                                >
                                  {lvl}
                                </button>
                              </td>
                            );
                          })}
                          <td className="py-1.5 px-2 text-right font-mono font-bold text-[10px]">
                            {isRated ? (
                              <span className="text-indigo-600 dark:text-indigo-400">Lvl {currentVal}/5</span>
                            ) : (
                              <span className="text-slate-400 dark:text-slate-500 font-normal">Unrated</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                  Initial Pipeline Stage
                </label>
                <CustomSelect
                  value={stage}
                  onChange={(val) => setStage(val as CandidateStage)}
                  options={INITIAL_STAGE_OPTIONS}
                  placeholder="Select stage..."
                  size="sm"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase">
                  Initial Star Rating
                </label>
                <div className="mt-1.5 flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setRating(st)}
                      className="p-1 cursor-pointer transition hover:scale-110"
                    >
                      <Star
                        size={18}
                        className={
                          st <= rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300 dark:text-slate-600"
                        }
                      />
                    </button>
                  ))}
                  <span className="ml-2 font-mono text-xs font-bold text-slate-600 dark:text-slate-300">
                    {rating} / 5
                  </span>
                </div>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase">
                Profile Summary & Evaluator Notes
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Candidate summary, initial screening notes..."
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white resize-none"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                if (!name.trim()) {
                  toast.error("Please enter or load a candidate profile first to preview PDF");
                  return;
                }
                setIsPreviewPdfOpen(true);
              }}
              className="flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-slate-800 dark:text-indigo-300 transition"
            >
              <Eye size={14} className="text-indigo-600 dark:text-indigo-400" />
              <span>Preview PDF Dossier</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 hover:from-indigo-500 hover:to-purple-500 cursor-pointer"
              >
                <span>Create Candidate Profile & Match</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Draft Candidate PDF Preview */}
      {isPreviewPdfOpen && (
        <CandidatePdfPreviewModal
          isOpen={isPreviewPdfOpen}
          candidate={getDraftCandidate()}
          job={targetJob}
          onClose={() => setIsPreviewPdfOpen(false)}
        />
      )}
    </div>
  );
}
