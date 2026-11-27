"use client";

import React, { useState } from "react";
import {
  FileText,
  Download,
  IndianRupee,
  Calendar,
  Building2,
  CheckCircle2,
  UserCheck,
  Plus,
  Search,
  ExternalLink,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Candidate } from "@/types/recruitment";
import { OfferLetterItem } from "@/types/offer";
import { generateOfferLetterPdf } from "@/lib/pdf/generateOfferLetterPdf";
import { companyService } from "@/services/company.service";
import toast from "react-hot-toast";

interface OfferLettersTabProps {
  candidates: Candidate[];
  onOpenCreateOfferModal: (candidate: Candidate) => void;
  canManageOffers?: boolean;
}

export function OfferLettersTab({
  candidates,
  onOpenCreateOfferModal,
  canManageOffers = true,
}: OfferLettersTabProps) {
  const [search, setSearch] = useState("");
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // Candidates who have offer details or are in offered / hired stages
  const offerCandidates = candidates.filter(
    (c) => c.offerDetails !== undefined || c.stage === "offered" || c.stage === "hired"
  );

  const filteredCandidates = offerCandidates.filter((c) => {
    return (
      search.trim() === "" ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.appliedJobTitle.toLowerCase().includes(search.toLowerCase()) ||
      (c.offerDetails?.offerNumber && c.offerDetails.offerNumber.toLowerCase().includes(search.toLowerCase()))
    );
  });

  const handleDownloadPdf = (candidate: Candidate) => {
    try {
      setDownloadingId(candidate.id);
      const company = companyService.getCurrentCompanySync();

      const ctc = candidate.offerDetails?.ctc || 2400000;
      const basicSalary = candidate.offerDetails?.basicSalary || Math.round(ctc * 0.4);
      const hra = candidate.offerDetails?.hra || Math.round(basicSalary * 0.5);
      const allowances = candidate.offerDetails?.allowances || Math.max(0, ctc - basicSalary - hra);
      const offerNumber = candidate.offerDetails?.offerNumber || `OFF-${candidate.id}`;

      const offerItem: OfferLetterItem = {
        id: offerNumber,
        offerNumber,
        candidateName: candidate.name,
        candidateEmail: candidate.email || "candidate@example.com",
        candidatePhone: candidate.phone || "+91 90000 00000",
        designation: candidate.appliedJobTitle,
        departmentId: "DEP-ENG",
        departmentName: candidate.department,
        employmentType: "full_time",
        ctc,
        basicSalary,
        hra,
        allowances,
        pfDeduction: Math.round((basicSalary / 12) * 0.12),
        taxDeduction: Math.round((ctc * 0.05) / 12),
        joiningDate: candidate.offerDetails?.joiningDate || new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
        validUntil: new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0],
        status: candidate.stage === "hired" ? "accepted" : "sent",
        companyId: "COMP-001",
        companyName: company?.companyName || "Wear Dynamite Technologies Private Limited",
        officeAddress: company?.address || "Prestige Tech Park IV, Outer Ring Road, Bangalore 560103",
        reportingManager: "Director of Engineering",
        workLocation: "Bangalore Corporate Campus (Hybrid / Onsite)",
        probationPeriodMonths: 3,
        noticePeriodDays: 60,
      };

      const doc = generateOfferLetterPdf(offerItem);
      const cleanFileName = `${candidate.name.replace(/[^a-zA-Z0-9]/g, "_")}_Official_Offer_Letter.pdf`;
      doc.save(cleanFileName);

      toast.success(`Official 5-Page Vector PDF Offer Letter downloaded for ${candidate.name}!`);
    } catch (err) {
      console.error(err);
      toast.error("Failed to compile offer letter PDF.");
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Search & Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search size={14} className="absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search candidate or offer number..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
            <ShieldCheck size={14} className="text-amber-500" />
            5-Page Legal Contract Standard
          </span>
        </div>
      </div>

      {/* Offers Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400">
                <th className="px-5 py-3.5">Candidate & Role</th>
                <th className="px-5 py-3.5">Offer Number</th>
                <th className="px-5 py-3.5">Annual CTC</th>
                <th className="px-5 py-3.5">Joining Date</th>
                <th className="px-5 py-3.5">Offer Status</th>
                <th className="px-5 py-3.5 text-right">Official Vector PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs dark:divide-slate-800">
              {filteredCandidates.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-400">
                    <FileText size={28} className="mx-auto mb-2 text-slate-300 dark:text-slate-700" />
                    <p className="font-semibold text-slate-700 dark:text-slate-300">No Offer Letters Issued Yet</p>
                    <p className="text-xs text-slate-400 mt-0.5">Move shortlisted candidates to &ldquo;Offer Extended&rdquo; to structure compensation.</p>
                  </td>
                </tr>
              ) : (
                filteredCandidates.map((cand) => {
                  const details = cand.offerDetails || {
                    ctc: 2400000,
                    basicSalary: 960000,
                    hra: 480000,
                    allowances: 960000,
                    joiningDate: "2026-12-15",
                    offerNumber: `OFF-2026-${cand.id.slice(-3)}`,
                  };

                  return (
                    <tr key={cand.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
                      <td className="px-5 py-4">
                        <div className="font-bold text-slate-900 dark:text-white">{cand.name}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {cand.appliedJobTitle} • {cand.department}
                        </div>
                      </td>
                      <td className="px-5 py-4 font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                        {details.offerNumber}
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-bold text-slate-900 dark:text-white">
                          ₹{details.ctc.toLocaleString("en-IN")}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Basic: ₹{details.basicSalary.toLocaleString("en-IN")}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-300 font-medium">
                        {details.joiningDate}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            cand.stage === "hired"
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300"
                              : "bg-amber-50 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300"
                          }`}
                        >
                          {cand.stage === "hired" ? (
                            <>
                              <CheckCircle2 size={11} />
                              Accepted & Onboarded
                            </>
                          ) : (
                            <>
                              <FileText size={11} />
                              Offer Extended
                            </>
                          )}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {canManageOffers && (
                            <button
                              type="button"
                              onClick={() => onOpenCreateOfferModal(cand)}
                              className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              Restructure
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={downloadingId === cand.id}
                            onClick={() => handleDownloadPdf(cand)}
                            className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-amber-600 to-orange-600 px-3 py-1 text-[11px] font-bold text-white shadow-2xs hover:from-amber-500 hover:to-orange-500 transition active:scale-95 cursor-pointer disabled:opacity-50"
                          >
                            <Download size={12} />
                            <span>{downloadingId === cand.id ? "Generating..." : "Download 5-Page PDF"}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
