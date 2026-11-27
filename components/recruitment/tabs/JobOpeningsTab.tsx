"use client";

import React, { useState } from "react";
import {
  Briefcase,
  Building2,
  MapPin,
  Calendar,
  Users,
  Pencil,
  Trash2,
  Plus,
  Share2,
  Check,
  ExternalLink,
  Search,
  Filter,
} from "lucide-react";
import { JobOpening } from "@/types/recruitment";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import toast from "react-hot-toast";

interface JobOpeningsTabProps {
  jobs: JobOpening[];
  onOpenCreateJob: () => void;
  onEditJob: (job: JobOpening) => void;
  onDeleteJob: (id: string) => void;
  canManageJobs?: boolean;
}

const STATUS_FILTER_OPTIONS: SelectOption[] = [
  { value: "all", label: "All Statuses" },
  { value: "active", label: "Active Requisitions", badge: "Live", badgeColor: "emerald" },
  { value: "draft", label: "Draft Requisitions", badge: "Pending", badgeColor: "amber" },
  { value: "closed", label: "Closed Requisitions", badge: "Filled", badgeColor: "blue" },
];

export function JobOpeningsTab({
  jobs,
  onOpenCreateJob,
  onEditJob,
  onDeleteJob,
  canManageJobs = true,
}: JobOpeningsTabProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredJobs = jobs.filter((j) => {
    const matchesSearch =
      search.trim() === "" ||
      j.title.toLowerCase().includes(search.toLowerCase()) ||
      j.department.toLowerCase().includes(search.toLowerCase()) ||
      j.requirements.some((r) => r.toLowerCase().includes(search.toLowerCase()));
    const matchesStatus = statusFilter === "all" || j.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCopyLink = (jobId: string) => {
    const url = `https://careers.wear-dynamite.com/requisitions/${jobId}`;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(url);
    }
    setCopiedId(jobId);
    toast.success("Public Career Portal application URL copied to clipboard!");
    setTimeout(() => setCopiedId(null), 2500);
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
            placeholder="Search roles, skills, or departments..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <div className="w-48">
            <CustomSelect
              options={STATUS_FILTER_OPTIONS}
              value={statusFilter}
              onChange={(val) => setStatusFilter(val)}
            />
          </div>

          {canManageJobs && (
            <button
              type="button"
              onClick={onOpenCreateJob}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 hover:bg-indigo-500 transition active:scale-95 cursor-pointer shrink-0"
            >
              <Plus size={15} />
              <span>Post New Role</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid of Jobs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredJobs.length === 0 ? (
          <div className="col-span-full flex h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 p-6 text-center dark:border-slate-800 bg-white/50 dark:bg-slate-900/40">
            <Briefcase size={28} className="text-slate-400 mb-2" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No Job Requisitions Found</p>
            <p className="text-xs text-slate-400 mt-0.5">Try refining your search term or post a new job opening.</p>
          </div>
        ) : (
          filteredJobs.map((job) => (
            <div
              key={job.id}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs hover:border-indigo-400 hover:shadow-md transition dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-bold text-slate-400">{job.id}</span>
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        job.status === "active"
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300"
                          : job.status === "draft"
                          ? "bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300"
                          : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {job.status}
                    </span>
                  </div>
                  <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 transition">
                    {job.title}
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <Building2 size={13} className="text-slate-400" />
                      {job.department}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin size={13} className="text-slate-400" />
                      {job.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Briefcase size={13} className="text-slate-400" />
                      {job.type}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    {job.salaryRange}
                  </span>
                  <p className="mt-0.5 text-[11px] text-slate-400">{job.experience}</p>
                </div>
              </div>

              {/* Description */}
              {job.description && (
                <p className="mt-3 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                  {job.description}
                </p>
              )}

              {/* Requirement tags */}
              {job.requirements && job.requirements.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {job.requirements.map((req, i) => (
                    <span
                      key={i}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    >
                      {req}
                    </span>
                  ))}
                </div>
              )}

              {/* Card Footer */}
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Users size={13} className="text-slate-400" />
                    <strong>{job.applicantsCount || 0}</strong> applicants
                  </span>
                  <span>
                    <strong>{job.openingsCount}</strong> opening{job.openingsCount > 1 ? "s" : ""}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleCopyLink(job.id)}
                    title="Copy Shareable Job Link"
                    className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {copiedId === job.id ? <Check size={12} className="text-emerald-500" /> : <Share2 size={12} />}
                    <span>{copiedId === job.id ? "Copied" : "Share"}</span>
                  </button>

                  {canManageJobs && (
                    <>
                      <button
                        type="button"
                        onClick={() => onEditJob(job)}
                        title="Edit Job Requisition"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteJob(job.id)}
                        title="Archive Job"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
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
