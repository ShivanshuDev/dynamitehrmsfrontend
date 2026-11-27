import { jsPDF } from "jspdf";
import { ExpenseClaim } from "@/types/expense";
import { CompanyProfile } from "@/types/company";

export function generateExpenseVoucherPdf(
  claim: ExpenseClaim,
  company?: CompanyProfile | null
): jsPDF {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  // 1. Corporate Top Banner
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(margin, 12, contentWidth, 24, "F");

  // Accent Line
  doc.setFillColor(99, 102, 241); // indigo-500
  doc.rect(margin, 36, contentWidth, 1.5, "F");

  // Company Name
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  const companyTitle = (company?.companyName || "WEARDYNAMITE TECHNOLOGIES PRIVATE LIMITED").toUpperCase();
  doc.text(companyTitle, margin + 6, 21);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  doc.text("OFFICIAL EXPENSE REIMBURSEMENT CLAIM VOUCHER", margin + 6, 28);
  doc.text("Corporate Finance, Audit & Statutory Tax Compliance Ready", margin + 6, 32);

  // Voucher ID & Status Badge (Top Right)
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text(claim.claimNumber || claim.id, pageWidth - margin - 6, 22, { align: "right" });

  doc.setFontSize(8);
  const isApproved = claim.status === "approved" || claim.status === "reimbursed";
  if (claim.status === "reimbursed") {
    doc.setTextColor(110, 231, 183); // emerald-300
    doc.text("[ SETTLED IN PAYROLL ]", pageWidth - margin - 6, 30, { align: "right" });
  } else if (claim.status === "approved") {
    doc.setTextColor(147, 197, 253); // blue-300
    doc.text("[ APPROVED FOR PAYROLL ]", pageWidth - margin - 6, 30, { align: "right" });
  } else if (claim.status === "rejected") {
    doc.setTextColor(253, 164, 175); // rose-300
    doc.text("[ REJECTED ]", pageWidth - margin - 6, 30, { align: "right" });
  } else {
    doc.setTextColor(253, 230, 138); // amber-300
    doc.text("[ PENDING REVIEW ]", pageWidth - margin - 6, 30, { align: "right" });
  }

  // 2. Claimant & Merchant Information Cards
  let y = 43;
  const colWidth = (contentWidth - 6) / 2;

  // Box 1: Employee Requester Card
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, colWidth, 34, 2, 2, "FD");

  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.text("CLAIMANT / EMPLOYEE DETAILS", margin + 5, y + 6);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(9);
  doc.text(claim.employeeName, margin + 5, y + 12);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(`Employee ID: ${claim.employeeId}`, margin + 5, y + 17);
  doc.text(`Department: ${claim.department}`, margin + 5, y + 22);
  doc.text(`Submitted On: ${claim.createdAt}`, margin + 5, y + 27);

  // Box 2: Merchant & Invoice Card
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin + colWidth + 6, y, colWidth, 34, 2, 2, "FD");

  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.text("MERCHANT & INVOICE DETAILS", margin + colWidth + 11, y + 6);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(9);
  doc.text(doc.splitTextToSize(claim.merchantName, colWidth - 10), margin + colWidth + 11, y + 12);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(`Invoice Date: ${claim.invoiceDate}`, margin + colWidth + 11, y + 20);
  doc.text(`GSTIN / Tax ID: ${claim.merchantGstin || "N/A (Standard Retail Receipt)"}`, margin + colWidth + 11, y + 25);
  doc.text(`Category: ${claim.category}`, margin + colWidth + 11, y + 30);

  // 3. Itemized Claim Breakdown Table
  y += 40;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text("ITEMIZED EXPENSE & REIMBURSEMENT SPECIFICATION", margin, y);
  y += 3;

  // Table Header
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(203, 213, 225);
  doc.rect(margin, y, contentWidth, 8, "FD");

  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  doc.text("CATEGORY", margin + 4, y + 5.5);
  doc.text("PARTICULARS & BUSINESS JUSTIFICATION", margin + 48, y + 5.5);
  doc.text("TAX / GST", margin + 130, y + 5.5);
  doc.text("AMOUNT (INR)", pageWidth - margin - 4, y + 5.5, { align: "right" });

  y += 8;

  // Table Row
  const rowHeight = claim.isMileageClaim ? 28 : 22;
  doc.setFillColor(255, 255, 255);
  doc.rect(margin, y, contentWidth, rowHeight, "S");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text(claim.category, margin + 4, y + 6);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  const descLines = doc.splitTextToSize(claim.description, 78);
  doc.text(descLines, margin + 48, y + 6);

  if (claim.isMileageClaim && claim.mileage) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(7);
    doc.setTextColor(99, 102, 241);
    doc.text(
      `🚗 Route: ${claim.mileage.fromLocation} -> ${claim.mileage.toLocation} (${claim.mileage.distanceKm} KM @ Rs.${claim.mileage.ratePerKm}/km)`,
      margin + 48,
      y + 17
    );
  }

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(
    claim.taxAmount ? `Rs. ${claim.taxAmount.toLocaleString("en-IN")}` : "Included / Exempt",
    margin + 130,
    y + 6
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text(
    `Rs. ${claim.amount.toLocaleString("en-IN")}`,
    pageWidth - margin - 4,
    y + 6,
    { align: "right" }
  );

  y += rowHeight;

  // Table Summary / Total Row
  doc.setFillColor(248, 250, 252);
  doc.rect(margin, y, contentWidth, 10, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text("TOTAL APPROVED REIMBURSEMENT VALUE:", margin + 48, y + 6.5);

  doc.setFontSize(10.5);
  doc.setTextColor(79, 70, 229);
  doc.text(
    `INR ${claim.amount.toLocaleString("en-IN")}`,
    pageWidth - margin - 4,
    y + 6.8,
    { align: "right" }
  );

  // 4. Policy Compliance & Audit Section
  y += 16;
  const hasViolations = claim.policyFlags && claim.policyFlags.length > 0;

  if (hasViolations) {
    doc.setFillColor(254, 242, 242); // Rose-50
    doc.setDrawColor(244, 63, 94); // Rose-500
    doc.roundedRect(margin, y, contentWidth, 18, 1.5, 1.5, "FD");

    doc.setTextColor(190, 18, 60);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text("⚠️ POLICY AUDIT ALERTS & RESTRICTIONS FLAGGED:", margin + 5, y + 6);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    const violationSummary = claim.policyFlags!
      .map((f) => {
        if (f === "duplicate_invoice") return "Potential duplicate invoice match";
        if (f === "exceeds_cap") return "Amount exceeds standard category spending cap";
        if (f === "missing_gst") return "Claim > ₹5,000 without GSTIN invoice";
        if (f === "weekend_dining") return "Weekend dining without pre-authorization";
        return f;
      })
      .join(" • ");
    doc.text(doc.splitTextToSize(violationSummary, contentWidth - 10), margin + 5, y + 12);
    y += 24;
  } else {
    doc.setFillColor(240, 253, 244); // Emerald-50
    doc.setDrawColor(34, 197, 94); // Emerald-500
    doc.roundedRect(margin, y, contentWidth, 12, 1.5, 1.5, "FD");

    doc.setTextColor(21, 128, 61);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text("✓ AUTOMATED CORPORATE POLICY AUDIT PASSED", margin + 5, y + 5.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.text(
      "Claim is compliant with department budget limits, tax documentation standards, and travel per-diem rules.",
      margin + 5,
      y + 9.5
    );
    y += 18;
  }

  // 5. Approvals & Disbursal Audit Trail
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text("STATUTORY AUTHORIZATION & DISBURSAL TRAIL", margin, y);
  y += 4;

  const boxWidth = (contentWidth - 8) / 3;

  // Box 1: Employee Declaration
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, boxWidth, 32, 1.5, 1.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text("EMPLOYEE DECLARATION", margin + 4, y + 5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(148, 163, 184);
  doc.text("I certify that the expenses claimed", margin + 4, y + 9);
  doc.text("were incurred solely for business.", margin + 4, y + 12.5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text(claim.employeeName, margin + 4, y + 24);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.text(`Digital Sign: ${claim.createdAt}`, margin + 4, y + 28);

  // Box 2: Manager / Department Approval
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(margin + boxWidth + 4, y, boxWidth, 32, 1.5, 1.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text("MANAGER APPROVAL", margin + boxWidth + 8, y + 5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(148, 163, 184);
  doc.text("Validated business necessity", margin + boxWidth + 8, y + 9);
  doc.text("against project deliverables.", margin + boxWidth + 8, y + 12.5);

  if (claim.approvedBy) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(15, 23, 42);
    doc.text(claim.approvedBy, margin + boxWidth + 8, y + 24);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.text(`Approved: ${claim.approvedDate || claim.createdAt}`, margin + boxWidth + 8, y + 28);
  } else {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(7);
    doc.setTextColor(203, 213, 225);
    doc.text("[ Pending Review ]", margin + boxWidth + 8, y + 26);
  }

  // Box 3: Finance & Disbursal Settlement
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(margin + boxWidth * 2 + 8, y, boxWidth, 32, 1.5, 1.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text("FINANCE & DISBURSAL", margin + boxWidth * 2 + 12, y + 5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(148, 163, 184);
  doc.text("Verified against bank feed &", margin + boxWidth * 2 + 12, y + 9);
  doc.text("disbursed via payroll batch.", margin + boxWidth * 2 + 12, y + 12.5);

  if (claim.status === "reimbursed") {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(15, 23, 42);
    doc.text(claim.payrollBatchId || "BATCH-SETTLED", margin + boxWidth * 2 + 12, y + 24);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.text(`Paid: ${claim.reimbursedDate || "Recorded"}`, margin + boxWidth * 2 + 12, y + 28);
  } else {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(7);
    doc.setTextColor(203, 213, 225);
    doc.text("[ Awaiting Payroll Cycle ]", margin + boxWidth * 2 + 12, y + 26);
  }

  // 6. Footer Disclaimer & Page Details
  const footerY = pageHeight - 14;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, footerY - 2, pageWidth - margin, footerY - 2);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    "This document is an electronically generated business reimbursement voucher and valid under IT Act 2000.",
    margin,
    footerY + 2
  );
  doc.text(
    `Voucher Ref: ${claim.id} • Generated: ${new Date().toLocaleDateString("en-IN")}`,
    pageWidth - margin,
    footerY + 2,
    { align: "right" }
  );

  return doc;
}
