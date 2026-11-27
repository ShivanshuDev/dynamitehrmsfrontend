import { jsPDF } from "jspdf";
import { ExitCase } from "@/types/offboarding";
import { CompanyProfile } from "@/types/company";

interface RelievingLetterOptions {
  exitCase: ExitCase;
  company?: CompanyProfile | null;
}

export function generateRelievingLetterPdf({ exitCase, company }: RelievingLetterOptions): jsPDF {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 20;
  const contentWidth = pageWidth - marginX * 2; // 170mm

  const companyName = company?.companyName || "WEAR DYNAMITE TECHNOLOGIES PRIVATE LIMITED";
  const companyAddress = company?.address || "Bengaluru HQ, Karnataka, India";
  const dateStr = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  let currY = 20;

  // Header Logo & Branding
  doc.setFillColor(15, 23, 42); // slate-900
  doc.roundedRect(marginX, currY, 12, 12, 2.5, 2.5, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("WD", marginX + 6, currY + 7.5, { align: "center" });

  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text(companyName.toUpperCase(), marginX + 16, currY + 6);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(companyAddress, marginX + 16, currY + 10.5);

  currY += 22;

  // Divider Line
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.line(marginX, currY, marginX + contentWidth, currY);

  currY += 12;

  // Date & Reference
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(`Ref: WD/REL/${exitCase.employeeId}/${new Date().getFullYear()}`, marginX, currY);
  doc.text(`Date: ${dateStr}`, pageWidth - marginX, currY, { align: "right" });

  currY += 14;

  // Title
  doc.setFontSize(13);
  doc.setTextColor(79, 70, 229); // indigo-600
  doc.text("RELIEVING LETTER & SERVICE EXPERIENCE CERTIFICATE", pageWidth / 2, currY, { align: "center" });

  currY += 14;

  // Recipient block
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text("TO WHOMSOEVER IT MAY CONCERN", marginX, currY);

  currY += 10;

  // Body Paragraphs
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);

  const p1 = `This is to formally certify that ${exitCase.employeeName} (Employee ID: ${exitCase.employeeId}) was employed with ${companyName} in the capacity of ${exitCase.designation} within the ${exitCase.department} department.`;
  const splitP1 = doc.splitTextToSize(p1, contentWidth);
  doc.text(splitP1, marginX, currY);
  currY += splitP1.length * 5.5 + 4;

  const p2 = `Consequent to the tender of resignation dated ${exitCase.resignationDate}, ${exitCase.employeeName} stands formally relieved from all operational and corporate responsibilities of the company at the close of business hours on ${exitCase.lastWorkingDay}.`;
  const splitP2 = doc.splitTextToSize(p2, contentWidth);
  doc.text(splitP2, marginX, currY);
  currY += splitP2.length * 5.5 + 4;

  const p3 = `We confirm that ${exitCase.employeeName} has completed all necessary handover obligations and obtained formal No-Objection Clearance (NOC) across all respective departments including Information Technology hardware return, Finance & Accounts clearance, and People Operations. Full and final settlement has been completed.`;
  const splitP3 = doc.splitTextToSize(p3, contentWidth);
  doc.text(splitP3, marginX, currY);
  currY += splitP3.length * 5.5 + 4;

  const p4 = `During the tenure of employment, we found ${exitCase.employeeName} to be diligent, dedicated, and of exemplary conduct. We express our appreciation for their valued contributions to the organization and wish them the very best in all future professional and personal endeavors.`;
  const splitP4 = doc.splitTextToSize(p4, contentWidth);
  doc.text(splitP4, marginX, currY);
  currY += splitP4.length * 5.5 + 16;

  // Signature Block
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text(`For ${companyName}`, marginX, currY);

  currY += 18;

  // Digital Signature Seal
  doc.setDrawColor(79, 70, 229);
  doc.setLineWidth(0.3);
  doc.line(marginX, currY, marginX + 45, currY);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("Authorized Signatory", marginX, currY + 4.5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text("Head of People Operations & Human Resources", marginX, currY + 8.5);

  // Footer Disclaimer
  doc.setFontSize(6.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    "This is a system-generated document issued under the seal of Wear Dynamite HRMS. Reference verifiable via corporate HR desk.",
    pageWidth / 2,
    pageHeight - 12,
    { align: "center" }
  );

  return doc;
}

export function downloadRelievingLetter(exitCase: ExitCase, company?: CompanyProfile | null): void {
  const doc = generateRelievingLetterPdf({ exitCase, company });
  doc.save(`Relieving_Letter_${exitCase.employeeId}_${exitCase.employeeName.replace(/\s+/g, "_")}.pdf`);
}
