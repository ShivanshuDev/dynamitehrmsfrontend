"use client";

import {
  JobOpening,
  Candidate,
  CandidateStage,
  CandidateEvaluations,
  InterviewSchedule,
  EmployeeReferral,
  SourcedTalent,
} from "@/types/recruitment";
import { OfferLetterItem } from "@/types/offer";
import { kafkaService } from "@/lib/kafka/kafka.service";
import { companyService } from "./company.service";
import { apiClient } from "./api";

export function sanitizeCandidateRecord(cand: Candidate): Candidate {
  return {
    ...cand,
    avatar: cand.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    skills: cand.skills || [],
    matchedSkills: cand.matchedSkills || [],
    missingSkills: cand.missingSkills || [],
    jobMatchScore: cand.jobMatchScore || 80,
    rating: cand.rating || 4,
  };
}

class RecruitmentService {
  private _jobsCache: Record<string, JobOpening[]> = {};
  private _candidatesCache: Record<string, Candidate[]> = {};
  private _interviewsCache: Record<string, InterviewSchedule[]> = {};
  private _referralsCache: Record<string, EmployeeReferral[]> = {};
  private _loadingCompanies: Set<string> = new Set();

  private isBrowser(): boolean {
    return typeof window !== "undefined";
  }

  private getActiveCompanyId(overrideCompanyId?: string): string {
    if (overrideCompanyId && overrideCompanyId.trim()) return overrideCompanyId;
    if (!this.isBrowser()) return "comp-it-01";
    try {
      const comp = companyService.getCurrentCompanySync();
      return comp?.id || "comp-it-01";
    } catch {
      return "comp-it-01";
    }
  }

  public async fetchRecruitmentData(companyId?: string): Promise<{
    jobs: JobOpening[];
    candidates: Candidate[];
    interviews: InterviewSchedule[];
    referrals: EmployeeReferral[];
  }> {
    const compId = this.getActiveCompanyId(companyId);
    try {
      const response = await apiClient.get(`/features/recruitment`, {
        params: { companyId: compId },
      });
      const data = response.data?.data || {};
      this._jobsCache[compId] = data.jobs || [];
      this._candidatesCache[compId] = (data.candidates || []).map(sanitizeCandidateRecord);
      this._interviewsCache[compId] = data.interviews || [];
      this._referralsCache[compId] = data.referrals || [];

      if (this.isBrowser()) {
        window.dispatchEvent(new CustomEvent("hrms_recruitment_updated", { detail: { companyId: compId } }));
      }

      return {
        jobs: this._jobsCache[compId],
        candidates: this._candidatesCache[compId],
        interviews: this._interviewsCache[compId],
        referrals: this._referralsCache[compId],
      };
    } catch (err) {
      console.error("Failed to fetch recruitment data from database:", err);
      return {
        jobs: this._jobsCache[compId] || [],
        candidates: this._candidatesCache[compId] || [],
        interviews: this._interviewsCache[compId] || [],
        referrals: this._referralsCache[compId] || [],
      };
    }
  }

  // --- JOB OPENINGS ---
  public getJobs(companyId?: string): JobOpening[] {
    const compId = this.getActiveCompanyId(companyId);
    if (!this._jobsCache[compId] && !this._loadingCompanies.has(compId)) {
      this._loadingCompanies.add(compId);
      this.fetchRecruitmentData(compId).finally(() => {
        this._loadingCompanies.delete(compId);
      });
    }
    return this._jobsCache[compId] || [];
  }

  public createJob(job: Partial<JobOpening>): JobOpening {
    const compId = this.getActiveCompanyId(job.companyId);
    const newJob: JobOpening = {
      id: `JOB-${Date.now().toString().slice(-4)}`,
      title: job.title || "Untitled Opening",
      department: job.department || "Operations",
      location: job.location || "Main HQ",
      type: job.type || "Full-Time",
      experience: job.experience || "3-5 Years",
      salaryRange: job.salaryRange || "Competitive",
      openingsCount: job.openingsCount || 1,
      applicantsCount: 0,
      status: job.status || "active",
      description: job.description || "",
      requirements: job.requirements || [],
      createdAt: new Date().toISOString().split("T")[0],
      companyId: compId,
    };

    if (!this._jobsCache[compId]) this._jobsCache[compId] = [];
    this._jobsCache[compId].unshift(newJob);

    apiClient
      .post(`/features/job-openings`, { ...newJob, companyId: compId })
      .catch((err) => console.error("Error creating job opening in database:", err));

    return newJob;
  }

