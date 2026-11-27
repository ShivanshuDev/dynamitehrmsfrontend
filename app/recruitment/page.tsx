"use client";

import React, { useState, useEffect } from "react";
import {
  Briefcase,
  Users,
  UserPlus,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Calendar,
  Star,
  Building2,
  MapPin,
  ChevronRight,
  Pencil,
  Trash2,
  ArrowRight,
  ExternalLink,
  Sparkles,
  Handshake,
  Download,
  Eye,
  UserCheck,
  GitCommit,
  FileText,
  Gift,
  ShieldCheck,
  Zap,
} from "lucide-react";
import Link from "next/link";
import {
  JobOpening,
  Candidate,
  CandidateStage,
  InterviewSchedule,
  EmployeeReferral,
  SourcedTalent,
} from "@/types/recruitment";
import { OfferLetterItem } from "@/types/offer";
import { recruitmentService } from "@/services/recruitment.service";
import { JobModal } from "@/components/recruitment/JobModal";
import { CandidateModal } from "@/components/recruitment/CandidateModal";
import { ResumeUploadModal } from "@/components/recruitment/ResumeUploadModal";
import { CandidatePdfPreviewModal } from "@/components/recruitment/CandidatePdfPreviewModal";
import { ScheduleInterviewModal } from "@/components/recruitment/modals/ScheduleInterviewModal";
import { SubmitReferralModal } from "@/components/recruitment/modals/SubmitReferralModal";
import { CreateOfferModal } from "@/components/recruitment/modals/CreateOfferModal";
import { CandidatePipelineTab } from "@/components/recruitment/tabs/CandidatePipelineTab";
import { JobOpeningsTab } from "@/components/recruitment/tabs/JobOpeningsTab";
import { InterviewHubTab } from "@/components/recruitment/tabs/InterviewHubTab";
import { OfferLettersTab } from "@/components/recruitment/tabs/OfferLettersTab";
import { ReferralPortalTab } from "@/components/recruitment/tabs/ReferralPortalTab";
import { TalentPoolTab } from "@/components/recruitment/tabs/TalentPoolTab";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import { useAuth } from "@/providers/AuthProvider";
import { hasSubFeatureAccess, isSuperAdmin } from "@/lib/permissions";
import toast from "react-hot-toast";

type TabId = "pipeline" | "jobs" | "interviews" | "offers" | "referrals" | "talent_pool";

