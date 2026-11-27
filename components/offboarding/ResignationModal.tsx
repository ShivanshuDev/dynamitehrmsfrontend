"use client";

import React, { useState, useEffect } from "react";
import { X, LogOut, Calendar, AlertCircle, Sparkles } from "lucide-react";
import { ExitCase } from "@/types/offboarding";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import { employeeService } from "@/services/employee.service";

interface ResignationModalProps {
  isOpen: boolean;
  onSubmit: (caseData: Partial<ExitCase>) => void;
  onClose: () => void;
}

const FALLBACK_EMPLOYEES = [
  { id: "WD-1001", name: "Shivanshu Mishra", dept: "Engineering & Tech", designation: "Staff Architect" },
  { id: "WD-1002", name: "Ananya Deshmukh", dept: "Finance & Payroll", designation: "Lead Financial Analyst" },
  { id: "WD-1003", name: "Karthik Nair", dept: "Growth & Brand", designation: "Brand Growth Specialist" },
  { id: "WD-1004", name: "Aarav Sharma", dept: "People & Culture", designation: "HR Operations Lead" },
  { id: "WD-1009", name: "Rohan Verma", dept: "Experience & Design", designation: "Lead Product Designer" },
  { id: "WD-1015", name: "Pooja Hegde", dept: "Legal & Governance", designation: "Legal Counsel" },
];

const REASON_PRESETS = [
  "Pursuing higher studies / Relocating to hometown",
  "Accepted senior leadership role with global scope",
  "Founding a new enterprise SaaS technology venture",
  "Personal health, family commitments & sabbatical",
];

export function ResignationModal({ isOpen, onSubmit, onClose }: ResignationModalProps) {
  const [employeeOptions, setEmployeeOptions] = useState<SelectOption[]>(
    FALLBACK_EMPLOYEES.map((emp) => ({
      value: emp.id,
      label: emp.name,
      badge: emp.id,
      badgeColor: "indigo",
      description: `${emp.designation} • ${emp.dept}`,
    }))
  );
  const [employeeList, setEmployeeList] = useState(FALLBACK_EMPLOYEES);

  const [selectedEmpId, setSelectedEmpId] = useState(FALLBACK_EMPLOYEES[0].id);
  const [resignationDate, setResignationDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [lastWorkingDay, setLastWorkingDay] = useState(
    new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0]
  );
  const [reason, setReason] = useState("");
  const [fnfAmount, setFnfAmount] = useState("85000");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (isOpen) {
      employeeService.getEmployees().then((res) => {
        if (res && res.data && res.data.length > 0) {
          const mapped = res.data.map((emp) => ({
            id: emp.employeeId,
            name: `${emp.firstName} ${emp.lastName}`,
            dept: (typeof emp.department === "string" ? emp.department : (emp.department as { name?: string })?.name) || "General Department",
            designation: (typeof emp.designation === "string" ? emp.designation : (emp.designation as { title?: string })?.title) || "Employee",
          }));
          setEmployeeList(mapped);
          setEmployeeOptions(
            mapped.map((emp) => ({
              value: emp.id,
              label: emp.name,
              badge: emp.id,
              badgeColor: "indigo",
              description: `${emp.designation} • ${emp.dept}`,
            }))
          );
          setSelectedEmpId(mapped[0].id);
        }
      }).catch(() => {});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employeeList.find((item) => item.id === selectedEmpId) || employeeList[0];
    onSubmit({
      employeeId: emp.id,
      employeeName: emp.name,
      department: emp.dept,
      designation: emp.designation,
      resignationDate,
      lastWorkingDay,
      reason: reason || "Better career opportunity / Personal reasons",
      fnfAmount: Number(fnfAmount) || 0,
      notes,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" />
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <LogOut size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Initiate Employee Exit
              </h3>
              <p className="text-xs text-slate-400">Record formal resignation and start NOC pipeline</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs overflow-y-auto pr-1 flex-1">
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 block mb-1">
              Select Separating Employee *
            </label>
            <CustomSelect
              value={selectedEmpId}
              onChange={(val) => setSelectedEmpId(val)}
              options={employeeOptions}
              searchable={true}
              placeholder="Select employee..."
              size="md"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <Calendar size={13} className="text-indigo-500" />
                Resignation Date *
              </label>
              <input
                type="date"
                required
                value={resignationDate}
                onChange={(e) => setResignationDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs font-semibold text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white dark:focus:bg-slate-800"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <Calendar size={13} className="text-rose-500" />
                Last Working Day (LWD) *
              </label>
              <input
                type="date"
                required
                value={lastWorkingDay}
                onChange={(e) => setLastWorkingDay(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs font-semibold text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white dark:focus:bg-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Estimated Full &amp; Final (FnF) Settlement Amount (₹) *
            </label>
            <input
              type="number"
              required
              min="0"
              value={fnfAmount}
              onChange={(e) => setFnfAmount(e.target.value)}
              placeholder="e.g. 95000"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs font-semibold text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white font-mono"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Reason for Separation / Exit *
              </label>
              <span className="text-[10px] text-slate-400">Select preset or type:</span>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-2">
              {REASON_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setReason(preset)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-medium text-slate-700 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition cursor-pointer"
                >
                  {preset.split("/")[0]}
                </button>
              ))}
            </div>

            <textarea
              required
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Relocating, pursuing higher education, accepted senior leadership position..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white resize-none"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Handover &amp; Knowledge Transfer Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. KT document repository link, designated project successor..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white resize-none"
            />
          </div>

          <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-3 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 text-[11px] flex items-start gap-2">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span>
              Initiating offboarding will automatically register IT asset clearance checkpoints, Finance payroll settlement calculation, and trigger the 30-day notice period timeline.
            </span>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-rose-600 px-5 py-2 text-xs font-bold text-white hover:bg-rose-700 shadow-md shadow-rose-600/30 transition cursor-pointer"
            >
              Confirm Resignation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