  public deleteJob(id: string): void {
    const compId = this.getActiveCompanyId();
    if (this._jobsCache[compId]) {
      this._jobsCache[compId] = this._jobsCache[compId].filter((j) => j.id !== id);
    }
    apiClient.delete(`/features/job-openings/${id}`).catch(() => {});
  }

  // --- CANDIDATES ---
  public getCandidates(companyId?: string): Candidate[] {
    const compId = this.getActiveCompanyId(companyId);
    if (!this._candidatesCache[compId] && !this._loadingCompanies.has(compId)) {
      this._loadingCompanies.add(compId);
      this.fetchRecruitmentData(compId).finally(() => {
        this._loadingCompanies.delete(compId);
      });
    }
    return this._candidatesCache[compId] || [];
  }

  public getCandidateById(id: string): Candidate | null {
    const candidates = this.getCandidates();
    return candidates.find((c) => c.id === id) || null;
  }

  public updateCandidateStage(id: string, stage: CandidateStage): Candidate | null {
    const compId = this.getActiveCompanyId();
    const candidates = this.getCandidates();
    const idx = candidates.findIndex((c) => c.id === id);
    if (idx !== -1) {
      candidates[idx].stage = stage;
      apiClient.put(`/features/candidates/${id}`, { stage }).catch(() => {});
      return candidates[idx];
    }
    return null;
  }

  public createCandidate(candidate: Partial<Candidate>): Candidate {
    const compId = this.getActiveCompanyId();
    const newCand: Candidate = {
      id: `CAND-${Date.now().toString().slice(-4)}`,
      name: candidate.name || "New Applicant",
      email: candidate.email || "applicant@example.com",
      phone: candidate.phone || "+91 98450 00000",
      avatar: candidate.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      appliedJobId: candidate.appliedJobId || "JOB-01",
      appliedJobTitle: candidate.appliedJobTitle || "Open Role",
      department: candidate.department || "Operations",
      stage: candidate.stage || "applied",
      rating: candidate.rating || 4,
      experienceYears: candidate.experienceYears || 3,
      currentCompany: candidate.currentCompany || "Undisclosed",
      currentSalary: candidate.currentSalary || "Competitive",
      expectedSalary: candidate.expectedSalary || "Competitive",
      noticePeriod: candidate.noticePeriod || "30 Days",
      education: candidate.education || "Bachelor Degree",
      skills: candidate.skills || [],
      matchedSkills: candidate.matchedSkills || [],
      missingSkills: candidate.missingSkills || [],
      jobMatchScore: candidate.jobMatchScore || 85,
      isReferral: Boolean(candidate.isReferral),
      appliedDate: candidate.appliedDate || new Date().toISOString().split("T")[0],
    };

    if (!this._candidatesCache[compId]) this._candidatesCache[compId] = [];
    this._candidatesCache[compId].unshift(newCand);

    apiClient
      .post(`/features/candidates`, { ...newCand, companyId: compId })
      .catch((err) => console.error("Error creating candidate in database:", err));

    return newCand;
  }

  // --- INTERVIEW SCHEDULING ---
  public getInterviews(): InterviewSchedule[] {
    const compId = this.getActiveCompanyId();
    if (!this._interviewsCache[compId] && !this._loadingCompanies.has(compId)) {
      this._loadingCompanies.add(compId);
      this.fetchRecruitmentData(compId).finally(() => {
        this._loadingCompanies.delete(compId);
      });
    }
    return this._interviewsCache[compId] || [];
  }

