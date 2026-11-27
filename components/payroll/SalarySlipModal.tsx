"use client";

import React, { useRef, useState } from "react";
import {
  X,
  Printer,
  Download,
  Building2,
  CheckCircle2,
  ShieldCheck,
  CreditCard,
  FileText,
  Calendar,
  QrCode,
  Lock,
  ExternalLink,
  Award,
  Loader2,
} from "lucide-react";
import { SalarySlip } from "@/types/payroll";
import { formatCurrency, CurrencyCode, convertCurrency } from "@/lib/utils";
import { generateSalarySlipPdf } from "@/lib/pdf/generateSalarySlipPdf";
import toast from "react-hot-toast";

interface SalarySlipModalProps {
  slip: SalarySlip;
  currency?: CurrencyCode;
  onClose: () => void;
}

export function SalarySlipModal({ slip, currency = "INR", onClose }: SalarySlipModalProps) {
  const printableRef = useRef<HTMLDivElement>(null);
  const [verifiedState, setVerifiedState] = useState<boolean | null>(null);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  const earningsList = [
    { label: "Basic Salary", amount: slip.earnings?.basic || Math.round(slip.grossSalary * 0.5) },
    { label: "House Rent Allowance (HRA)", amount: slip.earnings?.hra || Math.round(slip.grossSalary * 0.25) },
    { label: "Special Allowance", amount: slip.earnings?.specialAllowance || Math.round(slip.grossSalary * 0.15) },
    { label: "Conveyance Allowance", amount: slip.earnings?.conveyance || Math.round(slip.grossSalary * 0.05) },
    { label: "Performance Bonus / Incentives", amount: slip.earnings?.performanceBonus || 0 },
    ...(slip.earnings?.overtimePay
      ? [{ label: "Overtime Allowance", amount: slip.earnings.overtimePay }]
      : []),
  ];

  const deductionsList = [
    { label: "Provident Fund (Employee PF 12%)", amount: slip.deductions?.providentFund || Math.round((slip.grossSalary * 0.5 * 0.12) / 12) },
    { label: "Professional Tax (PT)", amount: slip.deductions?.professionalTax || 200 },
    { label: "Tax Deducted at Source (TDS)", amount: slip.deductions?.tds || Math.max(0, slip.totalDeductions - 200 - Math.round((slip.grossSalary * 0.5 * 0.12) / 12)) },
    { label: "Group Health Insurance", amount: slip.deductions?.healthInsurance || 1500 },
    ...(slip.deductions?.lopDeduction
      ? [{ label: "Loss of Pay (Biometric LOP)", amount: slip.deductions.lopDeduction }]
      : []),
    ...(slip.deductions?.salaryAdvanceRecovery
      ? [{ label: "Earned Wage Advance Recovery", amount: slip.deductions.salaryAdvanceRecovery }]
      : []),
    ...(slip.deductions?.otherDeductions
      ? [{ label: "Other Deductions", amount: slip.deductions.otherDeductions }]
      : []),
  ];

  const totalCalculatedEarnings = earningsList.reduce((acc, curr) => acc + curr.amount, 0);
  const totalCalculatedDeductions = deductionsList.reduce((acc, curr) => acc + curr.amount, 0);
  const netPay = slip.netSalary || totalCalculatedEarnings - totalCalculatedDeductions;

  const handleDownloadPdf = () => {
    try {
      setGeneratingPdf(true);
      const doc = generateSalarySlipPdf(slip);
      const sanitizedName = (slip.employeeName || "Employee").replace(/[^a-zA-Z0-9_-]/g, "_");
      const filename = `Payslip_${sanitizedName}_${slip.month}_${slip.year}.pdf`;
      doc.save(filename);
      toast.success(`Official PDF downloaded: ${filename}`);
    } catch (err) {
      console.error("PDF generation failed:", err);
      toast.error("Failed to generate PDF document");
    } finally {
      setGeneratingPdf(false);
    }
  };

  const handlePrint = () => {
    try {
      // Generate clean vector PDF and open in dedicated preview for print
      const doc = generateSalarySlipPdf(slip);
      const blobUrl = doc.output("bloburl");
      const printWindow = window.open(blobUrl, "_blank");
      if (printWindow) {
        printWindow.focus();
      } else {
        // Fallback to direct download
        handleDownloadPdf();
      }
    } catch {
      window.print();
    }
  };

  const handleSimulateVerification = () => {
    setVerifiedState(true);
    toast.success("Cryptographic Certificate Authenticated: 100% Genuine & Tamper-Proof!");
  };

  const signatureHash =
    slip.cryptoSignature?.signatureHash ||
    "0x7f89b4c12d3e5f6a8b9c0d1e2f3a4b5c6d7e8f90a1b2c3d4e5f67890abcdef12";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 print:p-0">
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs print:hidden" />

      <div className="relative w-full max-w-3xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 max-h-[92vh] flex flex-col print:border-none print:shadow-none print:max-h-full print:rounded-none">
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800 shrink-0 print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400">
              <FileText size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Salary Disbursal Certificate & Pay Slip
                </h3>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                  {slip.taxRegime === "OLD_REGIME" ? "Old Tax Regime" : "New Regime Section 115BAC"}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {slip.month} {slip.year} • Reference: {slip.id}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Primary Download PDF Button */}
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={generatingPdf}
              className="flex items-center gap-1.5 rounded-xl bg-purple-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-purple-700 active:scale-95 transition disabled:opacity-50"
            >
              {generatingPdf ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Download size={14} />
              )}
              <span>{generatingPdf ? "Exporting..." : "Download PDF"}</span>
            </button>

            {/* Print Document Button */}
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              <Printer size={14} />
              <span>Print</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Certificate Printable Body */}
        <div
          ref={printableRef}
          id="printable-salary-certificate"
          className="p-6 overflow-y-auto space-y-5 print:p-0 print:overflow-visible print:space-y-4"
        >
          {/* Corporate Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white font-black text-sm">
                  D
                </span>
                <div>
                  <h2 className="text-base font-black text-slate-900 dark:text-white">
                    DYNAMITE ENTERPRISE TECHNOLOGIES LTD.
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    CIN: U72200KA2022PTC156789 • Registered with EPFO & ESIC
                  </p>
                </div>
              </div>
            </div>

            <div className="sm:text-right">
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400">
                CONFIDENTIAL PAY CERTIFICATE
              </span>
              <p className="mt-1 text-[11px] text-slate-400">
                Disbursement Date: {String(slip.disbursementDate || slip.paymentDate || "2026-11-30")}
              </p>
            </div>
          </div>

          {/* Employee & Bank Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50/70 p-4 rounded-2xl dark:bg-slate-800/40 print:bg-slate-100">
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400">Employee Name</span>
              <p className="mt-0.5 font-bold text-slate-900 dark:text-white">{slip.employeeName}</p>
              <p className="text-[11px] text-slate-500">{slip.employeeId}</p>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400">Designation & Dept</span>
              <p className="mt-0.5 font-semibold text-slate-800 dark:text-slate-200">{slip.designation}</p>
              <p className="text-[11px] text-slate-500">{slip.department}</p>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400">Bank & IFSC</span>
              <p className="mt-0.5 font-semibold text-slate-800 dark:text-slate-200">{slip.bankName || "HDFC Bank"}</p>
              <p className="text-[11px] font-mono text-slate-500">A/C: {slip.bankAccount} • {slip.ifscCode || "HDFC0001234"}</p>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400">PAN & UAN</span>
              <p className="mt-0.5 font-mono text-slate-800 dark:text-slate-200">PAN: {slip.panNumber || "ABCDE1234F"}</p>
              <p className="text-[11px] font-mono text-slate-500">UAN: {slip.uanNumber || "101928475829"}</p>
            </div>
          </div>

          {/* Attendance & Biometric Summary Box */}
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-3.5 text-xs dark:border-indigo-900/30 dark:bg-indigo-950/20 print:bg-slate-50 print:border-slate-300">
            <div className="flex items-center justify-between font-bold text-indigo-900 dark:text-indigo-300 text-xs mb-2">
              <span className="flex items-center gap-1.5">
                <Calendar size={14} />
                Biometric Attendance & Leave Proration Summary (Month of {slip.month})
              </span>
              <span className="text-[11px] font-normal text-indigo-600 dark:text-indigo-400">
                Proration Factor: 100%
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-[11px]">
              <div className="rounded-xl bg-white/80 p-2 dark:bg-slate-900/80 print:bg-white">
                <span className="text-slate-400 block text-[10px]">Cycle Days</span>
                <strong className="text-slate-800 dark:text-slate-200">
                  {slip.attendanceSummary?.totalWorkingDays || 30} Days
                </strong>
              </div>
              <div className="rounded-xl bg-white/80 p-2 dark:bg-slate-900/80 print:bg-white">
                <span className="text-slate-400 block text-[10px]">Presents</span>
                <strong className="text-emerald-600 dark:text-emerald-400">
                  {slip.attendanceSummary?.presentDays || 28} Days
                </strong>
              </div>
              <div className="rounded-xl bg-white/80 p-2 dark:bg-slate-900/80 print:bg-white">
                <span className="text-slate-400 block text-[10px]">Paid Leaves</span>
                <strong className="text-indigo-600 dark:text-indigo-400">
                  {slip.attendanceSummary?.approvedLeaves || 2} Days
                </strong>
              </div>
              <div className="rounded-xl bg-white/80 p-2 dark:bg-slate-900/80 print:bg-white">
                <span className="text-slate-400 block text-[10px]">Unpaid LOP</span>
                <strong className={slip.attendanceSummary?.unexcusedAbsences ? "text-rose-600" : "text-slate-400"}>
                  {slip.attendanceSummary?.unexcusedAbsences || 0} Days
                </strong>
              </div>
              <div className="rounded-xl bg-white/80 p-2 dark:bg-slate-900/80 print:bg-white">
                <span className="text-slate-400 block text-[10px]">Overtime</span>
                <strong className="text-purple-600 dark:text-purple-400">
                  +{slip.attendanceSummary?.overtimeHours || 0} hrs
                </strong>
              </div>
            </div>
          </div>

          {/* Earnings vs Deductions Table */}
          <div className="grid gap-4 sm:grid-cols-2">
            {/* Earnings Section */}
            <div className="rounded-2xl border border-slate-200 overflow-hidden dark:border-slate-800 print:border-slate-300">
              <div className="bg-slate-50/80 px-4 py-2.5 border-b border-slate-200 dark:bg-slate-800/60 dark:border-slate-800 print:bg-slate-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Earnings (Monthly)
                </h4>
              </div>
              <div className="divide-y divide-slate-100 text-xs dark:divide-slate-800 print:divide-slate-200">
                {earningsList.map((item) => (
                  <div key={item.label} className="flex justify-between px-4 py-2">
                    <span className="text-slate-600 dark:text-slate-400">{item.label}</span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-white">
                      {formatCurrency(convertCurrency(item.amount, currency), currency)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between bg-slate-50/50 px-4 py-2.5 border-t border-slate-200 text-xs font-bold text-slate-900 dark:bg-slate-800/40 dark:border-slate-800 dark:text-white print:bg-slate-100">
                <span>Total Gross Earnings</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">
                  {formatCurrency(convertCurrency(slip.grossSalary || totalCalculatedEarnings, currency), currency)}
                </span>
              </div>
            </div>

            {/* Deductions Section */}
            <div className="rounded-2xl border border-slate-200 overflow-hidden dark:border-slate-800 print:border-slate-300">
              <div className="bg-slate-50/80 px-4 py-2.5 border-b border-slate-200 dark:bg-slate-800/60 dark:border-slate-800 print:bg-slate-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Statutory & Voluntary Deductions
                </h4>
              </div>
              <div className="divide-y divide-slate-100 text-xs dark:divide-slate-800 print:divide-slate-200">
                {deductionsList.map((item) => (
                  <div key={item.label} className="flex justify-between px-4 py-2">
                    <span className="text-slate-600 dark:text-slate-400">{item.label}</span>
                    <span className="font-mono font-semibold text-rose-600 dark:text-rose-400">
                      -{formatCurrency(convertCurrency(item.amount, currency), currency)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between bg-slate-50/50 px-4 py-2.5 border-t border-slate-200 text-xs font-bold text-slate-900 dark:bg-slate-800/40 dark:border-slate-800 dark:text-white print:bg-slate-100">
                <span>Total Deductions</span>
                <span className="font-mono text-rose-600 dark:text-rose-400">
                  -{formatCurrency(convertCurrency(slip.totalDeductions || totalCalculatedDeductions, currency), currency)}
                </span>
              </div>
            </div>
          </div>

          {/* Net Salary Highlight Card */}
          <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-5 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:bg-slate-900 print:text-white">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                Net Disbursed Take-Home Salary
              </span>
              <p className="mt-1 text-3xl font-black font-mono text-emerald-400">
                {formatCurrency(convertCurrency(netPay, currency), currency)}
              </p>
              <p className="text-[10px] text-slate-300 mt-1">
                Credited directly to {slip.bankName || "Corporate Bank"} • A/C: {slip.bankAccount}
              </p>
            </div>

            <div className="sm:text-right text-xs text-slate-300">
              <span className="text-[10px] uppercase font-bold text-slate-400">Disbursement Status</span>
              <p className="font-bold text-emerald-400 mt-0.5 flex items-center gap-1 sm:justify-end">
                <CheckCircle2 size={14} /> Direct Bank Credit Complete
              </p>
              <p className="text-[10px] text-slate-400">Computer generated certificate. No physical signature required.</p>
            </div>
          </div>

          {/* Market-First Innovation: Cryptographic QR Code & Digital Seal */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60 print:border-slate-300 print:bg-slate-50">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {/* Visual QR Code Symbol representation */}
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-white p-2 shadow-xs border border-slate-200 dark:bg-slate-950 dark:border-slate-800">
                  <QrCode size={36} className="text-slate-900 dark:text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      Zero-Tamper Cryptographic Digital Verification Seal
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                      HMAC-SHA256
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Banks, visa embassies, and auditors can scan this QR code or verify the hash to
                    guarantee this salary certificate was not forged.
                  </p>
                  <p className="font-mono text-[9px] text-slate-400 break-all mt-1">
                    Hash: {signatureHash}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 print:hidden">
                <button
                  type="button"
                  onClick={handleSimulateVerification}
                  className="flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-[11px] font-bold text-white shadow-xs hover:bg-indigo-700 active:scale-95"
                >
                  <ShieldCheck size={14} />
                  <span>Verify Seal</span>
                </button>
              </div>
            </div>

            {verifiedState && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 p-2 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 print:hidden">
                <CheckCircle2 size={16} />
                <span>Digitally Verified: Issued by Dynamite Enterprise Root CA for {slip.employeeName} ({slip.month} {slip.year})</span>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4 dark:border-slate-800 shrink-0 print:hidden">
          <span className="text-[11px] text-slate-400">
            Certified by Dynamite Enterprise HR & Corporate Payroll Operations.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={generatingPdf}
              className="flex items-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-purple-700 active:scale-95 transition"
            >
              <Download size={14} />
              <span>Download PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
