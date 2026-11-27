"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Receipt,
  Plus,
  Clock,
  CheckCircle2,
  CreditCard,
  Plane,
  ShieldCheck,
  Send,
  Layers,
  Sparkles,
  Lock,
} from "lucide-react";
import {
  ExpenseClaim,
  ExpenseStatus,
  TravelAdvance,
  CorporateCardTransaction,
  DepartmentExpenseBudget,
  ExpensePolicyRule,
} from "@/types/expense";
import { expenseService } from "@/services/expense.service";
import { ExpenseModal } from "@/components/expense/ExpenseModal";
import { ExpenseDetailModal } from "@/components/expense/ExpenseDetailModal";
import { RequestAdvanceModal } from "@/components/expense/modals/RequestAdvanceModal";
import { MyClaimsTab } from "@/components/expense/tabs/MyClaimsTab";
import { ApprovalsQueueTab } from "@/components/expense/tabs/ApprovalsQueueTab";
import { TravelAdvancesTab } from "@/components/expense/tabs/TravelAdvancesTab";
import { CorporateCardsTab } from "@/components/expense/tabs/CorporateCardsTab";
import { SpendingPoliciesTab } from "@/components/expense/tabs/SpendingPoliciesTab";
import { PayrollSyncTab } from "@/components/expense/tabs/PayrollSyncTab";
import { useAuth } from "@/providers/AuthProvider";
import { hasSubFeatureAccess, isSuperAdmin } from "@/lib/permissions";
import toast from "react-hot-toast";

type ExpenseTabId =
  | "my_claims"
  | "approvals"
  | "advances"
  | "corporate_cards"
  | "policies"
  | "payroll_sync";

