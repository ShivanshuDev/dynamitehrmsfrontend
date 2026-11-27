"use client";

import React, { useState, useEffect } from "react";
import { X, Briefcase, Plus, Trash2 } from "lucide-react";
import { JobOpening } from "@/types/recruitment";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";

const DEPARTMENT_OPTIONS: SelectOption[] = [
  { value: "Engineering & Tech", label: "Engineering & Tech", colorDot: "#3b82f6" },
  { value: "Experience & Design", label: "Experience & Design", colorDot: "#8b5cf6" },
  { value: "People & Culture", label: "People & Culture", colorDot: "#ec4899" },
  { value: "Finance & Payroll", label: "Finance & Payroll", colorDot: "#10b981" },
  { value: "Growth & Brand", label: "Growth & Brand", colorDot: "#f59e0b" },
  { value: "Product & Strategy", label: "Product & Strategy", colorDot: "#06b6d4" },
];

const EMPLOYMENT_TYPE_OPTIONS: SelectOption[] = [
  { value: "Full-Time", label: "Full-Time", badge: "Permanent", badgeColor: "emerald" },
  { value: "Part-Time", label: "Part-Time", badge: "Hourly", badgeColor: "blue" },
  { value: "Contract", label: "Contract", badge: "Fixed-Term", badgeColor: "amber" },
  { value: "Remote", label: "Remote", badge: "Distributed", badgeColor: "purple" },
];

interface JobModalProps {
  isOpen: boolean;
  job: JobOpening | null;
  onSave: (job: Partial<JobOpening>) => void;
  onClose: () => void;
}

export function JobModal({ isOpen, job, onSave, onClose }: JobModalProps) {
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("Engineering & Tech");
  const [location, setLocation] = useState("Bangalore HQ");
  const [type, setType] = useState<JobOpening["type"]>("Full-Time");
  const [experience, setExperience] = useState("3-5 Years");
  const [salaryRange, setSalaryRange] = useState("₹18,00,000 - ₹24,00,000");
  const [openingsCount, setOpeningsCount] = useState(1);
  const [description, setDescription] = useState("");
  const [reqInput, setReqInput] = useState("");
  const [requirements, setRequirements] = useState<string[]>([]);

  useEffect(() => {
    if (job) {
      setTitle(job.title);
      setDepartment(job.department);
      setLocation(job.location);
      setType(job.type);
      setExperience(job.experience);
      setSalaryRange(job.salaryRange);
      setOpeningsCount(job.openingsCount);
      setDescription(job.description);
      setRequirements(job.requirements || []);
    } else {
      setTitle("");
      setDepartment("Engineering & Tech");
      setLocation("Bangalore HQ");
      setType("Full-Time");
      setExperience("3-5 Years");
      setSalaryRange("₹18,00,000 - ₹24,00,000");
      setOpeningsCount(1);
      setDescription("");
      setRequirements(["TypeScript", "React/Next.js", "Team Leadership"]);
    }
  }, [job]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: job?.id,
      title,
      department,
      location,
      type,
      experience,
      salaryRange,
      openingsCount: Number(openingsCount),
      description,
      requirements,
      status: job?.status || "active",
    });
    onClose();
  };

  const addRequirement = () => {
    if (reqInput.trim()) {
      setRequirements([...requirements, reqInput.trim()]);
      setReqInput("");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" />
      <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Briefcase size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {job ? "Edit Job Opening" : "Create New Job Opening"}
              </h3>
              <p className="text-xs text-slate-400">Publish or revise career opening details</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 max-h-[75vh] overflow-y-auto pr-1">
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Job Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Lead Frontend Engineer"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 block mb-1">
                Department
              </label>
              <CustomSelect
                value={department}
                onChange={(val) => setDepartment(val)}
                options={DEPARTMENT_OPTIONS}
                placeholder="Select department..."
                size="md"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 block mb-1">
                Employment Type
              </label>
              <CustomSelect
                value={type}
                onChange={(val) => setType(val as any)}
                options={EMPLOYMENT_TYPE_OPTIONS}
                placeholder="Select type..."
                size="md"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Experience
              </label>
              <input
                type="text"
                placeholder="e.g. 4-6 Years"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Openings
              </label>
              <input
                type="number"
                min="1"
                value={openingsCount}
                onChange={(e) => setOpeningsCount(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Salary Budget Band (INR)
            </label>
            <input
              type="text"
              placeholder="e.g. ₹20,00,000 - ₹28,00,000"
              value={salaryRange}
              onChange={(e) => setSalaryRange(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Role Summary & Scope
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Responsibilities, team objectives, and expected impact..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Key Requirements & Skills
            </label>
            <div className="mt-1 flex gap-2">
              <input
                type="text"
                placeholder="Add skill requirement..."
                value={reqInput}
                onChange={(e) => setReqInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addRequirement())}
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="button"
                onClick={addRequirement}
                className="flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white dark:bg-indigo-600"
              >
                <Plus size={14} /> Add
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {requirements.map((r, i) => (
                <span key={i} className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                  {r}
                  <button type="button" onClick={() => setRequirements(requirements.filter((_, idx) => idx !== i))}>
                    <X size={11} className="hover:text-rose-500" />
                  </button>
                </span>
              ))}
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
              {job ? "Update Opening" : "Publish Opening"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
