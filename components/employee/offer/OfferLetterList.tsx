"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  FileText,
  Search,
  Plus,
  Eye,
  UserPlus,
  CheckCircle2,
  Clock,
  Send,
  XCircle,
  MoreVertical,
  Building2,
  Trash2,
  Loader2,
  UserCheck,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import { offerService } from "@/services/offer.service";
import { OfferLetterItem, OfferStatus } from "@/types/offer";
import { formatCurrency, formatDate } from "@/lib/utils";
import { UserAvatar } from "@/components/common/UserAvatar";
import { CreateOfferModal } from "./CreateOfferModal";
import { ViewOfferLetterModal } from "./ViewOfferLetterModal";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import toast from "react-hot-toast";
import { useConfirm } from "@/providers/ConfirmProvider";

interface OfferLetterListProps {
  companyId?: string;
  onOffersUpdated?: () => void;
}

export function OfferLetterList({ companyId, onOffersUpdated }: OfferLetterListProps) {
  const [pipelineTab, setPipelineTab] = useState<"pending" | "onboarded" | "all">("pending");
  const [offers, setOffers] = useState<OfferLetterItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [counts, setCounts] = useState({ pending: 0, onboarded: 0, total: 0 });

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedOfferForView, setSelectedOfferForView] = useState<OfferLetterItem | null>(null);

  const fetchOffers = useCallback(async () => {
    setLoading(true);
    try {
      let queryStatus: string | undefined = undefined;
      if (pipelineTab === "pending") {
        queryStatus = statusFilter === "all" ? "pending" : statusFilter;
      } else if (pipelineTab === "onboarded") {
        queryStatus = "onboarded";
      } else if (statusFilter !== "all") {
        queryStatus = statusFilter;
      }

      const res = await offerService.getOffers({
        search,
        status: queryStatus,
        companyId,
      });
      setOffers(res.data);
      setTotal(res.total);
    } catch {
      toast.error("Failed to load offer letters");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, pipelineTab, companyId]);

  const refreshCounts = useCallback(async () => {
    try {
      const res = await offerService.getOffers({ status: "all", companyId });
      const pending = res.data.filter((o) => o.status !== "onboarded").length;
      const onboarded = res.data.filter((o) => o.status === "onboarded").length;
      setCounts({
        pending: res.pendingCount ?? pending,
        onboarded: res.onboardedCount ?? onboarded,
        total: res.total || pending + onboarded,
      });
    } catch {}
  }, [companyId]);

  useEffect(() => {
    fetchOffers();
    refreshCounts();
  }, [fetchOffers, refreshCounts]);

  const { confirm } = useConfirm();

  const handleStatusChange = async (offerId: string, newStatus: OfferStatus) => {
    try {
      await offerService.updateOfferStatus(offerId, newStatus);
      toast.success(`Offer status updated to '${newStatus}'`);
      fetchOffers();
      refreshCounts();
      if (onOffersUpdated) onOffersUpdated();
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleDeleteOffer = async (offerId: string) => {
    const isConfirmed = await confirm({
      title: "Remove Offer Letter",
      message: "Are you sure you want to permanently remove this pre-hire offer letter record? This action cannot be undone.",
      confirmText: "Delete Offer",
      cancelText: "Keep",
      isDestructive: true,
    });
    if (!isConfirmed) return;
    try {
      await offerService.deleteOffer(offerId);
      toast.success("Offer letter removed");
      fetchOffers();
      refreshCounts();
      if (onOffersUpdated) onOffersUpdated();
    } catch {
      toast.error("Failed to remove offer");
    }
  };

  const getStatusBadge = (status: OfferStatus) => {
    switch (status) {
      case "accepted":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            <CheckCircle2 size={11} />
            <span>Accepted (Pre-Hire)</span>
          </span>
        );
      case "onboarded":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-0.5 text-[10px] font-bold text-purple-800 dark:bg-purple-950/60 dark:text-purple-300">
            <UserPlus size={11} />
            <span>Onboarded Employee</span>
          </span>
        );
      case "sent":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-[10px] font-bold text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
            <Send size={11} />
            <span>Offer Sent</span>
          </span>
        );
      case "declined":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-bold text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
            <XCircle size={11} />
            <span>Declined</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <Clock size={11} />
            <span>Draft</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-5">
      {/* Pre-Hire Pipeline Segmentation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          {/* Tab 1: Pre-Hire (Pending Onboarding) */}
          <button
            type="button"
            onClick={() => {
              setPipelineTab("pending");
              setStatusFilter("all");
            }}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition shadow-sm ${
              pipelineTab === "pending"
                ? "bg-amber-500 text-white shadow-amber-500/20"
                : "bg-slate-50 text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            <Clock size={14} />
            <span>Pre-Hire Candidates (Not Onboarded)</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                pipelineTab === "pending"
                  ? "bg-amber-600/80 text-white"
                  : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
              }`}
            >
              {counts.pending}
            </span>
          </button>

          {/* Tab 2: Converted to Employee (Onboarded) */}
          <button
            type="button"
            onClick={() => {
              setPipelineTab("onboarded");
              setStatusFilter("all");
            }}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition shadow-sm ${
              pipelineTab === "onboarded"
                ? "bg-emerald-600 text-white shadow-emerald-600/20"
                : "bg-slate-50 text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            <UserCheck size={14} />
            <span>Onboarded to Directory (Converted)</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                pipelineTab === "onboarded"
                  ? "bg-emerald-700/80 text-white"
                  : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
              }`}
            >
              {counts.onboarded}
            </span>
          </button>

          {/* Tab 3: All Offers */}
          <button
            type="button"
            onClick={() => {
              setPipelineTab("all");
              setStatusFilter("all");
            }}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition shadow-sm ${
              pipelineTab === "all"
                ? "bg-indigo-600 text-white shadow-indigo-600/20"
                : "bg-slate-50 text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            <FileText size={14} />
            <span>All Offer Records</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                pipelineTab === "all"
                  ? "bg-indigo-700/80 text-white"
                  : "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
              }`}
            >
              {counts.total}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 transition hover:bg-indigo-700 active:scale-95"
        >
          <Plus size={16} />
          <span>Create Offer Letter</span>
        </button>
      </div>

      {/* Policy Governance Banner */}
      {pipelineTab === "pending" && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200/80 bg-gradient-to-r from-amber-50/90 via-amber-50/50 to-white p-4 text-xs text-amber-900 shadow-sm dark:border-amber-900/40 dark:from-amber-950/40 dark:via-slate-900 dark:to-slate-900 dark:text-amber-200">
          <AlertCircle size={18} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div className="space-y-1">
            <p className="font-bold text-slate-900 dark:text-white">
              Pre-Hire Candidates Isolation Enforced
            </p>
            <p className="text-slate-600 dark:text-slate-300">
              The candidates listed below have received corporate offer letters but have <strong>not completed onboarding</strong>. In accordance with enterprise headcount governance, non-onboarded candidates are <strong>strictly shown only in this Offer Letter section</strong> and are <strong>excluded from Total Employees and Headcount statistics</strong>. Click <strong>&quot;Onboard&quot;</strong> when ready to officially transition them into the Employee Directory.
            </p>
          </div>
        </div>
      )}

      {pipelineTab === "onboarded" && (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50/90 via-emerald-50/50 to-white p-4 text-xs text-emerald-900 shadow-sm dark:border-emerald-900/40 dark:from-emerald-950/40 dark:via-slate-900 dark:to-slate-900 dark:text-emerald-200">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div className="space-y-1">
            <p className="font-bold text-slate-900 dark:text-white">
              Officially Onboarded Employees Archive
            </p>
            <p className="text-slate-600 dark:text-slate-300">
              These candidates have successfully completed the onboarding process. They now exist as active team members in the <strong>Active Employees Directory</strong> and are counted in <strong>Total Employees and Headcount</strong>.
            </p>
          </div>
        </div>
      )}

      {/* Search & Actions Toolbar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-3">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by candidate, ref, or role..."
              className="w-full rounded-2xl border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs font-semibold text-slate-800 shadow-sm outline-none transition focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <CustomSelect
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            options={
              pipelineTab === "pending"
                ? [
                    { value: "all", label: `All Pre-Hires (${counts.pending})` },
                    { value: "accepted", label: "Accepted (Ready to Onboard)", colorDot: "#10b981", badge: "Accepted", badgeColor: "emerald" },
                    { value: "sent", label: "Offer Sent", colorDot: "#3b82f6", badge: "Sent", badgeColor: "blue" },
                    { value: "draft", label: "Drafts", colorDot: "#94a3b8", badge: "Draft", badgeColor: "slate" },
                    { value: "declined", label: "Declined", colorDot: "#f43f5e", badge: "Declined", badgeColor: "rose" },
                  ]
                : pipelineTab === "onboarded"
                ? [
                    { value: "all", label: `Onboarded to Directory (${counts.onboarded})`, colorDot: "#10b981" },
                  ]
                : [
                    { value: "all", label: `All Statuses (${counts.total})` },
                    { value: "pending", label: `All Pre-Hires (${counts.pending})`, colorDot: "#f59e0b" },
                    { value: "accepted", label: "Accepted (Ready to Onboard)", colorDot: "#10b981", badge: "Accepted", badgeColor: "emerald" },
                    { value: "sent", label: "Offer Sent", colorDot: "#3b82f6", badge: "Sent", badgeColor: "blue" },
                    { value: "draft", label: "Drafts", colorDot: "#94a3b8", badge: "Draft", badgeColor: "slate" },
                    { value: "onboarded", label: `Onboarded to Employee Directory (${counts.onboarded})`, colorDot: "#10b981", badge: "Onboarded", badgeColor: "emerald" },
                    { value: "declined", label: "Declined", colorDot: "#f43f5e", badge: "Declined", badgeColor: "rose" },
                  ]
            }
            placeholder="Filter status..."
            size="sm"
          />
        </div>
      </div>

      {/* Main Table */}
      <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {loading ? (
          <div className="py-12">
            <LoadingSpinner
              brandCard
              text="Loading Offer Letters..."
              subtext="Synchronizing candidate records, compensation structures, and statuses"
            />
          </div>
        ) : offers.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <FileText size={24} />
            </div>
            <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
              {pipelineTab === "pending"
                ? "All Candidates Successfully Onboarded"
                : pipelineTab === "onboarded"
                ? "No Converted Offers Yet"
                : "No Offer Letters Found"}
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              {pipelineTab === "pending"
                ? "There are currently no pre-hire candidates pending onboarding. All issued offers have either been converted into active directory employees or no new offers are pending."
                : pipelineTab === "onboarded"
                ? "When candidates are onboarded into the Employee Directory, their historical offer letters will be archived here."
                : "Generate an official corporate offer letter to begin pre-onboarding candidates."}
            </p>
            <button
              onClick={() => setIsCreateOpen(true)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow hover:bg-indigo-700 transition"
            >
              <Plus size={14} />
              <span>Create Offer Letter</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/40">
                <tr>
                  <th className="px-5 py-3.5">Candidate</th>
                  <th className="px-5 py-3.5">Post & Department</th>
                  <th className="px-5 py-3.5">Offered CTC</th>
                  <th className="px-5 py-3.5">Target Joining Date</th>
                  <th className="px-5 py-3.5">Offer Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {offers.map((offer) => (
                  <tr
                    key={offer.id || offer._id}
                    className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/50"
                  >
                    {/* Candidate Info */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          name={offer.candidateName}
                          src={offer.avatar}
                          size="md"
                          className="h-10 w-10 rounded-xl ring-2 ring-indigo-500/10"
                        />
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">
                            {offer.candidateName}
                          </p>
                          <p className="text-[11px] text-slate-400">{offer.candidateEmail}</p>
                          <span className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400">
                            {offer.offerNumber}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Designation & Dept */}
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        {offer.designation}
                      </p>
                      <p className="text-[11px] text-slate-400">{offer.departmentName}</p>
                      <span className="text-[10px] capitalize text-slate-500">
                        {offer.employmentType.replace("_", " ")}
                      </span>
                    </td>

                    {/* Offered CTC */}
                    <td className="px-5 py-3.5">
                      <p className="font-extrabold text-indigo-600 dark:text-indigo-400">
                        {formatCurrency(offer.ctc)}
                      </p>
                      <span className="text-[10px] text-slate-400">
                        {formatCurrency(Math.round(offer.ctc / 12))}/mo
                      </span>
                    </td>

                    {/* Target Joining Date */}
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-700 dark:text-slate-300">
                        {formatDate(offer.joiningDate)}
                      </p>
                      <span className="text-[10px] text-slate-400">
                        Valid till: {formatDate(offer.validUntil)}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-5 py-3.5">
                      <div>{getStatusBadge(offer.status)}</div>
                      {offer.status !== "onboarded" && (
                        <div className="mt-1 flex items-center gap-1.5">
                          {offer.status !== "accepted" && (
                            <button
                              onClick={() => handleStatusChange(offer.id || (offer._id as string), "accepted")}
                              className="text-[10px] font-bold text-emerald-600 hover:underline"
                            >
                              Mark Accepted
                            </button>
                          )}
                          {offer.status !== "sent" && (
                            <button
                              onClick={() => handleStatusChange(offer.id || (offer._id as string), "sent")}
                              className="text-[10px] font-bold text-blue-600 hover:underline"
                            >
                              Mark Sent
                            </button>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* View / Print Offer Letter */}
                        <button
                          onClick={() => setSelectedOfferForView(offer)}
                          className="flex h-8 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          title="View Official Offer Letter"
                        >
                          <Eye size={13} />
                          <span>View Offer</span>
                        </button>

                        {/* Onboard Employee Quick Action */}
                        {offer.status !== "onboarded" ? (
                          <Link
                            href={`/employee/add?offerId=${offer.id || offer._id}`}
                            className="flex h-8 items-center gap-1 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-95"
                            title="Onboard candidate directly into employee directory"
                          >
                            <UserPlus size={13} />
                            <span>Onboard</span>
                          </Link>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                              Onboarded ✓
                            </span>
                            <Link
                              href="/employee"
                              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-bold text-slate-600 transition hover:bg-slate-50 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                              title="View in Employee Directory"
                            >
                              In Directory &rarr;
                            </Link>
                          </div>
                        )}

                        {/* Delete Draft */}
                        {offer.status === "draft" && (
                          <button
                            onClick={() => handleDeleteOffer(offer.id || (offer._id as string))}
                            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30"
                            title="Delete Draft"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      {isCreateOpen && (
        <CreateOfferModal
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          onOfferCreated={fetchOffers}
        />
      )}

      {selectedOfferForView && (
        <ViewOfferLetterModal
          isOpen={!!selectedOfferForView}
          onClose={() => setSelectedOfferForView(null)}
          offer={selectedOfferForView}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
}
