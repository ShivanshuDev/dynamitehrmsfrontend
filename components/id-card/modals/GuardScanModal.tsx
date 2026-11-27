"use client";

import React, { useState } from "react";
import { X, QrCode, ShieldAlert, CheckCircle2, AlertTriangle, ArrowRight, Truck, UserCheck, Lock } from "lucide-react";
import { gatePassService } from "@/services/gatepass.service";
import { GatePass, VisitorPass, BlacklistedCard } from "@/types/gatepass";
import toast from "react-hot-toast";

interface GuardScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onActionComplete: () => void;
}

export function GuardScanModal({ isOpen, onClose, onActionComplete }: GuardScanModalProps) {
  const [scanQuery, setScanQuery] = useState("");
  const [matchedGatePass, setMatchedGatePass] = useState<GatePass | null>(null);
  const [matchedVisitor, setMatchedVisitor] = useState<VisitorPass | null>(null);
  const [matchedBlacklist, setMatchedBlacklist] = useState<BlacklistedCard | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  if (!isOpen) return null;

  const handleScan = (query: string) => {
    setHasSearched(true);
    setMatchedGatePass(null);
    setMatchedVisitor(null);
    setMatchedBlacklist(null);

    const clean = query.trim().toUpperCase();
    if (!clean) return;

    // 1. Check Turnstile Blacklist Kill-Switch first!
    const blacklists = gatePassService.getBlacklistedCards();
    const blkMatch = blacklists.find(
      (b) => b.cardRfid.toUpperCase().includes(clean) || b.holderName.toUpperCase().includes(clean)
    );
    if (blkMatch) {
      setMatchedBlacklist(blkMatch);
      toast.error("SECURITY ALARM: Card is BLACKLISTED by Admin!", { icon: "🚨" });
      return;
    }

    // 2. Check Gate Passes
    const gatePasses = gatePassService.getGatePasses();
    const gpMatch = gatePasses.find(
      (gp) =>
        gp.passNumber.toUpperCase().includes(clean) ||
        gp.qrPayload.toUpperCase().includes(clean) ||
        (gp.vehicleNumber && gp.vehicleNumber.toUpperCase().includes(clean))
    );
    if (gpMatch) {
      setMatchedGatePass(gpMatch);
      toast.success(`Matched Gate Pass: ${gpMatch.passNumber}`);
      return;
    }

    // 3. Check Visitors
    const visitors = gatePassService.getVisitors();
    const visMatch = visitors.find(
      (v: VisitorPass) =>
        v.badgeNumber.toUpperCase().includes(clean) ||
        v.visitorName.toUpperCase().includes(clean) ||
        (v.wifiToken && v.wifiToken.toUpperCase().includes(clean))
    );
    if (visMatch) {
      setMatchedVisitor(visMatch);
      toast.success(`Matched Visitor: ${visMatch.visitorName}`);
      return;
    }

    toast.error("No active voucher or credential matched this scan code");
  };

  const handleCheckOutGatePass = (gp: GatePass) => {
    gatePassService.securityCheckOut(gp.id, "Security Guard (Gatehouse 1)");
    toast.success(`Dispatched and marked Checked Out: ${gp.passNumber}`);
    setMatchedGatePass((prev) => (prev ? { ...prev, status: "CHECKED_OUT" } : null));
    onActionComplete();
  };

  const handleCheckInGatePass = (gp: GatePass) => {
    gatePassService.securityCheckIn(gp.id, "Security Guard (Gatehouse 1)");
    toast.success(`Returned assets verified and checked in: ${gp.passNumber}`);
    setMatchedGatePass((prev) => (prev ? { ...prev, status: "RETURNED" } : null));
    onActionComplete();
  };

  const handleVisitorCheckIn = (vis: VisitorPass) => {
    gatePassService.checkInVisitor(vis.id);
    toast.success(`Visitor checked in: ${vis.visitorName}`);
    setMatchedVisitor((prev) => (prev ? { ...prev, status: "CHECKED_IN" } : null));
    onActionComplete();
  };

  const handleVisitorCheckOut = (vis: VisitorPass) => {
    gatePassService.checkOutVisitor(vis.id);
    toast.success(`Visitor checked out: ${vis.visitorName}`);
    setMatchedVisitor((prev) => (prev ? { ...prev, status: "CHECKED_OUT" } : null));
    onActionComplete();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl flex flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <QrCode size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Security Guardhouse Scanner Station
              </h3>
              <p className="text-xs text-slate-400">
                Simulate gate optical scanner for material dispatch & visitor check-in
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Scanner Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Enter / Scan QR Code, Pass Number, Vehicle No. or RFID Token
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                autoFocus
                placeholder="e.g. GP-2026-0842 or V-401 or RFID-WD-108842"
                value={scanQuery}
                onChange={(e) => setScanQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleScan(scanQuery);
                }}
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-mono text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
              />
              <button
                type="button"
                onClick={() => handleScan(scanQuery)}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
              >
                Scan Token
              </button>
            </div>
          </div>

          {/* Quick presets for live testing */}
          <div>
            <span className="text-[11px] font-semibold text-slate-400">Quick Test Scans:</span>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {[
                { label: "Gate Pass 0842", query: "GP-2026-0842" },
                { label: "Vehicle KA-01-MJ-4412", query: "KA-01-MJ-4412" },
                { label: "VIP Visitor V-401", query: "V-401" },
                { label: "Candidate V-403", query: "V-403" },
                { label: "🚨 Stolen RFID (Blacklist)", query: "RFID-WD-108842" },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setScanQuery(item.query);
                    handleScan(item.query);
                  }}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-indigo-400 hover:bg-indigo-50/50 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Result Card: Blacklist Alarm */}
          {matchedBlacklist && (
            <div className="rounded-2xl border-2 border-rose-500 bg-rose-50 p-4 text-rose-950 animate-bounce dark:bg-rose-950/40 dark:text-rose-200">
              <div className="flex items-center gap-2">
                <ShieldAlert size={22} className="text-rose-600 shrink-0" />
                <h4 className="text-sm font-black uppercase tracking-wider text-rose-700 dark:text-rose-400">
                  TURNSTILE BREACH ALERT: CARD REVOKED
                </h4>
              </div>
              <p className="mt-2 text-xs leading-relaxed">
                RFID Tag <strong>{matchedBlacklist.cardRfid}</strong> belonging to <strong>{matchedBlacklist.holderName}</strong> ({matchedBlacklist.holderType}) was killed by security admin due to <strong>{matchedBlacklist.reason}</strong>. Turnstile entry is locked.
              </p>
            </div>
          )}

          {/* Result Card: Matched Gate Pass */}
          {matchedGatePass && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 space-y-3 dark:border-slate-800 dark:bg-slate-800/50">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    {matchedGatePass.passNumber}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white capitalize">
                    {matchedGatePass.type.replace(/_/g, " ")}
                  </h4>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                  matchedGatePass.status === "APPROVED"
                    ? "bg-emerald-100 text-emerald-700"
                    : matchedGatePass.status === "CHECKED_OUT"
                    ? "bg-blue-100 text-blue-700"
                    : matchedGatePass.status === "RETURNED"
                    ? "bg-slate-200 text-slate-700"
                    : "bg-amber-100 text-amber-700"
                }`}>
                  {matchedGatePass.status}
                </span>
              </div>

              <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                <p><strong>Requester:</strong> {matchedGatePass.requesterName} ({matchedGatePass.requesterDept})</p>
                <p><strong>Destination:</strong> {matchedGatePass.destination}</p>
                {matchedGatePass.vehicleNumber && <p><strong>Vehicle:</strong> {matchedGatePass.vehicleNumber}</p>}
                <p><strong>Items:</strong> {matchedGatePass.items.map((i) => `${i.itemName} (x${i.quantity})`).join(", ")}</p>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-end gap-2">
                {matchedGatePass.status === "APPROVED" && (
                  <button
                    type="button"
                    onClick={() => handleCheckOutGatePass(matchedGatePass)}
                    className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                  >
                    <Truck size={14} />
                    <span>Authorize Outward Dispatch (Check Out)</span>
                  </button>
                )}
                {matchedGatePass.status === "CHECKED_OUT" && matchedGatePass.type === "material_returnable" && (
                  <button
                    type="button"
                    onClick={() => handleCheckInGatePass(matchedGatePass)}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 size={14} />
                    <span>Confirm Assets Returned (Check In)</span>
                  </button>
                )}
                {matchedGatePass.status === "RETURNED" && (
                  <span className="text-xs font-bold text-slate-400">Assets Verified & Returned</span>
                )}
              </div>
            </div>
          )}

          {/* Result Card: Matched Visitor */}
          {matchedVisitor && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 space-y-3 dark:border-slate-800 dark:bg-slate-800/50">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono text-xs font-bold text-purple-600 dark:text-purple-400">
                    {matchedVisitor.badgeNumber}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {matchedVisitor.visitorName}
                  </h4>
                  <p className="text-[11px] text-slate-400">{matchedVisitor.visitorCompany}</p>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                  matchedVisitor.status === "CHECKED_IN"
                    ? "bg-emerald-100 text-emerald-700"
                    : matchedVisitor.status === "CHECKED_OUT"
                    ? "bg-slate-200 text-slate-700"
                    : "bg-blue-100 text-blue-700"
                }`}>
                  {matchedVisitor.status}
                </span>
              </div>

              <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                <p><strong>Host:</strong> {matchedVisitor.hostEmployeeName} ({matchedVisitor.hostDepartment})</p>
                <p><strong>Zone:</strong> {matchedVisitor.assignedZone}</p>
                <p><strong>Wi-Fi Token:</strong> {matchedVisitor.wifiToken}</p>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-end gap-2">
                {matchedVisitor.status === "PRE_REGISTERED" && (
                  <button
                    type="button"
                    onClick={() => handleVisitorCheckIn(matchedVisitor)}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <UserCheck size={14} />
                    <span>Check In & Issue Printed Badge</span>
                  </button>
                )}
                {matchedVisitor.status === "CHECKED_IN" && (
                  <button
                    type="button"
                    onClick={() => handleVisitorCheckOut(matchedVisitor)}
                    className="flex items-center gap-1.5 rounded-xl bg-slate-700 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    <span>Check Out & Return Badge</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {hasSearched && !matchedGatePass && !matchedVisitor && !matchedBlacklist && (
            <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-slate-400 dark:border-slate-800">
              <p className="text-xs">No matching credentials found for &quot;{scanQuery}&quot;.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
