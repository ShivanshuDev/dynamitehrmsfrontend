"use client";

import React, { useState } from "react";
import {
  X,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Paperclip,
  FileText,
  User,
  ShieldAlert,
  Sparkles,
  Check,
  Building2,
  ArrowRight,
} from "lucide-react";
import {
  AttendanceRegularizationRequest,
  AttendanceRecord,
} from "@/types/attendance";
import { Employee } from "@/types/employee";
import { attendanceService } from "@/services/attendance.service";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import { UserAvatar } from "@/components/common/UserAvatar";
import toast from "react-hot-toast";

interface RegularizationModalProps {
  isOpen: boolean;
  employees: Employee[];
  currentUserId?: string;
  initialDate?: string;
  canApprove?: boolean;
  onClose: () => void;
  onRequestSubmitted?: () => void;
}

const REASON_CATEGORIES: SelectOption[] = [
  { value: "Biometric Failure", label: "Biometric Hardware / Sensor Failure", colorDot: "#f59e0b" },
  { value: "Airport Transit / Travel", label: "Airport Transit / Outstation Travel", colorDot: "#3b82f6" },
  { value: "Client On-Duty Visit", label: "Client On-Duty Site Visit", colorDot: "#10b981" },
  { value: "Forgot Punch", label: "Forgot to Mark Morning / Evening Punch", colorDot: "#8b5cf6" },
  { value: "Power / VPN Outage", label: "Power Grid / Corporate VPN Tunnel Outage", colorDot: "#ec4899" },
];

