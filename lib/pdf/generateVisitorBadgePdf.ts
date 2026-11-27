import { jsPDF } from "jspdf";
import { VisitorPass } from "@/types/gatepass";
import { CompanyProfile } from "@/types/company";

export function generateVisitorBadgePdf(
  visitor: VisitorPass,
  company?: CompanyProfile | null
): jsPDF {
  // Standard 3" x 4" Clip-on Lanyard Badge (76mm x 102mm)
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: [76, 102],
  });

  const width = 76;
  const height = 102;
  const margin = 4;

  // Background base
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, width, height, "F");

  // Top Banner
  const isVip = visitor.passType === "VIP_ACCESS";
  const isInterview = visitor.passType === "INTERVIEWEE";
  const bannerColor: [number, number, number] = isVip
    ? [124, 58, 237] // Purple
    : isInterview
    ? [16, 185, 129] // Emerald
    : [2, 132, 199]; // Sky blue

  doc.setFillColor(...bannerColor);
  doc.rect(0, 0, width, 22, "F");

  // Company Name
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  const companyName = (company?.companyName || "WEARDYNAMITE TECHNOLOGIES").toUpperCase();
  doc.text(companyName, width / 2, 6, { align: "center" });

  // Badge Category Banner
  doc.setFontSize(14);
  const bannerText = isVip
    ? "★ VIP GUEST ★"
    : isInterview
    ? "INTERVIEWEE"
    : visitor.passType === "VENDOR_DAY_PASS"
    ? "VENDOR ACCESS"
    : "VISITOR PASS";
  doc.text(bannerText, width / 2, 14, { align: "center" });

  // Badge Number Pill
  doc.setFontSize(7);
  doc.text(`PASS #${visitor.badgeNumber}`, width / 2, 19, { align: "center" });

  // Visitor Name
  let y = 31;
  doc.setTextColor(15, 23, 42); // slate-900
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(visitor.visitorName, width / 2, y, { align: "center" });

  // Visitor Company
  y += 5.5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(visitor.visitorCompany || "Independent Guest", width / 2, y, { align: "center" });

  // Divider
  y += 4;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin + 2, y, width - margin - 2, y);

  // Host Details Box
  y += 4;
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, width - margin * 2, 16, 1.5, 1.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.setTextColor(100, 116, 139);
  doc.text("HOST SPONSOR & DEPARTMENT", margin + 3, y + 4.5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(visitor.hostEmployeeName, margin + 3, y + 9.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(71, 85, 105);
  doc.text(visitor.hostDepartment, margin + 3, y + 13.5);

  // Zone Box
  y += 18;
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(margin, y, width - margin * 2, 9, 1.5, 1.5, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.setTextColor(79, 70, 229); // indigo-600
  doc.text(`ZONE: ${visitor.assignedZone}`, margin + 3, y + 5.5);

  // Wi-Fi Token Box
  y += 11;
  doc.setFillColor(238, 242, 255); // Indigo-50
  doc.setDrawColor(199, 210, 254);
  doc.roundedRect(margin, y, width - margin * 2, 9, 1.5, 1.5, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.setTextColor(67, 56, 202);
  doc.text(`GUEST WI-FI TOKEN: ${visitor.wifiToken}`, width / 2, y + 5.5, { align: "center" });

  // Expiration / Validity Pill
  y += 11;
  const isExpired = visitor.status === "EXPIRED" || visitor.status === "CHECKED_OUT";
  doc.setFillColor(isExpired ? 254 : 254, isExpired ? 226 : 243, isExpired ? 226 : 199); // Rose or Amber
  doc.roundedRect(margin, y, width - margin * 2, 7, 1.5, 1.5, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.setTextColor(isExpired ? 185 : 180, isExpired ? 28 : 83, isExpired ? 28 : 9);
  const dateStr = new Date(visitor.validUntil).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  doc.text(`VALID: TODAY UNTIL ${dateStr}`, width / 2, y + 4.8, { align: "center" });

  // Bottom Security Strip
  doc.setFillColor(15, 23, 42);
  doc.rect(0, height - 7, width, 7, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6);
  doc.setTextColor(255, 255, 255);
  doc.text("MUST BE DISPLAYED VISIBLY AT ALL TIMES • RETURN TO DESK", width / 2, height - 2.5, {
    align: "center",
  });

  return doc;
}
