"use client";

import React, { useState } from "react";
import {
  TrendingUp,
  Sliders,
  DollarSign,
  PieChart,
  Layers,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  FileText,
} from "lucide-react";
import { payrollService } from "@/services/payroll.service";
import { formatCurrency, CurrencyCode, convertCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

interface SalarySandboxTabProps {
  currency: CurrencyCode;
}

export function SalarySandboxTab({ currency }: SalarySandboxTabProps) {
  const [hikePercentage, setHikePercentage] = useState<number>(10);
  const [bonusMultiplier, setBonusMultiplier] = useState<number>(1.0);
  const [newRegimeRate, setNewRegimeRate] = useState<number>(75);

  const scenario = payrollService.simulateSalaryScenario(
    hikePercentage,
    bonusMultiplier,
    newRegimeRate
  );

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-3xl border border-slate-200/80 bg-gradient-to-r from-purple-50/70 via-indigo-50/40 to-white p-5 shadow-xs dark:border-slate-800 dark:from-purple-950/20 dark:via-indigo-950/20 dark:to-slate-900">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-purple-600 text-white shadow-md shadow-purple-600/30">
              <TrendingUp size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Executive &quot;What-If&quot; Compensation Modeler & CTC Sandbox
                </h3>
                <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-700 dark:bg-purple-950/80 dark:text-purple-400">
                  Market-First Innovation
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Interactive strategic simulation bench for CFOs & HR leadership to project corporate
                runway costs, statutory EPF liability shifts, and employee net take-home gains across
                appraisal cycles and tax regime transitions.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toast.success("Scenario modeling brief exported to PDF!")}
            className="flex items-center gap-1.5 rounded-xl border border-purple-200 bg-white px-3.5 py-2 text-xs font-bold text-purple-700 shadow-xs hover:bg-purple-50 dark:border-purple-800 dark:bg-slate-800 dark:text-purple-300"
          >
            <FileText size={14} />
            <span>Export Financial Model</span>
          </button>
        </div>
      </div>

      {/* Interactive Controls & Real-Time Projections */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls Column */}
        <div className="lg:col-span-5 space-y-5 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sliders size={16} className="text-purple-600" />
            <span>Simulation Parameters</span>
          </h4>

          {/* Slider 1: Hike Percentage */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Annual Appraisal Hike
              </label>
              <span className="rounded-md bg-purple-100 px-2 py-0.5 font-bold text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                +{hikePercentage}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={30}
              step={1}
              value={hikePercentage}
              onChange={(e) => setHikePercentage(Number(e.target.value))}
              className="w-full accent-purple-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>0% (Freeze)</span>
              <span>15% (Standard)</span>
              <span>30% (High Growth)</span>
            </div>
          </div>

          {/* Slider 2: Bonus Multiplier */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                Performance Bonus Multiplier
              </label>
              <span className="rounded-md bg-indigo-100 px-2 py-0.5 font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                {bonusMultiplier.toFixed(1)}x
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2.0}
              step={0.1}
              value={bonusMultiplier}
              onChange={(e) => setBonusMultiplier(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>0.5x</span>
              <span>1.0x (Target)</span>
              <span>2.0x (Stretch)</span>
            </div>
          </div>

          {/* Slider 3: New Regime Adoption */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label className="font-semibold text-slate-700 dark:text-slate-300">
                New Tax Regime Migration
              </label>
              <span className="rounded-md bg-emerald-100 px-2 py-0.5 font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                {newRegimeRate}% Adopted
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={newRegimeRate}
              onChange={(e) => setNewRegimeRate(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>0% Old Regime</span>
              <span>50% Split</span>
              <span>100% Full Transition</span>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 p-3.5 text-xs text-slate-500 dark:bg-slate-800/40">
            💡 <strong>Executive Insight:</strong> Higher New Tax Regime adoption reduces TDS
            withholdings across median wage bands, increasing average employee take-home pay with
            zero extra cost to the corporate balance sheet.
          </div>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Monthly Corporate Cost Delta
              </div>
              <div className="mt-2 text-2xl font-black text-purple-600 dark:text-purple-400">
                +{formatCurrency(convertCurrency(scenario.monthlyCostDelta, currency), currency)}/mo
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                From {formatCurrency(convertCurrency(scenario.currentTotalMonthlyCost, currency), currency)} to{" "}
                {formatCurrency(convertCurrency(scenario.simulatedMonthlyCost, currency), currency)}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Annual Runway Impact
              </div>
              <div className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
                +{formatCurrency(convertCurrency(scenario.annualizedRunwayImpact, currency), currency)}/yr
              </div>
              <p className="mt-1 text-[11px] text-slate-400">12-Month Projected Budget Addition</p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Employer EPF Liability Delta
              </div>
              <div className="mt-2 text-2xl font-black text-indigo-600 dark:text-indigo-400">
                +{formatCurrency(convertCurrency(scenario.employerPfDelta, currency), currency)}/mo
              </div>
              <p className="mt-1 text-[11px] text-slate-400">Statutory 12% employer contribution growth</p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Avg Employee Take-Home Gain
              </div>
              <div className="mt-2 text-2xl font-black text-emerald-600 dark:text-emerald-400">
                +{formatCurrency(convertCurrency(scenario.averageTakeHomeGainPerEmployee, currency), currency)}/mo
              </div>
              <p className="mt-1 text-[11px] text-slate-400">Net in-hand salary enhancement</p>
            </div>
          </div>

          {/* Visual Comparison Bar */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h5 className="text-xs font-bold text-slate-900 dark:text-white mb-3">
              Cost Allocation Profile (Current vs Simulated)
            </h5>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs text-slate-500 mb-1">
                  <span>Current Payroll Run (Baseline)</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {formatCurrency(convertCurrency(scenario.currentTotalMonthlyCost, currency), currency)}
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden dark:bg-slate-800">
                  <div className="h-full bg-slate-400 rounded-full" style={{ width: "70%" }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-500 mb-1">
                  <span>Simulated Run (+{hikePercentage}% Hike, {bonusMultiplier}x Bonus)</span>
                  <span className="font-bold text-purple-600 dark:text-purple-400">
                    {formatCurrency(convertCurrency(scenario.simulatedMonthlyCost, currency), currency)}
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden dark:bg-slate-800">
                  <div
                    className="h-full bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full"
                    style={{
                      width: `${Math.min(
                        100,
                        (scenario.simulatedMonthlyCost / (scenario.currentTotalMonthlyCost * 1.4)) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
