"use client";

import React, { useState, useMemo } from "react";
import { GatePass, GatePassType, GatePassStatus } from "@/types/gatepass";
import { CompanyProfile } from "@/types/company";
import { gatePassService } from "@/services/gatepass.service";
import { generateGatePassPdf } from "@/lib/pdf/generateGatePassPdf";
import { useAuth } from "@/providers/AuthProvider";
import { isSuperAdmin, hasSubFeatureAccess } from "@/lib/permissions";
import {
  ShieldCheck,
  Plus,
  QrCode,
  Download,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Truck,
  Package,
  Search,
  Filter,
  ArrowRight,
  ExternalLink,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";

interface GatePassTabProps {
  gatePasses: GatePass[];
  company?: CompanyProfile | null;
  onRefresh: () => void;
  onOpenIssueModal: () => void;
  onOpenScanModal: () => void;
}

export function GatePassTab({
  gatePasses,
  company,
  onRefresh,
  onOpenIssueModal,
  onOpenScanModal,
}: GatePassTabProps) {
  const { user } = useAuth();
  const canIssue = isSuperAdmin(user) || hasSubFeatureAccess(user, "gatepass_issue");
  const canApprove = isSuperAdmin(user) || hasSubFeatureAccess(user, "gatepass_approve");

  // Filters
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");

  // KPI Metrics
  const metrics = useMemo(() => {
    const total = gatePasses.length;
    const returnable = gatePasses.filter((g) => g.type === "material_returnable").length;
    const checkedOut = gatePasses.filter((g) => g.status === "CHECKED_OUT").length;
    const overdue = gatePasses.filter((g) => g.status === "OVERDUE").length;
    const personal = gatePasses.filter((g) => g.type === "personal_exit").length;
    return { total, returnable, checkedOut, overdue, personal };
  }, [gatePasses]);

  // Filtered List (with employee scoping: regular employees without approve only see their own requests)
  const filteredList = useMemo(() => {
    return gatePasses.filter((gp) => {
      // Role scoping
      if (!canApprove && user?.id && gp.requesterId !== user.id && gp.requesterEmail !== user.email) {
        return false;
      }

      // Search
      if (search.trim()) {
        const q = search.toLowerCase();
        const numMatch = gp.passNumber.toLowerCase().includes(q);
        const nameMatch = gp.requesterName.toLowerCase().includes(q);
        const destMatch = gp.destination.toLowerCase().includes(q);
        const vehicleMatch = gp.vehicleNumber?.toLowerCase().includes(q) || false;
        const itemMatch = gp.items.some((i) => i.itemName.toLowerCase().includes(q));
        if (!numMatch && !nameMatch && !destMatch && !vehicleMatch && !itemMatch) return false;
      }

      // Type
      if (selectedType !== "all" && gp.type !== selectedType) return false;

      // Status
      if (selectedStatus !== "all" && gp.status !== selectedStatus) return false;

      return true;
    });
  }, [gatePasses, search, selectedType, selectedStatus, canApprove, user]);

  const handleDownloadPdf = (pass: GatePass) => {
    try {
      const doc = generateGatePassPdf(pass, company);
      doc.save(`GatePass_${pass.passNumber}_${pass.type}.pdf`);
      toast.success(`Downloaded official voucher for ${pass.passNumber}!`);
    } catch {
      toast.error("Failed to generate Gate Pass PDF");
    }
  };

  const handleApprove = (id: string) => {
    gatePassService.approveGatePass(id, user?.name || "Manager Review");
    toast.success("Gate pass approved!");
    onRefresh();
  };

  const handleReject = (id: string) => {
    gatePassService.rejectGatePass(id, "Declined during security review");
    toast.success("Gate pass declined");
    onRefresh();
  };

  const handleCheckOut = (id: string) => {
    gatePassService.securityCheckOut(id, user?.name || "Gate Security");
    toast.success("Material checked out & dispatched!");
    onRefresh();
  };

  const handleCheckIn = (id: string) => {
    gatePassService.securityCheckIn(id, user?.name || "Gate Security");
    toast.success("Returned assets checked in and verified!");
    onRefresh();
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Gate Passes</span>
            <Package size={18} className="text-indigo-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              {metrics.total}
            </span>
            <span className="text-xs text-slate-400">Vouchers Logged</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">In Transit / Dispatched</span>
            <Truck size={18} className="text-blue-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-blue-600 dark:text-blue-400">
              {metrics.checkedOut}
            </span>
            <span className="text-xs text-slate-400">Active Outside</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Overdue Returnables</span>
            <AlertTriangle size={18} className="text-rose-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-rose-600 dark:text-rose-400">
              {metrics.overdue}
            </span>
            <span className="text-xs text-slate-400">Exceeded Schedule</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Personal Exit Passes</span>
            <Clock size={18} className="text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
              {metrics.personal}
            </span>
            <span className="text-xs text-slate-400">Staff Movement</span>
          </div>
        </div>
      </div>

      {/* Action Toolbar & Filters */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          {/* Search input */}
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search pass #, requester, item, vehicle..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
            />
          </div>

          {/* Type filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">All Pass Types</option>
            <option value="material_returnable">Returnable Material</option>
            <option value="material_non_returnable">Non-Returnable Material</option>
            <option value="personal_exit">Employee Exit Pass</option>
          </select>

          {/* Status filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">All Statuses</option>
            <option value="PENDING_APPROVAL">Pending Approval</option>
            <option value="APPROVED">Approved (Ready)</option>
            <option value="CHECKED_OUT">Checked Out (Dispatched)</option>
            <option value="RETURNED">Returned (Completed)</option>
            <option value="OVERDUE">Overdue Return</option>
          </select>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {canApprove && (
            <button
              type="button"
              onClick={onOpenScanModal}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-900/60 dark:bg-indigo-950 dark:text-indigo-300"
              title="Open Guard Post Optical Scanner"
            >
              <QrCode size={14} />
              <span>Guardhouse Scanner</span>
            </button>
          )}

          {canIssue && (
            <button
              type="button"
              onClick={onOpenIssueModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 transition hover:from-indigo-700 hover:to-violet-700"
            >
              <Plus size={14} />
              <span>Issue Gate Pass</span>
            </button>
          )}
        </div>
      </div>

      {/* Gate Pass Records Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Pass Number</th>
                <th className="px-4 py-3.5">Requester & Dept</th>
                <th className="px-4 py-3.5">Classification</th>
                <th className="px-4 py-3.5">Destination & Carrier</th>
                <th className="px-4 py-3.5">Items Manifest</th>
                <th className="px-4 py-3.5">Return Schedule</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No gate passes match your filters.
                  </td>
                </tr>
              ) : (
                filteredList.map((gp) => {
                  const isReturnable = gp.type === "material_returnable";
                  return (
                    <tr key={gp.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-3.5">
                        <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                          {gp.passNumber}
                        </span>
                        <span className="block text-[10px] text-slate-400">
                          {new Date(gp.createdAt).toLocaleDateString("en-IN")}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-bold text-slate-900 dark:text-white">{gp.requesterName}</p>
                        <p className="text-[10px] text-slate-400">{gp.requesterDept}</p>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          isReturnable
                            ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                            : gp.type === "personal_exit"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300"
                        }`}>
                          {gp.type === "material_returnable"
                            ? "Returnable"
                            : gp.type === "personal_exit"
                            ? "Personal Exit"
                            : "Non-Returnable"}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-800 dark:text-slate-200 line-clamp-1 max-w-[200px]" title={gp.destination}>
                          {gp.destination}
                        </p>
                        <p className="text-[10px] text-slate-400 flex items-center gap-1">
                          <Truck size={10} />
                          <span>{gp.carrierType.replace(/_/g, " ")} {gp.vehicleNumber ? `• ${gp.vehicleNumber}` : ""}</span>
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-800 dark:text-slate-200 line-clamp-1 max-w-[180px]">
                          {gp.items[0]?.itemName}
                          {gp.items.length > 1 && ` (+${gp.items.length - 1} more)`}
                        </p>
                        <span className="text-[10px] text-slate-400">
                          Qty: {gp.items.reduce((acc, i) => acc + i.quantity, 0)} items
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        {gp.expectedReturnDate ? (
                          <div>
                            <span className={`text-[11px] font-semibold ${
                              gp.status === "OVERDUE" ? "text-rose-600 font-bold" : "text-slate-700 dark:text-slate-300"
                            }`}>
                              {new Date(gp.expectedReturnDate).toLocaleDateString("en-IN", {
                                month: "short",
                                day: "numeric",
                              })}
                            </span>
                            {gp.status === "OVERDUE" && (
                              <span className="block text-[9px] font-black text-rose-600 uppercase">
                                Overdue
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400 text-[10px]">N/A (Outward Only)</span>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                          gp.status === "APPROVED"
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                            : gp.status === "CHECKED_OUT"
                            ? "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                            : gp.status === "RETURNED"
                            ? "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            : gp.status === "OVERDUE"
                            ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                            : gp.status === "REJECTED"
                            ? "bg-rose-50 text-rose-500"
                            : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                        }`}>
                          {gp.status === "CHECKED_OUT" ? "Dispatched" : gp.status.replace(/_/g, " ")}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Approve / Reject buttons for managers */}
                          {canApprove && gp.status === "PENDING_APPROVAL" && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleApprove(gp.id)}
                                className="rounded-lg bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300"
                                title="Approve Gate Pass"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => handleReject(gp.id)}
                                className="rounded-lg bg-rose-50 px-2 py-1 text-[10px] font-bold text-rose-700 hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-300"
                                title="Decline Gate Pass"
                              >
                                Decline
                              </button>
                            </>
                          )}

                          {/* Guard Check Out */}
                          {canApprove && gp.status === "APPROVED" && (
                            <button
                              type="button"
                              onClick={() => handleCheckOut(gp.id)}
                              className="rounded-lg bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-700 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300"
                              title="Mark Outward Dispatch"
                            >
                              Dispatch
                            </button>
                          )}

                          {/* Guard Check In (for returnables) */}
                          {canApprove && (gp.status === "CHECKED_OUT" || gp.status === "OVERDUE") && isReturnable && (
                            <button
                              type="button"
                              onClick={() => handleCheckIn(gp.id)}
                              className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300"
                              title="Confirm Assets Returned"
                            >
                              Return
                            </button>
                          )}

                          {/* Download PDF Voucher */}
                          <button
                            type="button"
                            onClick={() => handleDownloadPdf(gp)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
                            title="Download Official Voucher (PDF)"
                          >
                            <Download size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
