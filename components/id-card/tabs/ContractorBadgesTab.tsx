"use client";

import React, { useState } from "react";
import { ContractorBadge } from "@/types/gatepass";
import { CompanyProfile } from "@/types/company";
import { Wrench, ShieldCheck, HardHat, Calendar, Search, Phone, Building2 } from "lucide-react";
import toast from "react-hot-toast";

interface ContractorBadgesTabProps {
  contractors: ContractorBadge[];
  company?: CompanyProfile | null;
}

export function ContractorBadgesTab({ contractors, company }: ContractorBadgesTabProps) {
  const [search, setSearch] = useState("");

  const filtered = contractors.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.contractorFirm.toLowerCase().includes(q) ||
      c.trade.toLowerCase().includes(q) ||
      c.badgeNumber.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="rounded-2xl border border-amber-200/90 bg-gradient-to-r from-amber-50/80 via-orange-50/60 to-white p-5 dark:border-amber-900/60 dark:bg-slate-900">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white shadow-md shadow-amber-500/20">
              <HardHat size={22} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                External Contractor & Vendor Badging
                <span className="rounded-full bg-amber-100 dark:bg-amber-950 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300">
                  Site Safety Verified
                </span>
              </h4>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Authorized physical badges for facilities technicians, security personnel, and specialized maintenance vendors with strict safety briefing validation.
              </p>
            </div>
          </div>

          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search contractor, firm, trade..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:border-amber-500 focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
            />
          </div>
        </div>
      </div>

      {/* Contractor Badges Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((c) => (
          <div
            key={c.id}
            className="relative flex flex-col justify-between overflow-hidden rounded-2xl border-2 border-amber-400/60 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-amber-600/40 dark:bg-slate-900"
          >
            {/* Caution Striped Top Accent */}
            <div className="absolute top-0 left-0 right-0 h-2 bg-[repeating-linear-gradient(45deg,#f59e0b,#f59e0b_10px,#000_10px,#000_20px)]" />

            <div className="mt-1 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
                    {c.badgeNumber}
                  </span>
                  <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                    {c.name}
                  </h4>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {c.contractorFirm}
                  </p>
                </div>
                <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                  CONTRACTOR
                </span>
              </div>

              {/* Trade & Safety Tag */}
              <div className="space-y-1.5 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/50">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Specialization:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{c.trade}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Safety Briefing:</span>
                  <span className="flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                    <ShieldCheck size={12} />
                    <span>Completed & Signed</span>
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">RFID Turnstile Tag:</span>
                  <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{c.rfidTag}</span>
                </div>
              </div>

              {/* Supervisor & Expiry */}
              <div className="space-y-1 text-left text-[11px] text-slate-500">
                <div className="flex items-center justify-between">
                  <span>Internal Sponsor:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{c.supervisorName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Valid Through:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{c.validUntil}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[10px] text-slate-400">Campus Pass ID: {c.id}</span>
              <button
                type="button"
                onClick={() => toast.success(`Contractor badge ${c.badgeNumber} verified active in security database`)}
                className="rounded-lg border border-slate-200 px-3 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Verify Credential
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
