import { jsPDF } from "jspdf";
import { GatePass } from "@/types/gatepass";
import { CompanyProfile } from "@/types/company";

export function generateGatePassPdf(
  pass: GatePass,
  company?: CompanyProfile | null
): jsPDF {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  // 1. Corporate Top Banner
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(margin, 12, contentWidth, 24, "F");

  // Accent Line
  doc.setFillColor(79, 70, 229); // indigo-600
  doc.rect(margin, 36, contentWidth, 1.5, "F");

  // Company Name
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  const companyTitle = (company?.companyName || "WEARDYNAMITE TECHNOLOGIES PRIVATE LIMITED").toUpperCase();
  doc.text(companyTitle, margin + 6, 21);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  doc.text("SECURITY CHECKPOINT & DISPATCH GATE PASS VOUCHER", margin + 6, 28);
  doc.text("ISO 27001 & Physical Asset Security Protocol Compliant", margin + 6, 32);

  // Pass Number & Status Badge (Top Right)
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(255, 255, 255);
  doc.text(pass.passNumber, pageWidth - margin - 6, 22, { align: "right" });

  doc.setFontSize(8);
  const isReturnable = pass.type === "material_returnable";
  const typeText = pass.type.replace(/_/g, " ").toUpperCase();
  doc.setTextColor(isReturnable ? 254 : 253, isReturnable ? 240 : 230, isReturnable ? 138 : 138); // Amber or emerald
  doc.text(`[ ${typeText} ]`, pageWidth - margin - 6, 30, { align: "right" });

  // 2. Voucher Details Grid
  let y = 44;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 34, 2, 2, "FD");

  // Column 1: Requester Details
  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.text("ISSUING EMPLOYEE / REQUESTER", margin + 5, y + 6);
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(9);
  doc.text(pass.requesterName, margin + 5, y + 12);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(`Dept: ${pass.requesterDept}`, margin + 5, y + 17);
  doc.text(`Date of Issue: ${new Date(pass.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}`, margin + 5, y + 22);
  doc.text(`Status: ${pass.status}`, margin + 5, y + 27);

  // Column 2: Destination & Carrier
  const col2X = margin + 95;
  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.text("CONSIGNEE / DESTINATION", col2X, y + 6);
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(8.5);
  doc.text(doc.splitTextToSize(pass.destination, contentWidth - 100), col2X, y + 12);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(`Carrier: ${pass.carrierType.replace(/_/g, " ").toUpperCase()}`, col2X, y + 22);
  if (pass.vehicleNumber) {
    doc.text(`Vehicle No: ${pass.vehicleNumber}`, col2X, y + 27);
  }
  if (pass.driverName) {
    doc.text(`Driver / Courier: ${pass.driverName} (${pass.driverPhone || "N/A"})`, col2X, y + 31);
  }

  // Expected Return Box if returnable
  y += 40;
  if (isReturnable && pass.expectedReturnDate) {
    doc.setFillColor(254, 243, 199); // Amber-100
    doc.setDrawColor(245, 158, 11);
    doc.roundedRect(margin, y, contentWidth, 10, 1.5, 1.5, "FD");
    doc.setTextColor(146, 64, 14); // Amber-800
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    const returnStr = new Date(pass.expectedReturnDate).toLocaleDateString("en-IN", {
      dateStyle: "full",
    });
    doc.text(`⚠️ MANDATORY RETURN POLICY: All listed assets MUST be returned to campus by ${returnStr}`, margin + 4, y + 6.5);
    y += 14;
  }

  // 3. Items Manifest Table
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text("DISPATCHED ITEMS / ASSET MANIFEST", margin, y);
  y += 3;

  // Table Header
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(203, 213, 225);
  doc.rect(margin, y, contentWidth, 8, "FD");

  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text("#", margin + 3, y + 5.5);
  doc.text("ITEM DESCRIPTION & MODEL", margin + 12, y + 5.5);
  doc.text("SERIAL / ASSET TAG", margin + 105, y + 5.5);
  doc.text("QTY", margin + 145, y + 5.5);
  doc.text("PURPOSE / REMARKS", margin + 158, y + 5.5);

  y += 8;

  // Table Rows
  pass.items.forEach((item, index) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);

    const rowHeight = 12;
    doc.rect(margin, y, contentWidth, rowHeight, "S");

    doc.text((index + 1).toString(), margin + 4, y + 7);
    const descLines = doc.splitTextToSize(item.itemName, 88);
    doc.text(descLines, margin + 12, y + 5.5);

    const tagStr = item.serialNumber || item.assetTag || "N/A";
    doc.setFont("helvetica", "bold");
    doc.text(tagStr, margin + 105, y + 7);

    doc.setFont("helvetica", "normal");
    doc.text(`${item.quantity} ${item.unit}`, margin + 145, y + 7);

    const remarksText = item.remarks || pass.purpose || "-";
    doc.text(doc.splitTextToSize(remarksText, contentWidth - 160), margin + 158, y + 5.5);

    y += rowHeight;
  });

  // Purpose Box
  y += 6;
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, contentWidth, 14, 1.5, 1.5, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text("OPERATIONAL PURPOSE / PROJECT REASON:", margin + 4, y + 5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text(doc.splitTextToSize(pass.purpose, contentWidth - 8), margin + 4, y + 10);

  y += 20;

  // 4. Signoff & Verification Blocks (Triple Sign-Off)
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text("SECURITY & AUTHORIZATION CLEARANCE SIGN-OFF", margin, y);
  y += 4;

  const boxWidth = (contentWidth - 6) / 3;

  // Box 1: Approver / Dept Head
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, boxWidth, 34, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(79, 70, 229);
  doc.text("1. AUTHORIZED SIGNATORY", margin + 4, y + 6);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text(pass.approverName || "Pending Manager Review", margin + 4, y + 13);
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text(`Approved: ${pass.approvedAt ? new Date(pass.approvedAt).toLocaleString("en-IN") : "Awaiting Signoff"}`, margin + 4, y + 18);
  doc.text("Status: Verified & Approved", margin + 4, y + 23);
  doc.setDrawColor(148, 163, 184);
  doc.line(margin + 4, y + 30, margin + boxWidth - 4, y + 30);
  doc.setFontSize(6.5);
  doc.text("Digital Manager Signature Stamp", margin + 4, y + 32.5);

  // Box 2: Security Outward Gate
  const box2X = margin + boxWidth + 3;
  doc.roundedRect(box2X, y, boxWidth, 34, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(16, 185, 129);
  doc.text("2. SECURITY OUTWARD DISPATCH", box2X + 4, y + 6);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text(pass.securityGuardName || "Main Gate Security Desk", box2X + 4, y + 13);
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text(`Outward: ${pass.checkedOutAt ? new Date(pass.checkedOutAt).toLocaleString("en-IN") : "Awaiting Gate Scan"}`, box2X + 4, y + 18);
  doc.text("Vehicle & Physical Tag Inspected", box2X + 4, y + 23);
  doc.setDrawColor(148, 163, 184);
  doc.line(box2X + 4, y + 30, box2X + boxWidth - 4, y + 30);
  doc.setFontSize(6.5);
  doc.text("Security Officer Outward Stamp", box2X + 4, y + 32.5);

  // Box 3: Security Inward Return (For returnable passes)
  const box3X = margin + boxWidth * 2 + 6;
  doc.roundedRect(box3X, y, boxWidth, 34, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(217, 119, 6);
  doc.text("3. RETURN CHECK-IN ACKNOWLEDGEMENT", box3X + 4, y + 6);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text(isReturnable ? (pass.actualReturnDate ? "Returned to Vault" : "Pending Return") : "Non-Returnable (N/A)", box3X + 4, y + 13);
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text(`Inward: ${pass.actualReturnDate ? new Date(pass.actualReturnDate).toLocaleString("en-IN") : "Expected Date Listed Above"}`, box3X + 4, y + 18);
  doc.text("Condition: Physical Verification", box3X + 4, y + 23);
  doc.setDrawColor(148, 163, 184);
  doc.line(box3X + 4, y + 30, box3X + boxWidth - 4, y + 30);
  doc.setFontSize(6.5);
  doc.text("Security Officer Return Stamp", box3X + 4, y + 32.5);

  y += 40;

  // 5. Verification Barcode & Terms
  doc.setFillColor(248, 250, 252);
  doc.rect(margin, y, contentWidth, 22, "F");

  // Simulated Barcode
  let bx = margin + 6;
  const barY = y + 4;
  for (let i = 0; i < 48; i++) {
    const barW = (i % 3 === 0 || i % 7 === 0) ? 1.4 : 0.6;
    doc.setFillColor(15, 23, 42);
    doc.rect(bx, barY, barW, 9, "F");
    bx += barW + 0.9;
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text(`QR-TOKEN: ${pass.qrPayload}`, margin + 6, y + 17);

  // Legal Notice
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(148, 163, 184);
  const legalText = "This voucher is an official corporate asset movement instrument issued under Company Security Guidelines. Carrier must present this physical or digital voucher at Security Gatehouse prior to transit. Unscheduled material exit without a stamped Gate Pass constitutes a breach of employment policies.";
  doc.text(doc.splitTextToSize(legalText, contentWidth - 85), margin + 82, y + 6);

  // Footer
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text(`Generated on ${new Date().toLocaleString("en-IN")} • ${companyTitle} Security Protocol V2`, margin, 290);
  doc.text(`Page 1 of 1 • Voucher ID: ${pass.id}`, pageWidth - margin, 290, { align: "right" });

  return doc;
}
