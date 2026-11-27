"use client";

import {
  ExpenseClaim,
  ExpenseStatus,
  TravelAdvance,
  CorporateCardTransaction,
  ExpensePolicyRule,
  DepartmentExpenseBudget,
  PolicyViolationType,
} from "@/types/expense";
import { RoleAccessUser, hasSubFeatureAccess, isSuperAdmin } from "@/lib/permissions";
import { kafkaService } from "@/lib/kafka/kafka.service";
import { companyService } from "./company.service";
import { apiClient } from "./api";

const DEFAULT_POLICY_RULES: ExpensePolicyRule[] = [
  { id: "POL-01", category: "Travel & Fuel", dailyCap: 15000, monthlyCap: 45000, requiresReceiptOver: 500, requiresPreApproval: false, notes: "Includes domestic air travel and local cabs." },
  { id: "POL-02", category: "Meals & Dining", dailyCap: 3000, monthlyCap: 15000, requiresReceiptOver: 200, requiresPreApproval: false, notes: "Client entertainment meals require attendee list." },
  { id: "POL-03", category: "Software & Subscriptions", dailyCap: 50000, monthlyCap: 150000, requiresReceiptOver: 1000, requiresPreApproval: true, notes: "IT security compliance clearance mandatory." },
];

class ExpenseService {
  private _claimsCache: Record<string, ExpenseClaim[]> = {};
  private _advancesCache: Record<string, TravelAdvance[]> = {};
  private _cardsCache: Record<string, CorporateCardTransaction[]> = {};
  private _budgetsCache: Record<string, DepartmentExpenseBudget[]> = {};
  private _policiesCache: Record<string, ExpensePolicyRule[]> = {};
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

  public async fetchExpenseData(companyId?: string): Promise<{
    claims: ExpenseClaim[];
    travelAdvances: TravelAdvance[];
    cardTransactions: CorporateCardTransaction[];
    departmentBudgets: DepartmentExpenseBudget[];
  }> {
    const compId = companyId || this.getActiveCompanyId();
    try {
      const response = await apiClient.get(`/features/expenses`, {
        params: { companyId: compId },
      });
      const data = response.data?.data || {};
      this._claimsCache[compId] = data.claims || [];
      this._advancesCache[compId] = data.travelAdvances || [];
      this._cardsCache[compId] = data.cardTransactions || [];
      this._budgetsCache[compId] = data.departmentBudgets || [];

      if (this.isBrowser()) {
        window.dispatchEvent(new CustomEvent("hrms_expenses_updated", { detail: { companyId: compId } }));
      }
      return data;
    } catch (err) {
      console.error("Failed to fetch expenses from database:", err);
      return {
        claims: this._claimsCache[compId] || [],
        travelAdvances: this._advancesCache[compId] || [],
        cardTransactions: this._cardsCache[compId] || [],
        departmentBudgets: this._budgetsCache[compId] || [],
      };
    }
  }

  // -------------------------------------------------------------
  // CLAIMS & REIMBURSEMENTS
  // -------------------------------------------------------------
  public getExpenses(currentUser?: RoleAccessUser | null): ExpenseClaim[] {
    const compId = this.getActiveCompanyId();
    if (!this._claimsCache[compId] && !this._loadingCompanies.has(compId)) {
      this._loadingCompanies.add(compId);
      this.fetchExpenseData(compId).finally(() => {
        this._loadingCompanies.delete(compId);
      });
    }

    let list = this._claimsCache[compId] || [];

    if (currentUser && (currentUser.role || "").toLowerCase() === "employee") {
      const canViewAll = hasSubFeatureAccess(currentUser, "exp_view_all");
      const canReview = hasSubFeatureAccess(currentUser, "exp_review");
      if (!canViewAll && !canReview && !isSuperAdmin(currentUser)) {
        return list.filter((e) => {
          const matchId = currentUser.id && e.employeeId === currentUser.id;
          const matchName = currentUser.name && e.employeeName.toLowerCase() === currentUser.name.toLowerCase();
          return matchId || matchName;
        });
      }
    }

    return list;
  }