interface TabMeta {
  id: TabId;
  label: string;
  subFeatureId: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const ALL_TABS: TabMeta[] = [
  { id: "pipeline", label: "ATS Pipeline", subFeatureId: "rec_pipeline", icon: GitCommit },
  { id: "jobs", label: "Job Requisitions", subFeatureId: "rec_jobs", icon: Briefcase },
  { id: "interviews", label: "Interview Rounds", subFeatureId: "rec_interviews", icon: Calendar },
  { id: "offers", label: "Executive Offers", subFeatureId: "rec_offers", icon: FileText },
  { id: "referrals", label: "Referral Portal", subFeatureId: "rec_referrals", icon: Gift },
  { id: "talent_pool", label: "Passive Talent Pool", subFeatureId: "rec_talent_pool", icon: Sparkles },
];

const RECRUITMENT_DEPT_OPTIONS: SelectOption[] = [
  { value: "all", label: "All Departments" },
  { value: "Engineering & Tech", label: "Engineering & Tech", colorDot: "#3b82f6" },
  { value: "Experience & Design", label: "Experience & Design", colorDot: "#8b5cf6" },
  { value: "People & Culture", label: "People & Culture", colorDot: "#ec4899" },
  { value: "Finance & Payroll", label: "Finance & Payroll", colorDot: "#10b981" },
];

export default function RecruitmentPage() {
  const { user } = useAuth();

  const [jobs, setJobs] = useState<JobOpening[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [interviews, setInterviews] = useState<InterviewSchedule[]>([]);
  const [referrals, setReferrals] = useState<EmployeeReferral[]>([]);
  const [talentPool, setTalentPool] = useState<SourcedTalent[]>([]);

  const [search, setSearch] = useState("");
  const [selectedDept, setSelectedDept] = useState("all");

  // Determine accessible tabs based on RBAC sub-feature permissions
  const accessibleTabs = ALL_TABS.filter((tab) =>
    hasSubFeatureAccess(user, tab.subFeatureId)
  );

  // If no tabs match, fallback to referrals
  const initialTab: TabId = accessibleTabs.length > 0 ? accessibleTabs[0].id : "referrals";
  const [viewTab, setViewTab] = useState<TabId>(initialTab);

  // Ensure viewTab stays on an accessible tab if user role changes in realtime
  useEffect(() => {
    if (accessibleTabs.length > 0 && !accessibleTabs.some((t) => t.id === viewTab)) {
      setViewTab(accessibleTabs[0].id);
    }
  }, [user, accessibleTabs, viewTab]);

  // Modals state
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<JobOpening | null>(null);

  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [isCandidateModalOpen, setIsCandidateModalOpen] = useState(false);

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [previewCandidateForPdf, setPreviewCandidateForPdf] = useState<Candidate | null>(null);
  const [isPdfPreviewOpen, setIsPdfPreviewOpen] = useState(false);

  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [preselectedCandIdForInterview, setPreselectedCandIdForInterview] = useState<string | undefined>(undefined);

  const [isSubmitReferralModalOpen, setIsSubmitReferralModalOpen] = useState(false);
  const [preselectedJobIdForReferral, setPreselectedJobIdForReferral] = useState<string | undefined>(undefined);

  const [isCreateOfferModalOpen, setIsCreateOfferModalOpen] = useState(false);
  const [candidateForOffer, setCandidateForOffer] = useState<Candidate | null>(null);

  const loadData = () => {
    setJobs(recruitmentService.getJobs());
    setCandidates(recruitmentService.getCandidates());
    setInterviews(recruitmentService.getInterviews());
    setReferrals(
      recruitmentService.getReferrals({
        id: user?.id,
        name: user?.name,
        role: user?.role,
      })
    );
    setTalentPool(recruitmentService.getTalentPool());
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Permission guards
  const canManagePipeline = hasSubFeatureAccess(user, "rec_pipeline");
  const canManageJobs = hasSubFeatureAccess(user, "rec_jobs");
  const canManageInterviews = hasSubFeatureAccess(user, "rec_interviews");
  const canManageOffers = hasSubFeatureAccess(user, "rec_offers");
  const canViewReferrals = hasSubFeatureAccess(user, "rec_referrals");
  const canManageTalent = hasSubFeatureAccess(user, "rec_talent_pool");

  const isEmployeeOnly = user?.role === "employee" && !canManagePipeline && !canManageJobs;

  // Handlers
  const handleSaveJob = (job: Partial<JobOpening>) => {
    recruitmentService.saveJob(job);
    toast.success(job.id ? "Job opening updated!" : "New job published!");
    loadData();
  };

  const handleDeleteJob = (id: string) => {
    recruitmentService.deleteJob(id);
    toast.success("Job opening archived.");
    loadData();
  };

  const handleUpdateCandidateStage = (id: string, stage: CandidateStage) => {
    recruitmentService.updateCandidateStage(id, stage);
    toast.success(`Candidate advanced to ${stage.replace("_", " ").toUpperCase()}`);
    loadData();
  };

  const handleSaveCandidate = (cand: Partial<Candidate>) => {
    recruitmentService.saveCandidate(cand);
    toast.success("Candidate record updated!");
    loadData();
  };

  const handleScheduleInterview = (interview: Partial<InterviewSchedule>) => {
    recruitmentService.scheduleInterview(interview);
    loadData();
  };

  const handleUpdateInterviewStatus = (
    id: string,
    status: "scheduled" | "completed" | "cancelled"
  ) => {
    recruitmentService.updateInterviewStatus(id, status);
    toast.success(`Interview marked as ${status}.`);
    loadData();
  };

  const handleSubmitReferral = (refData: Partial<EmployeeReferral>) => {
    recruitmentService.submitReferral(refData);
    loadData();
  };

  const handleFastTrackTalent = (talentId: string, jobId: string) => {
    recruitmentService.fastTrackCandidate(talentId, jobId);
    loadData();
  };

  const handleCreateOffer = (candidateId: string, offerData: Partial<OfferLetterItem>) => {
    recruitmentService.createOffer(candidateId, offerData);
    loadData();
  };

  // Open candidate details modal from interview hub scorecard button
  const handleOpenCandidateScorecard = (candId: string) => {
    const cand = candidates.find((c) => c.id === candId);
    if (cand) {
      setSelectedCandidate(cand);
      setIsCandidateModalOpen(true);
    }
  };

  // Filtered Candidates by search and department
  const filteredCandidates = candidates.filter((c) => {
    const matchesSearch =
      search.trim() === "" ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.appliedJobTitle.toLowerCase().includes(search.toLowerCase()) ||
      (c.email ? c.email.toLowerCase().includes(search.toLowerCase()) : false);
    const matchesDept = selectedDept === "all" || c.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  // KPI calculations
  const activeJobs = jobs.filter((j) => j.status === "active").length;
  const totalCandidates = candidates.length;
  const interviewingCount = interviews.filter((i) => i.status === "scheduled").length;
  const hiredCount = candidates.filter((c) => c.stage === "hired").length;

  const totalReferrals = referrals.length;
  const totalReferralBonus = referrals
    .filter((r) => r.bonusStatus === "paid")
    .reduce((sum, r) => sum + r.bonusAmount, 0);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Recruitment & ATS Pipeline
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400">
              Talent Engine 2.0
            </span>
            {user?.role && (
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                Role: {user.role.replace("_", " ")}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            {isEmployeeOnly
              ? "Employee referral portal, peer pipeline tracking, and corporate retention bonuses"
              : "Requisitions, ATS candidate Kanban, interview scorecards, executive CTC offers, and talent sourcing"}
          </p>
        </div>

        {/* Global Action CTAs */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {canManagePipeline && (
            <button
              type="button"
              onClick={() => setIsUploadModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 hover:from-indigo-500 hover:to-purple-500 transition active:scale-95 cursor-pointer"
            >
              <Sparkles size={15} />
              <span>Add Candidate & Match Resume</span>
            </button>
          )}

          {canManageJobs && (
            <button
              type="button"
              onClick={() => {
                setEditingJob(null);
                setIsJobModalOpen(true);
              }}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 shadow-2xs hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition active:scale-95 cursor-pointer"
            >
              <Plus size={16} />
              <span>Post Job Opening</span>
            </button>
          )}

          {canViewReferrals && (
            <button
              type="button"
              onClick={() => {
                setPreselectedJobIdForReferral(undefined);
                setIsSubmitReferralModalOpen(true);
              }}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-emerald-600/30 hover:bg-emerald-500 transition active:scale-95 cursor-pointer"
            >
              <Gift size={15} />
              <span>Refer a Peer</span>
            </button>
          )}
        </div>
      </div>

      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {isEmployeeOnly ? (
          <>
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Open Requisitions</span>
              <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">{activeJobs}</p>
              <p className="mt-1 text-[11px] text-slate-400">Available to refer peers</p>
            </div>
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">My Referrals</span>
              <p className="mt-2 text-2xl font-black text-indigo-600 dark:text-indigo-400">{totalReferrals}</p>
              <p className="mt-1 text-[11px] text-slate-400">Submitted candidates</p>
            </div>
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Peers Hired</span>
              <p className="mt-2 text-2xl font-black text-emerald-600 dark:text-emerald-400">
                {referrals.filter((r) => r.stage === "hired").length}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">Joined our company</p>
            </div>
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Bonus Disbursed</span>
              <p className="mt-2 text-2xl font-black text-emerald-600 dark:text-emerald-400">
                ₹{totalReferralBonus.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">₹50,000 per 90d retention</p>
            </div>
          </>
        ) : (
          <>
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Active Roles</span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                  <Briefcase size={16} />
                </div>
              </div>
              <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">{activeJobs} Openings</p>
              <p className="mt-1 text-[11px] text-slate-400">Published career listings</p>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Applicants</span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600 dark:bg-cyan-950/70 dark:text-cyan-400">
                  <Users size={16} />
                </div>
              </div>
              <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">{totalCandidates} Candidates</p>
              <p className="mt-1 text-[11px] text-slate-400">In active candidate pool</p>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Upcoming Rounds</span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/70 dark:text-purple-400">
                  <Calendar size={16} />
                </div>
              </div>
              <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">{interviewingCount} Scheduled</p>
              <p className="mt-1 text-[11px] text-slate-400">Panels & Google Meet links</p>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Offers & Hires</span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400">
                  <UserCheck size={16} />
                </div>
              </div>
              <p className="mt-2 text-2xl font-black text-emerald-600 dark:text-emerald-400">{hiredCount} Onboarded</p>
              <p className="mt-1 text-[11px] text-slate-400">Contracts signed & active</p>
            </div>
          </>
        )}
      </div>

      {/* Tabs Bar & Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-3 dark:border-slate-800">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          {accessibleTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = viewTab === tab.id;

            let count = 0;
            if (tab.id === "pipeline") count = candidates.length;
            if (tab.id === "jobs") count = jobs.length;
            if (tab.id === "interviews") count = interviews.length;
            if (tab.id === "offers") count = candidates.filter((c) => c.stage === "offered" || c.stage === "hired").length;
            if (tab.id === "referrals") count = referrals.length;
            if (tab.id === "talent_pool") count = talentPool.length;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewTab(tab.id)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition active:scale-95 cursor-pointer shrink-0 ${
                  isActive
                    ? "bg-slate-900 text-white shadow-md shadow-slate-900/20 dark:bg-white dark:text-slate-950"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                    isActive
                      ? "bg-white/20 text-white dark:bg-slate-900/20 dark:text-slate-900"
                      : "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search & Department Selector (applicable to Pipeline & Jobs) */}
        {(viewTab === "pipeline" || viewTab === "jobs") && (
          <div className="flex items-center gap-3 w-full lg:w-auto">
            <div className="relative w-full sm:w-64">
              <Search size={14} className="absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search candidates, roles, skills..."
                className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div className="w-56 shrink-0">
              <CustomSelect
                options={RECRUITMENT_DEPT_OPTIONS}
                value={selectedDept}
                onChange={(val) => setSelectedDept(val)}
              />
            </div>
          </div>
        )}
      </div>

      {/* Render Active Tab */}
      {viewTab === "pipeline" && canManagePipeline && (
        <CandidatePipelineTab
          candidates={filteredCandidates}
          jobs={jobs}
          onSelectCandidate={(cand) => {
            setSelectedCandidate(cand);
            setIsCandidateModalOpen(true);
          }}
          onUpdateStage={handleUpdateCandidateStage}
          onPreviewPdf={(cand) => {
            setPreviewCandidateForPdf(cand);
            setIsPdfPreviewOpen(true);
          }}
          onScheduleInterview={(cand) => {
            setPreselectedCandIdForInterview(cand.id);
            setIsScheduleModalOpen(true);
          }}
          onCreateOffer={(cand) => {
            setCandidateForOffer(cand);
            setIsCreateOfferModalOpen(true);
          }}
          canManagePipeline={canManagePipeline}
        />
      )}

      {viewTab === "jobs" && canManageJobs && (
        <JobOpeningsTab
          jobs={jobs}
          onOpenCreateJob={() => {
            setEditingJob(null);
            setIsJobModalOpen(true);
          }}
          onEditJob={(job) => {
            setEditingJob(job);
            setIsJobModalOpen(true);
          }}
          onDeleteJob={handleDeleteJob}
          canManageJobs={canManageJobs}
        />
      )}

      {viewTab === "interviews" && canManageInterviews && (
        <InterviewHubTab
          interviews={interviews}
          candidates={candidates}
          onOpenScheduleModal={() => {
            setPreselectedCandIdForInterview(undefined);
            setIsScheduleModalOpen(true);
          }}
          onUpdateInterviewStatus={handleUpdateInterviewStatus}
          onOpenCandidateScorecard={handleOpenCandidateScorecard}
          canManageInterviews={canManageInterviews}
        />
      )}

      {viewTab === "offers" && canManageOffers && (
        <OfferLettersTab
          candidates={candidates}
          onOpenCreateOfferModal={(cand) => {
            setCandidateForOffer(cand);
            setIsCreateOfferModalOpen(true);
          }}
          canManageOffers={canManageOffers}
        />
      )}

      {viewTab === "referrals" && canViewReferrals && (
        <ReferralPortalTab
          referrals={referrals}
          jobs={jobs}
          onOpenSubmitReferralModal={(preselectedJobId) => {
            setPreselectedJobIdForReferral(preselectedJobId);
            setIsSubmitReferralModalOpen(true);
          }}
          isEmployeeOnly={isEmployeeOnly}
        />
      )}

      {viewTab === "talent_pool" && canManageTalent && (
        <TalentPoolTab
          talentPool={talentPool}
          jobs={jobs}
          onFastTrack={handleFastTrackTalent}
          canManageTalent={canManageTalent}
        />
      )}

      {/* MODALS */}
      {/* 1. Job Modal */}
      <JobModal
        isOpen={isJobModalOpen}
        job={editingJob}
        onSave={handleSaveJob}
        onClose={() => setIsJobModalOpen(false)}
      />

      {/* 2. Candidate Modal with Rubrics & Scorecard */}
      <CandidateModal
        isOpen={isCandidateModalOpen}
        candidate={selectedCandidate}
        job={jobs.find((j) => j.id === selectedCandidate?.appliedJobId)}
        onUpdateStage={handleUpdateCandidateStage}
        onSaveCandidate={handleSaveCandidate}
        onClose={() => setIsCandidateModalOpen(false)}
      />

      {/* 3. Resume Upload & AI Parser Modal */}
      <ResumeUploadModal
        isOpen={isUploadModalOpen}
        jobs={jobs}
        onCandidateCreated={(candData) => {
          handleSaveCandidate(candData);
          setIsUploadModalOpen(false);
        }}
        onClose={() => setIsUploadModalOpen(false)}
      />

      {/* 4. Candidate Dossier Vector PDF Preview Modal */}
      <CandidatePdfPreviewModal
        isOpen={isPdfPreviewOpen}
        candidate={previewCandidateForPdf}
        job={jobs.find((j) => j.id === previewCandidateForPdf?.appliedJobId)}
        onClose={() => setIsPdfPreviewOpen(false)}
      />

      {/* 5. Schedule Interview Modal */}
      <ScheduleInterviewModal
        isOpen={isScheduleModalOpen}
        candidates={candidates}
        preselectedCandidateId={preselectedCandIdForInterview}
        onSchedule={handleScheduleInterview}
        onClose={() => setIsScheduleModalOpen(false)}
      />

      {/* 6. Submit Referral Modal */}
      <SubmitReferralModal
        isOpen={isSubmitReferralModalOpen}
        jobs={jobs}
        currentUser={{
          id: user?.id,
          name: user?.name,
          department: user?.role === "employee" ? "Operations" : "Engineering & Tech",
        }}
        onSubmit={handleSubmitReferral}
        onClose={() => setIsSubmitReferralModalOpen(false)}
      />

      {/* 7. Create Offer Modal */}
      <CreateOfferModal
        isOpen={isCreateOfferModalOpen}
        candidate={candidateForOffer}
        onConfirmOffer={handleCreateOffer}
        onClose={() => setIsCreateOfferModalOpen(false)}
      />
    </div>
  );
}
