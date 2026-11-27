"use client";

import React, { useState } from "react";
import { X, Plane, IndianRupee, Calendar, MapPin, Building, ShieldCheck } from "lucide-react";
import { TravelAdvance } from "@/types/expense";

interface RequestAdvanceModalProps {
  isOpen: boolean;
  onSave: (advance: Partial<TravelAdvance>) => void;
  onClose: () => void;
  defaultEmployeeName?: string;
  defaultEmployeeId?: string;
  defaultDepartment?: string;
}

export function RequestAdvanceModal({
  isOpen,
  onSave,
  onClose,
  defaultEmployeeName = "Active Employee",
  defaultEmployeeId = "EMP-001",
  defaultDepartment = "Operations",
}: RequestAdvanceModalProps) {
  const [destination, setDestination] = useState("");
  const [departureDate, setDepartureDate] = useState(
    new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0]
  );
  const [returnDate, setReturnDate] = useState(
    new Date(Date.now() + 86400000 * 7).toISOString().split("T")[0]
  );
  const [purpose, setPurpose] = useState("");
  const [estimatedLodging, setEstimatedLodging] = useState("");
  const [estimatedMeals, setEstimatedMeals] = useState("");
  const [estimatedTransport, setEstimatedTransport] = useState("");

  if (!isOpen) return null;

  const totalRequested =
    (Number(estimatedLodging) || 0) +
    (Number(estimatedMeals) || 0) +
    (Number(estimatedTransport) || 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      employeeName: defaultEmployeeName,
      employeeId: defaultEmployeeId,
      department: defaultDepartment,
      destination,
      departureDate,
      returnDate,
      purpose,
      estimatedLodging: Number(estimatedLodging) || 0,
      estimatedMeals: Number(estimatedMeals) || 0,
      estimatedTransport: Number(estimatedTransport) || 0,
      totalRequested,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" />
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Plane size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Request Corporate Travel Advance
              </h3>
              <p className="text-xs text-slate-400">
                Pre-trip imprest cash advance for lodging, transit & allowances
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 max-h-[75vh] overflow-y-auto pr-1">
          {/* Destination */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Destination City & Client / Campus Location *
            </label>
            <div className="relative mt-1">
              <MapPin size={14} className="absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                required
                placeholder="e.g. Mumbai BKC Client Hub / New Delhi Hub"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          {/* Travel Dates */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Departure Date *
              </label>
              <input
                type="date"
                required
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Return Date *
              </label>
              <input
                type="date"
                required
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          {/* Purpose */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Official Business Purpose & Deliverables *
            </label>
            <textarea
              rows={2}
              required
              placeholder="State the business rationale, client onsite requirement, or conference..."
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {/* Expense Breakdown */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-2">
              Advance Estimation Breakdown (INR)
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="text-[10px] text-slate-500 dark:text-slate-400 block mb-1">
                  Lodging / Hotel
                </label>
                <input
                  type="number"
                  placeholder="e.g. 12000"
                  value={estimatedLodging}
                  onChange={(e) => setEstimatedLodging(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-500 dark:text-slate-400 block mb-1">
                  Meals & Per-Diem
                </label>
                <input
                  type="number"
                  placeholder="e.g. 4500"
                  value={estimatedMeals}
                  onChange={(e) => setEstimatedMeals(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-500 dark:text-slate-400 block mb-1">
                  Transit / Flights
                </label>
                <input
                  type="number"
                  placeholder="e.g. 5000"
                  value={estimatedTransport}
                  onChange={(e) => setEstimatedTransport(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Total Callout */}
            <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-2 dark:border-slate-700">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                Total Advance Requested:
              </span>
              <span className="font-mono text-base font-extrabold text-indigo-600 dark:text-indigo-400">
                ₹{totalRequested.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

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
              disabled={totalRequested <= 0}
              className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-700 shadow-md shadow-indigo-600/30 disabled:opacity-50"
            >
              Submit Advance Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
