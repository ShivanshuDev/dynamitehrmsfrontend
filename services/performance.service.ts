"use client";

import { OkrObjective, AppraisalReview } from "@/types/performance";
import { companyService } from "./company.service";
import { apiClient } from "./api";

class PerformanceService {
  private _okrsCache: Record<string, OkrObjective[]> = {};
  private _appraisalsCache: Record<string, AppraisalReview[]> = {};
  private _loadingCompanies: Set<string> = new Set();

  private isBrowser(): boolean {
    return typeof window !== "undefined";
  }

  private getActiveCompanyId(): string {
    if (!this.isBrowser()) return "comp-it-01";
    try {
      const comp = companyService.getCurrentCompanySync();
      return comp?.id || "comp-it-01";
    } catch {
      return "comp-it-01";
    }
  }

  public async fetchPerformanceData(companyId?: string): Promise<{
    okrs: OkrObjective[];
    appraisals: AppraisalReview[];
  }> {
    const compId = companyId || this.getActiveCompanyId();
    try {
      const res = await apiClient.get(`/features/performance`, {
        params: { companyId: compId },
      });
      const data = res.data?.data || {};
      this._okrsCache[compId] = data.okrs || [];
      this._appraisalsCache[compId] = data.appraisals || [];
      if (this.isBrowser()) {
        window.dispatchEvent(new CustomEvent("hrms_performance_updated", { detail: { companyId: compId } }));
      }
      return {
        okrs: this._okrsCache[compId],
        appraisals: this._appraisalsCache[compId],
      };
    } catch (err) {
      console.error("Failed to fetch performance data from database:", err);
      return {
        okrs: this._okrsCache[compId] || [],
        appraisals: this._appraisalsCache[compId] || [],
      };
    }
  }

  public getOkrs(): OkrObjective[] {
    const compId = this.getActiveCompanyId();
    if (!this._okrsCache[compId] && !this._loadingCompanies.has(compId)) {
      this._loadingCompanies.add(compId);
      this.fetchPerformanceData(compId).finally(() => {
        this._loadingCompanies.delete(compId);
      });
    }
    return this._okrsCache[compId] || [];
  }

  public saveOkr(okr: Partial<OkrObjective>): OkrObjective {
    const compId = this.getActiveCompanyId();
    const list = this.getOkrs();
    if (okr.id) {
      const idx = list.findIndex((o) => o.id === okr.id);
      if (idx !== -1) {
        list[idx] = { ...list[idx], ...okr } as OkrObjective;
        apiClient.put(`/features/okr-objectives/${okr.id}`, list[idx]).catch(() => {});
        return list[idx];
      }
    }
    const newOkr: OkrObjective = {
      id: `OKR-${Date.now().toString().slice(-4)}`,
      title: okr.title || "New Goal",
      description: okr.description || "",
      scope: okr.scope || "department",
      department: okr.department || "Operations",
      ownerName: okr.ownerName || "Leadership Team",
      progress: okr.progress || 0,
      keyResultsCount: okr.keyResultsCount || 3,
      dueDate: okr.dueDate || "2026-12-31",
      status: okr.status || "on_track",
      quarter: okr.quarter || "Q4 2026",
    };
    if (!this._okrsCache[compId]) this._okrsCache[compId] = [];
    this._okrsCache[compId].unshift(newOkr);

    apiClient
      .post(`/features/okr-objectives`, { ...newOkr, companyId: compId })
      .catch((err) => console.error("Error saving OKR to database:", err));

    return newOkr;
  }

  public deleteOkr(id: string): void {
    const compId = this.getActiveCompanyId();
    if (this._okrsCache[compId]) {
      this._okrsCache[compId] = this._okrsCache[compId].filter((o) => o.id !== id);
    }
    apiClient.delete(`/features/okr-objectives/${id}`).catch(() => {});
  }

  public getAppraisals(): AppraisalReview[] {
    const compId = this.getActiveCompanyId();
    if (!this._appraisalsCache[compId] && !this._loadingCompanies.has(compId)) {
      this._loadingCompanies.add(compId);
      this.fetchPerformanceData(compId).finally(() => {
        this._loadingCompanies.delete(compId);
      });
    }
    return this._appraisalsCache[compId] || [];
  }

  public saveAppraisal(review: Partial<AppraisalReview>): AppraisalReview {
    const compId = this.getActiveCompanyId();
    const list = this.getAppraisals();
    if (review.id) {
      const idx = list.findIndex((r) => r.id === review.id);
      if (idx !== -1) {
        list[idx] = { ...list[idx], ...review } as AppraisalReview;
        apiClient.put(`/features/appraisal-reviews/${review.id}`, list[idx]).catch(() => {});
        return list[idx];
      }
    }
    const newReview: AppraisalReview = {
      id: `REV-${Date.now().toString().slice(-4)}`,
      employeeId: review.employeeId || "EMP-001",
      employeeName: review.employeeName || "Staff Member",
      department: review.department || "Operations",
      cycleName: review.cycleName || "FY 2026 Annual Appraisal",
      selfRating: review.selfRating || 4,
      managerRating: review.managerRating || 4,
      status: review.status || "submitted",
      strengths: review.strengths || "",
      growthAreas: review.growthAreas || "",
      feedback: review.feedback || "",
      recommendedIncrementPercent: review.recommendedIncrementPercent || 10,
      promotionNominated: review.promotionNominated || false,
      reviewedAt: new Date().toISOString().split("T")[0],
    };
    if (!this._appraisalsCache[compId]) this._appraisalsCache[compId] = [];
    this._appraisalsCache[compId].unshift(newReview);

    apiClient
      .post(`/features/appraisal-reviews`, { ...newReview, companyId: compId })
      .catch((err) => console.error("Error saving appraisal review to database:", err));

    return newReview;
  }
}

export const performanceService = new PerformanceService();