export function RegularizationModal({
  isOpen,
  employees,
  currentUserId = "emp-nos-1003",
  initialDate,
  canApprove = false,
  onClose,
  onRequestSubmitted,
}: RegularizationModalProps) {
  const [activeTab, setActiveTab] = useState<"submit" | "queue">("submit");
  const [selectedEmpId, setSelectedEmpId] = useState(currentUserId);
  const [date, setDate] = useState(initialDate || new Date().toISOString().slice(0, 10));
  const [checkInTime, setCheckInTime] = useState("09:00 AM");
  const [checkOutTime, setCheckOutTime] = useState("06:30 PM");
  const [reasonCategory, setReasonCategory] = useState<
    "Biometric Failure" | "Airport Transit / Travel" | "Client On-Duty Visit" | "Forgot Punch" | "Power / VPN Outage"
  >("Biometric Failure");
  const [notes, setNotes] = useState("");
  const [attachmentName, setAttachmentName] = useState<string | null>(null);

  // Queue state
  const [requests, setRequests] = useState<AttendanceRegularizationRequest[]>(() =>
    attendanceService.getRegularizationRequests()
  );

  if (!isOpen) return null;

  const currentEmp = employees.find((e) => e.id === selectedEmpId) || {
    id: selectedEmpId,
    name: employees[0]?.name || "Active Employee",
    department: employees[0]?.department || "Operations",
    employeeId: employees[0]?.employeeId || "EMP-001",
  };

  const handleSimulateAttachment = () => {
    const filename = `Travel_Itinerary_Verification_${Math.floor(100 + Math.random() * 900)}.pdf`;
    setAttachmentName(filename);
    toast.success("Attached travel/biometric verification document");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) {
      toast.error("Please provide an explanatory justification note.");
      return;
    }

    attendanceService.submitRegularization({
      employeeId: currentEmp.id,
      internalEmployeeId: currentEmp.employeeId || currentEmp.id,
      employeeName: currentEmp.name,
      department: currentEmp.department || "Engineering",
      date,
      requestedCheckIn: checkInTime,
      requestedCheckOut: checkOutTime,
      reasonCategory,
      notes: notes.trim(),
      attachmentName: attachmentName || undefined,
    });

    toast.success("Attendance regularization request submitted for supervisor approval!");
    onRequestSubmitted?.();
    setRequests(attendanceService.getRegularizationRequests());
    setActiveTab("queue");
  };

  const handleApprove = (reqId: string) => {
    attendanceService.approveRegularization(reqId);
    setRequests(attendanceService.getRegularizationRequests());
    toast.success("Regularization approved! Attendance roster updated to Present.");
    onRequestSubmitted?.();
  };

  const handleReject = (reqId: string) => {
    attendanceService.rejectRegularization(reqId);
    setRequests(attendanceService.getRegularizationRequests());
    toast.error("Regularization request rejected.");
    onRequestSubmitted?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" />
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 my-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/60 p-5 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
              <Clock size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Attendance Regularization Hub
                </h3>
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                  Missed Punch Protocol
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Rectify hardware terminal errors, transit delays, or forgotten punch timestamps
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-100 px-5 pt-3 dark:border-slate-800 text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab("submit")}
            className={`border-b-2 px-4 py-2 transition ${
              activeTab === "submit"
                ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            Request Regularization
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("queue")}
            className={`border-b-2 px-4 py-2 transition flex items-center gap-1.5 ${
              activeTab === "queue"
                ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <span>Review & Approvals</span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] dark:bg-slate-800">
              {requests.length}
            </span>
          </button>
        </div>

        {/* Body */}
        {activeTab === "submit" ? (
          <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
            {/* Employee Selector */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
                Employee Profile *
              </label>
              <CustomSelect
                value={selectedEmpId}
                onChange={(val) => setSelectedEmpId(val)}
                options={employees.map((emp) => ({
                  value: emp.id,
                  label: emp.name,
                  badge: emp.employeeId || emp.id,
                  badgeColor: "indigo" as const,
                  description: emp.department,
                }))}
                searchable={true}
                placeholder="Select employee..."
                size="sm"
              />
            </div>

            {/* Date & Timestamps Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
                  Incident Date *
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
                  Requested Punch In *
                </label>
                <input
                  type="text"
                  value={checkInTime}
                  onChange={(e) => setCheckInTime(e.target.value)}
                  placeholder="e.g. 09:15 AM"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono text-slate-900 outline-none transition focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
                  Requested Punch Out *
                </label>
                <input
                  type="text"
                  value={checkOutTime}
                  onChange={(e) => setCheckOutTime(e.target.value)}
                  placeholder="e.g. 06:30 PM"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono text-slate-900 outline-none transition focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Reason Category */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
                Reason Classification *
              </label>
              <CustomSelect
                value={reasonCategory}
                onChange={(val) => setReasonCategory(val as any)}
                options={REASON_CATEGORIES}
                placeholder="Select category..."
                size="sm"
              />
            </div>

            {/* Notes / Justification */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
                Detailed Explanation & Supervisor Justification *
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Describe the discrepancy, client visit details, or terminal hardware failure..."
                required
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-900 outline-none transition focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-white placeholder:text-slate-400"
              />
            </div>

            {/* Proof Attachment */}
            <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-800/40">
              <div className="flex items-center gap-2">
                <Paperclip size={14} className="text-slate-400" />
                <span className="text-xs text-slate-600 dark:text-slate-300">
                  {attachmentName ? (
                    <strong className="text-indigo-600 dark:text-indigo-400 font-mono">
                      {attachmentName}
                    </strong>
                  ) : (
                    "Attach travel boarding pass or gate register sign-in (Optional)"
                  )}
                </span>
              </div>
              {attachmentName ? (
                <button
                  type="button"
                  onClick={() => setAttachmentName(null)}
                  className="text-xs text-rose-500 hover:underline"
                >
                  Remove
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSimulateAttachment}
                  className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300"
                >
                  Attach Proof
                </button>
              )}
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 hover:bg-indigo-700 transition"
              >
                Submit Regularization Request
              </button>
            </div>
          </form>
        ) : (
          /* Queue / Approvals View */
          <div className="p-5 space-y-3 max-h-[60vh] overflow-y-auto text-xs">
            {requests.length === 0 ? (
              <div className="py-12 text-center text-slate-400">
                <CheckCircle2 size={32} className="mx-auto mb-2 text-emerald-500" />
                <p className="font-bold text-slate-700 dark:text-slate-300">All caught up!</p>
                <p className="text-xs mt-0.5">No pending attendance regularizations</p>
              </div>
            ) : (
              requests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-2.5"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <UserAvatar name={req.employeeName} size="sm" shape="circle" />
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-slate-900 dark:text-white">
                            {req.employeeName}
                          </h4>
                          <span className="font-mono text-[10px] text-slate-400">
                            {req.internalEmployeeId}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400">{req.department}</span>
                      </div>
                    </div>

                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[9.5px] font-black uppercase tracking-wider ${
                        req.status === "approved"
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : req.status === "rejected"
                          ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                          : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                      }`}
                    >
                      {req.status}
                    </span>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/40 text-[11px] space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 dark:text-slate-400">
                        Date: <strong className="text-slate-800 dark:text-slate-200 font-mono">{req.date}</strong>
                      </span>
                      <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                        {req.reasonCategory}
                      </span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">
                      Requested Punch: <strong className="font-mono">{req.requestedCheckIn}</strong> →{" "}
                      <strong className="font-mono">{req.requestedCheckOut}</strong>
                    </p>
                    <p className="text-slate-600 dark:text-slate-400 italic">"{req.notes}"</p>
                  </div>

                  {req.attachmentName && (
                    <div className="flex items-center gap-1.5 text-[10.5px] text-indigo-600 dark:text-indigo-400 font-mono">
                      <FileText size={12} />
                      <span>{req.attachmentName}</span>
                    </div>
                  )}

                  {req.status === "pending" && (
                    <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => handleReject(req.id)}
                        className="rounded-lg border border-rose-200 px-3 py-1 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400 dark:hover:bg-rose-950/40"
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApprove(req.id)}
                        className="rounded-lg bg-emerald-600 px-3.5 py-1 text-xs font-bold text-white hover:bg-emerald-700 shadow-xs"
                      >
                        Approve Regularization
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
