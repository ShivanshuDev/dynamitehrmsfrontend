"use client";

import React, { useState, useEffect } from "react";
import { X, Award, Star, TrendingUp, CheckCircle2, User } from "lucide-react";
import { AppraisalReview } from "@/types/performance";
import { UserAvatar } from "@/components/common/UserAvatar";

interface AppraisalModalProps {
  isOpen: boolean;
  appraisal: AppraisalReview | null;
  onSave: (review: Partial<AppraisalReview>) => void;
  onClose: () => void;
}

export function AppraisalModal({
  isOpen,
  appraisal,
  onSave,
  onClose,
}: AppraisalModalProps) {
  const [managerRating, setManagerRating] = useState(4);
  const [selfRating, setSelfRating] = useState(4);
  const [strengths, setStrengths] = useState("");
  const [growthAreas, setGrowthAreas] = useState("");
  const [feedback, setFeedback] = useState("");
  const [recommendedIncrementPercent, setRecommendedIncrementPercent] = useState(12);
  const [promotionNominated, setPromotionNominated] = useState(false);

  useEffect(() => {
    if (appraisal) {
      setManagerRating(appraisal.managerRating || 4);
      setSelfRating(appraisal.selfRating || 4);
      setStrengths(appraisal.strengths || "");
      setGrowthAreas(appraisal.growthAreas || "");
      setFeedback(appraisal.feedback || "");
      setRecommendedIncrementPercent(appraisal.recommendedIncrementPercent || 12);
      setPromotionNominated(appraisal.promotionNominated || false);
    }
  }, [appraisal]);

  if (!isOpen || !appraisal) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: appraisal.id,
      managerRating,
      selfRating,
      strengths,
      growthAreas,
      feedback,
      recommendedIncrementPercent: Number(recommendedIncrementPercent),
      promotionNominated,
      status: "completed",
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" />
      <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <UserAvatar name={appraisal.employeeName} size="lg" shape="circle" className="ring-2 ring-indigo-500/20" />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {appraisal.employeeName}
              </h3>
              <p className="text-xs text-slate-400">
                {appraisal.department} • {appraisal.cycleName}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 max-h-[75vh] overflow-y-auto pr-1 text-xs">
          {/* Ratings Grid */}
          <div className="grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800/50">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Self Assessment Rating
              </span>
              <div className="mt-1 flex items-center gap-1 text-amber-400">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} size={15} className={s <= selfRating ? "fill-amber-400" : "text-slate-300 dark:text-slate-600"} />
                ))}
                <span className="ml-1 text-xs font-bold text-slate-700 dark:text-slate-300">{selfRating}/5</span>
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Manager Review Rating *
              </span>
              <div className="mt-1 flex items-center gap-1 text-amber-400">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setManagerRating(s)}
                    className="hover:scale-110 transition"
                  >
                    <Star size={16} className={s <= managerRating ? "fill-amber-400 text-amber-400" : "text-slate-300 dark:text-slate-600"} />
                  </button>
                ))}
                <span className="ml-1 text-xs font-bold text-slate-700 dark:text-slate-300">{managerRating}/5</span>
              </div>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Core Strengths & Technical Contributions
            </label>
            <textarea
              rows={2}
              value={strengths}
              onChange={(e) => setStrengths(e.target.value)}
              placeholder="Key project deliveries, leadership skills, code excellence..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Growth Areas & Development Goals
            </label>
            <textarea
              rows={2}
              value={growthAreas}
              onChange={(e) => setGrowthAreas(e.target.value)}
              placeholder="Skills to improve, mentoring, cross-functional ownership..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Overall Manager Appraisal Summary & Feedback
            </label>
            <textarea
              rows={3}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Official appraisal evaluation narrative..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {/* Increment & Promotion Recommendations */}
          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-3.5 dark:border-indigo-950 dark:bg-slate-800/60">
            <div>
              <label className="text-[10px] font-bold uppercase text-indigo-700 dark:text-indigo-400">
                Recommended Salary Hike (%)
              </label>
              <div className="mt-1 flex items-center gap-1.5">
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={recommendedIncrementPercent}
                  onChange={(e) => setRecommendedIncrementPercent(Number(e.target.value))}
                  className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono font-bold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <span className="font-bold text-slate-500">% Merit Increase</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="promo-nominate"
                checked={promotionNominated}
                onChange={(e) => setPromotionNominated(e.target.checked)}
                className="h-4 w-4 rounded accent-indigo-600 cursor-pointer"
              />
              <label htmlFor="promo-nominate" className="font-bold text-slate-800 dark:text-slate-200 cursor-pointer">
                Nominate for Promotion
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-700 shadow-md shadow-indigo-600/30"
            >
              Complete Evaluation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
