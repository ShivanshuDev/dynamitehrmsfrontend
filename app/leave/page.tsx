"use client";

import React, { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import {
  Plus,
  Filter,
  Calendar,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Coins,
  BookOpen,
  UserCheck,
  FileText,
} from "lucide-react";
import { LeaveBalanceCards } from "@/components/leave/LeaveBalanceCards";
import { LeaveApprovalTable } from "@/components/leave/LeaveApprovalTable";
import { LeaveBalanceCardsSkeleton, TableSkeleton } from "@/components/common/LoadingSkeleton";
import { leaveService } from "@/services/leave.service";
import { LeaveBalance, LeaveRequest, ApplyLeaveDTO } from "@/types/leave";
import { useAuth } from "@/providers/AuthProvider";
import { hasSubFeatureAccess, isSuperAdmin } from "@/lib/permissions";
import toast from "react-hot-toast";

// Sub-tabs
import { LeaveCalendarTab } from "@/components/leave/tabs/LeaveCalendarTab";
import { CompOffVaultTab } from "@/components/leave/tabs/CompOffVaultTab";
import { LeaveEncashmentTab } from "@/components/leave/tabs/LeaveEncashmentTab";
import { LeavePoliciesTab } from "@/components/leave/tabs/LeavePoliciesTab";

const ApplyLeaveModal = dynamic(
  () => import("@/components/leave/ApplyLeaveModal").then((mod) => mod.ApplyLeaveModal),
  { ssr: false }
);

type LeaveTab = "my_leave" | "approvals" | "calendar" | "compoff" | "encashment" | "policies";

export default function LeavePage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<LeaveTab>("my_leave");
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [myRequests, setMyRequests] = useState<LeaveRequest[]>([]);
  const [allRequests, setAllRequests] = useState<LeaveRequest[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Permission flags
  const canApply = isSuperAdmin(user) || hasSubFeatureAccess(user, "leave_apply");
  const canApprove = isSuperAdmin(user) || hasSubFeatureAccess(user, "leave_approve");
  const canViewAll = isSuperAdmin(user) || hasSubFeatureAccess(user, "leave_view_all");
  const canCalendar = isSuperAdmin(user) || hasSubFeatureAccess(user, "leave_calendar");
  const canCompOff = isSuperAdmin(user) || hasSubFeatureAccess(user, "leave_compoff");
  const canEncash = isSuperAdmin(user) || hasSubFeatureAccess(user, "leave_encashment");
  const canPolicy = isSuperAdmin(user) || hasSubFeatureAccess(user, "leave_policy");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [bal, personalReqs, teamReqs] = await Promise.all([
        leaveService.getLeaveBalances(user),
        // Filter personal requests
        leaveService.getLeaveRequests(statusFilter, user),
        // All team requests for managers/admins
        canApprove || canViewAll ? leaveService.getLeaveRequests(statusFilter, null) : Promise.resolve([]),
      ]);
      setBalances(bal);
      setMyRequests(personalReqs);
      setAllRequests(teamReqs);
    } catch {
      toast.error("Failed to load leave records");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, user, canApprove, canViewAll]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleApplyLeave = async (dto: ApplyLeaveDTO) => {
    if (!user) return;
    setIsSubmitting(true);
    try {
      await leaveService.applyLeave(dto, user);
      toast.success("Leave request submitted successfully!");
      setModalOpen(false);
      fetchData();
    } catch {
      toast.error("Failed to submit request");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await leaveService.approveLeave(id, user?.name || "HR Approver");
      toast.success("Leave application approved!");
      fetchData();
    } catch {
      toast.error("Approval failed");
    }
  };

  const handleReject = async (id: string, reason: string) => {
    try {
      await leaveService.rejectLeave(id, user?.name || "HR Approver", reason);
      toast.success("Leave application rejected.");
      fetchData();
    } catch {
      toast.error("Rejection failed");
    }
  };

  const pendingApprovalsCount = allRequests.filter((r) => r.status === "pending").length;

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Leave & Time-Off Management
            </h1>
            <span className="hidden sm:inline-flex rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300">
              Enterprise Hub
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            Balance entitlements, leave policies, compensatory credits, and manager approval workflows
          </p>
        </div>

        {canApply ? (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 transition hover:bg-indigo-700 active:scale-95"
          >
            <Plus size={16} />
            <span>Apply For Leave</span>
          </button>
        ) : (
          <div
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-800"
            title="Leave application permission disabled by administrator"
          >
            <Lock size={14} />
            <span>Apply Locked</span>
          </div>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-slate-200/80 pb-2 text-xs font-bold text-slate-500 dark:border-slate-800 dark:text-slate-400 no-scrollbar">
        {/* Tab 1: My Time-Off */}
        <button
          type="button"
          onClick={() => setActiveTab("my_leave")}
          className={`flex items-center gap-2 rounded-xl px-3.5 py-2 transition shrink-0 ${
            activeTab === "my_leave"
              ? "bg-slate-900 text-white shadow-xs dark:bg-white dark:text-slate-900"
              : "hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
          }`}
        >
          <FileText size={15} />
          <span>My Time-Off & Quotas</span>
        </button>

        {/* Tab 2: Team Approvals (RBAC Guarded) */}
        {(canApprove || canViewAll) && (
          <button
            type="button"
            onClick={() => setActiveTab("approvals")}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 transition shrink-0 ${
              activeTab === "approvals"
                ? "bg-slate-900 text-white shadow-xs dark:bg-white dark:text-slate-900"
                : "hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
            }`}
          >
            <UserCheck size={15} />
            <span>Team Approvals</span>
            {pendingApprovalsCount > 0 && (
              <span className="rounded-full bg-amber-100 px-1.5 py-0.2 text-[10px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                {pendingApprovalsCount}
              </span>
            )}
          </button>
        )}

        {/* Tab 3: Out-of-Office Calendar (RBAC Guarded) */}
        {canCalendar && (
          <button
            type="button"
            onClick={() => setActiveTab("calendar")}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 transition shrink-0 ${
              activeTab === "calendar"
                ? "bg-slate-900 text-white shadow-xs dark:bg-white dark:text-slate-900"
                : "hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
            }`}
          >
            <Calendar size={15} />
            <span>Leave Calendar & Heatmap</span>
          </button>
        )}

        {/* Tab 4: Comp-Off Vault (RBAC Guarded) */}
        {canCompOff && (
          <button
            type="button"
            onClick={() => setActiveTab("compoff")}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 transition shrink-0 ${
              activeTab === "compoff"
                ? "bg-slate-900 text-white shadow-xs dark:bg-white dark:text-slate-900"
                : "hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
            }`}
          >
            <Clock size={15} />
            <span>Comp-Off Vault</span>
          </button>
        )}

        {/* Tab 5: Leave Encashment (RBAC Guarded) */}
        {canEncash && (
          <button
            type="button"
            onClick={() => setActiveTab("encashment")}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 transition shrink-0 ${
              activeTab === "encashment"
                ? "bg-slate-900 text-white shadow-xs dark:bg-white dark:text-slate-900"
                : "hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
            }`}
          >
            <Coins size={15} />
            <span>Leave Encashment</span>
          </button>
        )}

        {/* Tab 6: Statutory Policies (RBAC Guarded) */}
        {canPolicy && (
          <button
            type="button"
            onClick={() => setActiveTab("policies")}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 transition shrink-0 ${
              activeTab === "policies"
                ? "bg-slate-900 text-white shadow-xs dark:bg-white dark:text-slate-900"
                : "hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
            }`}
          >
            <BookOpen size={15} />
            <span>Statutory Policies</span>
          </button>
        )}
      </div>

      {/* Tab 1: My Time-Off & Quotas */}
      {activeTab === "my_leave" && (
        <div className="space-y-6">
          {/* Leave Balance Cards */}
          {loading ? <LeaveBalanceCardsSkeleton /> : <LeaveBalanceCards balances={balances} />}

          {/* Filter Toolbar */}
          <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-3 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2">
              <Filter size={15} className="text-slate-400 ml-2" />
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                Status Filter:
              </span>
              <div className="flex gap-1">
                {["all", "pending", "approved", "rejected"].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize transition ${
                      statusFilter === st
                        ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400"
                        : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <span className="text-xs font-medium text-slate-400 hidden sm:inline-block">
              {myRequests.length} Personal Applications
            </span>
          </div>

          {/* Table */}
          {loading ? (
            <TableSkeleton rows={4} cols={6} />
          ) : (
            <LeaveApprovalTable
              requests={myRequests}
              onApprove={handleApprove}
              onReject={handleReject}
            />
          )}
        </div>
      )}

      {/* Tab 2: Team Approvals (Managers & HR) */}
      {activeTab === "approvals" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-3 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-2">
              Organization & Team Approval Queue
            </span>
            <span className="text-xs text-slate-400">
              {allRequests.length} Total Requests Pending/Reviewed
            </span>
          </div>

          {loading ? (
            <TableSkeleton rows={6} cols={6} />
          ) : (
            <LeaveApprovalTable
              requests={allRequests}
              onApprove={handleApprove}
              onReject={handleReject}
            />
          )}
        </div>
      )}

      {/* Tab 3: Out-of-Office Calendar */}
      {activeTab === "calendar" && <LeaveCalendarTab />}

      {/* Tab 4: Comp-Off Vault */}
      {activeTab === "compoff" && <CompOffVaultTab />}

      {/* Tab 5: Leave Encashment */}
      {activeTab === "encashment" && <LeaveEncashmentTab />}

      {/* Tab 6: Statutory Policies */}
      {activeTab === "policies" && <LeavePoliciesTab />}

      {/* Apply Leave Modal */}
      {modalOpen && (
        <ApplyLeaveModal
          isOpen={modalOpen}
          isLoading={isSubmitting}
          onSubmit={handleApplyLeave}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}