  public scheduleInterview(data: Partial<InterviewSchedule>): InterviewSchedule {
    const compId = this.getActiveCompanyId();
    const newInt: InterviewSchedule = {
      id: `INT-${Date.now().toString().slice(-3)}`,
      candidateId: data.candidateId || "",
      candidateName: data.candidateName || "Candidate",
      jobTitle: data.jobTitle || "Role",
      department: data.department || "General",
      roundName: data.roundName || "Technical Deep-Dive",
      scheduledDate: data.scheduledDate || new Date().toISOString().split("T")[0],
      scheduledTime: data.scheduledTime || "11:00 AM",
      durationMinutes: data.durationMinutes || 45,
      interviewerName: data.interviewerName || "Hiring Panelist",
      interviewerEmail: data.interviewerEmail || "interviewer@company.com",
      meetingLink: data.meetingLink || `https://meet.google.com/hms-${Date.now().toString().slice(-4)}`,
      status: data.status || "scheduled",
      notes: data.notes || "",
      scorecardSubmitted: false,
    };

    if (!this._interviewsCache[compId]) this._interviewsCache[compId] = [];
    this._interviewsCache[compId].unshift(newInt);

    apiClient
      .post(`/features/interviews`, { ...newInt, companyId: compId })
      .catch((err) => console.error("Error saving interview schedule:", err));

    return newInt;
  }

  public updateInterviewStatus(
    id: string,
    status: "scheduled" | "completed" | "cancelled"
  ): InterviewSchedule | null {
    const compId = this.getActiveCompanyId();
    const list = this.getInterviews();
    const idx = list.findIndex((i) => i.id === id);
    if (idx !== -1) {
      list[idx].status = status;
      apiClient.put(`/features/interviews/${id}`, { status }).catch(() => {});
      return list[idx];
    }
    return null;
  }

  public submitScorecard(candidateId: string, evaluations: CandidateEvaluations): Candidate | null {
    const compId = this.getActiveCompanyId();
    const candidates = this.getCandidates();
    const idx = candidates.findIndex((c) => c.id === candidateId);
    if (idx === -1) return null;

    candidates[idx].evaluations = evaluations;
    apiClient.put(`/features/candidates/${candidateId}`, { evaluations }).catch(() => {});
    return candidates[idx];
  }

  // --- REFERRALS ---
  public getReferrals(_user?: any): EmployeeReferral[] {
    const compId = this.getActiveCompanyId();
    if (!this._referralsCache[compId] && !this._loadingCompanies.has(compId)) {
      this._loadingCompanies.add(compId);
      this.fetchRecruitmentData(compId).finally(() => {
        this._loadingCompanies.delete(compId);
      });
    }
    return this._referralsCache[compId] || [];
  }

  public submitReferral(ref: Partial<EmployeeReferral>): EmployeeReferral {
    const compId = this.getActiveCompanyId();
    const newRef: EmployeeReferral = {
      id: `REF-${Date.now().toString().slice(-3)}`,
      referrerId: ref.referrerId || ref.referringEmployeeId || "EMP-001",
      referrerName: ref.referrerName || ref.referringEmployeeName || "Employee",
      referrerDepartment: ref.referrerDepartment || "Engineering",
      candidateName: ref.candidateName || "Referred Candidate",
      candidateEmail: ref.candidateEmail || "referred@email.com",
      candidatePhone: ref.candidatePhone || "+91 98000 00000",
      targetJobId: ref.targetJobId || "JOB-01",
      targetJobTitle: ref.targetJobTitle || "Open Role",
      relationship: ref.relationship || "Former Colleague",
      referralNotes: ref.referralNotes || ref.notes || "",
      stage: ref.stage || "applied",
      bonusAmount: ref.bonusAmount || 25000,
      bonusStatus: ref.bonusStatus || "pending",
      createdAt: ref.createdAt || new Date().toISOString(),
      referringEmployeeId: ref.referringEmployeeId || ref.referrerId || "EMP-001",
      referringEmployeeName: ref.referringEmployeeName || ref.referrerName || "Employee",
      notes: ref.notes || ref.referralNotes || "",
      status: ref.status || "pending_review",
      submittedDate: ref.submittedDate || new Date().toISOString().split("T")[0],
    };

    if (!this._referralsCache[compId]) this._referralsCache[compId] = [];
    this._referralsCache[compId].unshift(newRef);

    apiClient
      .post(`/features/referrals`, { ...newRef, companyId: compId })
      .catch((err) => console.error("Error saving referral:", err));

    return newRef;
  }

