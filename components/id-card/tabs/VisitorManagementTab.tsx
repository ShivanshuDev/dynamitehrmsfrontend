"use client";

import React, { useState, useMemo } from "react";
import { VisitorPass, VisitorStatus } from "@/types/gatepass";
import { CompanyProfile } from "@/types/company";
import { gatePassService } from "@/services/gatepass.service";
import { generateVisitorBadgePdf } from "@/lib/pdf/generateVisitorBadgePdf";
import { useAuth } from "@/providers/AuthProvider";
import { isSuperAdmin, hasSubFeatureAccess } from "@/lib/permissions";
import {
  UserCheck,
  Plus,
  Download,
  Wifi,
  Search,
  Users,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Printer,
  Sparkles,
  ShieldCheck,
  QrCode,
} from "lucide-react";
import toast from "react-hot-toast";

interface VisitorManagementTabProps {
  visitors: VisitorPass[];
  company?: CompanyProfile | null;
  onRefresh: () => void;
  onOpenRegisterModal: () => void;
  onOpenScanModal: () => void;
}

export function VisitorManagementTab({
  visitors,
  company,
  onRefresh,
  onOpenRegisterModal,
  onOpenScanModal,
}: VisitorManagementTabProps) {
  const { user } = useAuth();
  const canIssue = isSuperAdmin(user) || hasSubFeatureAccess(user, "visitor_pass");

  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"table" | "badges">("badges");

  const metrics = useMemo(() => {
    const total = visitors.length;
    const onCampus = visitors.filter((v) => v.status === "CHECKED_IN").length;
    const preRegistered = visitors.filter((v) => v.status === "PRE_REGISTERED").length;
    const checkedOut = visitors.filter((v) => v.status === "CHECKED_OUT").length;
    return { total, onCampus, preRegistered, checkedOut };
  }, [visitors]);

  const filteredVisitors = useMemo(() => {
    return visitors.filter((v) => {
      if (search.trim()) {
        const q = search.toLowerCase();
        const nameMatch = v.visitorName.toLowerCase().includes(q);
        const compMatch = v.visitorCompany.toLowerCase().includes(q);
        const hostMatch = v.hostEmployeeName.toLowerCase().includes(q);
        const numMatch = v.badgeNumber.toLowerCase().includes(q);
        if (!nameMatch && !compMatch && !hostMatch && !numMatch) return false;
      }
      if (selectedStatus !== "all" && v.status !== selectedStatus) return false;
      return true;
    });
  }, [visitors, search, selectedStatus]);

  const handlePrintBadge = (visitor: VisitorPass) => {
    try {
      const doc = generateVisitorBadgePdf(visitor, company);
      doc.save(`Visitor_Badge_${visitor.badgeNumber}_${visitor.visitorName.replace(/\s+/g, "_")}.pdf`);
      toast.success(`Printed 3x4" badge for ${visitor.visitorName}!`);
    } catch {
      toast.error("Failed to generate visitor badge PDF");
    }
  };

  const handleCheckIn = (id: string) => {
    gatePassService.checkInVisitor(id);
    toast.success("Visitor checked in & on-campus occupancy updated!");
    onRefresh();
  };

  const handleCheckOut = (id: string) => {
    gatePassService.checkOutVisitor(id);
    toast.success("Visitor checked out & credentials returned");
    onRefresh();
  };

  return (
    <div className="space-y-6">
      {/* KPI Metrics */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Live On-Campus</span>
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
              {metrics.onCampus}
            </span>
            <span className="text-xs text-slate-400">Guests Inside</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Pre-Registered</span>
            <Calendar size={18} className="text-indigo-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              {metrics.preRegistered}
            </span>
            <span className="text-xs text-slate-400">Awaiting Arrival</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Departed Today</span>
            <CheckCircle2 size={18} className="text-slate-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-700 dark:text-slate-300">
              {metrics.checkedOut}
            </span>
            <span className="text-xs text-slate-400">Checked Out</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Visits</span>
            <Users size={18} className="text-purple-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              {metrics.total}
            </span>
            <span className="text-xs text-slate-400">Logged This Month</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search visitor, company, host, badge #..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
            />
          </div>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">All Statuses</option>
            <option value="CHECKED_IN">Live On-Campus</option>
            <option value="PRE_REGISTERED">Pre-Registered</option>
            <option value="CHECKED_OUT">Checked Out</option>
          </select>

          {/* View Mode Toggle */}
          <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setViewMode("badges")}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                viewMode === "badges"
                  ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-400"
                  : "text-slate-500 hover:text-slate-900 dark:text-slate-400"
              }`}
            >
              Badge Cards
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                viewMode === "table"
                  ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-400"
                  : "text-slate-500 hover:text-slate-900 dark:text-slate-400"
              }`}
            >
              Reception Log
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenScanModal}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-900/60 dark:bg-indigo-950 dark:text-indigo-300"
          >
            <QrCode size={14} />
            <span>Guardhouse Scanner</span>
          </button>

          {canIssue && (
            <button
              type="button"
              onClick={onOpenRegisterModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-purple-600/30 transition hover:from-purple-700 hover:to-indigo-700"
            >
              <Plus size={14} />
              <span>Register / Issue Visitor Badge</span>
            </button>
          )}
        </div>
      </div>

      {/* Visual Badge Cards View */}
      {viewMode === "badges" ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredVisitors.map((v) => {
            const isVip = v.passType === "VIP_ACCESS";
            const isInterview = v.passType === "INTERVIEWEE";
            return (
              <div
                key={v.id}
                className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                {/* Lanyard Top Header */}
                <div className={`p-4 text-white text-center ${
                  isVip
                    ? "bg-gradient-to-r from-purple-700 to-indigo-700"
                    : isInterview
                    ? "bg-gradient-to-r from-emerald-600 to-teal-700"
                    : "bg-gradient-to-r from-sky-600 to-indigo-600"
                }`}>
                  <div className="flex items-center justify-between text-[10px] font-bold opacity-80 uppercase tracking-widest">
                    <span>{company?.companyName || "Dynamite"}</span>
                    <span>{v.badgeNumber}</span>
                  </div>
                  <h3 className="mt-1 text-sm font-black tracking-wide uppercase">
                    {isVip ? "★ VIP GUEST ★" : isInterview ? "INTERVIEWEE" : v.passType.replace(/_/g, " ")}
                  </h3>
                </div>

                {/* Badge Core Body */}
                <div className="p-4 space-y-3 text-center">
                  <div>
                    <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                      {v.visitorName}
                    </h4>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {v.visitorCompany}
                    </p>
                  </div>

                  {/* Host Box */}
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-2.5 text-left text-xs dark:border-slate-800 dark:bg-slate-800/60">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Host Sponsor
                    </span>
                    <p className="font-bold text-slate-800 dark:text-slate-200">{v.hostEmployeeName}</p>
                    <p className="text-[10px] text-slate-500">{v.hostDepartment}</p>
                  </div>

                  {/* Zone & Wi-Fi */}
                  <div className="space-y-1 text-left text-[11px]">
                    <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                      <span className="font-semibold text-slate-400">Access Zone:</span>
                      <span className="font-bold text-indigo-600 dark:text-indigo-400 line-clamp-1 max-w-[150px]">
                        {v.assignedZone}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                      <span className="font-semibold text-slate-400">Guest Wi-Fi:</span>
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {v.wifiToken}
                      </span>
                    </div>
                  </div>

                  {/* Status Indicator */}
                  <div className="pt-2">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-extrabold uppercase ${
                      v.status === "CHECKED_IN"
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                        : v.status === "PRE_REGISTERED"
                        ? "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    }`}>
                      {v.status === "CHECKED_IN" && (
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      )}
                      {v.status === "CHECKED_IN" ? "On-Campus" : v.status.replace(/_/g, " ")}
                    </span>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="border-t border-slate-100 p-3 bg-slate-50/50 flex items-center justify-between dark:border-slate-800 dark:bg-slate-900/60">
                  <button
                    type="button"
                    onClick={() => handlePrintBadge(v)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <Printer size={13} />
                    <span>Print 3x4&quot;</span>
                  </button>

                  {v.status === "PRE_REGISTERED" && (
                    <button
                      type="button"
                      onClick={() => handleCheckIn(v.id)}
                      className="rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                    >
                      Check In
                    </button>
                  )}

                  {v.status === "CHECKED_IN" && (
                    <button
                      type="button"
                      onClick={() => handleCheckOut(v.id)}
                      className="rounded-lg border border-slate-300 px-3 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                    >
                      Check Out
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Reception Table View */
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Badge #</th>
                  <th className="px-4 py-3.5">Visitor & Company</th>
                  <th className="px-4 py-3.5">Host Sponsor</th>
                  <th className="px-4 py-3.5">Purpose & Zone</th>
                  <th className="px-4 py-3.5">Wi-Fi Token</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredVisitors.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3.5 font-mono font-bold text-purple-600 dark:text-purple-400">
                      {v.badgeNumber}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-slate-900 dark:text-white">{v.visitorName}</p>
                      <p className="text-[10px] text-slate-400">{v.visitorCompany} • {v.visitorPhone}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-slate-800 dark:text-slate-200">{v.hostEmployeeName}</p>
                      <p className="text-[10px] text-slate-400">{v.hostDepartment}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="capitalize font-medium text-slate-800 dark:text-slate-200">
                        {v.purpose.replace(/_/g, " ")}
                      </span>
                      <span className="block text-[10px] text-slate-400">{v.assignedZone}</span>
                    </td>
                    <td className="px-4 py-3.5 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {v.wifiToken}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                        v.status === "CHECKED_IN"
                          ? "bg-emerald-100 text-emerald-700"
                          : v.status === "PRE_REGISTERED"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-slate-100 text-slate-700"
                      }`}>
                        {v.status === "CHECKED_IN" ? "On-Campus" : v.status.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handlePrintBadge(v)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
                          title="Print Badge PDF"
                        >
                          <Printer size={14} />
                        </button>
                        {v.status === "PRE_REGISTERED" && (
                          <button
                            type="button"
                            onClick={() => handleCheckIn(v.id)}
                            className="rounded-lg bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100"
                          >
                            Check In
                          </button>
                        )}
                        {v.status === "CHECKED_IN" && (
                          <button
                            type="button"
                            onClick={() => handleCheckOut(v.id)}
                            className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-700 hover:bg-slate-200"
                          >
                            Check Out
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
