"use client";

import React, { useState, useEffect } from "react";
import {
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  Receipt,
  Truck,
  ArrowRight,
  ShieldCheck,
  User,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { leaveService } from "@/services/leave.service";
import { expenseService } from "@/services/expense.service";
import { gatePassService } from "@/services/gatepass.service";
import { LeaveRequest } from "@/types/leave";
import { ExpenseClaim } from "@/types/expense";
import { GatePass } from "@/types/gatepass";
import { useAuth } from "@/providers/AuthProvider";
import toast from "react-hot-toast";

type ApprovalCategory = "all" | "leave" | "expense" | "gatepass";

interface UnifiedApprovalItem {
  id: string;
  category: "leave" | "expense" | "gatepass";
  title: string;
  requesterName: string;
  department: string;
  amountOrPeriod: string;
  reason: string;
  appliedDate: string;
  originalItem: LeaveRequest | ExpenseClaim | GatePass;
}

export function PendingApprovalsHub() {
  const { user } = useAuth();
  const [activeFilter, setActiveFilter] = useState<ApprovalCategory>("all");
  const [items, setItems] = useState<UnifiedApprovalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const loadPendingApprovals = async () => {
    try {
      setLoading(true);

      const [leaves, expenses, gatepasses] = await Promise.all([
        leaveService.getLeaveRequests("all", null),
        Promise.resolve(expenseService.getExpenses(user)),
        Promise.resolve(gatePassService.getGatePasses()),
      ]);

      const pendingLeaves: UnifiedApprovalItem[] = leaves
        .filter((l) => l.status === "pending")
        .map((l) => ({
          id: l.id,
          category: "leave",
          title: `${l.daysCount}-Day ${l.leaveType.toUpperCase()} Leave`,
          requesterName: l.employeeName,
          department: l.department || "General",
          amountOrPeriod: `${l.startDate} to ${l.endDate}`,
          reason: l.reason || "Time off requisition",
          appliedDate: String(l.appliedOn || "Recently"),
          originalItem: l,
        }));

      const pendingExpenses: UnifiedApprovalItem[] = expenses
        .filter((e) => e.status === "pending")
        .map((e) => ({
          id: e.id,
          category: "expense",
          title: `${e.category} Claim`,
          requesterName: e.employeeName,
          department: e.department || "General",
          amountOrPeriod: `₹${e.amountInInr?.toLocaleString("en-IN") || e.amount.toLocaleString("en-IN")}`,
          reason: e.description || e.merchantName,
          appliedDate: e.createdAt || e.invoiceDate,
          originalItem: e,
        }));

      const pendingGatepasses: UnifiedApprovalItem[] = gatepasses
        .filter((g) => g.status === "PENDING_APPROVAL")
        .map((g) => ({
          id: g.id,
          category: "gatepass",
          title: `${g.type.replace(/_/g, " ").toUpperCase()} Gate Pass`,
          requesterName: g.requesterName,
          department: g.requesterDept || "Logistics",
          amountOrPeriod: `${g.items?.length || 1} asset item(s)`,
          reason: g.purpose || "Material movement / service center",
          appliedDate: g.createdAt ? g.createdAt.split("T")[0] : "Recently",
          originalItem: g,
        }));

      setItems([...pendingLeaves, ...pendingExpenses, ...pendingGatepasses]);
    } catch (err) {
      console.error("Failed to load pending approvals:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPendingApprovals();
  }, [user]);

  const handleApprove = async (item: UnifiedApprovalItem) => {
    setProcessingId(item.id);
    const approverName = user?.name || "Authorized Executive";

    try {
      if (item.category === "leave") {
        await leaveService.approveLeave(item.id, approverName);
        toast.success(`Leave request approved for ${item.requesterName}!`);
      } else if (item.category === "expense") {
        expenseService.updateExpenseStatus(item.id, "approved", "Approved from Executive Dashboard", approverName);
        toast.success(`Expense reimbursement approved for ${item.requesterName}!`);
      } else if (item.category === "gatepass") {
        gatePassService.approveGatePass(item.id, approverName);
        toast.success(`Gate pass ${item.id} authorized for security dispatch!`);
      }

      setItems((prev) => prev.filter((i) => i.id !== item.id));
    } catch (err) {
      console.error(err);
      toast.error("Failed to approve item.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (item: UnifiedApprovalItem) => {
    setProcessingId(item.id);
    const approverName = user?.name || "Authorized Executive";

    try {
      if (item.category === "leave") {
        await leaveService.rejectLeave(item.id, approverName, "Rejected from Dashboard");
        toast.success(`Leave request rejected for ${item.requesterName}.`);
      } else if (item.category === "expense") {
        expenseService.updateExpenseStatus(item.id, "rejected", "Rejected from Executive Dashboard", approverName);
        toast.success(`Expense claim rejected for ${item.requesterName}.`);
      } else if (item.category === "gatepass") {
        gatePassService.rejectGatePass(item.id, "Rejected from Dashboard");
        toast.success(`Gate pass ${item.id} rejected.`);
      }

      setItems((prev) => prev.filter((i) => i.id !== item.id));
    } catch (err) {
      console.error(err);
      toast.error("Failed to reject item.");
    } finally {
      setProcessingId(null);
    }
  };

  const filteredItems = items.filter((item) => {
    if (activeFilter === "all") return true;
    return item.category === activeFilter;
  });

  const leaveCount = items.filter((i) => i.category === "leave").length;
  const expenseCount = items.filter((i) => i.category === "expense").length;
  const gatepassCount = items.filter((i) => i.category === "gatepass").length;

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Unified Approvals & Action Center
            </h2>
            <span className="flex h-5 items-center justify-center rounded-full bg-rose-100 px-2 text-[11px] font-extrabold text-rose-700 dark:bg-rose-950/70 dark:text-rose-400 animate-pulse">
              {items.length} Pending
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Streamlined executive sign-offs for leaves, expense vouchers, and campus gate passes
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveFilter("all")}
            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
              activeFilter === "all"
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            All ({items.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter("leave")}
            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
              activeFilter === "leave"
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            Leaves ({leaveCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter("expense")}
            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
              activeFilter === "expense"
                ? "bg-amber-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            Expenses ({expenseCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter("gatepass")}
            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
              activeFilter === "gatepass"
                ? "bg-purple-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            Gate Pass ({gatepassCount})
          </button>
        </div>
      </div>

      {/* Item List */}
      <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800 max-h-[360px] overflow-y-auto">
        {loading ? (
          <div className="py-8 text-center text-xs text-slate-400">Loading pending approval queue...</div>
        ) : filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <CheckCircle2 size={32} className="text-emerald-500 mb-2" />
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
              All Clear! Zero Pending Approvals
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              You are completely caught up on all leave requisitions, expense claims, and gate passes.
            </p>
          </div>
        ) : (
          filteredItems.map((item) => (
            <div
              key={`${item.category}-${item.id}`}
              className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 px-2 rounded-xl transition"
            >
              <div className="flex items-start gap-3">
                <div
                  className={`mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl text-white shrink-0 ${
                    item.category === "leave"
                      ? "bg-indigo-600"
                      : item.category === "expense"
                      ? "bg-amber-600"
                      : "bg-purple-600"
                  }`}
                >
                  {item.category === "leave" ? (
                    <Calendar size={16} />
                  ) : item.category === "expense" ? (
                    <Receipt size={16} />
                  ) : (
                    <Truck size={16} />
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-xs text-slate-900 dark:text-white">
                      {item.requesterName}
                    </span>
                    <span className="text-[11px] text-slate-400">• {item.department}</span>
                    <span
                      className={`rounded-md px-1.5 py-0.2 text-[10px] font-bold uppercase tracking-wider ${
                        item.category === "leave"
                          ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300"
                          : item.category === "expense"
                          ? "bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300"
                          : "bg-purple-50 text-purple-700 dark:bg-purple-950/70 dark:text-purple-300"
                      }`}
                    >
                      {item.title}
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-1">
                    {item.reason}
                  </p>

                  <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-400">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {item.amountOrPeriod}
                    </span>
                    <span>Applied: {item.appliedDate}</span>
                  </div>
                </div>
              </div>

              {/* Fast Action Decision Controls */}
              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                <button
                  type="button"
                  disabled={processingId === item.id}
                  onClick={() => handleReject(item)}
                  className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:bg-slate-800 dark:text-rose-400 dark:hover:bg-rose-950/40 transition active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  <XCircle size={13} />
                  <span>Reject</span>
                </button>

                <button
                  type="button"
                  disabled={processingId === item.id}
                  onClick={() => handleApprove(item)}
                  className="flex items-center gap-1 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs hover:from-emerald-500 hover:to-teal-500 transition active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 size={13} />
                  <span>Approve</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