  public updateReferralStatus(
    id: string,
    status: EmployeeReferral["status"],
    bonusStatus?: EmployeeReferral["bonusStatus"]
  ): EmployeeReferral | null {
    const compId = this.getActiveCompanyId();
    const list = this.getReferrals();
    const idx = list.findIndex((r) => r.id === id);
    if (idx !== -1) {
      list[idx].status = status;
      if (bonusStatus) list[idx].bonusStatus = bonusStatus;
      apiClient.put(`/features/referrals/${id}`, { status, bonusStatus }).catch(() => {});
      return list[idx];
    }
    return null;
  }

  public getSourcedTalent(): SourcedTalent[] {
    return [];
  }

  public getTalentPool(): SourcedTalent[] {
    return this.getSourcedTalent();
  }

  public saveJob(job: Partial<JobOpening>): JobOpening {
    const list = this.getJobs();
    if (job.id) {
      const idx = list.findIndex((j) => j.id === job.id);
      if (idx !== -1) {
        list[idx] = { ...list[idx], ...job };
        apiClient.put(`/features/job-openings/${job.id}`, list[idx]).catch(() => {});
        return list[idx];
      }
    }
    return this.createJob(job);
  }

  public saveCandidate(cand: Partial<Candidate>): Candidate {
    const list = this.getCandidates();
    if (cand.id) {
      const idx = list.findIndex((c) => c.id === cand.id);
      if (idx !== -1) {
        list[idx] = { ...list[idx], ...cand };
        apiClient.put(`/features/candidates/${cand.id}`, list[idx]).catch(() => {});
        return list[idx];
      }
    }
    return this.createCandidate(cand);
  }

  public fastTrackCandidate(talentId: string, jobId: string): Candidate | null {
    const talent = this.getSourcedTalent().find((t) => t.id === talentId);
    if (talent) {
      return this.sourceTalentCandidate(talent, jobId);
    }
    return null;
  }

  public createOffer(candidateId: string, offerData: Partial<OfferLetterItem>): Candidate | null {
    const list = this.getCandidates();
    const cand = list.find((c) => c.id === candidateId);
    if (!cand) return null;
    cand.stage = "offered";
    const offerAny = offerData as any;
    cand.offerDetails = {
      ctc: offerData.ctc || 1500000,
      basicSalary: offerData.basicSalary || 750000,
      hra: offerData.hra || 300000,
      allowances: offerAny.specialAllowance || offerData.allowances || 450000,
      joiningDate: offerData.joiningDate || new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
      offerNumber: offerAny.offerLetterNumber || offerData.offerNumber || `OFF-${Date.now().toString().slice(-4)}`,
    };
    apiClient.put(`/features/candidates/${candidateId}`, cand).catch(() => {});
    return cand;
  }

  public sourceTalentCandidate(talent: SourcedTalent, targetJobId: string): Candidate {
    return this.createCandidate({
      name: talent.name,
      appliedJobId: targetJobId,
      currentCompany: talent.currentCompany,
      experienceYears: talent.experienceYears,
      skills: talent.skills,
    });
  }

  public getRecruitmentMetrics() {
    const candidates = this.getCandidates();
    const jobs = this.getJobs();
    return {
      activeJobs: jobs.filter((j) => j.status === "active").length,
      totalApplicants: candidates.length,
      shortlisted: candidates.filter((c) => c.stage === "shortlisted").length,
      techInterview: candidates.filter((c) => c.stage === "tech_interview").length,
      hrRound: candidates.filter((c) => c.stage === "hr_round").length,
      offered: candidates.filter((c) => c.stage === "offered").length,
      hired: candidates.filter((c) => c.stage === "hired").length,
    };
  }
}

export const recruitmentService = new RecruitmentService();
