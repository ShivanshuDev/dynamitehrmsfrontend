"use client";

import React, { useState } from "react";
import { TurnstileZone, BlacklistedCard } from "@/types/gatepass";
import { gatePassService } from "@/services/gatepass.service";
import { useAuth } from "@/providers/AuthProvider";
import { isSuperAdmin, hasSubFeatureAccess } from "@/lib/permissions";
import {
  ShieldAlert,
  Lock,
  Unlock,
  Radio,
  Server,
  Layers,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Flame,
} from "lucide-react";
import toast from "react-hot-toast";

interface TurnstileSecurityTabProps {
  zones: TurnstileZone[];
  blacklistedCards: BlacklistedCard[];
  onRefresh: () => void;
}

export function TurnstileSecurityTab({
  zones,
  blacklistedCards,
  onRefresh,
}: TurnstileSecurityTabProps) {
  const { user } = useAuth();
  const canKillSwitch = isSuperAdmin(user) || hasSubFeatureAccess(user, "card_blacklist");

  // Kill Switch Form
  const [rfidInput, setRfidInput] = useState("");
  const [holderName, setHolderName] = useState("");
  const [holderType, setHolderType] = useState<"EMPLOYEE" | "VISITOR" | "CONTRACTOR">("EMPLOYEE");
  const [reason, setReason] = useState<"REPORTED_LOST" | "EMPLOYEE_TERMINATED" | "SECURITY_BREACH_SUSPECT" | "DAMAGED">("REPORTED_LOST");

  const handleTriggerKillSwitch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rfidInput.trim()) {
      toast.error("Please enter the RFID tag number or card credential code");
      return;
    }
    if (!holderName.trim()) {
      toast.error("Please enter the cardholder name");
      return;
    }

    try {
      gatePassService.activateKillSwitch(
        rfidInput.trim().toUpperCase(),
        holderName.trim(),
        holderType,
        reason,
        user?.name || "Security Super Admin"
      );
      toast.error(`KILL-SWITCH ENGAGED: Card ${rfidInput} immediately blacklisted across all campus turnstiles!`, {
        icon: "🚨",
        duration: 5000,
      });
      setRfidInput("");
      setHolderName("");
      onRefresh();
    } catch {
      toast.error("Failed to execute kill-switch");
    }
  };

  const handleReinstate = (id: string, rfid: string) => {
    gatePassService.reinstateCard(id);
    toast.success(`RFID Card ${rfid} reinstated. Turnstile access restored.`);
    onRefresh();
  };

  return (
    <div className="space-y-6">
      {/* Kill-Switch Action Banner */}
      <div className="rounded-2xl border-2 border-rose-300 bg-gradient-to-r from-rose-50 via-red-50 to-white p-5 dark:border-rose-900/60 dark:bg-slate-900">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white shadow-md shadow-rose-600/30">
              <ShieldAlert size={22} className="animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-black text-rose-950 dark:text-rose-200 flex items-center gap-2">
                Emergency Lost Card Kill-Switch
                <span className="rounded-full bg-rose-200 px-2 py-0.5 text-[9px] font-black uppercase text-rose-900 dark:bg-rose-950 dark:text-rose-300">
                  Turnstile Lockout
                </span>
              </h4>
              <p className="mt-0.5 text-xs text-rose-800/80 dark:text-rose-300/80 max-w-xl">
                Immediately revoke and blacklist lost, stolen, or compromised RFID/NFC cards across all campus perimeter turnstiles and server vault biometric readers.
              </p>
            </div>
          </div>

          {/* Form inline */}
          {canKillSwitch && (
            <form onSubmit={handleTriggerKillSwitch} className="flex flex-wrap items-center gap-2.5">
              <input
                type="text"
                required
                placeholder="RFID Tag (e.g. RFID-WD-9941)"
                value={rfidInput}
                onChange={(e) => setRfidInput(e.target.value)}
                className="w-36 rounded-xl border border-rose-300 bg-white px-3 py-1.5 text-xs font-mono font-bold text-slate-800 focus:border-rose-600 focus:outline-none dark:border-rose-800 dark:bg-slate-800 dark:text-white"
              />
              <input
                type="text"
                required
                placeholder="Cardholder Name"
                value={holderName}
                onChange={(e) => setHolderName(e.target.value)}
                className="w-36 rounded-xl border border-rose-300 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-rose-600 focus:outline-none dark:border-rose-800 dark:bg-slate-800 dark:text-white"
              />
              <select
                value={reason}
                onChange={(e: any) => setReason(e.target.value)}
                className="rounded-xl border border-rose-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none dark:border-rose-800 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="REPORTED_LOST">Reported Lost</option>
                <option value="EMPLOYEE_TERMINATED">Employee Terminated</option>
                <option value="SECURITY_BREACH_SUSPECT">Breach Suspect</option>
                <option value="DAMAGED">Damaged Hardware</option>
              </select>
              <button
                type="submit"
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-black uppercase text-white shadow-md shadow-rose-600/30 transition hover:bg-rose-700 active:scale-95 cursor-pointer"
              >
                Engage Kill-Switch
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Campus Facility Access Zones */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
          <Layers size={14} className="text-indigo-600" />
          Physical Turnstile Access Zones & Optical Readers
        </h4>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {zones.map((z) => (
            <div
              key={z.id}
              className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm space-y-3 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-mono text-[10px] font-bold text-slate-400">
                    {z.code}
                  </span>
                  <h5 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1">
                    {z.zoneName}
                  </h5>
                </div>
                <span className={`rounded-md px-1.5 py-0.2 text-[9px] font-bold ${
                  z.securityLevel.includes("High")
                    ? "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                    : z.securityLevel.includes("Restricted")
                    ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                    : "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300"
                }`}>
                  {z.securityLevel.split(" - ")[0]}
                </span>
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                {z.description}
              </p>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5 text-emerald-600 font-semibold">
                  <Radio size={12} className="animate-pulse" />
                  <span>{z.readersOnline} Readers Online</span>
                </div>
                <span className="font-bold text-slate-700 dark:text-slate-300">
                  {z.activeCardHolders} Cards
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Blacklisted Cards Registry */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
              <Lock size={14} className="text-rose-600" />
              Revoked Credentials & Turnstile Blacklist ({blacklistedCards.length})
            </h4>
            <p className="text-[11px] text-slate-400">
              Cards denied turnstile authorization. System logs all swipe attempts as breach events.
            </p>
          </div>
          <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-bold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
            Hardware Guard Active
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5">RFID Token</th>
                <th className="px-4 py-3.5">Cardholder</th>
                <th className="px-4 py-3.5">Type</th>
                <th className="px-4 py-3.5">Revocation Reason</th>
                <th className="px-4 py-3.5">Blacklisted At</th>
                <th className="px-4 py-3.5">Authorized By</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {blacklistedCards.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No blacklisted credentials on file. All cards in good standing.
                  </td>
                </tr>
              ) : (
                blacklistedCards.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3 font-mono font-bold text-rose-600 dark:text-rose-400">
                      {b.cardRfid}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                      {b.holderName}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {b.holderType}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-rose-700 dark:text-rose-300">
                      {b.reason.replace(/_/g, " ")}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(b.blacklistedAt).toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                      {b.blacklistedBy}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {canKillSwitch && (
                        <button
                          type="button"
                          onClick={() => handleReinstate(b.id, b.cardRfid)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100 hover:text-emerald-600 dark:border-slate-700 dark:text-slate-300"
                        >
                          <Unlock size={12} />
                          <span>Reinstate</span>
                        </button>
                      )}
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
