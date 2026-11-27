"use client";

import React, { useState } from "react";
import {
  Calendar,
  Clock,
  Video,
  User,
  Briefcase,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Plus,
  Star,
  FileCheck2,
  Search,
} from "lucide-react";
import { InterviewSchedule, Candidate } from "@/types/recruitment";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import toast from "react-hot-toast";

interface InterviewHubTabProps {
  interviews: InterviewSchedule[];
  candidates: Candidate[];
  onOpenScheduleModal: () => void;
  onUpdateInterviewStatus: (id: string, status: "scheduled" | "completed" | "cancelled") => void;
  onOpenCandidateScorecard: (candidateId: string) => void;
  canManageInterviews?: boolean;
}

const FILTER_STATUS_OPTIONS: SelectOption[] = [
  { value: "all", label: "All Interview Rounds" },
  { value: "scheduled", label: "Upcoming / Scheduled", badge: "Active", badgeColor: "blue" },
  { value: "completed", label: "Completed Rounds", badge: "Done", badgeColor: "emerald" },
  { value: "cancelled", label: "Cancelled Rounds", badge: "Cancelled", badgeColor: "amber" },
];

export function InterviewHubTab({
  interviews,
  candidates,
  onOpenScheduleModal,
  onUpdateInterviewStatus,
  onOpenCandidateScorecard,
  canManageInterviews = true,
}: InterviewHubTabProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredInterviews = interviews.filter((item) => {
    const matchesSearch =
      search.trim() === "" ||
      item.candidateName.toLowerCase().includes(search.toLowerCase()) ||
      item.jobTitle.toLowerCase().includes(search.toLowerCase()) ||
      item.interviewerName.toLowerCase().includes(search.toLowerCase()) ||
      item.roundName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search size={14} className="absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search candidate, panelist, or round..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <div className="w-48">
            <CustomSelect
              options={FILTER_STATUS_OPTIONS}
              value={statusFilter}
              onChange={(val) => setStatusFilter(val)}
            />
          </div>

          {canManageInterviews && (
            <button
              type="button"
              onClick={onOpenScheduleModal}
              className="flex items-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-purple-600/30 hover:bg-purple-500 transition active:scale-95 cursor-pointer shrink-0"
            >
              <Plus size={15} />
              <span>Schedule Round</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid of Scheduled Interviews */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredInterviews.length === 0 ? (
          <div className="col-span-full flex h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 p-6 text-center dark:border-slate-800 bg-white/50 dark:bg-slate-900/40">
            <Calendar size={28} className="text-slate-400 mb-2" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No Scheduled Interviews</p>
            <p className="text-xs text-slate-400 mt-0.5">Click &ldquo;Schedule Round&rdquo; to coordinate technical and cultural rounds.</p>
          </div>
        ) : (
          filteredInterviews.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs hover:shadow-md transition dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between"
            >
              <div>
                {/* Header Badge */}
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-purple-50 px-2 py-0.5 text-[11px] font-bold text-purple-700 dark:bg-purple-950/70 dark:text-purple-300">
                    {item.roundName}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      item.status === "completed"
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                        : item.status === "cancelled"
                        ? "bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                        : "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                {/* Candidate Name & Job */}
                <h4 className="mt-2.5 text-base font-bold text-slate-900 dark:text-white">
                  {item.candidateName}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {item.jobTitle} • {item.department}
                </p>

                {/* Schedule Details */}
                <div className="mt-3.5 space-y-2 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-950/50">
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Calendar size={13} className="text-slate-400" />
                      {item.scheduledDate}
                    </span>
                    <span className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                      <Clock size={13} className="text-slate-400" />
                      {item.scheduledTime} ({item.durationMinutes}m)
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <User size={13} className="text-slate-400" />
                      Panel: {item.interviewerName}
                    </span>
                  </div>

                  {item.notes && (
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 italic">
                      &ldquo;{item.notes}&rdquo;
                    </p>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                {/* Meeting Link Button */}
                <a
                  href={item.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/60 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900/50 dark:bg-indigo-950/40 dark:text-indigo-300 transition"
                >
                  <Video size={14} />
                  <span>Launch Google Meet Room</span>
                  <ExternalLink size={12} className="ml-1 opacity-70" />
                </a>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenCandidateScorecard(item.candidateId)}
                    className="flex-1 flex items-center justify-center gap-1 rounded-xl bg-slate-900 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 cursor-pointer"
                  >
                    <FileCheck2 size={13} />
                    <span>{item.scorecardSubmitted ? "View Rubric Scorecard" : "Fill Rubric Scorecard"}</span>
                  </button>

                  {canManageInterviews && item.status === "scheduled" && (
                    <button
                      type="button"
                      onClick={() => onUpdateInterviewStatus(item.id, "completed")}
                      title="Mark Round Completed"
                      className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-emerald-950/50 cursor-pointer"
                    >
                      <CheckCircle2 size={15} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
