"use client";

import React, { useState, useEffect } from "react";
import { X, FileText, IndianRupee, Calendar, User, Building2, MapPin, Calculator, ShieldCheck } from "lucide-react";
import { Candidate } from "@/types/recruitment";
import { OfferLetterItem } from "@/types/offer";
import { companyService } from "@/services/company.service";
import toast from "react-hot-toast";

interface CreateOfferModalProps {
  isOpen: boolean;
  candidate: Candidate | null;
  onConfirmOffer: (candidateId: string, offerData: Partial<OfferLetterItem>) => void;
  onClose: () => void;
}

export function CreateOfferModal({
  isOpen,
  candidate,
  onConfirmOffer,
  onClose,
}: CreateOfferModalProps) {
  const [ctc, setCtc] = useState<number>(2400000);
  const [basicSalary, setBasicSalary] = useState<number>(960000);
  const [hra, setHra] = useState<number>(480000);
  const [allowances, setAllowances] = useState<number>(960000);
  const [joiningDate, setJoiningDate] = useState(() => {
    const nextMonth = new Date(Date.now() + 30 * 86400000);
    return nextMonth.toISOString().split("T")[0];
  });
  const [reportingManager, setReportingManager] = useState("Director of Engineering");
  const [workLocation, setWorkLocation] = useState("Bangalore Corporate Campus (Hybrid / Onsite)");
  const [designation, setDesignation] = useState("");

  useEffect(() => {
    if (candidate) {
      setDesignation(candidate.appliedJobTitle);
      // parse expected salary if available
      let defaultCtc = 2400000;
      if (candidate.expectedSalary) {
        const num = Number(candidate.expectedSalary.replace(/[^0-9]/g, ""));
        if (!isNaN(num) && num > 100000) defaultCtc = num;
      }
      setCtc(defaultCtc);
      const b = Math.round(defaultCtc * 0.4);
      const h = Math.round(b * 0.5);
      const a = Math.max(0, defaultCtc - b - h);
      setBasicSalary(b);
      setHra(h);
      setAllowances(a);
    }
  }, [candidate]);

  if (!isOpen || !candidate) return null;

  const handleCtcChange = (newCtc: number) => {
    setCtc(newCtc);
    const b = Math.round(newCtc * 0.4);
    const h = Math.round(b * 0.5);
    const a = Math.max(0, newCtc - b - h);
    setBasicSalary(b);
    setHra(h);
    setAllowances(a);
  };

  // Calculations
  const monthlyGross = Math.round(ctc / 12);
  const monthlyBasic = Math.round(basicSalary / 12);
  const monthlyPf = Math.round(monthlyBasic * 0.12);
  const monthlyPt = 200;
  const monthlyTax = Math.round((ctc * 0.05) / 12);
  const monthlyInsurance = 1500;
  const totalMonthlyDeductions = monthlyPf + monthlyPt + monthlyTax + monthlyInsurance;
  const netInHand = Math.max(0, monthlyGross - totalMonthlyDeductions);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const company = companyService.getCurrentCompanySync();

    onConfirmOffer(candidate.id, {
      candidateName: candidate.name,
      candidateEmail: candidate.email || "applicant@example.com",
      candidatePhone: candidate.phone || "+91 90000 00000",
      designation: designation || candidate.appliedJobTitle,
      departmentName: candidate.department,
      ctc,
      basicSalary,
      hra,
      allowances,
      joiningDate,
      reportingManager,
      workLocation,
      companyName: company?.companyName || "Wear Dynamite Technologies Private Limited",
      officeAddress: company?.address || "Prestige Tech Park IV, Outer Ring Road, Bangalore 560103",
    });

    toast.success(`Formal Executive Offer Letter generated for ${candidate.name}!`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400">
              <FileText size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Structure Executive CTC & Generate Offer Letter
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Candidate: <span className="font-semibold text-slate-700 dark:text-slate-200">{candidate.name}</span> ({candidate.appliedJobTitle})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Designation & CTC */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Formal Designation / Title
              </label>
              <input
                type="text"
                required
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 shadow-2xs focus:border-amber-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Annual Gross CTC (₹ INR)
              </label>
              <div className="relative">
                <IndianRupee size={14} className="absolute left-3 top-3 text-slate-400 pointer-events-none" />
                <input
                  type="number"
                  required
                  step={50000}
                  value={ctc}
                  onChange={(e) => handleCtcChange(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs font-bold text-slate-900 shadow-2xs focus:border-amber-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Salary Breakdown (Basic, HRA, Allowances) */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/40">
            <div className="flex items-center gap-2 mb-3">
              <Calculator size={15} className="text-amber-600 dark:text-amber-400" />
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                Annual Statutory CTC Breakdown (Annexure A)
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-500">Basic (40%)</label>
                <input
                  type="number"
                  value={basicSalary}
                  onChange={(e) => setBasicSalary(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono font-medium text-slate-800 shadow-2xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-500">HRA (50% of Basic)</label>
                <input
                  type="number"
                  value={hra}
                  onChange={(e) => setHra(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono font-medium text-slate-800 shadow-2xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-500">Flexible Allowances</label>
                <input
                  type="number"
                  value={allowances}
                  onChange={(e) => setAllowances(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono font-medium text-slate-800 shadow-2xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                />
              </div>
            </div>

            {/* In-hand preview badge */}
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/60 pt-3 dark:border-slate-800">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Monthly Gross: <strong className="text-slate-800 dark:text-slate-200">₹{monthlyGross.toLocaleString("en-IN")}</strong>
              </span>
              <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300">
                Estimated Net In-Hand: ₹{netInHand.toLocaleString("en-IN")} / mo
              </span>
            </div>
          </div>

          {/* Joining Date & Reporting Manager */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Proposed Joining Date
              </label>
              <div className="relative">
                <Calendar size={14} className="absolute left-3 top-3 text-slate-400 pointer-events-none" />
                <input
                  type="date"
                  required
                  value={joiningDate}
                  onChange={(e) => setJoiningDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-amber-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Reporting Manager / Executive
              </label>
              <div className="relative">
                <User size={14} className="absolute left-3 top-3 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={reportingManager}
                  onChange={(e) => setReportingManager(e.target.value)}
                  placeholder="e.g. Director of Engineering"
                  className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-amber-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Work Location */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Work Location & Modality
            </label>
            <div className="relative">
              <MapPin size={14} className="absolute left-3 top-3 text-slate-400 pointer-events-none" />
              <input
                type="text"
                required
                value={workLocation}
                onChange={(e) => setWorkLocation(e.target.value)}
                placeholder="e.g. Bangalore Corporate Campus (Hybrid / Onsite)"
                className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-amber-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          {/* Guarantee Note */}
          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
            <ShieldCheck size={16} className="text-amber-500 shrink-0" />
            <span>
              This will transition the candidate to <strong>Offer Extended</strong> stage and generate an official 5-page vector PDF offer letter complete with corporate seal, Annexures A & B, non-disclosure, and digital sign-off boxes.
            </span>
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-600 via-amber-700 to-orange-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-amber-600/30 hover:from-amber-500 hover:to-orange-500 transition active:scale-95 cursor-pointer"
            >
              <FileText size={14} />
              Issue Formal Offer Letter
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