export default function ExpensesPage() {
  const { user } = useAuth();

  // Tab State
  const [activeTab, setActiveTab] = useState<ExpenseTabId>("my_claims");

  // Data State
  const [expenses, setExpenses] = useState<ExpenseClaim[]>([]);
  const [advances, setAdvances] = useState<TravelAdvance[]>([]);
  const [transactions, setTransactions] = useState<CorporateCardTransaction[]>([]);
  const [budgets, setBudgets] = useState<DepartmentExpenseBudget[]>([]);
  const [policies, setPolicies] = useState<ExpensePolicyRule[]>([]);

  // Modal State
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isAdvanceModalOpen, setIsAdvanceModalOpen] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState<ExpenseClaim | null>(null);

  // Granular RBAC Permissions
  const isSuper = isSuperAdmin(user);
  const canSubmit = isSuper || hasSubFeatureAccess(user, "exp_submit");
  const canReview = isSuper || hasSubFeatureAccess(user, "exp_review");
  const canAdvances = isSuper || hasSubFeatureAccess(user, "exp_advances");
  const canCorporateCards = isSuper || hasSubFeatureAccess(user, "exp_corporate_cards");
  const canPolicyConfig = isSuper || hasSubFeatureAccess(user, "exp_policy_config");
  const canSettle = isSuper || hasSubFeatureAccess(user, "exp_settle");
  const canViewAll = isSuper || hasSubFeatureAccess(user, "exp_view_all");

  const loadData = () => {
    setExpenses(expenseService.getExpenses(user));
    setAdvances(expenseService.getTravelAdvances(user));
    setTransactions(expenseService.getCorporateTransactions(user));
    setBudgets(expenseService.getDepartmentBudgets());
    setPolicies(expenseService.getPolicyRules());
  };

  useEffect(() => {
    loadData();
    const handleUpdated = () => loadData();
    window.addEventListener("hrms_expenses_updated", handleUpdated);
    return () => window.removeEventListener("hrms_expenses_updated", handleUpdated);
  }, [user]);

  // Compute Allowed Tabs based on Permissions
  const allowedTabs = useMemo(() => {
    const tabs: Array<{ id: ExpenseTabId; label: string; icon: React.ComponentType<{ size?: number; className?: string }>; badge?: number }> = [];

    // Always include My Claims if user can submit or view their claims
    tabs.push({ id: "my_claims", label: "My Claims & Vouchers", icon: Receipt });

    if (canReview || canViewAll) {
      const pendingCount = expenses.filter((e) => e.status === "pending").length;
      tabs.push({
        id: "approvals",
        label: "Approvals & Audit Queue",
        icon: CheckCircle2,
        badge: pendingCount > 0 ? pendingCount : undefined,
      });
    }

    if (canAdvances || canSubmit) {
      tabs.push({ id: "advances", label: "Travel Advances & Per-Diem", icon: Plane });
    }

    if (canCorporateCards || canReview) {
      tabs.push({ id: "corporate_cards", label: "Corporate Cards Feed", icon: CreditCard });
    }

    if (canPolicyConfig || canReview) {
      tabs.push({ id: "policies", label: "Spending Policies & Budgets", icon: ShieldCheck });
    }

    if (canSettle || canReview) {
      tabs.push({ id: "payroll_sync", label: "Payroll Sync & Disbursal", icon: Send });
    }

    return tabs;
  }, [canSubmit, canReview, canAdvances, canCorporateCards, canPolicyConfig, canSettle, canViewAll, expenses]);

  // Auto-switch away from tab if permissions revoked
  useEffect(() => {
    const isCurrentAllowed = allowedTabs.some((t) => t.id === activeTab);
    if (!isCurrentAllowed && allowedTabs.length > 0) {
      setActiveTab(allowedTabs[0].id);
    }
  }, [allowedTabs, activeTab]);

  // Handlers
  const handleCreateClaim = (claim: Partial<ExpenseClaim>) => {
    expenseService.createExpense({
      ...claim,
      employeeName: user?.name || claim.employeeName || "Current User",
      employeeId: user?.id || claim.employeeId || "WD-1001",
    });
    toast.success("Expense claim submitted for approval!");
    loadData();
  };

  const handleUpdateStatus = (
    id: string,
    status: ExpenseStatus,
    reason?: string,
    approverName?: string
  ) => {
    expenseService.updateExpenseStatus(
      id,
      status,
      reason,
      approverName || user?.name || "Manager / Finance"
    );
    loadData();
  };

  const handleDeleteClaim = (id: string) => {
    expenseService.deleteExpense(id);
    toast.success("Claim removed.");
    loadData();
  };

  const handleRequestAdvance = (advance: Partial<TravelAdvance>) => {
    expenseService.requestTravelAdvance({
      ...advance,
      employeeName: user?.name || advance.employeeName || "Current User",
      employeeId: user?.id || advance.employeeId || "WD-1001",
    });
    toast.success("Travel advance request submitted!");
    loadData();
  };

  const handleApproveAdvance = (id: string) => {
    expenseService.approveTravelAdvance(id, user?.name || "Finance Director");
    loadData();
  };

  const handleDisburseAdvance = (id: string) => {
    expenseService.disburseTravelAdvance(id);
    loadData();
  };

  const handleMatchTransaction = (txId: string, claimId: string) => {
    expenseService.matchReceiptToTransaction(txId, claimId);
    loadData();
  };

  const handleUpdatePolicy = (rule: ExpensePolicyRule) => {
    expenseService.updatePolicyRule(rule);
    loadData();
  };

  const handleSyncPayroll = async () => {
    const result = await expenseService.syncApprovedClaimsToPayroll();
    toast.success(
      `Disbursed ${result.count} claims (₹${result.totalAmount.toLocaleString(
        "en-IN"
      )}) to payroll batch ${result.batchId}!`
    );
    loadData();
  };

  return (
    <div className="space-y-6 pb-14">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Expense Claims & Travel Suite
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Sparkles size={12} />
              Enterprise Hub
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            Automated OCR receipt audits, multi-tier travel per-diems, corporate card feeds, and Kafka payroll event disbursal
          </p>
        </div>

        {canSubmit && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsSubmitModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 hover:bg-indigo-700 transition active:scale-95 whitespace-nowrap"
            >
              <Plus size={16} />
              <span>Submit Expense Claim</span>
            </button>
          </div>
        )}
      </div>

      {/* Tabs Navigation Bar */}
      <div className="flex overflow-x-auto rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-1.5 min-w-max">
          {allowedTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition whitespace-nowrap ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white"
                }`}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] font-black ${
                      isActive
                        ? "bg-white text-indigo-700"
                        : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Panels */}
      {activeTab === "my_claims" && (
        <MyClaimsTab
          claims={expenses}
          onOpenSubmitModal={() => setIsSubmitModalOpen(true)}
          onSelectClaim={(claim) => setSelectedClaim(claim)}
          onDeleteClaim={handleDeleteClaim}
          canSubmit={canSubmit}
        />
      )}

      {activeTab === "approvals" && (
        <ApprovalsQueueTab
          claims={expenses}
          onUpdateStatus={handleUpdateStatus}
          onSelectClaim={(claim) => setSelectedClaim(claim)}
          currentUserName={user?.name}
        />
      )}

      {activeTab === "advances" && (
        <TravelAdvancesTab
          advances={advances}
          onRequestAdvance={() => setIsAdvanceModalOpen(true)}
          onApproveAdvance={handleApproveAdvance}
          onDisburseAdvance={handleDisburseAdvance}
          canReview={canReview}
        />
      )}

      {activeTab === "corporate_cards" && (
        <CorporateCardsTab
          transactions={transactions}
          claims={expenses}
          onMatchTransaction={handleMatchTransaction}
          canReview={canReview}
        />
      )}

      {activeTab === "policies" && (
        <SpendingPoliciesTab
          budgets={budgets}
          policies={policies}
          onUpdatePolicy={handleUpdatePolicy}
          canPolicyConfig={canPolicyConfig}
        />
      )}

      {activeTab === "payroll_sync" && (
        <PayrollSyncTab
          claims={expenses}
          onSyncPayroll={handleSyncPayroll}
          canSettle={canSettle}
        />
      )}

      {/* Claim Submission Modal */}
      {isSubmitModalOpen && (
        <ExpenseModal
          isOpen={isSubmitModalOpen}
          onSave={handleCreateClaim}
          onClose={() => setIsSubmitModalOpen(false)}
          defaultEmployeeName={user?.name || "Active Employee"}
          defaultEmployeeId={user?.employeeId || user?.id || "EMP-001"}
          defaultDepartment={user?.department || user?.designation || "Operations"}
        />
      )}

      {/* Travel Advance Requisition Modal */}
      {isAdvanceModalOpen && (
        <RequestAdvanceModal
          isOpen={isAdvanceModalOpen}
          onSave={handleRequestAdvance}
          onClose={() => setIsAdvanceModalOpen(false)}
          defaultEmployeeName={user?.name || "Active Employee"}
          defaultEmployeeId={user?.employeeId || user?.id || "EMP-001"}
          defaultDepartment={user?.department || user?.designation || "Operations"}
        />
      )}

      {/* Claim Detail & Receipt Review Modal */}
      {selectedClaim && (
        <ExpenseDetailModal
          isOpen={!!selectedClaim}
          claim={selectedClaim}
          onUpdateStatus={handleUpdateStatus}
          onClose={() => setSelectedClaim(null)}
          canReview={canReview}
        />
      )}
    </div>
  );
}
