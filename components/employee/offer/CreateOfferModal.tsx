"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  FileText,
  CreditCard,
  Briefcase,
  User,
  Calendar,
  Sparkles,
  Loader2,
  CheckCircle2,
  Upload,
} from "lucide-react";
import { offerService } from "@/services/offer.service";
import { departmentService } from "@/services/department.service";
import { Department } from "@/types/department";
import { STANDARD_POST_GROUPS, PRESET_AVATARS } from "@/components/employee/form/EmployeeForm";
import { formatCurrency } from "@/lib/utils";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import toast from "react-hot-toast";

const CONTRACT_TYPE_OPTIONS: SelectOption[] = [
  { value: "full_time", label: "Full-time Permanent", badge: "Permanent", badgeColor: "emerald" },
  { value: "part_time", label: "Part-time", badge: "Part-Time", badgeColor: "blue" },
  { value: "contract", label: "Fixed-term Contract", badge: "Contract", badgeColor: "amber" },
  { value: "intern", label: "Internship", badge: "Intern", badgeColor: "purple" },
];

const PROBATION_OPTIONS: SelectOption[] = [
  { value: "3", label: "3 Months Probation" },
  { value: "6", label: "6 Months Probation" },
  { value: "0", label: "No Probation" },
];

const NOTICE_OPTIONS: SelectOption[] = [
  { value: "30", label: "30 Days Notice" },
  { value: "60", label: "60 Days Notice" },
  { value: "90", label: "90 Days Notice" },
];

interface CreateOfferModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOfferCreated: () => void;
}

