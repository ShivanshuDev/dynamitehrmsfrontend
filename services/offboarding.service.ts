"use client";

import {
  ExitCase,
  ClearanceStatus,
  ExitStatus,
  ItClearanceChecklist,
  FinanceClearanceChecklist,
  HrClearanceChecklist,
  FnfBreakdown,
  ExitInterviewData,
} from "@/types/offboarding";
import { companyService } from "./company.service";
import { apiClient } from "./api";

class OffboardingService {
  private _casesCache: Record<string, ExitCase[]> = {};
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

  public async fetchExitCases(companyId?: string): Promise<ExitCase[]> {
    const compId = companyId || this.getActiveCompanyId();
    try {
      const res = await apiClient.get(`/features/offboarding`, {
        params: { companyId: compId },
      });
      const data = res.data?.data || [];
      this._casesCache[compId] = data;
      if (this.isBrowser()) {
        window.dispatchEvent(new CustomEvent("hrms_offboarding_updated", { detail: { companyId: compId } }));
      }
      return data;
    } catch (err) {
      console.error("Failed to fetch offboarding exit cases from database:", err);
      return this._casesCache[compId] || [];
    }
  }

  public getExitCases(): ExitCase[] {
    const compId = this.getActiveCompanyId();
    if (!this._casesCache[compId] && !this._loadingCompanies.has(compId)) {
      this._loadingCompanies.add(compId);
      this.fetchExitCases(compId).finally(() => {
        this._loadingCompanies.delete(compId);
      });
    }
    return this._casesCache[compId] || [];
  }