  public createExpense(expense: Partial<ExpenseClaim>): ExpenseClaim {
    const compId = this.getActiveCompanyId();
    const list = this.getExpenses();
    const rules = this.getPolicyRules();

    const flags: PolicyViolationType[] = [];
    const amountNum = Number(expense.amount) || 0;

    const matchedRule = rules.find((r) => r.category === expense.category);
    if (matchedRule && amountNum > matchedRule.dailyCap) {
      flags.push("exceeds_cap");
    }

    if (expense.category === "Meals & Dining" && expense.invoiceDate) {
      const dayOfWeek = new Date(expense.invoiceDate).getDay();
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        flags.push("weekend_dining");
      }
    }

    if (amountNum > 5000 && !expense.merchantGstin) {
      flags.push("missing_gst");
    }

    const newClaim: ExpenseClaim = {
      id: `EXP-${Date.now().toString().slice(-4)}`,
      claimNumber: `EXP-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      employeeId: expense.employeeId || "WD-1001",
      employeeName: expense.employeeName || "Shivanshu Mishra",
      department: expense.department || "Engineering & Tech",
      category: expense.category || "Travel & Fuel",
      amount: amountNum,
      currency: expense.currency || "INR",
      exchangeRate: expense.exchangeRate || 1,
      amountInInr: expense.amountInInr || amountNum,
      taxAmount: expense.taxAmount || 0,
      merchantGstin: expense.merchantGstin || "",
      invoiceDate: expense.invoiceDate || new Date().toISOString().split("T")[0],
      merchantName: expense.merchantName || "Merchant / Vendor",
      description: expense.description || "",
      receiptUrl:
        expense.receiptUrl ||
        "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop&q=60",
      isMileageClaim: expense.isMileageClaim || false,
      mileage: expense.mileage,
      status: "pending",
      policyFlags: flags,
      createdAt: new Date().toISOString().split("T")[0],
    };

    if (!this._claimsCache[compId]) this._claimsCache[compId] = [];
    this._claimsCache[compId].unshift(newClaim);

    apiClient
      .post(`/features/expense-claims`, {
        ...newClaim,
        companyId: compId,
      })
      .catch((err) => console.error("Error creating expense claim in database:", err));

    return newClaim;
  }

  public updateExpenseStatus(
    id: string,
    status: ExpenseStatus,
    reason?: string,
    approverName = "Admin / Finance"
  ): ExpenseClaim | null {
    const compId = this.getActiveCompanyId();
    const list = this.getExpenses();
    const idx = list.findIndex((e) => e.id === id);
    if (idx !== -1) {
      list[idx].status = status;
      if (status === "approved") {
        list[idx].approvedBy = approverName;
        list[idx].approvedDate = new Date().toISOString().split("T")[0];
      }
      if (status === "reimbursed") {
        list[idx].reimbursedDate = new Date().toISOString().split("T")[0];
      }
      if (status === "rejected") {
        list[idx].rejectionReason = reason || "Policy limit exceeded or invalid invoice receipt.";
      }

      apiClient
        .put(`/features/expense-claims/${id}`, {
          status,
          approvedBy: list[idx].approvedBy,
          approvedDate: list[idx].approvedDate,
          rejectionReason: list[idx].rejectionReason,
        })
        .catch(() => {});

      return list[idx];
    }
    return null;
  }

  public deleteExpense(id: string): void {
    const compId = this.getActiveCompanyId();
    if (this._claimsCache[compId]) {
      this._claimsCache[compId] = this._claimsCache[compId].filter((e) => e.id !== id);
    }
    apiClient.delete(`/features/expense-claims/${id}`).catch(() => {});
  }

  // -------------------------------------------------------------
  // TRAVEL ADVANCES
  // -------------------------------------------------------------
  public getTravelAdvances(currentUser?: RoleAccessUser | null): TravelAdvance[] {
    const compId = this.getActiveCompanyId();
    if (!this._advancesCache[compId] && !this._loadingCompanies.has(compId)) {
      this._loadingCompanies.add(compId);
      this.fetchExpenseData(compId).finally(() => {
        this._loadingCompanies.delete(compId);
      });
    }

    let list = this._advancesCache[compId] || [];
    if (currentUser && (currentUser.role || "").toLowerCase() === "employee") {
      const canViewAll = hasSubFeatureAccess(currentUser, "exp_view_all");
      const canReview = hasSubFeatureAccess(currentUser, "exp_review");
      if (!canViewAll && !canReview && !isSuperAdmin(currentUser)) {
        return list.filter((a) => {
          const matchId = currentUser.id && a.employeeId === currentUser.id;
          const matchName = currentUser.name && a.employeeName.toLowerCase() === currentUser.name.toLowerCase();
          return matchId || matchName;
        });
      }
    }

    return list;
  }

  public requestTravelAdvance(advance: Partial<TravelAdvance>): TravelAdvance {
    const compId = this.getActiveCompanyId();
    const newAdvance: TravelAdvance = {
      id: `ADV-${Date.now().toString().slice(-4)}`,
      advanceNumber: `ADV-2026-${Math.floor(100 + Math.random() * 900)}`,
      employeeId: advance.employeeId || "WD-1001",
      employeeName: advance.employeeName || "Shivanshu Mishra",
      department: advance.department || "Engineering & Tech",
      destination: advance.destination || "Domestic Client Office",
      departureDate: advance.departureDate || new Date().toISOString().split("T")[0],
      returnDate: advance.returnDate || new Date().toISOString().split("T")[0],
      purpose: advance.purpose || "Business trip & client meeting",
      estimatedLodging: Number(advance.estimatedLodging) || 0,
      estimatedMeals: Number(advance.estimatedMeals) || 0,
      estimatedTransport: Number(advance.estimatedTransport) || 0,
      totalRequested:
        (Number(advance.estimatedLodging) || 0) +
        (Number(advance.estimatedMeals) || 0) +
        (Number(advance.estimatedTransport) || 0),
      status: "pending",
      createdAt: new Date().toISOString().split("T")[0],
    };

    if (!this._advancesCache[compId]) this._advancesCache[compId] = [];
    this._advancesCache[compId].unshift(newAdvance);

    apiClient
      .post(`/features/travel-advances`, {
        ...newAdvance,
        companyId: compId,
      })
      .catch((err) => console.error("Error creating travel advance:", err));

    return newAdvance;
  }

  public approveTravelAdvance(id: string, approverName = "Finance Director"): TravelAdvance | null {
    const compId = this.getActiveCompanyId();
    const list = this.getTravelAdvances();
    const item = list.find((a) => a.id === id);
    if (item) {
      item.status = "approved";
      item.approvedAmount = item.totalRequested;
      apiClient.put(`/features/travel-advances/${id}`, { status: "approved", approvedAmount: item.totalRequested }).catch(() => {});
      return item;
    }
    return null;
  }

  public disburseTravelAdvance(id: string): TravelAdvance | null {
    const compId = this.getActiveCompanyId();
    const list = this.getTravelAdvances();
    const item = list.find((a) => a.id === id);
    if (item) {
      item.status = "disbursed";
      item.disbursedDate = new Date().toISOString().split("T")[0];
      apiClient.put(`/features/travel-advances/${id}`, { status: "disbursed", disbursedDate: item.disbursedDate }).catch(() => {});
      return item;
    }
    return null;
  }

  // -------------------------------------------------------------
  // CORPORATE CREDIT CARDS
  // -------------------------------------------------------------
  public getCorporateTransactions(currentUser?: RoleAccessUser | null): CorporateCardTransaction[] {
    const compId = this.getActiveCompanyId();
    if (!this._cardsCache[compId] && !this._loadingCompanies.has(compId)) {
      this._loadingCompanies.add(compId);
      this.fetchExpenseData(compId).finally(() => {
        this._loadingCompanies.delete(compId);
      });
    }

    let list = this._cardsCache[compId] || [];
    if (currentUser && (currentUser.role || "").toLowerCase() === "employee") {
      const canViewCards = hasSubFeatureAccess(currentUser, "exp_corporate_cards");
      if (!canViewCards && !isSuperAdmin(currentUser)) {
        return list.filter((t) => currentUser.name && t.cardholderName.toLowerCase() === currentUser.name.toLowerCase());
      }
    }
    return list;
  }

  public matchReceiptToTransaction(txId: string, claimId: string): boolean {
    const compId = this.getActiveCompanyId();
    const list = this.getCorporateTransactions();
    const tx = list.find((t) => t.id === txId);
    if (tx) {
      tx.matchStatus = "matched";
      tx.matchedClaimId = claimId;
      apiClient.put(`/features/corporate-cards/${txId}`, { matchStatus: "matched", matchedClaimId: claimId }).catch(() => {});
      return true;
    }
    return false;
  }

  // -------------------------------------------------------------
  // POLICIES & BUDGETS
  // -------------------------------------------------------------
  public getPolicyRules(): ExpensePolicyRule[] {
    const compId = this.getActiveCompanyId();
    if (!this._policiesCache[compId]) {
      this._policiesCache[compId] = DEFAULT_POLICY_RULES;
    }
    return this._policiesCache[compId];
  }

  public updatePolicyRule(rule: ExpensePolicyRule): void {
    const compId = this.getActiveCompanyId();
    const list = this.getPolicyRules();
    const idx = list.findIndex((r) => r.id === rule.id);
    if (idx !== -1) {
      list[idx] = rule;
    } else {
      list.push(rule);
    }
  }

  public getDepartmentBudgets(): DepartmentExpenseBudget[] {
    const compId = this.getActiveCompanyId();
    if (!this._budgetsCache[compId] && !this._loadingCompanies.has(compId)) {
      this._loadingCompanies.add(compId);
      this.fetchExpenseData(compId).finally(() => {
        this._loadingCompanies.delete(compId);
      });
    }
    return this._budgetsCache[compId] || [];
  }

  // -------------------------------------------------------------
  // PAYROLL SYNC & KAFKA EVENT STREAMING
  // -------------------------------------------------------------
  public async syncApprovedClaimsToPayroll(): Promise<{
    count: number;
    totalAmount: number;
    batchId: string;
  }> {
    const list = this.getExpenses();
    const today = new Date().toISOString().split("T")[0];
    const batchId = `PR-EXP-BATCH-${today.replace(/-/g, "")}`;

    let count = 0;
    let totalAmount = 0;

    list.forEach((claim) => {
      if (claim.status === "approved") {
        claim.status = "reimbursed";
        claim.reimbursedDate = today;
        claim.payrollBatchId = batchId;
        count++;
        totalAmount += claim.amount;
        apiClient.put(`/features/expense-claims/${claim.id}`, { status: "reimbursed", reimbursedDate: today, payrollBatchId: batchId }).catch(() => {});
      }
    });

    try {
      await kafkaService.produce({
        topic: "hrms.expenses.disbursements",
        key: batchId,
        value: {
          batchId,
          settledAt: new Date().toISOString(),
          claimsSettledCount: count,
          totalDisbursedInr: totalAmount,
          currency: "INR",
          status: "processed_and_queued_for_payroll_bank_transfer",
        },
        headers: {
          sourceModule: "HRMS_EXPENSES_ENGINE",
          action: "PAYROLL_SYNC",
        },
      });
    } catch (err) {
      console.warn("Kafka event streaming warning:", err);
    }

    return { count, totalAmount, batchId };
  }
}

export const expenseService = new ExpenseService();
