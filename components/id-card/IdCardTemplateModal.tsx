"use client";

import React, { useState, useEffect } from "react";
import { useIdCardTemplate } from "@/lib/idCardTemplateManager";
import { IdCardTemplateId, ID_CARD_TEMPLATES, IdCardTemplateConfig } from "@/types/idCardTemplate";
import { IdCardBadge } from "./IdCardBadge";
import { Employee } from "@/types/employee";
import { CompanyProfile } from "@/types/company";
import {
  X,
  Palette,
  Check,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import toast from "react-hot-toast";

interface IdCardTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  company?: CompanyProfile | null;
}

// Sample executive employee for live badge preview
const SAMPLE_PREVIEW_EMPLOYEE: Employee = {
  id: "preview-sample-01",
  employeeId: "EMP-EXEC-001",
  firstName: "Alexander",
  lastName: "Morgan",
  name: "Alexander Morgan",
  email: "alexander.morgan@weardynamite.com",
  phone: "+91 98450 12345",
  companyName: "Wear Dynamite Technologies",
  department: "Executive Leadership",
  designation: "Chief Technology Officer",
  bloodGroup: "O+",
  dateOfJoining: "2022-01-15",
  emergencyContact: {
    name: "Sarah Morgan",
    phone: "+91 98450 99887",
    relationship: "Spouse",
  },
  address: {
    street: "Penthouse Suite 14, Prestige Towers",
    city: "Bengaluru",
    state: "Karnataka",
    postalCode: "560103",
    country: "India",
  },
  avatar: "",
  gender: "male",
  dateOfBirth: "1988-06-20",
  departmentId: "dept-exec",
  employmentType: "full_time",
  salary: 180000,
  role: "admin",
  status: "active",
};

