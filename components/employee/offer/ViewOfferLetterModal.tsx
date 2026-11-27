"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  Printer,
  Download,
  UserPlus,
  Briefcase,
  UserCheck,
  Calendar,
  Clock,
  MapPin,
  Award,
  ShieldCheck,
  CheckCircle2,
  FileText,
  HeartHandshake,
  DollarSign,
} from "lucide-react";
import { OfferLetterItem } from "@/types/offer";
import { CompanyProfile } from "@/types/company";
import { companyService } from "@/services/company.service";
import { generateOfferLetterPdf } from "@/lib/pdf/generateOfferLetterPdf";
import { formatCurrency, formatDate } from "@/lib/utils";
import toast from "react-hot-toast";

interface ViewOfferLetterModalProps {
  isOpen: boolean;
  onClose: () => void;
  offer: OfferLetterItem | null;
  onStatusChange?: (id: string, status: any) => void;
}

export function ViewOfferLetterModal({
  isOpen,
  onClose,
  offer,
  onStatusChange,
}: ViewOfferLetterModalProps) {
  const router = useRouter();
  const [downloading, setDownloading] = useState(false);
  const [company, setCompany] = useState<CompanyProfile | null>(null);

  useEffect(() => {
    if (isOpen) {
      companyService.getCurrentCompany().then(setCompany).catch(() => {});
    }
  }, [isOpen]);

  if (!isOpen || !offer) return null;

  // Financial Breakdown
  const monthlyGross = Math.round(offer.ctc / 12);
  const monthlyBasic = Math.round(offer.basicSalary / 12);
  const monthlyHra = Math.round(offer.hra / 12);
  const monthlyAllowances = Math.round(offer.allowances / 12);
  const monthlyPf = offer.pfDeduction || Math.round(monthlyBasic * 0.12);
  const monthlyPt = 200;
  const monthlyTax = offer.taxDeduction || Math.round((offer.ctc * 0.05) / 12);
  const monthlyInsurance = 1500;
  const totalMonthlyDeductions = monthlyPf + monthlyPt + monthlyTax + monthlyInsurance;
  const netInHand = monthlyGross - totalMonthlyDeductions;

  const companyName = company?.companyName || offer.companyName || "Wear Dynamite Technologies Private Limited";
  const officeAddress =
    company?.address ||
    offer.officeAddress ||
    "Prestige Tech Park IV, Outer Ring Road, Kadubeesanahalli, Bengaluru, Karnataka 560103, India";
  const reportingManager = offer.reportingManager || "Director of Engineering";
  const workLocation = offer.workLocation || "Bangalore Corporate Campus (Hybrid / Onsite)";
  const probationMonths = offer.probationPeriodMonths ?? 3;
  const noticeDays = offer.noticePeriodDays ?? 60;
  const logoUrl = company?.companyLogo || offer.companyLogo || "";

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    try {
      setDownloading(true);
      const doc = generateOfferLetterPdf({
        ...offer,
        companyName,
        officeAddress,
        reportingManager,
        workLocation,
        probationPeriodMonths: probationMonths,
        noticePeriodDays: noticeDays,
      });
      const safeCandidateName = offer.candidateName.replace(/[^a-zA-Z0-9]/g, "_");
      doc.save(`Offer_Letter_${safeCandidateName}_${offer.offerNumber}.pdf`);
      toast.success("5-Page Executive Offer Letter downloaded successfully!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate PDF");
    } finally {
      setDownloading(false);
    }
  };

  const handleProceedToOnboard = () => {
    onClose();
    router.push(`/employee/add?offerId=${offer.id || offer._id}`);
  };

  const responsibilities =
    offer.rolesResponsibilities && offer.rolesResponsibilities.length > 0
      ? offer.rolesResponsibilities
      : [
          `Architect, engineer, and deploy mission-critical software modules aligned with ${offer.designation} benchmarks.`,
          "Own end-to-end production systems, enforce 99.9% uptime SLA, and proactively optimize latency and throughput.",
          "Collaborate actively with Product Management, UX Design, and QA in fast-paced Agile sprint delivery.",
          "Lead technical code reviews, enforce rigorous automated test coverage (>85%), and eliminate technical debt.",
          "Ensure complete adherence to ISO 27001 data protection, enterprise encryption, and security protocols.",
          "Mentor junior software engineers, interns, and contribute to internal architectural blueprints.",
        ];

  // Reusable Watermark Component for all 5 pages
  const Watermark = () => (
    <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden select-none">
      <div className="flex flex-col items-center justify-center opacity-[0.045] dark:opacity-[0.035] transform -rotate-12">
        {logoUrl ? (
          <img
            src={logoUrl}
            alt="Company Watermark"
            className="h-72 w-72 object-contain grayscale"
            onError={(e) => {
              (e.target as HTMLElement).style.display = "none";
            }}
          />
        ) : (
          <div className="flex h-64 w-64 items-center justify-center rounded-full border-8 border-slate-900 font-black text-8xl text-slate-900">
            WD
          </div>
        )}
        <span className="mt-4 text-center font-black text-2xl uppercase tracking-widest text-slate-900 dark:text-white">
          {companyName}
        </span>
        <span className="text-center font-bold text-xs tracking-widest text-slate-700 dark:text-slate-300">
          OFFICIAL APPOINTMENT DOSSIER • CONFIDENTIAL
        </span>
      </div>
    </div>
  );

  // Reusable Header Component for Pages 2-5
  const RunningHeader = ({ pageNum, title }: { pageNum: number; title: string }) => (
    <div className="relative z-10 flex items-center justify-between border-b-2 border-indigo-600 bg-slate-900 px-6 py-2.5 text-white">
      <div className="flex items-center gap-2">
        <span className="flex h-5 w-5 items-center justify-center rounded bg-indigo-600 text-[10px] font-black">
          WD
        </span>
        <span className="text-[11px] font-black uppercase tracking-wider">
          WEAR DYNAMITE TECHNOLOGIES
        </span>
        <span className="text-[10px] text-slate-400">| Ref: {offer.offerNumber}</span>
      </div>
      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
        {title}
      </span>
    </div>
  );

  // Reusable Non-Overlapping Footer Component for all 5 pages
  const RunningFooter = ({ pageNum }: { pageNum: number }) => (
    <div className="relative z-10 mt-auto flex flex-col gap-1 border-t border-slate-200 px-6 py-2.5 text-[10px] text-slate-500 dark:border-slate-800">
      <div className="flex items-center justify-between font-bold">
        <span className="text-slate-800 dark:text-slate-200">{companyName}</span>
        <span className="uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          STRICTLY PRIVATE & CONFIDENTIAL • FOR ADDRESSEE ONLY
        </span>
        <span className="text-slate-900 dark:text-white">Page {pageNum} of 5</span>
      </div>
      <div className="flex items-center justify-between text-[9px] text-slate-400">
        <span>CIN: U72200KA2026PTC098214 • ISO 27001 Certified Enterprise</span>
        <span>Prestige Tech Park IV, Outer Ring Road, Bangalore - 560103</span>
        <span>Verification Ref: {offer.offerNumber}</span>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 print:p-0">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm print:hidden" />

      {/* Main Container */}
      <div className="relative z-10 max-h-[96vh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-slate-200 bg-slate-100 p-3 shadow-2xl dark:border-slate-800 dark:bg-slate-950 sm:p-6 print:m-0 print:max-h-none print:w-full print:border-none print:bg-white print:p-0">
        
        {/* Top Control Bar (Hidden when printing) */}
        <div className="print:hidden sticky top-0 z-30 mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white/95 px-5 py-3.5 shadow-md backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400">
              Ref: {offer.offerNumber}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                offer.status === "accepted"
                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                  : offer.status === "onboarded"
                  ? "bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300"
                  : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {offer.status.toUpperCase()}
            </span>
            <span className="hidden sm:inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
              5-Page Official Dossier
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadPdf}
              disabled={downloading}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm shadow-indigo-600/30 transition hover:bg-indigo-700 active:scale-95 disabled:opacity-60"
            >
              <Download size={15} />
              <span>{downloading ? "Generating PDF..." : "Download 5-Page PDF"}</span>
            </button>

            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <Printer size={15} />
              <span>Print Dossier</span>
            </button>

            {offer.status !== "onboarded" && (
              <button
                onClick={handleProceedToOnboard}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-emerald-600/30 transition hover:bg-emerald-700 active:scale-95"
              >
                <UserPlus size={15} />
                <span>Onboard Candidate</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* 5-PAGE MULTI-PAGE PRINTABLE DOSSIER CONTAINER */}
        <div className="space-y-8 print:space-y-0">

          {/* ========================================================
              PAGE 1: APPOINTMENT LETTER & ROLE ARCHITECTURE
             ======================================================== */}
          <div className="offer-page relative flex min-h-[1050px] flex-col rounded-2xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900 print:min-h-screen print:border-none print:shadow-none print:break-after-page">
            <Watermark />

            {/* Page 1 Header */}
            <div className="relative z-10 border-b-2 border-indigo-600 bg-slate-950 p-6 text-white sm:p-7">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  {logoUrl ? (
                    <img
                      src={logoUrl}
                      alt="Company Logo"
                      className="h-12 w-12 rounded-xl object-contain bg-white p-1"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-black text-white shadow-lg shadow-indigo-600/30">
                      WD
                    </div>
                  )}
                  <div>
                    <h1 className="text-xl font-black tracking-tight">{companyName}</h1>
                    <p className="text-xs font-semibold text-indigo-300">
                      Global Software Innovations & Enterprise Engineering Center
                    </p>
                    <p className="text-[10px] text-slate-400">{officeAddress}</p>
                  </div>
                </div>

                <div className="text-right text-xs">
                  <div className="inline-block rounded-md bg-indigo-600/30 px-2.5 py-1 font-black text-indigo-300 uppercase tracking-widest text-[10px]">
                    OFFER OF APPOINTMENT
                  </div>
                  <p className="mt-1 font-semibold text-slate-300">
                    Date: {formatDate(offer.createdAt || Date.now())}
                  </p>
                  <p className="text-[11px] text-slate-400">Ref: {offer.offerNumber}</p>
                </div>
              </div>
            </div>

            {/* Page 1 Body */}
            <div className="relative z-10 flex-1 p-6 text-xs text-slate-700 dark:text-slate-300 sm:p-7 space-y-4">
              {/* Addressee */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                <p className="font-extrabold uppercase tracking-wider text-[10px] text-indigo-600 dark:text-indigo-400">
                  To Candidate:
                </p>
                <p className="mt-0.5 text-base font-extrabold text-slate-900 dark:text-white">
                  {offer.candidateName}
                </p>
                <div className="mt-1 grid gap-1 text-[11px] text-slate-500 sm:grid-cols-2">
                  <p>Email: {offer.candidateEmail}</p>
                  <p>Contact Phone: {offer.candidatePhone}</p>
                  <p className="sm:col-span-2">
                    Address: {offer.address?.street || "Residential address on file"}, {offer.address?.city || "Bangalore"}, {offer.address?.state || "Karnataka"} - {offer.address?.postalCode || "560001"}
                  </p>
                </div>
              </div>

              {/* Salutation & Opening */}
              <div className="space-y-1.5 leading-relaxed">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  Dear {offer.candidateName},
                </p>
                <p>
                  On behalf of <strong>{companyName}</strong>, we are pleased to offer you employment as{" "}
                  <strong className="text-indigo-600 dark:text-indigo-400">{offer.designation}</strong> in
                  the <strong>{offer.departmentName}</strong> department. Following your performance in our
                  technical interviews and background assessments, our leadership team is confident that your
                  skills and dedication will significantly contribute to our software initiatives.
                </p>
              </div>

              {/* Core Parameters Matrix */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/30">
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Key Appointment Parameters
                </h4>
                <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                  <div className="flex items-center gap-2">
                    <Briefcase size={14} className="text-indigo-600" />
                    <div>
                      <p className="text-[10px] font-bold text-slate-400">Corporate Designation</p>
                      <p className="font-bold text-slate-900 dark:text-white">{offer.designation}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <UserCheck size={14} className="text-indigo-600" />
                    <div>
                      <p className="text-[10px] font-bold text-slate-400">Whom to Report (Reporting Authority)</p>
                      <p className="font-bold text-slate-900 dark:text-white">{reportingManager}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Calendar size={14} className="text-indigo-600" />
                    <div>
                      <p className="text-[10px] font-bold text-slate-400">Date of Commencement</p>
                      <p className="font-bold text-slate-900 dark:text-white">{formatDate(offer.joiningDate)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Clock size={14} className="text-indigo-600" />
                    <div>
                      <p className="text-[10px] font-bold text-slate-400">Probation Period</p>
                      <p className="font-bold text-slate-900 dark:text-white">{probationMonths} Months</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <MapPin size={14} className="text-indigo-600" />
                    <div>
                      <p className="text-[10px] font-bold text-slate-400">Work Location & Campus</p>
                      <p className="font-bold text-slate-900 dark:text-white">{workLocation}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Award size={14} className="text-indigo-600" />
                    <div>
                      <p className="text-[10px] font-bold text-slate-400">Annual Fixed CTC</p>
                      <p className="font-extrabold text-indigo-600 dark:text-indigo-400">
                        {formatCurrency(offer.ctc)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Roles & Responsibilities Section */}
              <div>
                <div className="flex items-center gap-2 border-b border-indigo-600 pb-1">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                    1
                  </span>
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                    Key Roles & Professional Responsibilities
                  </h4>
                </div>
                <div className="mt-2.5 space-y-1.5 text-slate-700 dark:text-slate-300">
                  {responsibilities.map((resp, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600" />
                      <p className="leading-relaxed">{resp}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Milestones & Day 1 Onboarding Card (Fills Page 1) */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Initial 90-Day Milestones & Day 1 Reporting Protocol
                </h4>
                <div className="mt-2 space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                  <p>• <strong>30-Day Milestone:</strong> System architecture immersion, development setup, and first feature delivery.</p>
                  <p>• <strong>60-Day Milestone:</strong> Independent sprint ownership, cross-functional review, and feature leadership.</p>
                  <p>• <strong>90-Day Milestone:</strong> Comprehensive performance appraisal, confirmation review, and quarterly OKRs.</p>
                  <p>• <strong>Day 1 Onboarding:</strong> Please report at 09:30 AM IST at Bangalore HQ for HR orientation and asset handover.</p>
                </div>
              </div>
            </div>

            <RunningFooter pageNum={1} />
          </div>

          {/* ========================================================
              PAGE 2: ANNEXURE A - COMPENSATION & CTC BREAKDOWN
             ======================================================== */}
          <div className="offer-page relative flex min-h-[1050px] flex-col rounded-2xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900 print:min-h-screen print:border-none print:shadow-none print:break-after-page">
            <Watermark />
            <RunningHeader pageNum={2} title="Annexure A • Compensation & Benefits Architecture" />

            <div className="relative z-10 flex-1 p-6 text-xs sm:p-7 space-y-4">
              <div className="flex items-center gap-2 border-b border-indigo-600 pb-1.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                  A
                </span>
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
                  Annexure A: Itemized Annual & Monthly Compensation Structure
                </h3>
              </div>
              <p className="text-slate-500">
                Detailed breakdown of compensation and statutory perquisites applicable to{" "}
                <strong>{offer.candidateName}</strong> ({offer.designation}):
              </p>

              {/* Compensation Table */}
              <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 text-[11px] font-bold uppercase text-white">
                    <tr>
                      <th className="px-4 py-2">Compensation Component</th>
                      <th className="px-4 py-2 text-right">Monthly (INR)</th>
                      <th className="px-4 py-2 text-right">Annual (INR)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    <tr>
                      <td className="px-4 py-1.5 font-semibold text-slate-800 dark:text-slate-200">
                        Basic Salary (50% of Fixed CTC)
                      </td>
                      <td className="px-4 py-1.5 text-right">{formatCurrency(monthlyBasic)}</td>
                      <td className="px-4 py-1.5 text-right font-bold text-slate-900 dark:text-white">
                        {formatCurrency(offer.basicSalary)}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-1.5 font-semibold text-slate-800 dark:text-slate-200">
                        House Rent Allowance (HRA - 25% of Fixed CTC)
                      </td>
                      <td className="px-4 py-1.5 text-right">{formatCurrency(monthlyHra)}</td>
                      <td className="px-4 py-1.5 text-right font-bold text-slate-900 dark:text-white">
                        {formatCurrency(offer.hra)}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-1.5 font-semibold text-slate-800 dark:text-slate-200">
                        Special & Flexible Executive Allowance
                      </td>
                      <td className="px-4 py-1.5 text-right">{formatCurrency(monthlyAllowances)}</td>
                      <td className="px-4 py-1.5 text-right font-bold text-slate-900 dark:text-white">
                        {formatCurrency(offer.allowances)}
                      </td>
                    </tr>
                    <tr className="bg-indigo-50/70 font-black text-indigo-950 dark:bg-indigo-950/40 dark:text-indigo-200">
                      <td className="px-4 py-2 uppercase tracking-wider">Gross Fixed Compensation (A)</td>
                      <td className="px-4 py-2 text-right font-extrabold">{formatCurrency(monthlyGross)}</td>
                      <td className="px-4 py-2 text-right font-black text-indigo-600 dark:text-indigo-400">
                        {formatCurrency(offer.ctc)}
                      </td>
                    </tr>

                    {/* Deductions */}
                    <tr>
                      <td className="px-4 py-1.5 text-slate-500">Employee Provident Fund (PF - 12% of Basic)</td>
                      <td className="px-4 py-1.5 text-right text-rose-600">-{formatCurrency(monthlyPf)}</td>
                      <td className="px-4 py-1.5 text-right text-rose-600">-{formatCurrency(monthlyPf * 12)}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-1.5 text-slate-500">Professional Tax (PT - State Mandate)</td>
                      <td className="px-4 py-1.5 text-right text-rose-600">-{formatCurrency(monthlyPt)}</td>
                      <td className="px-4 py-1.5 text-right text-rose-600">-{formatCurrency(monthlyPt * 12)}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-1.5 text-slate-500">Estimated Income Tax Deduction at Source (TDS)</td>
                      <td className="px-4 py-1.5 text-right text-rose-600">-{formatCurrency(monthlyTax)}</td>
                      <td className="px-4 py-1.5 text-right text-rose-600">-{formatCurrency(monthlyTax * 12)}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-1.5 text-slate-500">Corporate Comprehensive Medical & Accident Cover</td>
                      <td className="px-4 py-1.5 text-right text-rose-600">-{formatCurrency(monthlyInsurance)}</td>
                      <td className="px-4 py-1.5 text-right text-rose-600">-{formatCurrency(monthlyInsurance * 12)}</td>
                    </tr>
                    <tr className="bg-rose-50/60 font-bold text-rose-900 dark:bg-rose-950/20 dark:text-rose-300">
                      <td className="px-4 py-1.5 uppercase tracking-wider">Total Monthly Deductions (B)</td>
                      <td className="px-4 py-1.5 text-right">-{formatCurrency(totalMonthlyDeductions)}</td>
                      <td className="px-4 py-1.5 text-right">-{formatCurrency(totalMonthlyDeductions * 12)}</td>
                    </tr>

                    {/* Net in Hand */}
                    <tr className="bg-emerald-50 font-black text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                      <td className="px-4 py-2.5 text-xs uppercase tracking-wider">
                        Estimated Net Take-Home Pay (A - B)
                      </td>
                      <td className="px-4 py-2.5 text-right text-sm font-black text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(netInHand)}
                      </td>
                      <td className="px-4 py-2.5 text-right text-sm font-black text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(netInHand * 12)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Statutory Retiral Card */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">
                  Statutory Retiral & Insurance Benefits (Over & Above Fixed Cash)
                </h4>
                <div className="mt-2 space-y-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                  <p>• <strong>Gratuity Benefit:</strong> Accrued at 4.81% of Basic Salary, payable upon completing 5 continuous years under Gratuity Act 1972.</p>
                  <p>• <strong>Group Term Life Cover:</strong> Comprehensive life insurance equivalent to 3x Annual Fixed CTC sponsored fully by the company.</p>
                  <p>• <strong>Family Floater Medical Cover:</strong> Hospitalization coverage of ₹5,00,000 for self, spouse, and up to 2 dependent children.</p>
                  <p>• <strong>Provident Fund (Employer Match):</strong> 12% matching employer contribution remitted to EPFO portal as per statutory norms.</p>
                </div>
              </div>

              {/* Executive Perquisites Card */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Executive Perquisites & Professional Allowances
                </h4>
                <div className="mt-2 space-y-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                  <p>• <strong>Broadband & Tech Connectivity Allowance:</strong> Monthly reimbursement up to ₹2,500 towards high-speed internet.</p>
                  <p>• <strong>Continuous Learning & Certifications:</strong> Annual grant of ₹50,000 for approved engineering certifications and courses.</p>
                  <p>• <strong>Annual Executive Health Checkup:</strong> Complimentary annual preventive health screening at partner hospital networks.</p>
                  <p>• <strong>Business Conveyance & Travel:</strong> Full reimbursement of approved corporate travel and lodging as per Level-A policy.</p>
                </div>
              </div>

              {/* Payroll Schedule Card (Fills Page 2) */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-800/40 text-[10px] text-slate-500">
                <p className="font-bold text-slate-700 dark:text-slate-300">Payroll Disbursement & Tax Withholding Schedule:</p>
                <p className="mt-0.5">• Monthly salary is credited directly to designated bank accounts on the last working day of each calendar month.</p>
                <p>• Form 12BB investment proofs must be submitted via Dynamite HRMS by January 15th annually. Form 16 issued before May 31st.</p>
              </div>
            </div>

            <RunningFooter pageNum={2} />
          </div>

          {/* ========================================================
              PAGE 3: ANNEXURE B - RULES & REGULATIONS
             ======================================================== */}
          <div className="offer-page relative flex min-h-[1050px] flex-col rounded-2xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900 print:min-h-screen print:border-none print:shadow-none print:break-after-page">
            <Watermark />
            <RunningHeader pageNum={3} title="Annexure B • Company Rules, Regulations & Code of Conduct" />

            <div className="relative z-10 flex-1 p-6 text-xs sm:p-7 space-y-3">
              <div className="flex items-center gap-2 border-b border-indigo-600 pb-1.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                  B
                </span>
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
                  Annexure B: Company Rules, Regulations & Code of Conduct
                </h3>
              </div>

              <div className="space-y-2.5 text-slate-700 dark:text-slate-300">
                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-800/30">
                  <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    1. Working Hours, Schedule & Hybrid Work Policy
                  </h4>
                  <p className="mt-0.5 leading-relaxed">
                    The official working week comprises Monday through Friday, 09:30 AM to 06:30 PM Indian
                    Standard Time (IST), comprising a 45-hour work week commitment. Core collaboration hours are 10:30 AM to
                    05:00 PM IST. Employees participating in hybrid arrangements must strictly report to their designated
                    office on agreed days and maintain high-speed broadband availability while remote.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-800/30">
                  <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    2. Attendance & Biometric / HRMS Portal Punch-In Protocols
                  </h4>
                  <p className="mt-0.5 leading-relaxed">
                    Employees are required to mark attendance daily via on-site biometric terminals or the Wear
                    Dynamite HRMS mobile/web portal. Regularization of missed punches must be completed within 48 hours. Unexcused
                    absence for three (3) consecutive working days without written notification shall be treated as job abandonment.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-800/30">
                  <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    3. Professional Ethics, Integrity & Anti-Bribery
                  </h4>
                  <p className="mt-0.5 leading-relaxed">
                    Employees must conduct themselves with absolute integrity, truthfulness, and decorum.
                    Soliciting or accepting gifts, kickbacks, or favors from vendors, partners, or candidates is
                    strictly prohibited. Any violation causing reputational or financial harm will lead to
                    immediate summary dismissal and potential civil or criminal proceedings.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-800/30">
                  <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    4. Equal Employment Opportunity & POSH Compliance
                  </h4>
                  <p className="mt-0.5 leading-relaxed">
                    Wear Dynamite maintains a zero-tolerance policy against any form of discrimination or
                    workplace harassment based on gender, race, religion, sexual orientation, age, or disability.
                    In accordance with the Prevention of Sexual Harassment (POSH) Act, 2013, an active Internal
                    Complaints Committee (ICC) investigates grievances with complete confidentiality.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-800/30">
                  <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    5. Company Assets, Device Security & Clean Desk Policy
                  </h4>
                  <p className="mt-0.5 leading-relaxed">
                    All hardware, laptops, monitors, software licenses, security tokens, and corporate email
                    accounts provided by the company remain company property. Employees must protect access
                    credentials, adhere to multi-factor authentication, install only approved software, and maintain
                    clean desk and screen locking policies to prevent unauthorized data exposure.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-800/30">
                  <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    6. Information Security, Password Hygiene & ISO 27001 Protocol
                  </h4>
                  <p className="mt-0.5 leading-relaxed">
                    Employees must strictly uphold ISO 27001 security protocols. Multi-Factor Authentication (MFA) must never be bypassed.
                    Passwords must never be shared or written down. In compliance with clean desk standards, confidential hardcopy
                    documents must be shredded or secured in locked storage cabinets at the end of each day.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-800/30">
                  <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    7. Substance-Free Workplace & Disciplinary Governance
                  </h4>
                  <p className="mt-0.5 leading-relaxed">
                    The company strictly prohibits the possession or consumption of alcohol, narcotics, or prohibited substances on corporate
                    premises or during company-sponsored functions. Any violation triggers immediate suspension pending domestic inquiry.
                  </p>
                </div>
              </div>
            </div>

            <RunningFooter pageNum={3} />
          </div>

          {/* ========================================================
              PAGE 4: ANNEXURE C - LEAVE POLICY & CORPORATE POLICIES
             ======================================================== */}
          <div className="offer-page relative flex min-h-[1050px] flex-col rounded-2xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900 print:min-h-screen print:border-none print:shadow-none print:break-after-page">
            <Watermark />
            <RunningHeader pageNum={4} title="Annexure C • Leave Policy & Corporate Statutory Policies" />

            <div className="relative z-10 flex-1 p-6 text-xs sm:p-7 space-y-3.5">
              <div className="flex items-center gap-2 border-b border-indigo-600 pb-1.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                  C
                </span>
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
                  Annexure C: Comprehensive Leave Policy & Key Corporate Policies
                </h3>
              </div>

              {/* Leave Policy Table */}
              <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 text-[11px] font-bold uppercase text-white">
                    <tr>
                      <th className="px-4 py-2">Leave Category</th>
                      <th className="px-4 py-2 text-center">Entitlement</th>
                      <th className="px-4 py-2">Policy Terms & Carry-Forward</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    <tr>
                      <td className="px-4 py-1.5 font-semibold text-slate-900 dark:text-white">
                        Privilege / Earned Leave (PL)
                      </td>
                      <td className="px-4 py-1.5 text-center font-bold text-indigo-600">18 Days / Year</td>
                      <td className="px-4 py-1.5 text-slate-500">
                        Accrues at 1.5 days/month; maximum 15 days carry-forward; encashable at separation.
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-1.5 font-semibold text-slate-900 dark:text-white">
                        Casual Leave (CL)
                      </td>
                      <td className="px-4 py-1.5 text-center font-bold text-indigo-600">12 Days / Year</td>
                      <td className="px-4 py-1.5 text-slate-500">
                        For urgent personal contingencies; max 3 consecutive days; lapses on Dec 31st.
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-1.5 font-semibold text-slate-900 dark:text-white">
                        Sick / Medical Leave (SL)
                      </td>
                      <td className="px-4 py-1.5 text-center font-bold text-indigo-600">12 Days / Year</td>
                      <td className="px-4 py-1.5 text-slate-500">
                        Medical certificate from a registered practitioner required for &gt;2 consecutive days.
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-1.5 font-semibold text-slate-900 dark:text-white">
                        Mandatory Festive Holidays
                      </td>
                      <td className="px-4 py-1.5 text-center font-bold text-indigo-600">10 Days / Year</td>
                      <td className="px-4 py-1.5 text-slate-500">
                        Gazetted national and state festival holidays declared in corporate calendar.
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-1.5 font-semibold text-slate-900 dark:text-white">
                        Maternity Benefit Leave
                      </td>
                      <td className="px-4 py-1.5 text-center font-bold text-emerald-600">26 Weeks Paid</td>
                      <td className="px-4 py-1.5 text-slate-500">
                        Applicable for eligible female employees as per Maternity Benefit Act, 1961.
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-1.5 font-semibold text-slate-900 dark:text-white">
                        Paternity Leave
                      </td>
                      <td className="px-4 py-1.5 text-center font-bold text-indigo-600">10 Days Paid</td>
                      <td className="px-4 py-1.5 text-slate-500">
                        Can be availed within six (6) months of child birth; 100% pay protected.
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-1.5 font-semibold text-slate-900 dark:text-white">
                        Compassionate Bereavement
                      </td>
                      <td className="px-4 py-1.5 text-center font-bold text-indigo-600">5 Days Paid</td>
                      <td className="px-4 py-1.5 text-slate-500">
                        Applicable for immediate family bereavement with line manager notice.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Corporate Legal Policies */}
              <div className="space-y-2 text-slate-700 dark:text-slate-300">
                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 dark:border-slate-800 dark:bg-slate-800/30">
                  <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    1. Leave Application & Approval Workflow
                  </h4>
                  <p className="mt-0.5 leading-relaxed">
                    Planned leaves must be submitted via Dynamite HRMS at least 7 days in advance. Emergency leaves must be regularized within 48 hours of resumption.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 dark:border-slate-800 dark:bg-slate-800/30">
                  <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    2. Non-Disclosure & Proprietary Information Protection (NDA)
                  </h4>
                  <p className="mt-0.5 leading-relaxed">
                    You agree that during and after employment, you shall strictly maintain the confidentiality of all trade secrets, source codes, customer databases, architectures, and financial plans.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 dark:border-slate-800 dark:bg-slate-800/30">
                  <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    3. Intellectual Property (IP) Inventions Assignment
                  </h4>
                  <p className="mt-0.5 leading-relaxed">
                    All software programs, algorithms, documentation, designs, and patentable assets created by you during employment shall vest solely in Wear Dynamite Technologies as work-made-for-hire.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 dark:border-slate-800 dark:bg-slate-800/30">
                  <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    4. Exclusivity & Anti-Moonlighting Prohibition
                  </h4>
                  <p className="mt-0.5 leading-relaxed">
                    Your appointment is whole-time and exclusive. You shall not engage in secondary employment, consulting, freelancing, or competitive business without written Board sanction.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 dark:border-slate-800 dark:bg-slate-800/30">
                  <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    5. Non-Solicitation & Restrictive Covenants
                  </h4>
                  <p className="mt-0.5 leading-relaxed">
                    For twelve (12) months following separation, you shall not solicit, recruit, or attempt to hire any company employee or divert any client or partner of Wear Dynamite.
                  </p>
                </div>
              </div>
            </div>

            <RunningFooter pageNum={4} />
          </div>

          {/* ========================================================
              PAGE 5: ANNEXURE D - SEPARATION & DUAL SIGNATURES
             ======================================================== */}
          <div className="offer-page relative flex min-h-[1050px] flex-col rounded-2xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900 print:min-h-screen print:border-none print:shadow-none print:break-after-page">
            <Watermark />
            <RunningHeader pageNum={5} title="Annexure D • Separation, Document Checklist & Acceptance" />

            <div className="relative z-10 flex-1 p-6 text-xs sm:p-7 space-y-3.5">
              <div className="flex items-center gap-2 border-b border-indigo-600 pb-1.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                  D
                </span>
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
                  Annexure D: Separation, Onboarding Formalities & Acceptance Undertaking
                </h3>
              </div>

              <div className="space-y-2.5 text-slate-700 dark:text-slate-300">
                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-800/30">
                  <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    1. Notice Period & Separation Protocols
                  </h4>
                  <p className="mt-0.5 leading-relaxed">
                    During probation ({probationMonths} months), either party may terminate this agreement by providing thirty (30) days written notice.
                    After confirmation, the notice period shall be <strong>{noticeDays} days</strong>. Payment in lieu of notice is at company discretion.
                    Summary dismissal applies for gross misconduct, fraud, or integrity breach.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-800/30">
                  <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    2. Exit Clearance, Asset Handover & FNF Settlement
                  </h4>
                  <p className="mt-0.5 leading-relaxed">
                    Upon separation, the employee must return all company laptops, security tokens, source code repositories, and badges.
                    Full and Final Settlement (FNF) and issuance of the Relieving & Experience Letter proceed upon departmental clearance within 30 days.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-800/30">
                  <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    3. Pre-Joining Mandatory Document Verification Checklist
                  </h4>
                  <p className="mt-0.5 leading-relaxed">
                    On or before Day 1, you must present self-attested photocopies of: (a) PAN Card & Aadhaar Card, (b) Degree certificates & transcripts,
                    (c) Relieving letter & experience certificate from previous employer, (d) Last 3 months payslips, (e) Bank passbook/cancelled cheque,
                    and (f) 4 passport photographs.
                  </p>
                </div>
              </div>

              {/* Offer Validity Card */}
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 text-indigo-950 dark:border-indigo-900/60 dark:bg-indigo-950/30 dark:text-indigo-200">
                <p className="font-extrabold uppercase tracking-wider text-[11px]">
                  Offer Validity Deadline: {formatDate(offer.validUntil)}
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed">
                  Please review this 5-page appointment dossier and return a signed duplicate copy to HR on or before{" "}
                  <strong>{formatDate(offer.validUntil)}</strong>, failing which this offer of employment shall automatically lapse.
                </p>
              </div>

              {/* Dual Signatures */}
              <div className="grid gap-5 sm:grid-cols-2 pt-2">
                {/* Company Signatory */}
                <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    For {companyName}
                  </p>
                  <div className="mt-10 border-b border-dashed border-slate-400" />
                  <p className="mt-2 text-xs font-bold text-slate-900 dark:text-white">
                    Authorized Corporate Signatory
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Head of People & Culture • Bangalore Corporate HQ
                  </p>
                </div>

                {/* Candidate Acceptance */}
                <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Candidate Acceptance Undertaking
                  </p>
                  <p className="mt-0.5 text-[10px] italic text-slate-500">
                    &quot;I accept the position of {offer.designation} and agree to all 5-page terms.&quot;
                  </p>
                  <div className="mt-6 border-b border-dashed border-slate-400" />
                  <p className="mt-2 text-xs font-bold text-slate-900 dark:text-white">
                    {offer.candidateName}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Candidate Signature & Date: ____________________
                  </p>
                </div>
              </div>
            </div>

            <RunningFooter pageNum={5} />
          </div>

        </div>
      </div>
    </div>
  );
}
