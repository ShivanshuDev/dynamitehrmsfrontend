"use client";

import React, { useState } from "react";
import { X, UserCheck, ShieldCheck, Building2, User, Key, Wifi, FileText } from "lucide-react";
import { gatePassService } from "@/services/gatepass.service";
import { VisitorPurpose } from "@/types/gatepass";
import { Employee } from "@/types/employee";
import toast from "react-hot-toast";

interface RegisterVisitorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
  employees: Employee[];
}

export function RegisterVisitorModal({
  isOpen,
  onClose,
  onCreated,
  employees,
}: RegisterVisitorModalProps) {
  const [visitorName, setVisitorName] = useState("");
  const [visitorEmail, setVisitorEmail] = useState("");
  const [visitorPhone, setVisitorPhone] = useState("");
  const [visitorCompany, setVisitorCompany] = useState("");
  const [selectedHostId, setSelectedHostId] = useState(employees[0]?.id || "");
  const [purpose, setPurpose] = useState<VisitorPurpose>("client_meeting");
  const [idProofType, setIdProofType] = useState<"AADHAAR" | "PASSPORT" | "DRIVING_LICENSE" | "CORPORATE_ID">("AADHAAR");
  const [idProofNumber, setIdProofNumber] = useState("");
  const [assignedZone, setAssignedZone] = useState("Floor 2 - Conference Hub");
  const [ndaAccepted, setNdaAccepted] = useState(true);
  const [passType, setPassType] = useState<"GUEST_PASS" | "VIP_ACCESS" | "INTERVIEWEE" | "VENDOR_DAY_PASS">("GUEST_PASS");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!visitorName.trim()) {
      toast.error("Please enter the visitor's full legal name");
      return;
    }
    if (!visitorPhone.trim()) {
      toast.error("Please enter the visitor's contact phone number");
      return;
    }
    if (!idProofNumber.trim()) {
      toast.error("Please enter the government ID identification number");
      return;
    }
    if (!ndaAccepted) {
      toast.error("Visitor must agree to the facility Safety & NDA protocol");
      return;
    }

    const host = employees.find((e) => e.id === selectedHostId) || employees[0];

    try {
      const created = gatePassService.registerVisitor({
        visitorName,
        visitorEmail: visitorEmail || undefined,
        visitorPhone,
        visitorCompany: visitorCompany || "Independent Guest",
        hostEmployeeId: host?.id || "usr-host",
        hostEmployeeName: host?.name || "Corporate Host",
        hostDepartment: typeof host?.department === "string" ? host.department : (host?.department as any)?.name || "Executive",
        purpose,
        idProofType,
        idProofNumber,
        ndaAccepted,
        passType,
        assignedZone,
        validFrom: new Date().toISOString(),
        validUntil: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
      });

      toast.success(`Visitor Badge ${created.badgeNumber} generated for ${created.visitorName}!`);
      onCreated();
      onClose();
    } catch {
      toast.error("Failed to register visitor pass");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[92vh] flex flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400">
              <UserCheck size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Front-Desk Visitor Pass Registration
              </h3>
              <p className="text-xs text-slate-400">
                Visitor Badging System (VMS) with host notifications and guest Wi-Fi credentials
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Badge Class */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Badge Clearance Classification
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { type: "GUEST_PASS", label: "General Guest", color: "border-sky-300 text-sky-700 bg-sky-50 dark:bg-sky-950/40" },
                { type: "VIP_ACCESS", label: "VIP Board Member", color: "border-purple-300 text-purple-700 bg-purple-50 dark:bg-purple-950/40" },
                { type: "INTERVIEWEE", label: "Candidate", color: "border-emerald-300 text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40" },
                { type: "VENDOR_DAY_PASS", label: "Contractor Day Pass", color: "border-amber-300 text-amber-700 bg-amber-50 dark:bg-amber-950/40" },
              ].map((b) => (
                <button
                  key={b.type}
                  type="button"
                  onClick={() => setPassType(b.type as any)}
                  className={`p-2.5 rounded-xl border text-center font-bold text-xs transition ${
                    passType === b.type
                      ? "ring-2 ring-indigo-600 shadow-sm " + b.color
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          {/* Visitor Dossier */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Visitor Legal Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Sanjay Singhal"
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Company / Organization *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Sequoia Capital / KPMG"
                value={visitorCompany}
                onChange={(e) => setVisitorCompany(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Contact Phone *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. +91 99001 88201"
                value={visitorPhone}
                onChange={(e) => setVisitorPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Email Address (Optional)
              </label>
              <input
                type="email"
                placeholder="e.g. guest@client.com"
                value={visitorEmail}
                onChange={(e) => setVisitorEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>
          </div>

          {/* Host Employee & Purpose */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Host Employee Sponsor *
              </label>
              <select
                value={selectedHostId}
                onChange={(e) => setSelectedHostId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({typeof emp.department === "string" ? emp.department : (emp.department as any)?.name || "General"})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Visit Purpose *
              </label>
              <select
                value={purpose}
                onChange={(e: any) => setPurpose(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="client_meeting">Strategic Client Meeting</option>
                <option value="interview">Job Candidate Interview</option>
                <option value="board_vip">Board of Directors / Investor VIP</option>
                <option value="auditor">Statutory Audit / Regulatory Review</option>
                <option value="vendor_delivery">Equipment / Facility Vendor</option>
                <option value="maintenance">Facility Maintenance</option>
              </select>
            </div>
          </div>

          {/* Government ID & Zone */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                ID Proof Type *
              </label>
              <select
                value={idProofType}
                onChange={(e: any) => setIdProofType(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="AADHAAR">National ID / Aadhaar</option>
                <option value="PASSPORT">Passport</option>
                <option value="DRIVING_LICENSE">Driving License</option>
                <option value="CORPORATE_ID">Corporate Work ID</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                ID Identification No. *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Z-8891042-IND"
                value={idProofNumber}
                onChange={(e) => setIdProofNumber(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Assigned Facility Zone
              </label>
              <input
                type="text"
                placeholder="e.g. Floor 2 - Meeting Suite"
                value={assignedZone}
                onChange={(e) => setAssignedZone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>
          </div>

          {/* NDA and Wi-Fi notice */}
          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/50 p-3.5 space-y-2 dark:border-indigo-900/60 dark:bg-indigo-950/20">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={ndaAccepted}
                onChange={(e) => setNdaAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800"
              />
              <span className="text-xs text-slate-700 dark:text-slate-300 leading-snug">
                <strong>Facility Safety & Confidentiality NDA Signed:</strong> Visitor agrees to keep all proprietary technology, conversations, and trade secrets strictly confidential while on premises.
              </span>
            </label>
            <div className="flex items-center gap-2 text-[11px] text-indigo-700 dark:text-indigo-300 font-medium pt-1 border-t border-indigo-100 dark:border-indigo-900/40">
              <Wifi size={13} />
              <span>Automated guest Wi-Fi token with 8-hour lease will be generated on the printed badge.</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-purple-600/30 transition hover:from-purple-700 hover:to-indigo-700"
            >
              Issue Visitor Badge
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
