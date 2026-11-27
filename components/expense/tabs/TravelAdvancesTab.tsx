"use client";

import React, { useState } from "react";
import {
  Plane,
  Plus,
  Search,
  IndianRupee,
  Clock,
  CheckCircle2,
  Calendar,
  MapPin,
  Check,
  Send,
  Building,
  Info,
} from "lucide-react";
import { TravelAdvance } from "@/types/expense";
import { formatCurrency } from "@/lib/utils";
import { UserAvatar } from "@/components/common/UserAvatar";
import toast from "react-hot-toast";

interface TravelAdvancesTabProps {
  advances: TravelAdvance[];
  onRequestAdvance: () => void;
  onApproveAdvance: (id: string) => void;
  onDisburseAdvance: (id: string) => void;
  canReview?: boolean;
}

const PER_DIEM_TIERS = [
  {
    tier: "Tier 1: Metro Cities",
    cities: "Mumbai, Delhi NCR, Bengaluru",
    lodging: "₹6,500 / night",
    meals: "₹1,500 / day",
    transit: "₹1,000 / day",
  },
  {
    tier: "Tier 2: Key Business Hubs",
    cities: "Hyderabad, Pune, Chennai, Kolkata",
    lodging: "₹4,500 / night",
    meals: "₹1,200 / day",
    transit: "₹800 / day",
  },
  {
    tier: "Tier 3: Regional Cities",
    cities: "Chandigarh, Jaipur, Kochi, Ahmedabad",
    lodging: "₹3,000 / night",
    meals: "₹900 / day",
    transit: "₹600 / day",
  },
  {
    tier: "International Travel",
    cities: "Singapore, UAE, UK, US, Global",
    lodging: "Corporate Flight / Hotel booking",
    meals: "$75 USD / day allowance",
    transit: "Airport cabs & metro actuals",
  },
];

export function TravelAdvancesTab({
  advances,
  onRequestAdvance,
  onApproveAdvance,
  onDisburseAdvance,
  canReview = true,
}: TravelAdvancesTabProps) {
  const [search, setSearch] = useState("");

  const filtered = advances.filter((adv) => {
    const matchesSearch =
      search.trim() === "" ||
      adv.employeeName.toLowerCase().includes(search.toLowerCase()) ||
      adv.destination.toLowerCase().includes(search.toLowerCase()) ||
      adv.advanceNumber.toLowerCase().includes(search.toLowerCase()) ||
      adv.purpose.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  const totalAdvanceDisbursed = advances
    .filter((a) => a.status === "disbursed" || a.status === "reconciled")
    .reduce((sum, a) => sum + (a.approvedAmount || a.totalRequested), 0);

  const pendingRequests = advances.filter((a) => a.status === "pending");

  return (
    <div className="space-y-5">
      {/* Top Banner & KPI */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Advances Disbursed
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
              <Plane size={16} />
            </div>
          </div>
          <p className="mt-2 text-2xl font-black font-mono text-slate-900 dark:text-white">
            {formatCurrency(totalAdvanceDisbursed)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Pre-trip travel imprests</p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Pending Authorization
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400">
              <Clock size={16} />
            </div>
          </div>
          <p className="mt-2 text-2xl font-black font-mono text-amber-600 dark:text-amber-400">
            {pendingRequests.length}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Awaiting finance approval</p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Quick Travel Requisition
            </span>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Apply for advance funds 3 business days prior to trip departure
            </p>
          </div>
          <button
            type="button"
            onClick={onRequestAdvance}
            className="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-700 transition active:scale-95"
          >
            <Plus size={15} />
            <span>Request Travel Advance</span>
          </button>
        </div>
      </div>

      {/* Per-Diem Allowance Standard Matrix Reference */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
            <Info size={15} className="text-indigo-600" />
            <span>Corporate Travel Per-Diem & Accommodation Standards</span>
          </div>
          <span className="text-[10px] text-slate-400">FY 2026-27 Policy Guidelines</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 dark:divide-slate-800">
          {PER_DIEM_TIERS.map((tier) => (
            <div key={tier.tier} className="p-3.5 text-xs space-y-1.5">
              <span className="font-bold text-slate-800 dark:text-slate-200 text-[11px] block">
                {tier.tier}
              </span>
              <p className="text-[10px] text-slate-400">{tier.cities}</p>
              <div className="pt-1 text-[11px] space-y-1 text-slate-600 dark:text-slate-300">
                <p>🏨 Hotel: <span className="font-semibold">{tier.lodging}</span></p>
                <p>🍽️ Meals: <span className="font-semibold">{tier.meals}</span></p>
                <p>🚕 Transit: <span className="font-semibold">{tier.transit}</span></p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Travel Advances Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 p-3 dark:border-slate-800">
          <div className="relative flex-1 max-w-sm">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search advances by employee, destination, or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-200">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Advance ID</th>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Destination & Dates</th>
                <th className="px-4 py-3">Breakdown</th>
                <th className="px-4 py-3 text-right">Total Advance</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                    No travel advance requisitions found
                  </td>
                </tr>
              ) : (
                filtered.map((adv) => (
                  <tr
                    key={adv.id}
                    className="group transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3">
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {adv.advanceNumber || adv.id}
                      </span>
                      <p className="text-[10px] text-slate-400">{adv.createdAt}</p>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <UserAvatar name={adv.employeeName} size="sm" shape="circle" />
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">
                            {adv.employeeName}
                          </p>
                          <span className="text-[10px] text-slate-400">{adv.department}</span>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200">
                        <MapPin size={12} className="text-indigo-600" />
                        <span>{adv.destination}</span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {adv.departureDate} → {adv.returnDate}
                      </p>
                    </td>

                    <td className="px-4 py-3 text-[11px] text-slate-500 dark:text-slate-400">
                      <span>Hotel: ₹{adv.estimatedLodging.toLocaleString("en-IN")} • Meals: ₹{adv.estimatedMeals.toLocaleString("en-IN")}</span>
                    </td>

                    <td className="px-4 py-3 text-right">
                      <span className="font-mono font-extrabold text-slate-900 dark:text-white">
                        {formatCurrency(adv.totalRequested)}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                          adv.status === "approved"
                            ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400"
                            : adv.status === "disbursed"
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                            : adv.status === "reconciled"
                            ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400"
                            : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400"
                        }`}
                      >
                        {adv.status}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {canReview && adv.status === "pending" && (
                          <button
                            type="button"
                            onClick={() => {
                              onApproveAdvance(adv.id);
                              toast.success(`Advance ${adv.advanceNumber} approved!`);
                            }}
                            className="flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-indigo-700 transition"
                          >
                            <Check size={12} />
                            <span>Approve</span>
                          </button>
                        )}

                        {canReview && adv.status === "approved" && (
                          <button
                            type="button"
                            onClick={() => {
                              onDisburseAdvance(adv.id);
                              toast.success(`Advance funds disbursed to employee account!`);
                            }}
                            className="flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700 transition"
                          >
                            <Send size={12} />
                            <span>Disburse</span>
                          </button>
                        )}

                        {adv.status === "disbursed" && (
                          <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                            Disbursed {adv.disbursedDate}
                          </span>
                        )}

                        {adv.status === "reconciled" && (
                          <span className="text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                            Trip Reconciled
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