  public submitResignation(data: Partial<ExitCase>): ExitCase {
    const compId = this.getActiveCompanyId();
    const baseSal = Number(data.fnfAmount) || 85000;
    const leaveAmt = Math.round(baseSal * 0.2);
    const taxAmt = Math.round(baseSal * 0.1);
    const net = baseSal + leaveAmt - taxAmt;

    const newCase: ExitCase = {
      id: `EXT-${Math.floor(100 + Math.random() * 900)}`,
      employeeId: data.employeeId || "EMP-001",
      employeeName: data.employeeName || "Current Staff",
      employeeEmail: data.employeeEmail || `${(data.employeeName || "staff").toLowerCase().replace(/\s+/g, ".")}@enterprise.com`,
      department: data.department || "Operations",
      designation: data.designation || "Specialist",
      branchCompanyId: data.branchCompanyId || "CMP-01",
      branchName: data.branchName || "Main HQ",
      resignationDate: data.resignationDate || new Date().toISOString().split("T")[0],
      lastWorkingDay: data.lastWorkingDay || new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
      noticePeriodDays: 30,
      reason: data.reason || "Personal career growth opportunities",
      status: "notice_period",
      itClearance: "pending",
      financeClearance: "pending",
      hrClearance: "pending",
      itChecklist: {
        hardwareReturned: false,
        emailSuspended: false,
        cloudRevoked: false,
        securityKeyReturned: false,
      },
      financeChecklist: {
        creditCardReturned: false,
        expensesReconciled: false,
        loansCleared: true,
        taxDeclarationSubmitted: false,
      },
      hrChecklist: {
        idBadgeSurrendered: false,
        exitInterviewDone: false,
        ktSignedOff: false,
        ndaAcknowledged: false,
      },
      fnfAmount: net,
      fnfBreakdown: {
        baseSalary: baseSal,
        leaveEncashmentDays: 6,
        leaveEncashmentAmount: leaveAmt,
        gratuityAmount: 0,
        bonusOrIncentive: 0,
        noticeBuyoutDeduction: 0,
        assetDamageDeduction: 0,
        taxDeduction: taxAmt,
        netPayable: net,
        paymentStatus: "pending",
      },
      relievingLetterGenerated: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (!this._casesCache[compId]) this._casesCache[compId] = [];
    this._casesCache[compId].unshift(newCase);

    apiClient
      .post(`/features/exit-cases`, { ...newCase, companyId: compId })
      .catch((err) => console.error("Error creating exit case in database:", err));

    return newCase;
  }

  public updateClearance(
    id: string,
    dept: "it" | "finance" | "hr",
    status: ClearanceStatus,
    checklist?: Partial<ItClearanceChecklist | FinanceClearanceChecklist | HrClearanceChecklist>,
    signerName = "Authorized Department Lead"
  ): ExitCase | null {
    const compId = this.getActiveCompanyId();
    const list = this.getExitCases();
    const item = list.find((c) => c.id === id);
    if (!item) return null;

    const now = new Date().toISOString();
    if (dept === "it") {
      item.itClearance = status;
      item.itChecklist = {
        ...item.itChecklist,
        ...checklist,
        signedBy: signerName,
        signedAt: now,
      } as ItClearanceChecklist;
    } else if (dept === "finance") {
      item.financeClearance = status;
      item.financeChecklist = {
        ...item.financeChecklist,
        ...checklist,
        signedBy: signerName,
        signedAt: now,
      } as FinanceClearanceChecklist;
    } else if (dept === "hr") {
      item.hrClearance = status;
      item.hrChecklist = {
        ...item.hrChecklist,
        ...checklist,
        signedBy: signerName,
        signedAt: now,
      } as HrClearanceChecklist;
    }

    if (item.itClearance === "approved" && item.financeClearance === "approved" && item.hrClearance === "approved") {
      item.status = "cleared";
    }

    item.updatedAt = now;
    apiClient.put(`/features/exit-cases/${id}`, item).catch(() => {});
    return item;
  }

  public updateChecklistItem(id: string, dept: "it" | "finance" | "hr", field: string, value: boolean): ExitCase | null {
    const list = this.getExitCases();
    const item = list.find((c) => c.id === id);
    if (!item) return null;
    if (dept === "it") {
      if (!item.itChecklist) item.itChecklist = {} as any;
      (item.itChecklist as any)[field] = value;
    } else if (dept === "finance") {
      if (!item.financeChecklist) item.financeChecklist = {} as any;
      (item.financeChecklist as any)[field] = value;
    } else if (dept === "hr") {
      if (!item.hrChecklist) item.hrChecklist = {} as any;
      (item.hrChecklist as any)[field] = value;
    }
    item.updatedAt = new Date().toISOString();
    apiClient.put(`/features/exit-cases/${id}`, item).catch(() => {});
    return item;
  }

  public updateFnfBreakdown(id: string, breakdown: Partial<FnfBreakdown>): ExitCase | null {
    const compId = this.getActiveCompanyId();
    const list = this.getExitCases();
    const item = list.find((c) => c.id === id);
    if (!item) return null;

    const updated = { ...item.fnfBreakdown, ...breakdown };
    const additions =
      (updated.baseSalary || 0) +
      (updated.leaveEncashmentAmount || 0) +
      (updated.gratuityAmount || 0) +
      (updated.bonusOrIncentive || 0);
    const deductions =
      (updated.noticeBuyoutDeduction || 0) +
      (updated.assetDamageDeduction || 0) +
      (updated.taxDeduction || 0);
    updated.netPayable = additions - deductions;

    item.fnfBreakdown = updated as FnfBreakdown;
    item.fnfAmount = updated.netPayable;
    item.updatedAt = new Date().toISOString();

    apiClient.put(`/features/exit-cases/${id}`, item).catch(() => {});
    return item;
  }

  public completeExitInterview(id: string, interviewData: ExitInterviewData): ExitCase | null {
    const compId = this.getActiveCompanyId();
    const list = this.getExitCases();
    const item = list.find((c) => c.id === id);
    if (!item) return null;

    item.exitInterview = interviewData;
    if (item.hrChecklist) {
      item.hrChecklist.exitInterviewDone = true;
    }
    item.updatedAt = new Date().toISOString();

    apiClient.put(`/features/exit-cases/${id}`, item).catch(() => {});
    return item;
  }

  public generateRelievingLetter(id: string): ExitCase | null {
    const compId = this.getActiveCompanyId();
    const list = this.getExitCases();
    const item = list.find((c) => c.id === id);
    if (!item) return null;

    item.relievingLetterGenerated = true;
    item.relievingLetterUrl = `https://documents.enterprise.internal/relieving/${item.id}.pdf`;
    item.status = "relieved";
    item.updatedAt = new Date().toISOString();

    apiClient.put(`/features/exit-cases/${id}`, item).catch(() => {});
    return item;
  }

  public updateFnf(id: string, breakdown: Partial<FnfBreakdown>): ExitCase | null {
    return this.updateFnfBreakdown(id, breakdown);
  }

  public disburseFnf(id: string, ref: string): ExitCase | null {
    const list = this.getExitCases();
    const item = list.find((c) => c.id === id);
    if (!item) return null;
    if (item.fnfBreakdown) {
      item.fnfBreakdown.paymentStatus = "disbursed";
      item.fnfBreakdown.paymentReference = ref;
      item.fnfBreakdown.disbursedDate = new Date().toISOString().split("T")[0];
    }
    item.updatedAt = new Date().toISOString();
    apiClient.put(`/features/exit-cases/${id}`, item).catch(() => {});
    return item;
  }

  public markRelieved(id: string, notes?: string): ExitCase | null {
    const list = this.getExitCases();
    const item = list.find((c) => c.id === id);
    if (!item) return null;
    item.status = "relieved";
    item.relievingLetterGenerated = true;
    item.relievingLetterUrl = `https://documents.enterprise.internal/relieving/${item.id}.pdf`;
    if (notes) item.notes = notes;
    item.updatedAt = new Date().toISOString();
    apiClient.put(`/features/exit-cases/${id}`, item).catch(() => {});
    return item;
  }

  public deleteCase(id: string): void {
    const compId = this.getActiveCompanyId();
    if (this._casesCache[compId]) {
      this._casesCache[compId] = this._casesCache[compId].filter((c) => c.id !== id);
    }
    apiClient.delete(`/features/exit-cases/${id}`).catch(() => {});
  }

  public resetToDefault(): void {
    const compId = this.getActiveCompanyId();
    this.fetchExitCases(compId);
  }
}

export const offboardingService = new OffboardingService();
