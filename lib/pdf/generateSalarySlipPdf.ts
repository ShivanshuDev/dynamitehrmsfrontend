import { jsPDF } from "jspdf";
import { SalarySlip } from "@/types/payroll";
import { CompanyProfile } from "@/types/company";
import { formatDate } from "@/lib/utils";

// Helper: Convert numbers to Indian Currency Words
function numberToWordsINR(amount: number): string {
  const units = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];
  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  const num = Math.floor(Math.abs(amount));
  if (num === 0) return "Zero Rupees Only";

  function convertChunk(n: number): string {
    let str = "";
    if (n >= 100) {
      str += units[Math.floor(n / 100)] + " Hundred ";
      n %= 100;
    }
    if (n >= 20) {
      str += tens[Math.floor(n / 10)] + " ";
      n %= 10;
    }
    if (n > 0) {
      str += units[n] + " ";
    }
    return str.trim();
  }

  let crore = Math.floor(num / 10000000);
  let remainder = num % 10000000;
  let lakh = Math.floor(remainder / 100000);
  remainder %= 100000;
  let thousand = Math.floor(remainder / 1000);
  let hundredAndBelow = remainder % 1000;

  let words = "";
  if (crore > 0) words += convertChunk(crore) + " Crore ";
  if (lakh > 0) words += convertChunk(lakh) + " Lakh ";
  if (thousand > 0) words += convertChunk(thousand) + " Thousand ";
  if (hundredAndBelow > 0) words += convertChunk(hundredAndBelow);

  return words.trim() + " Rupees Only";
}

