"use client";

import React, { useState } from "react";
import {
  Users,
  Sparkles,
  ExternalLink,
  Zap,
  Building2,
  MapPin,
  CheckCircle2,
  Search,
  Tag,
  ArrowRight,
  Briefcase,
} from "lucide-react";
import { SourcedTalent, JobOpening } from "@/types/recruitment";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import toast from "react-hot-toast";

interface TalentPoolTabProps {
  talentPool: SourcedTalent[];
  jobs: JobOpening[];
  onFastTrack: (talentId: string, jobId: string) => void;
  canManageTalent?: boolean;
}

export function TalentPoolTab({
  talentPool,
  jobs,
  onFastTrack,
  canManageTalent = true,
}: TalentPoolTabProps) {
  const [search, setSearch] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("all");
  const [selectedChannel, setSelectedChannel] = useState("all");

  const activeJobs = jobs.filter((j) => j.status === "active");

  // Extract all unique skills across candidates
  const allSkills = Array.from(
    new Set(talentPool.flatMap((t) => t.skills))
  );

  const filteredTalents = talentPool.filter((t) => {
    const matchesSearch =
      search.trim() === "" ||
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.currentCompany.toLowerCase().includes(search.toLowerCase()) ||
      t.currentTitle.toLowerCase().includes(search.toLowerCase()) ||
      t.skills.some((s) => s.toLowerCase().includes(search.toLowerCase()));
    const matchesSkill = selectedSkill === "all" || t.skills.includes(selectedSkill);
    const matchesChannel = selectedChannel === "all" || t.sourcedChannel === selectedChannel;
    return matchesSearch && matchesSkill && matchesChannel;
  });

  const handleFastTrackClick = (talent: SourcedTalent) => {
    const targetJob = activeJobs.find((j) => j.id === talent.potentialMatchJobId) || activeJobs[0];
    if (!targetJob) {
      toast.error("No active job requisition found to assign this candidate.");
      return;
    }
    onFastTrack(talent.id, targetJob.id);
    toast.success(`${talent.name} fast-tracked to ${targetJob.title} in ATS pipeline!`);
  };

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search size={14} className="absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, company, skill..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-900 dark:text-white"
          />
        </div>

        {/* Skill filter chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-xl py-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedSkill("all")}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold shrink-0 cursor-pointer transition ${
              selectedSkill === "all"
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            All Skills
          </button>
          {allSkills.map((sk) => (
            <button
              key={sk}
              type="button"
              onClick={() => setSelectedSkill(sk)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold shrink-0 cursor-pointer transition ${
                selectedSkill === sk
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {sk}
            </button>
          ))}
        </div>
      </div>

      {/* Talent Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredTalents.length === 0 ? (
          <div className="col-span-full flex h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 p-6 text-center dark:border-slate-800 bg-white/50 dark:bg-slate-900/40">
            <Users size={28} className="text-slate-400 mb-2" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No Passive Talent Matches</p>
            <p className="text-xs text-slate-400 mt-0.5">Try clearing filters or search criteria.</p>
          </div>
        ) : (
          filteredTalents.map((talent) => {
            const matchedJob = activeJobs.find((j) => j.id === talent.potentialMatchJobId);

            return (
              <div
                key={talent.id}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs hover:border-indigo-400 hover:shadow-md transition dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                          {talent.sourcedChannel}
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            talent.status === "fast_tracked"
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                              : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          {talent.status.replace("_", " ")}
                        </span>
                      </div>
                      <h4 className="mt-1.5 text-base font-bold text-slate-900 dark:text-white">
                        {talent.name}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {talent.currentTitle} • <strong>{talent.currentCompany}</strong>
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300">
                        <Sparkles size={11} />
                        {talent.matchScore}% Match
                      </span>
                      <p className="mt-0.5 text-[10px] text-slate-400">{talent.experienceYears}y exp • {talent.location}</p>
                    </div>
                  </div>

                  {/* Skills Pills */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {talent.skills.map((s, idx) => (
                      <span
                        key={idx}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {s}
                      </span>
                    ))}
                  </div>

                  {/* Potential match job */}
                  {matchedJob && (
                    <div className="mt-3 rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-slate-950/50 flex items-center justify-between">
                      <span className="text-[11px] text-slate-500">
                        Target Requisition: <strong className="text-slate-800 dark:text-slate-200">{matchedJob.title}</strong>
                      </span>
                      <span className="text-[10px] font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                        {matchedJob.salaryRange}
                      </span>
                    </div>
                  )}
                </div>

                {/* Card Actions Footer */}
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                  {talent.profileUrl ? (
                    <a
                      href={talent.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400"
                    >
                      <ExternalLink size={12} />
                      <span>External Profile</span>
                    </a>
                  ) : (
                    <span className="text-[10px] text-slate-400">Direct Sourced</span>
                  )}

                  {canManageTalent && (
                    <button
                      type="button"
                      disabled={talent.status === "fast_tracked"}
                      onClick={() => handleFastTrackClick(talent)}
                      className={`flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition active:scale-95 cursor-pointer ${
                        talent.status === "fast_tracked"
                          ? "bg-slate-100 text-slate-400 dark:bg-slate-800 cursor-not-allowed"
                          : "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30 hover:from-indigo-500 hover:to-purple-500"
                      }`}
                    >
                      <Zap size={13} />
                      <span>{talent.status === "fast_tracked" ? "Fast-Tracked" : "Fast-Track to Job"}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
