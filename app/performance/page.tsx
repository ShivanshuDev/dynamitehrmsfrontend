"use client";

import React, { useState, useEffect } from "react";
import {
  Award,
  Target,
  Plus,
  Search,
  Star,
  CheckCircle2,
  TrendingUp,
  Clock,
  Sparkles,
  User,
  ArrowRight,
  Pencil,
  Trash2,
  Building2,
} from "lucide-react";
import { OkrObjective, AppraisalReview } from "@/types/performance";
import { performanceService } from "@/services/performance.service";
import { OkrModal } from "@/components/performance/OkrModal";
import { AppraisalModal } from "@/components/performance/AppraisalModal";
import { UserAvatar } from "@/components/common/UserAvatar";
import toast from "react-hot-toast";

export default function PerformancePage() {
  const [okrs, setOkrs] = useState<OkrObjective[]>([]);
  const [appraisals, setAppraisals] = useState<AppraisalReview[]>([]);
  const [activeTab, setActiveTab] = useState<"okrs" | "appraisals">("okrs");
  const [search, setSearch] = useState("");

  // Modals
  const [isOkrModalOpen, setIsOkrModalOpen] = useState(false);
  const [editingOkr, setEditingOkr] = useState<OkrObjective | null>(null);

  const [selectedAppraisal, setSelectedAppraisal] = useState<AppraisalReview | null>(null);
  const [isAppraisalModalOpen, setIsAppraisalModalOpen] = useState(false);

  const loadData = () => {
    setOkrs(performanceService.getOkrs());
    setAppraisals(performanceService.getAppraisals());
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveOkr = (okr: Partial<OkrObjective>) => {
    performanceService.saveOkr(okr);
    toast.success(okr.id ? "Objective updated!" : "New OKR established!");
    loadData();
  };

  const handleDeleteOkr = (id: string) => {
    performanceService.deleteOkr(id);
    toast.success("Objective removed.");
    loadData();
  };

  const handleSaveAppraisal = (rev: Partial<AppraisalReview>) => {
    performanceService.saveAppraisal(rev);
    toast.success("Appraisal review saved!");
    loadData();
  };

  // Aggregates
  const totalOkrs = okrs.length;
  const avgProgress =
    totalOkrs > 0 ? Math.round(okrs.reduce((acc, o) => acc + (o.progress || 0), 0) / totalOkrs) : 0;
  const completedReviews = appraisals.filter((a) => a.status === "completed").length;
  const promotionCount = appraisals.filter((a) => a.promotionNominated).length;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Performance & OKRs
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-bold text-purple-700 dark:bg-purple-950/60 dark:text-purple-400">
              Talent Growth
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            Company-wide objectives, key results, quarterly appraisals, and talent merit ratings
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingOkr(null);
            setIsOkrModalOpen(true);
          }}
          className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 hover:bg-indigo-700 transition active:scale-95"
        >
          <Plus size={16} />
          <span>Establish New OKR</span>
        </button>
      </div>

      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Strategic OKRs</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/70 dark:text-purple-400">
              <Target size={16} />
            </div>
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">{totalOkrs} Objectives</p>
          <p className="mt-1 text-[11px] text-slate-400">Q4 active initiatives</p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Overall Progress</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
              <TrendingUp size={16} />
            </div>
          </div>
          <p className="mt-2 text-2xl font-black text-indigo-600 dark:text-indigo-400 font-mono">{avgProgress}%</p>
          <p className="mt-1 text-[11px] text-slate-400">Weighted milestone completion</p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Reviews Done</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400">
              <CheckCircle2 size={16} />
            </div>
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">{completedReviews} Completed</p>
          <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">Of {appraisals.length} review cycles</p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Promotions</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400">
              <Award size={16} />
            </div>
          </div>
          <p className="mt-2 text-2xl font-black text-amber-600 dark:text-amber-400">{promotionCount} Nominees</p>
          <p className="mt-1 text-[11px] text-slate-400">Merit elevation list</p>
        </div>
      </div>

      {/* Tabs & Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab("okrs")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              activeTab === "okrs"
                ? "bg-white text-indigo-600 shadow-xs dark:bg-slate-900 dark:text-indigo-400"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
            }`}
          >
            Strategic OKRs ({okrs.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("appraisals")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              activeTab === "appraisals"
                ? "bg-white text-indigo-600 shadow-xs dark:bg-slate-900 dark:text-indigo-400"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
            }`}
          >
            Annual Appraisal Reviews ({appraisals.length})
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search objectives, employee..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Tab 1: OKRs Goal Cards */}
      {activeTab === "okrs" ? (
        <div className="grid gap-4 md:grid-cols-2">
          {okrs
            .filter((o) => o.title.toLowerCase().includes(search.toLowerCase()) || o.ownerName.toLowerCase().includes(search.toLowerCase()))
            .map((okr) => (
              <div
                key={okr.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-indigo-50 px-2 py-0.5 font-mono text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                        {okr.quarter}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {okr.scope}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingOkr(okr);
                          setIsOkrModalOpen(true);
                        }}
                        className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteOkr(okr.id)}
                        className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  <h3 className="mt-2.5 text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {okr.title}
                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-slate-500 line-clamp-2 dark:text-slate-400">
                    {okr.description}
                  </p>

                  {/* Progress Bar */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-[11px] mb-1 font-semibold">
                      <span className="text-slate-500 dark:text-slate-400">Progress</span>
                      <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">{okr.progress}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500"
                        style={{ width: `${okr.progress}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800 text-xs text-slate-400">
                  <span>Owner: <strong className="text-slate-700 dark:text-slate-300">{okr.ownerName}</strong></span>
                  <span>Due: {okr.dueDate}</span>
                </div>
              </div>
            ))}
        </div>
      ) : (
        /* Tab 2: Appraisals Review List */
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-200">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Cycle</th>
                <th className="px-4 py-3 text-center">Self</th>
                <th className="px-4 py-3 text-center">Manager</th>
                <th className="px-4 py-3 text-center">Recommended Hike</th>
                <th className="px-4 py-3 text-center">Promotion</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {appraisals.map((app) => (
                <tr key={app.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <UserAvatar name={app.employeeName} size="sm" shape="circle" />
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{app.employeeName}</p>
                        <span className="text-[10px] text-slate-400">{app.department}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{app.cycleName}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="font-bold text-amber-500 font-mono">{app.selfRating}/5 ⭐</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="font-bold text-amber-500 font-mono">{app.managerRating}/5 ⭐</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      +{app.recommendedIncrementPercent || 10}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {app.promotionNominated ? (
                      <span className="inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-400">
                        Nominated
                      </span>
                    ) : (
                      <span className="text-slate-400 text-[11px]">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedAppraisal(app);
                        setIsAppraisalModalOpen(true);
                      }}
                      className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300 transition"
                    >
                      Evaluate
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* OKR Modal */}
      {isOkrModalOpen && (
        <OkrModal
          isOpen={isOkrModalOpen}
          okr={editingOkr}
          onSave={handleSaveOkr}
          onClose={() => setIsOkrModalOpen(false)}
        />
      )}

      {/* Appraisal Modal */}
      {isAppraisalModalOpen && selectedAppraisal && (
        <AppraisalModal
          isOpen={isAppraisalModalOpen}
          appraisal={selectedAppraisal}
          onSave={handleSaveAppraisal}
          onClose={() => setIsAppraisalModalOpen(false)}
        />
      )}
    </div>
  );
}