export function CreateOfferModal({
  isOpen,
  onClose,
  onOfferCreated,
}: CreateOfferModalProps) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(false);

  // Form Fields
  const [candidateName, setCandidateName] = useState("");
  const [candidateEmail, setCandidateEmail] = useState("");
  const [candidatePhone, setCandidatePhone] = useState("");
  const [departmentName, setDepartmentName] = useState("Engineering & Tech");
  const [designation, setDesignation] = useState("Software Development Engineer 1");
  const [employmentType, setEmploymentType] = useState("full_time");
  const [reportingManager, setReportingManager] = useState("Director of Engineering");
  const [officeAddress, setOfficeAddress] = useState(
    "Prestige Tech Park IV, Outer Ring Road, Kadubeesanahalli, Bengaluru, Karnataka 560103, India"
  );
  const [workLocation, setWorkLocation] = useState("Bangalore Corporate Campus (Hybrid / Onsite)");
  const [probationPeriodMonths, setProbationPeriodMonths] = useState(3);
  const [noticePeriodDays, setNoticePeriodDays] = useState(60);
  const [joiningDate, setJoiningDate] = useState("2026-12-01");
  const [validUntil, setValidUntil] = useState("2026-11-28");
  const [notes, setNotes] = useState("Subject to standard background verification and credential checks.");
  const [avatar, setAvatar] = useState("");

  const departmentOptions: SelectOption[] = departments.map((d) => ({
    value: d.name,
    label: d.name,
  }));

  const designationOptions: SelectOption[] = STANDARD_POST_GROUPS.flatMap((grp) =>
    grp.posts.map((p) => ({
      value: p,
      label: p,
      badge: grp.group,
      badgeColor: "indigo" as const,
    }))
  );

  const handleDesignationChange = (newDesig: string) => {
    setDesignation(newDesig);
    const d = newDesig.toLowerCase();
    if (d.includes("manager") && !d.includes("assistant")) {
      setReportingManager("Chief Technology Officer (CTO)");
    } else if (d.includes("hr")) {
      setReportingManager("Head of People & Culture / COO");
    } else if (d.includes("intern")) {
      setReportingManager("Staff Software Engineer / Lead Mentor");
    } else if (d.includes("ceo") || d.includes("director")) {
      setReportingManager("Board of Directors");
    } else {
      setReportingManager("Director of Engineering");
    }
  };

  // Compensation
  const [ctc, setCtc] = useState(1400000);
  const [basicSalary, setBasicSalary] = useState(700000);
  const [hra, setHra] = useState(350000);
  const [allowances, setAllowances] = useState(350000);
  const [pfDeduction, setPfDeduction] = useState(7000);
  const [taxDeduction, setTaxDeduction] = useState(8500);

  useEffect(() => {
    departmentService.getDepartments().then(setDepartments).catch(() => {});
  }, []);

  const handleCtcChange = (newCtc: number) => {
    setCtc(newCtc);
    const basic = Math.round(newCtc * 0.5);
    const hraVal = Math.round(basic * 0.5);
    const allowVal = Math.round(newCtc - basic - hraVal);
    const pfVal = Math.round((basic / 12) * 0.12);
    const taxVal = Math.round((newCtc * 0.05) / 12);
    setBasicSalary(basic);
    setHra(hraVal);
    setAllowances(allowVal);
    setPfDeduction(pfVal);
    setTaxDeduction(taxVal);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image file size must be under 5MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      setAvatar(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (status: "draft" | "sent") => {
    if (!candidateName.trim() || !candidateEmail.trim() || !candidatePhone.trim()) {
      toast.error("Please provide Candidate Name, Work Email, and Contact Phone");
      return;
    }
    if (ctc < 100000) {
      toast.error("Annual CTC must be at least ₹100,000");
      return;
    }

    setLoading(true);
    try {
      const selectedDept = departments.find((d) => d.name === departmentName);
      await offerService.createOffer({
        candidateName,
        candidateEmail,
        candidatePhone,
        designation,
        departmentId: selectedDept?.id || "dept-eng",
        departmentName,
        employmentType,
        ctc,
        basicSalary,
        hra,
        allowances,
        pfDeduction,
        taxDeduction,
        joiningDate,
        validUntil,
        status,
        notes,
        avatar,
        reportingManager,
        officeAddress,
        workLocation,
        probationPeriodMonths,
        noticePeriodDays,
      });

      toast.success(
        status === "sent"
          ? `Offer Letter successfully issued & sent to ${candidateEmail}!`
          : "Offer Letter saved to draft registry!"
      );
      onOfferCreated();
      onClose();
    } catch {
      toast.error("Failed to generate offer letter");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const monthlyGross = Math.round(ctc / 12);
  const totalMonthlyDeductions = pfDeduction + 200 + taxDeduction + 1500;
  const netInHand = monthlyGross - totalMonthlyDeductions;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm" />

      {/* Modal Dialog */}
      <div className="relative z-10 max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-600/30">
              <FileText size={20} />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Generate Official Corporate Offer Letter
              </h2>
              <p className="text-xs text-slate-400">
                Establish compensation annexure, appointment terms, and pre-onboarding registry
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-6 space-y-6">
          {/* Section 1: Candidate Profile & Avatar */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              1. Candidate Details & Avatar
            </h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-1">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Full Candidate Name *
                </label>
                <input
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  placeholder="e.g. Aditi Rao"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                />
              </div>

              <div className="sm:col-span-1">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Candidate Email *
                </label>
                <input
                  type="email"
                  value={candidateEmail}
                  onChange={(e) => setCandidateEmail(e.target.value)}
                  placeholder="aditi.rao@gmail.com"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                />
              </div>

              <div className="sm:col-span-1">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Phone Number *
                </label>
                <input
                  value={candidatePhone}
                  onChange={(e) => setCandidatePhone(e.target.value)}
                  placeholder="+91 98123 45678"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                />
              </div>
            </div>

            {/* Quick Avatar Picker */}
            <div className="mt-3 flex items-center gap-3">
              <span className="text-[11px] font-semibold text-slate-400">Headshot Avatar:</span>
              {PRESET_AVATARS.map((p, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setAvatar(p.url)}
                  className={`flex h-7 w-7 overflow-hidden rounded-full border-2 transition ${
                    avatar === p.url ? "border-indigo-600 scale-110 shadow" : "border-transparent opacity-70"
                  }`}
                >
                  <img src={p.url} alt={p.label} className="h-full w-full object-cover" />
                </button>
              ))}
              <input
                type="file"
                id="offer-avatar-file"
                accept="image/*"
                onChange={handleImageFileChange}
                className="hidden"
              />
              <label
                htmlFor="offer-avatar-file"
                className="cursor-pointer text-[11px] font-bold text-indigo-600 underline"
              >
                Upload Photo
              </label>
            </div>
          </div>

          {/* Section 2: Position & Department */}
          <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              2. Designation & Department Assignment
            </h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Target Department *
                </label>
                <CustomSelect
                  value={departmentName}
                  onChange={(val) => setDepartmentName(val)}
                  options={departmentOptions}
                  placeholder="Select department..."
                  size="md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Corporate Post / Designation *
                </label>
                <CustomSelect
                  value={designation}
                  onChange={(val) => handleDesignationChange(val)}
                  options={designationOptions}
                  searchable={true}
                  placeholder="Select designation..."
                  size="md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Contract Type *
                </label>
                <CustomSelect
                  value={employmentType}
                  onChange={(val) => setEmploymentType(val)}
                  options={CONTRACT_TYPE_OPTIONS}
                  placeholder="Select contract type..."
                  size="md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Whom to Report (Reporting Authority) *
                </label>
                <input
                  value={reportingManager}
                  onChange={(e) => setReportingManager(e.target.value)}
                  placeholder="e.g. Director of Engineering"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Work Location & Policy
                </label>
                <input
                  value={workLocation}
                  onChange={(e) => setWorkLocation(e.target.value)}
                  placeholder="Bangalore Corporate Campus (Hybrid)"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Probation & Notice Period
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <CustomSelect
                    value={String(probationPeriodMonths)}
                    onChange={(val) => setProbationPeriodMonths(Number(val))}
                    options={PROBATION_OPTIONS}
                    placeholder="Probation"
                    size="sm"
                  />
                  <CustomSelect
                    value={String(noticePeriodDays)}
                    onChange={(val) => setNoticePeriodDays(Number(val))}
                    options={NOTICE_OPTIONS}
                    placeholder="Notice"
                    size="sm"
                  />
                </div>
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Registered Corporate Office Address
                </label>
                <input
                  value={officeAddress}
                  onChange={(e) => setOfficeAddress(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Annual CTC Breakdown */}
          <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              3. Annual Compensation Package (CTC)
            </h3>

            <div className="mt-3 rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 dark:border-indigo-900/60 dark:bg-indigo-950/20">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <label className="block text-xs font-extrabold uppercase text-indigo-950 dark:text-indigo-200">
                    Annual Fixed CTC (INR) *
                  </label>
                  <div className="relative mt-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400">₹</span>
                    <input
                      type="number"
                      step="50000"
                      value={ctc}
                      onChange={(e) => handleCtcChange(Number(e.target.value) || 0)}
                      className="w-full rounded-xl border border-indigo-300 bg-white py-2 pl-8 pr-3 text-sm font-black text-indigo-700 shadow-sm outline-none focus:border-indigo-600 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {[600000, 1200000, 1400000, 1800000, 2400000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleCtcChange(preset)}
                      className={`rounded-lg px-2 py-1 text-xs font-bold transition ${
                        ctc === preset
                          ? "bg-indigo-600 text-white shadow"
                          : "border border-slate-200 bg-white text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      ₹{(preset / 100000).toFixed(0)}L
                    </button>
                  ))}
                </div>
              </div>

              {/* KPI Summary Strip */}
              <div className="mt-4 grid grid-cols-3 gap-3 border-t border-indigo-200/60 pt-3 text-center dark:border-indigo-900/60">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Monthly Gross</span>
                  <p className="font-extrabold text-slate-900 dark:text-white">{formatCurrency(monthlyGross)}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Basic (50%)</span>
                  <p className="font-extrabold text-slate-900 dark:text-white">{formatCurrency(basicSalary)}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400">Net Take-Home</span>
                  <p className="font-extrabold text-emerald-600 dark:text-emerald-400">{formatCurrency(netInHand)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Dates & Terms */}
          <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              4. Key Dates & Notes
            </h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Expected Joining Date *
                </label>
                <input
                  type="date"
                  value={joiningDate}
                  onChange={(e) => setJoiningDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Offer Valid Until (Acceptance Deadline) *
                </label>
                <input
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Special Notes / Conditions
                </label>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Terms regarding probation, equipment, or sign-on bonus"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300"
          >
            Cancel
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleSubmit("draft")}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              Save as Draft
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => handleSubmit("sent")}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/30 transition hover:bg-indigo-700 active:scale-95 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Issuing...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  <span>Issue & Send Offer</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