export function IdCardTemplateModal({ isOpen, onClose, company }: IdCardTemplateModalProps) {
  const { currentTemplate, setTemplate, templates } = useIdCardTemplate();
  const [selectedId, setSelectedId] = useState<IdCardTemplateId>(currentTemplate);
  const [previewSide, setPreviewSide] = useState<"flip" | "side-by-side">("flip");

  // Keep internal state in sync with current template whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setSelectedId(currentTemplate);
    }
  }, [isOpen, currentTemplate]);

  if (!isOpen) return null;

  const activeSelectedConfig: IdCardTemplateConfig =
    templates.find((t) => t.id === selectedId) || templates[0];

  const handleApply = () => {
    setTemplate(selectedId);
    toast.success(
      `Applied "${activeSelectedConfig.name}" as default template for all employee ID cards!`,
      { duration: 4000 }
    );
    onClose();
  };

  const handleQuickApply = (templateId: IdCardTemplateId) => {
    setSelectedId(templateId);
    setTemplate(templateId);
    const tmpl = templates.find((t) => t.id === templateId);
    toast.success(
      `Applied "${tmpl?.name || templateId}" as default template for all employee ID cards!`,
      { duration: 4000 }
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/20">
              <Palette size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white sm:text-lg">
                  Select ID Card Design Template
                </h3>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400">
                  <Sparkles size={11} className="text-amber-500" />
                  <span>Global Default</span>
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Choose an enterprise badge template. Applying sets it as default across all employee badges and PDF downloads.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body: Left Side Template Options, Right Side Live Preview */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="grid gap-6 lg:grid-cols-12 items-start">
            {/* Left: Template Grid Selection (7 cols on lg) */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Available Enterprise Templates ({templates.length})
                </span>
                <span className="text-[11px] text-slate-400">
                  Click to preview • Double-click to apply immediately
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {templates.map((tmpl) => {
                  const isSelected = tmpl.id === selectedId;
                  const isCurrentDefault = tmpl.id === currentTemplate;

                  return (
                    <div
                      key={tmpl.id}
                      onClick={() => setSelectedId(tmpl.id)}
                      onDoubleClick={() => handleQuickApply(tmpl.id)}
                      className={`group relative cursor-pointer overflow-hidden rounded-2xl border p-3.5 transition-all duration-150 ${
                        isSelected
                          ? "border-indigo-600 bg-gradient-to-b from-indigo-50/70 to-white ring-2 ring-indigo-500/30 dark:border-indigo-500 dark:from-indigo-950/40 dark:to-slate-900 shadow-md"
                          : "border-slate-200/90 bg-white hover:border-slate-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900/90"
                      }`}
                    >
                      {/* Mini Visual Header Banner Illustrating Structure */}
                      <div
                        className={`h-16 w-full rounded-xl bg-gradient-to-r ${tmpl.badgeBg} flex items-center justify-between px-3 text-white shadow-inner relative overflow-hidden`}
                      >
                        {/* Structural cues for each template */}
                        {tmpl.id === "geometric_blue" && (
                          <div
                            className="absolute -bottom-4 -right-4 h-12 w-24 bg-cyan-400 rotate-12 opacity-80 pointer-events-none"
                            style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%)" }}
                          />
                        )}
                        {tmpl.id === "minimal_pearl" && (
                          <div className="absolute top-0 inset-x-0 h-3 bg-slate-900 rounded-b-xl opacity-90 pointer-events-none" />
                        )}
                        {tmpl.id === "emerald_modern" && (
                          <div className="absolute -bottom-2 inset-x-0 h-3 bg-emerald-400/40 blur-xs pointer-events-none" />
                        )}
                        {tmpl.id === "crimson_wave" && (
                          <div className="absolute -bottom-2 -left-2 -right-2 h-6 pointer-events-none opacity-40">
                            <svg viewBox="0 0 100 20" fill="white" className="w-full h-full">
                              <path d="M0 20C30 5 70 25 100 10V20H0Z" />
                            </svg>
                          </div>
                        )}
                        {tmpl.id === "cyber_dark" && (
                          <>
                            <div className="absolute top-1 left-1 h-2 w-2 border-t-2 border-l-2 border-amber-400 pointer-events-none" />
                            <div className="absolute bottom-1 right-1 h-2 w-2 border-b-2 border-r-2 border-amber-400 pointer-events-none" />
                          </>
                        )}
                        {tmpl.id === "royal_indigo" && (
                          <div className="absolute inset-0.5 border border-amber-400/60 rounded-lg pointer-events-none" />
                        )}

                        <div className="flex items-center gap-2 z-10">
                          <div
                            className={`flex h-7 w-7 items-center justify-center font-black text-[9px] shadow-sm ${
                              tmpl.id === "geometric_blue" || tmpl.id === "crimson_wave" || tmpl.id === "royal_indigo"
                                ? "rounded-full bg-white text-slate-900 ring-2 ring-cyan-400"
                                : tmpl.id === "minimal_pearl"
                                ? "rounded-md bg-white text-slate-900 border border-slate-300"
                                : tmpl.id === "emerald_modern"
                                ? "rounded-lg bg-emerald-900 text-emerald-300 border border-emerald-400"
                                : "rounded-lg bg-slate-900 text-amber-400 ring-1 ring-amber-400"
                            }`}
                          >
                            WD
                          </div>
                          <div className="flex flex-col text-left">
                            <span className="text-[10px] font-black uppercase tracking-tight">
                              {tmpl.name}
                            </span>
                            <span className="text-[7.5px] opacity-90 font-semibold">
                              {tmpl.id === "geometric_blue"
                                ? "Angled • Circle Avatar • Blue Banner"
                                : tmpl.id === "minimal_pearl"
                                ? "Studio White • Square • Amber Pill"
                                : tmpl.id === "emerald_modern"
                                ? "Hero Portrait • Neon Mint Bar"
                                : tmpl.id === "crimson_wave"
                                ? "Curved Wave • Ruby Ring"
                                : tmpl.id === "royal_indigo"
                                ? "Double Gold Border • Royal Luxury"
                                : "Obsidian Titanium • HUD Brackets"}
                            </span>
                          </div>
                        </div>

                        {/* Theme Tag & Check */}
                        <div className="z-10 flex items-center gap-1.5">
                          <span className="rounded-md bg-black/40 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-white backdrop-blur-xs">
                            {tmpl.theme === "dark" ? "Dark Base" : "Light Base"}
                          </span>
                          {isSelected && (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white shadow">
                              <Check size={12} />
                            </span>
                          )}
                        </div>

                        {/* Bottom Accent Bar */}
                        <div
                          className="absolute bottom-0 inset-x-0 h-1.5"
                          style={{ backgroundColor: tmpl.accentColor }}
                        />
                      </div>

                      {/* Content Info */}
                      <div className="mt-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                            {tmpl.name}
                          </span>
                          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {tmpl.category}
                          </span>
                        </div>

                        <p className="mt-0.5 text-[10.5px] font-semibold text-indigo-600 dark:text-indigo-400">
                          {tmpl.tagline}
                        </p>

                        <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                          {tmpl.description}
                        </p>
                      </div>

                      {/* Bottom Selection Status Pill */}
                      <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                        <span
                          className={`text-[10px] font-bold ${
                            isSelected
                              ? "text-indigo-600 dark:text-indigo-400"
                              : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300"
                          }`}
                        >
                          {isSelected
                            ? "✓ Selected to Apply"
                            : "Click to Select"}
                        </span>
                        {isCurrentDefault && (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                            Active Default
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Real-time Live Badge Preview (5 cols on lg) */}
            <div className="lg:col-span-5 flex flex-col items-center rounded-3xl border border-slate-200/90 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60 shadow-inner">
              <div className="w-full flex items-center justify-between mb-3 pb-2 border-b border-slate-200/60 dark:border-slate-800">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-indigo-600 dark:text-indigo-400" />
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    Live Template Preview
                  </span>
                </div>
                <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/80 dark:text-indigo-300">
                  {activeSelectedConfig.name}
                </span>
              </div>

              {/* Render IdCardBadge with selectedId */}
              <div className="py-2">
                <IdCardBadge
                  employee={SAMPLE_PREVIEW_EMPLOYEE}
                  company={company}
                  template={selectedId}
                  mode={previewSide}
                />
              </div>

              <div className="mt-3 w-full rounded-2xl bg-white p-3 text-[11px] border border-slate-200 dark:border-slate-800 dark:bg-slate-800/80 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                  <span>Selected Template:</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {activeSelectedConfig.name}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between text-slate-500 dark:text-slate-400">
                  <span>Category:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {activeSelectedConfig.category}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between text-slate-500 dark:text-slate-400">
                  <span>Theme Base:</span>
                  <span className="font-semibold capitalize text-slate-700 dark:text-slate-300">
                    {activeSelectedConfig.theme} Titanium / Base
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <CheckCircle2 size={15} className="text-emerald-500" />
            <span>
              Applying will set{" "}
              <strong className="text-slate-900 dark:text-white">
                {activeSelectedConfig.name}
              </strong>{" "}
              as default for all cards and PDFs.
            </span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-initial rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleApply}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/25 transition hover:from-indigo-700 hover:to-violet-700 active:scale-95"
            >
              <Sparkles size={14} className="text-amber-400" />
              <span>Apply & Set as Default</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
