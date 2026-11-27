"use client";

import React, { useState, useEffect } from "react";
import { X, UserCheck, Laptop, Building2, ShieldCheck, Search, CheckCircle } from "lucide-react";
import { AssetItem } from "@/types/asset";
import { employeeService } from "@/services/employee.service";
import { Employee } from "@/types/employee";
import { UserAvatar } from "@/components/common/UserAvatar";
import { metadataService } from "@/services/metadata.service";
import toast from "react-hot-toast";

interface AssetAssignModalProps {
  isOpen: boolean;
  asset: AssetItem | null;
  onAssign: (
    assetId: string,
    employeeId: string,
    employeeName: string,
    department?: string,
    email?: string,
    avatar?: string
  ) => void;
  onClose: () => void;
}

export function AssetAssignModal({
  isOpen,
  asset,
  onAssign,
  onClose,
}: AssetAssignModalProps) {
  const assetPurposes = metadataService.getAssetPurposes();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmpId, setSelectedEmpId] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [purpose, setPurpose] = useState("Primary Workstation");
  const [agreed, setAgreed] = useState(true);

  useEffect(() => {
    async function loadEmployees() {
      try {
        const res = await employeeService.getEmployees({ limit: 100 });
        if (res.data && res.data.length > 0) {
          setEmployees(res.data);
          setSelectedEmpId(res.data[0].employeeId || res.data[0].id);
        }
      } catch (err) {
        console.error("Failed to fetch employees:", err);
      }
    }
    if (isOpen) {
      loadEmployees();
    }
  }, [isOpen]);

  if (!isOpen || !asset) return null;

  const filteredEmployees = employees.filter((emp) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    const fullName = `${emp.firstName || ""} ${emp.lastName || ""}`.toLowerCase();
    const empId = (emp.employeeId || emp.id || "").toLowerCase();
    const dept = (emp.department || "").toLowerCase();
    return fullName.includes(term) || empId.includes(term) || dept.includes(term);
  });

  const selectedEmployee =
    employees.find((e) => (e.employeeId || e.id) === selectedEmpId) ||
    filteredEmployees[0] ||
    employees[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) {
      toast.error("Please select an employee to allocate this asset.");
      return;
    }
    if (!agreed) {
      toast.error("Please confirm employee IT policy acknowledgment.");
      return;
    }

    const empName =
      selectedEmployee.name ||
      `${selectedEmployee.firstName || ""} ${selectedEmployee.lastName || ""}`.trim() ||
      "Unknown Employee";
    const empId = selectedEmployee.employeeId || selectedEmployee.id;

    onAssign(
      asset.id,
      empId,
      empName,
      selectedEmployee.department,
      selectedEmployee.email,
      selectedEmployee.avatar
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs" />
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <UserCheck size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Allocate Hardware Asset
              </h3>
              <p className="text-xs text-slate-400">Establish corporate custody and digital device handover</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs max-h-[75vh] overflow-y-auto pr-1">
          {/* Target Asset Summary Box */}
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-3.5 dark:border-indigo-900/50 dark:bg-indigo-950/30">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                {asset.assetTag}
              </span>
              <span className="rounded bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                {asset.category}
              </span>
            </div>
            <h4 className="mt-1 font-bold text-slate-900 dark:text-white text-sm">
              {asset.name}
            </h4>
            <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              Model: {asset.model} • SN: {asset.serialNumber}
            </p>
          </div>

          {/* Employee Selection */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Select Assignee from Active Workforce *
            </label>

            {/* Quick Search */}
            <div className="relative mt-1">
              <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search employee by name, ID (e.g. WD-1001), or department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>

            {/* Employee List Scrollbox */}
            <div className="mt-2 max-h-48 space-y-1.5 overflow-y-auto rounded-xl border border-slate-200 p-2 dark:border-slate-800 dark:bg-slate-800/40">
              {filteredEmployees.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-400">No matching employees found</p>
              ) : (
                filteredEmployees.map((emp) => {
                  const empId = emp.employeeId || emp.id;
                  const empName = emp.name || `${emp.firstName} ${emp.lastName}`.trim();
                  const isSelected = selectedEmpId === empId;

                  return (
                    <div
                      key={empId}
                      onClick={() => setSelectedEmpId(empId)}
                      className={`flex cursor-pointer items-center justify-between rounded-xl p-2.5 transition ${
                        isSelected
                          ? "border border-indigo-500 bg-indigo-50/80 text-indigo-950 dark:border-indigo-400 dark:bg-indigo-950/60 dark:text-white font-bold"
                          : "border border-transparent bg-white hover:bg-slate-50 dark:bg-slate-800/80 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <UserAvatar name={empName} size="sm" shape="circle" />
                        <div className="min-w-0">
                          <p className="text-xs truncate">{empName}</p>
                          <p className="text-[10px] text-slate-400 font-normal truncate">
                            {emp.designation || emp.department || "Corporate Staff"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono text-[10px] font-bold rounded bg-slate-100 px-1.5 py-0.5 text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                          {empId}
                        </span>
                        {isSelected && <CheckCircle size={15} className="text-indigo-600 dark:text-indigo-400" />}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Allocation Purpose */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Allocation Purpose / Assignment Type
            </label>
            <select
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
            >
              {assetPurposes.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          {/* Statutory Custody Agreement */}
          <div className="rounded-2xl border border-amber-200/90 bg-amber-50/70 p-3.5 dark:border-amber-900/60 dark:bg-amber-950/30">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-[11px] text-amber-900 dark:text-amber-200 leading-relaxed">
                <strong className="font-bold">Digital Custody &amp; Return Policy Acknowledgment:</strong>{" "}
                By confirming allocation, this hardware will be registered to the selected employee. The employee agrees to corporate IT security compliance, data encryption, and mandatory return during separation clearance.
              </span>
            </label>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!agreed || !selectedEmployee}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-700 shadow-md shadow-indigo-600/30 disabled:opacity-50 transition"
            >
              <UserCheck size={14} />
              <span>Confirm Handover &amp; Custody</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