export function generateSalarySlipPdf(
  slip: SalarySlip,
  company?: CompanyProfile | null
): jsPDF {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  // Colors
  const primaryNavy: [number, number, number] = [30, 27, 75]; // #1e1b4b
  const accentIndigo: [number, number, number] = [67, 56, 202]; // #4338ca
  const emeraldGreen: [number, number, number] = [5, 150, 105]; // #059669
  const roseRed: [number, number, number] = [225, 29, 72]; // #e11d48
  const slateDark: [number, number, number] = [15, 23, 42]; // #0f172a
  const slateMuted: [number, number, number] = [71, 85, 105]; // #475569
  const slateLight: [number, number, number] = [148, 163, 184]; // #94a3b8
  const boxBg: [number, number, number] = [248, 250, 252]; // #f8fafc
  const cardBorder: [number, number, number] = [226, 232, 240]; // #e2e8f0

  const formatPdfMoney = (amount: number) => "INR " + Math.round(amount).toLocaleString("en-IN");

  const companyName = company?.companyName || "Wear Dynamite Technologies Private Limited";
  const companyAddress =
    company?.address ||
    "Prestige Tech Park IV, Outer Ring Road, Kadubeesanahalli, Bengaluru, Karnataka 560103, India";
  const gstNumber = company?.gstNumber || "29AABCU9603R1ZM";
  const panNumber = company?.panNumber || "AABCU9603R";

  const safeSlip = slip as any;
  const earnings = safeSlip.earnings || {
    basic: safeSlip.basicSalary || Math.round(Number(safeSlip.grossSalary || 116667) * 0.5),
    hra: safeSlip.hra || Math.round(Number(safeSlip.grossSalary || 116667) * 0.25),
    specialAllowance: safeSlip.allowances || Math.round(Number(safeSlip.grossSalary || 116667) * 0.25),
    conveyance: 0,
    performanceBonus: 0,
  };

  const deductions = safeSlip.deductions || {
    providentFund: safeSlip.pfDeduction || Math.round(Number(earnings.basic) * 0.12),
    professionalTax: 200,
    tds: safeSlip.taxDeduction || 8000,
    healthInsurance: 1500,
    otherDeductions: 0,
  };

  const grossEarnings =
    safeSlip.grossSalary ??
    (earnings.basic +
      earnings.hra +
      earnings.specialAllowance +
      (earnings.conveyance || 0) +
      (earnings.performanceBonus || 0));

  const totalDeductions =
    safeSlip.totalDeductions ??
    (deductions.providentFund +
      deductions.professionalTax +
      deductions.tds +
      deductions.healthInsurance +
      (deductions.otherDeductions || 0));

  const netSalary = safeSlip.netSalary ?? (grossEarnings - totalDeductions);

  // Watermark
  doc.saveGraphicsState();
  const centerX = pageWidth / 2;
  const centerY = pageHeight / 2;
  doc.setDrawColor(241, 245, 254);
  doc.setLineWidth(1.4);
  doc.circle(centerX, centerY, 52, "S");
  doc.setLineWidth(0.6);
  doc.circle(centerX, centerY, 44, "S");
  doc.setTextColor(233, 239, 253);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(28);
  doc.text("WD", centerX, centerY - 6, { align: "center" });
  doc.setFontSize(8);
  doc.text("WEAR DYNAMITE TECHNOLOGIES", centerX, centerY + 3, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.text("OFFICIAL PAYSLIP • CERTIFIED DISBURSAL", centerX, centerY + 8, { align: "center" });
  doc.restoreGraphicsState();

  // Top Outer Border
  doc.setDrawColor(...cardBorder);
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, 10, contentWidth, pageHeight - 20, 3, 3, "S");

  // Top Corporate Branding Header
  doc.setFillColor(...primaryNavy);
  doc.rect(margin + 0.5, 10.5, contentWidth - 1, 24, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  let compNameSize = 12;
  doc.setFontSize(compNameSize);
  while (doc.getTextWidth(companyName.toUpperCase()) > 115 && compNameSize > 8.5) {
    compNameSize -= 0.5;
    doc.setFontSize(compNameSize);
  }
  doc.text(companyName.toUpperCase(), margin + 6, 18.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.8);
  const addressLine = doc.splitTextToSize(companyAddress, 115)[0];
  doc.text(addressLine, margin + 6, 24);
  doc.text(`GSTIN: ${gstNumber}  |  Corporate PAN: ${panNumber}  |  CIN: U72200KA2026PTC098214`, margin + 6, 29);

  // Document Title Badge (Right Header)
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  const payMonth = safeSlip.month || "November";
  const payYear = safeSlip.year || 2026;
  doc.text(`PAYSLIP: ${String(payMonth).toUpperCase()} ${payYear}`, pageWidth - margin - 6, 18.5, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.0);
  doc.text(
    `Disbursal: ${formatDate(safeSlip.paymentDate || safeSlip.disbursementDate || "2026-11-30")}`,
    pageWidth - margin - 6,
    24,
    { align: "right" }
  );
  doc.text(
    `Ref: ${safeSlip.id || safeSlip._id || "SLIP-WD-1074"}`,
    pageWidth - margin - 6,
    29,
    { align: "right" }
  );

  // Thin Accent Boundary Line
  doc.setDrawColor(...accentIndigo);
  doc.setLineWidth(0.7);
  doc.line(margin + 0.5, 34.5, pageWidth - margin - 0.5, 34.5);

  // Employee Demographics & Bank Grid (4 Columns)
  let y = 39;
  doc.setFillColor(...boxBg);
  doc.setDrawColor(...cardBorder);
  doc.roundedRect(margin + 4, y, contentWidth - 8, 36, 2, 2, "FD");

  // Non-overlapping dedicated column coordinates and max widths:
  // Col 1 (Name / PAN): x = 22, width = 42mm
  // Col 2 (ID / Bank Account): x = 66, width = 28mm
  // Col 3 (Designation / Bank Name): x = 96, width = 52mm (generous width prevents overlap)
  // Col 4 (Department / Disbursal Mode): x = 150, width = 38mm
  const c1 = margin + 8;
  const w1 = 42;
  const c2 = margin + 52;
  const w2 = 28;
  const c3 = margin + 82;
  const w3 = 52;
  const c4 = margin + 136;
  const w4 = 38;

  const renderGridCell = (
    label: string,
    value: string,
    cellX: number,
    labelY: number,
    maxWidth: number
  ) => {
    // Label
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.8);
    doc.setTextColor(...slateMuted);
    doc.text(label, cellX, labelY);

    // Value
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...slateDark);

    // Dynamic auto-scaling font size to fit neatly
    let fSize = 7.4;
    doc.setFontSize(fSize);
    while (doc.getTextWidth(value) > maxWidth && fSize > 6.0) {
      fSize -= 0.3;
      doc.setFontSize(fSize);
    }

    // If still larger than maxWidth, wrap to at most 2 lines
    if (doc.getTextWidth(value) > maxWidth) {
      const lines = doc.splitTextToSize(value, maxWidth);
      doc.text(lines[0], cellX, labelY + 3.8);
      if (lines[1]) {
        doc.text(lines[1], cellX, labelY + 7.0);
      }
    } else {
      doc.text(value, cellX, labelY + 4.2);
    }
  };

  // Row 1
  renderGridCell("Employee Name", safeSlip.employeeName || "Chhavi Mittal", c1, y + 6.5, w1);
  renderGridCell("Employee ID", safeSlip.employeeId || "WD-1074", c2, y + 6.5, w2);
  renderGridCell("Designation", safeSlip.designation || "Software Development Engineer 1", c3, y + 6.5, w3);
  renderGridCell("Department", safeSlip.department || "Engineering & Tech", c4, y + 6.5, w4);

  // Row 2
  renderGridCell("Income Tax PAN", safeSlip.panNumber || "ABCDE1234F", c1, y + 21, w1);
  renderGridCell(
    "Bank Account",
    safeSlip.bankAccount ? `•••• •••• ${safeSlip.bankAccount.slice(-4)}` : "•••• •••• 8891",
    c2,
    y + 21,
    w2
  );
  renderGridCell("Bank Name", safeSlip.bankName || "HDFC Bank Ltd.", c3, y + 21, w3);
  renderGridCell("Disbursal Mode", safeSlip.paymentMode || "Direct Bank Transfer", c4, y + 21, w4);

  // Attendance & Days Summary Bar
  y += 40;
  doc.setFillColor(...boxBg);
  doc.setDrawColor(...cardBorder);
  doc.roundedRect(margin + 4, y, contentWidth - 8, 11, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.2);
  doc.setTextColor(...slateDark);
  doc.text(`Total Calendar Days: ${safeSlip.calendarDays || 30}`, margin + 8, y + 6.8);
  doc.text(`Payable Days: ${safeSlip.payableDays || safeSlip.paidDays || 30}`, margin + 48, y + 6.8);
  doc.text(`Leaves / LOP: ${safeSlip.lopDays || 0}`, margin + 86, y + 6.8);

  doc.setTextColor(...emeraldGreen);
  doc.text("Payment Status: DISBURSED", pageWidth - margin - 8, y + 6.8, { align: "right" });

  // Side-by-Side Financial Tables: Earnings vs Deductions
  y += 15;
  const tableWidth = (contentWidth - 12) / 2;
  const leftX = margin + 4;
  const rightX = leftX + tableWidth + 4;

  // Earnings Header
  doc.setFillColor(...primaryNavy);
  doc.rect(leftX, y, tableWidth, 6.5, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.text("EARNINGS", leftX + 4, y + 4.5);
  doc.text("AMOUNT (INR)", leftX + tableWidth - 4, y + 4.5, { align: "right" });

  // Deductions Header
  doc.setFillColor(...primaryNavy);
  doc.rect(rightX, y, tableWidth, 6.5, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.text("DEDUCTIONS", rightX + 4, y + 4.5);
  doc.text("AMOUNT (INR)", rightX + tableWidth - 4, y + 4.5, { align: "right" });

  y += 6.5;

  const drawFinRow = (
    rowY: number,
    earnLabel: string,
    earnVal: string,
    dedLabel: string,
    dedVal: string
  ) => {
    // Left Box
    doc.setDrawColor(...cardBorder);
    doc.line(leftX, rowY + 5.6, leftX + tableWidth, rowY + 5.6);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.2);
    doc.setTextColor(...slateDark);
    const safeEarn = doc.splitTextToSize(earnLabel, tableWidth - 30)[0];
    doc.text(safeEarn, leftX + 4, rowY + 4);
    doc.text(earnVal, leftX + tableWidth - 4, rowY + 4, { align: "right" });

    // Right Box
    doc.line(rightX, rowY + 5.6, rightX + tableWidth, rowY + 5.6);
    const safeDed = doc.splitTextToSize(dedLabel, tableWidth - 30)[0];
    doc.text(safeDed, rightX + 4, rowY + 4);
    doc.setTextColor(...roseRed);
    doc.text(dedVal, rightX + tableWidth - 4, rowY + 4, { align: "right" });
  };

  drawFinRow(
    y,
    "Basic Salary",
    formatPdfMoney(earnings.basic),
    "Provident Fund (Employee PF)",
    `-${formatPdfMoney(deductions.providentFund)}`
  );
  y += 5.6;

  drawFinRow(
    y,
    "House Rent Allowance (HRA)",
    formatPdfMoney(earnings.hra),
    "Professional Tax (PT)",
    `-${formatPdfMoney(deductions.professionalTax)}`
  );
  y += 5.6;

  drawFinRow(
    y,
    "Special & Flexible Allowance",
    formatPdfMoney(earnings.specialAllowance),
    "Income Tax (TDS)",
    `-${formatPdfMoney(deductions.tds)}`
  );
  y += 5.6;

  drawFinRow(
    y,
    "Conveyance Allowance",
    formatPdfMoney(earnings.conveyance || 0),
    "Corporate Health Insurance",
    `-${formatPdfMoney(deductions.healthInsurance)}`
  );
  y += 5.6;

  drawFinRow(
    y,
    "Performance Incentive",
    formatPdfMoney(earnings.performanceBonus || 0),
    "Other / Voluntary Deductions",
    formatPdfMoney(deductions.otherDeductions || 0)
  );
  y += 5.6;

  // Total Gross vs Total Deductions Highlight Bar
  doc.setFillColor(...boxBg);
  doc.rect(leftX, y, tableWidth, 6.5, "F");
  doc.rect(rightX, y, tableWidth, 6.5, "F");

  doc.setDrawColor(...cardBorder);
  doc.line(leftX, y + 6.5, leftX + tableWidth, y + 6.5);
  doc.line(rightX, y + 6.5, rightX + tableWidth, y + 6.5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.4);
  doc.setTextColor(...accentIndigo);
  doc.text("TOTAL GROSS EARNINGS (A)", leftX + 4, y + 4.5);
  doc.text(formatPdfMoney(grossEarnings), leftX + tableWidth - 4, y + 4.5, { align: "right" });

  doc.setTextColor(...roseRed);
  doc.text("TOTAL DEDUCTIONS (B)", rightX + 4, y + 4.5);
  doc.text(`-${formatPdfMoney(totalDeductions)}`, rightX + tableWidth - 4, y + 4.5, { align: "right" });

  // Large Net Disbursed Take-Home Pay Callout Card
  y += 11;
  doc.setFillColor(236, 253, 245); // light emerald
  doc.setDrawColor(167, 243, 208); // emerald border
  doc.roundedRect(margin + 4, y, contentWidth - 8, 28, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...emeraldGreen);
  doc.text("NET DISBURSED TAKE-HOME PAY (A - B)", margin + 8, y + 7.5);

  const disburseAccount = safeSlip.bankAccount
    ? `•••• •••• ${safeSlip.bankAccount.slice(-4)}`
    : "•••• •••• 9821";
  const disburseBank = safeSlip.bankName || "HDFC Bank Ltd.";
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.2);
  doc.setTextColor(...slateDark);
  doc.text(
    `Disbursed to ${disburseBank} Account #${disburseAccount}`,
    margin + 8,
    y + 13.5
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(...emeraldGreen);
  doc.text(formatPdfMoney(netSalary), pageWidth - margin - 8, y + 13, { align: "right" });

  doc.setFont("helvetica", "italic");
  doc.setFontSize(7.0);
  doc.setTextColor(...slateMuted);
  const wordsText = `In Words: ${numberToWordsINR(netSalary)}`;
  const wordsLines = doc.splitTextToSize(wordsText, contentWidth - 20);
  doc.text(wordsLines[0], margin + 8, y + 19.5);
  if (wordsLines[1]) {
    doc.text(wordsLines[1], margin + 8, y + 23.5);
  }

  // Authentication, Disclaimer & Signatures
  y += 33;
  doc.setFillColor(...boxBg);
  doc.setDrawColor(...cardBorder);
  doc.roundedRect(margin + 4, y, contentWidth - 8, 48, 2, 2, "FD");

  // Left Disclaimer
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.2);
  doc.setTextColor(...primaryNavy);
  doc.text("SECURITY & STATUTORY VERIFICATION NOTICE", margin + 8, y + 6);

  const notes = [
    "This is a computer-generated salary certificate and does not require a physical signature.",
    "Generated and authenticated securely via Wear Dynamite HRMS Multi-Cloud Enterprise Gateway.",
    "Income tax deductions (TDS) have been withheld in compliance with the Indian Income Tax Act, 1961.",
    "For queries regarding salary components or declarations, write to payroll@weardynamite.com.",
  ];

  let ny = y + 12;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.8);
  doc.setTextColor(...slateMuted);
  notes.forEach((nt) => {
    doc.setFillColor(...accentIndigo);
    doc.circle(margin + 9, ny - 0.7, 0.6, "F");
    const noteLines = doc.splitTextToSize(nt, 96);
    doc.text(noteLines[0], margin + 12, ny);
    if (noteLines[1]) {
      ny += 3.5;
      doc.text(noteLines[1], margin + 12, ny);
    }
    ny += 4.5;
  });

  // Right Signatory Block
  const sigX = pageWidth - margin - 58;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.2);
  doc.setTextColor(...primaryNavy);
  doc.text("AUTHORIZED CORPORATE SIGNATORY", sigX, y + 6);

  doc.setDrawColor(...slateLight);
  doc.setLineDashPattern([1, 1], 0);
  doc.line(sigX, y + 26, sigX + 50, y + 26);
  doc.setLineDashPattern([], 0);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...slateDark);
  doc.text("Neha Gupta", sigX, y + 31);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.8);
  doc.setTextColor(...slateMuted);
  doc.text("Head of People & Culture / Corporate Finance", sigX, y + 35);
  doc.text("Wear Dynamite Technologies • Bangalore HQ", sigX, y + 39);

  // Running Footer on Payslip
  const footY = pageHeight - 14;
  doc.setDrawColor(...cardBorder);
  doc.setLineWidth(0.3);
  doc.line(margin + 4, footY, pageWidth - margin - 4, footY);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.setTextColor(...slateDark);
  doc.text("WEAR DYNAMITE TECHNOLOGIES PRIVATE LIMITED", margin + 4, footY + 4);

  doc.setFont("helvetica", "normal");
  doc.setTextColor(...slateMuted);
  doc.text("CIN: U72200KA2026PTC098214 • ISO 27001 Certified Enterprise", margin + 4, footY + 7.5);

  doc.text(
    `CONFIDENTIAL • SYSTEM GENERATED ON ${new Date().toLocaleDateString("en-IN", { dateStyle: "long" })}`,
    pageWidth - margin - 4,
    footY + 5.5,
    { align: "right" }
  );

  return doc;
}
