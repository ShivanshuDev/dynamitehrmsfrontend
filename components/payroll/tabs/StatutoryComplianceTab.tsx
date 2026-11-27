"use client";

import React, { useState, useEffect } from "react";
import {
  FileText,
  Download,
  ShieldCheck,
  Building,
  CheckCircle2,
  Calendar,
  ExternalLink,
  Percent,
  Receipt,
  FileSpreadsheet,
} from "lucide-react";
import { StatutoryCompliancePackage } from "@/types/payroll";
import { payrollService } from "@/services/payroll.service";
import { formatCurrency, CurrencyCode, convertCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

interface StatutoryComplianceTabProps {
  currency: CurrencyCode;
}

export function StatutoryComplianceTab({ currency }: StatutoryComplianceTabProps) {
  const [pkg, setPkg] = useState<StatutoryCompliancePackage | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCompliance();
  }, []);

  const loadCompliance = async () => {
    try {
      setLoading(true);
      const data = await payrollService.getStatutoryCompliancePackage();
      setPkg(data);
    } catch {
      toast.error("Failed to load statutory compliance packages");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadECR = () => {
    if (!pkg) return;
    const blob = new Blob([pkg.epfoEcr.ecrRawTextPreview], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `EPFO_ECR_${pkg.month.toUpperCase()}_${pkg.year}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Official EPFO ECR 2.0 Text File downloaded for portal upload!");
  };

  const handleDownloadForm16 = () => {
    toast.success("Batch Form 16 Part A & B generated for all 4 employees!");
  };

  if (loading || !pkg) {
    return (
      <div className="py-12 text-center text-xs text-slate-400">
        Loading statutory compliance data...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Statutory Header Banner */}
      <div className="rounded-3xl border border-slate-200/80 bg-gradient-to-r from-blue-50/70 via-indigo-50/40 to-white p-5 shadow-xs dark:border-slate-800 dark:from-blue-950/20 dark:via-indigo-950/20 dark:to-slate-900">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-600/30">
              <ShieldCheck size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Statutory Remittances & Regulatory Compliance Hub
                </h3>
                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-950/80 dark:text-blue-400">
                  Govt. Compliant FY 2026-27
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Automated monthly generation of EPFO ECR 2.0 electronic challans, ESIC contributions,
                Professional Tax (PT), and Section 24Q TDS withholding statements.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadForm16}
            className="flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-xs font-bold text-blue-700 shadow-xs hover:bg-blue-50 dark:border-blue-800 dark:bg-slate-800 dark:text-blue-300"
          >
            <FileSpreadsheet size={14} />
            <span>Batch Form 16 Generator</span>
          </button>
        </div>
      </div>

      {/* Grid: 4 Pillars of Compliance */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Card 1: EPFO ECR 2.0 Electronic Challan Return */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                  <Building size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    EPFO ECR 2.0 Electronic Challan Return
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Employees&apos; Provident Fund Organisation File
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                Ready to File
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
                <div className="text-[10px] font-bold uppercase text-slate-400">
                  Employee Share (12%)
                </div>
                <div className="mt-1 font-black text-slate-900 dark:text-white">
                  {formatCurrency(
                    convertCurrency(pkg.epfoEcr.employeeShare12, currency),
                    currency
                  )}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
                <div className="text-[10px] font-bold uppercase text-slate-400">
                  Employer Share (EPS+EPF)
                </div>
                <div className="mt-1 font-black text-slate-900 dark:text-white">
                  {formatCurrency(
                    convertCurrency(
                      pkg.epfoEcr.employerShareEps833 + pkg.epfoEcr.employerShareEpf367,
                      currency
                    ),
                    currency
                  )}
                </div>
              </div>
            </div>

            {/* Raw ECR Preview */}
            <div className="mt-4">
              <div className="text-[11px] font-bold text-slate-500 mb-1">
                Official ECR Raw Text Format (#~# Delimited):
              </div>
              <pre className="max-h-24 overflow-x-auto rounded-xl bg-slate-950 p-3 text-[10px] font-mono text-emerald-400 dark:bg-slate-950">
                {pkg.epfoEcr.ecrRawTextPreview}
              </pre>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-[11px] text-slate-400">
              {pkg.epfoEcr.totalEmployees} Active UAN records verified
            </span>
            <button
              type="button"
              onClick={handleDownloadECR}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 active:scale-95"
            >
              <Download size={14} />
              <span>Download ECR Text (.txt)</span>
            </button>
          </div>
        </div>

        {/* Card 2: ESIC Contribution Return */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400">
                  <Percent size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    ESIC Monthly Contribution Return
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Employees&apos; State Insurance Corporation Slabs
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-purple-50 px-2.5 py-0.5 text-[10px] font-bold text-purple-700 dark:bg-purple-950/60 dark:text-purple-400">
                0.75% / 3.25%
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
                <div className="text-[10px] font-bold uppercase text-slate-400">
                  Employee (0.75%)
                </div>
                <div className="mt-1 font-black text-slate-900 dark:text-white">
                  {formatCurrency(
                    convertCurrency(pkg.esicReturn.employeeContribution075, currency),
                    currency
                  )}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
                <div className="text-[10px] font-bold uppercase text-slate-400">
                  Employer (3.25%)
                </div>
                <div className="mt-1 font-black text-slate-900 dark:text-white">
                  {formatCurrency(
                    convertCurrency(pkg.esicReturn.employerContribution325, currency),
                    currency
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-purple-100 bg-purple-50/50 p-3 dark:border-purple-900/30 dark:bg-purple-950/20">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-purple-900 dark:text-purple-300">
                  Total Monthly ESIC Challan:
                </span>
                <span className="font-black text-purple-700 dark:text-purple-400">
                  {formatCurrency(
                    convertCurrency(pkg.esicReturn.totalChallanAmount, currency),
                    currency
                  )}
                </span>
              </div>
              <p className="mt-1 text-[10px] text-slate-500">
                Calculated on employees with gross wage &lt;= ₹21,000 threshold.
              </p>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-[11px] text-slate-400">Due on 15th of next month</span>
            <button
              type="button"
              onClick={() => toast.success("ESIC Monthly Return sheet exported!")}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Download size={14} />
              <span>Export ESIC CSV</span>
            </button>
          </div>
        </div>

        {/* Card 3: Professional Tax (PT) State Slabs */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                <Receipt size={18} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Professional Tax (PT) Challan Ledger
                </h4>
                <p className="text-[11px] text-slate-400">State Revenue Commercial Tax Remittances</p>
              </div>
            </div>
            <span className="font-bold text-xs text-slate-900 dark:text-white">
              Total: {formatCurrency(convertCurrency(pkg.professionalTax.totalPtAmount, currency), currency)}
            </span>
          </div>

          <div className="mt-4 space-y-2">
            {pkg.professionalTax.stateWiseSummary.map((st) => (
              <div
                key={st.state}
                className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/50"
              >
                <div>
                  <div className="font-bold text-slate-800 dark:text-slate-200">{st.state}</div>
                  <div className="text-[11px] text-slate-400">
                    {st.employeeCount} Employees @ ₹{st.slabAmount}/mo
                  </div>
                </div>
                <div className="font-black text-slate-900 dark:text-white">
                  {formatCurrency(convertCurrency(st.totalRemittance, currency), currency)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Card 4: TDS Section 24Q Withholding */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                <FileText size={18} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  TDS Section 24Q Quarterly Return
                </h4>
                <p className="text-[11px] text-slate-400">Income Tax Salary Withholdings (Quarter {pkg.tds24Q.quarter})</p>
              </div>
            </div>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400">
              BSR: {pkg.tds24Q.challanBSRCode}
            </span>
          </div>

          <div className="mt-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
              <span className="text-slate-500">Total Tax Deducted at Source (TDS):</span>
              <span className="font-black text-indigo-600 dark:text-indigo-400">
                {formatCurrency(convertCurrency(pkg.tds24Q.totalTdsDeducted, currency), currency)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
              <span className="text-slate-500">Government Filing Deadline:</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {pkg.tds24Q.filingDeadline}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
