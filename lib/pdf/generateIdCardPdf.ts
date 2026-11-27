import { jsPDF } from "jspdf";
import { Employee } from "@/types/employee";
import { CompanyProfile } from "@/types/company";
import { IdCardTemplateId } from "@/types/idCardTemplate";
import { getDefaultIdCardTemplate } from "@/lib/idCardTemplateManager";

// Helper: Truncate text to maxWidth
function getTruncatedText(doc: jsPDF, text: string, maxWidth: number): string {
  if (!text) return "";
  if (doc.getTextWidth(text) <= maxWidth) return text;
  let truncated = text;
  while (truncated.length > 0 && doc.getTextWidth(truncated + "..") > maxWidth) {
    truncated = truncated.slice(0, -1);
  }
  return truncated.length > 0 ? truncated + ".." : "";
}

// Helper: Format full employee address string
function getEmployeeAddressString(emp: Employee): string {
  if (!emp.address) return "42 High Street, Sector 4, Bangalore 560001";
  const parts = [
    emp.address.street,
    emp.address.city,
    emp.address.state,
    emp.address.postalCode,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "42 High Street, Sector 4, Bangalore 560001";
}

// Helper: Deterministic avatar color based on name hash (Identical to UserAvatar.tsx)
export function getAvatarRgb(name: string): [number, number, number] {
  const colors: [number, number, number][] = [
    [79, 70, 229],  // 0: indigo-600
    [5, 150, 105],  // 1: emerald-600
    [124, 58, 237], // 2: violet-600
    [217, 119, 6],  // 3: amber-600
    [225, 29, 72],  // 4: rose-600
    [8, 145, 178],  // 5: cyan-600
    [37, 99, 235],  // 6: blue-600
  ];
  let hash = 0;
  const str = (name || "User").trim();
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

interface TemplatePalette {
  cardBase: [number, number, number];
  cardBorder: [number, number, number];
  headerBg: [number, number, number];
  accentBar: [number, number, number];
  companyText: [number, number, number];
  subtitleText: [number, number, number];
  nameText: [number, number, number];
  desigText: [number, number, number];
  deptBoxBg: [number, number, number];
  deptBoxBorder: [number, number, number];
  deptText: [number, number, number];
  credBoxBg: [number, number, number];
  credBoxBorder: [number, number, number];
  credLabel: [number, number, number];
  credValId: [number, number, number];
  credValPhone: [number, number, number];
  credDivider: [number, number, number];
  barcodeStripe: [number, number, number];
  barcodeSub: [number, number, number];
  // Back
  backMagStripe: [number, number, number];
  backBloodBoxBg: [number, number, number];
  backBloodBoxBorder: [number, number, number];
  backBloodLabel: [number, number, number];
  backBloodPillBg: [number, number, number];
  backEmergencyBoxBg: [number, number, number];
  backEmergencyBoxBorder: [number, number, number];
  backEmergencyLabel: [number, number, number];
  backEmergencyPhone: [number, number, number];
  backEmergencySub: [number, number, number];
  backAddrBoxBg: [number, number, number];
  backAddrBoxBorder: [number, number, number];
  backAddrLabel: [number, number, number];
  backAddrText: [number, number, number];
  backHqLabel: [number, number, number];
  backHqText: [number, number, number];
  backNoticeText: [number, number, number];
  backVerifiedText: [number, number, number];
  backSigLine: [number, number, number];
  backSigText: [number, number, number];
}

const TEMPLATE_PALETTES: Record<IdCardTemplateId, TemplatePalette> = {
  cyber_dark: {
    cardBase: [11, 17, 32],
    cardBorder: [30, 41, 59],
    headerBg: [10, 15, 29],
    accentBar: [245, 158, 11],
    companyText: [255, 255, 255],
    subtitleText: [165, 180, 252],
    nameText: [255, 255, 255],
    desigText: [129, 140, 248],
    deptBoxBg: [30, 41, 59],
    deptBoxBorder: [51, 65, 85],
    deptText: [203, 213, 225],
    credBoxBg: [30, 41, 59],
    credBoxBorder: [51, 65, 85],
    credLabel: [148, 163, 184],
    credValId: [255, 255, 255],
    credValPhone: [226, 232, 240],
    credDivider: [51, 65, 85],
    barcodeStripe: [226, 232, 240],
    barcodeSub: [148, 163, 184],
    // Back
    backMagStripe: [2, 6, 23],
    backBloodBoxBg: [76, 5, 25],
    backBloodBoxBorder: [190, 18, 60],
    backBloodLabel: [253, 164, 175],
    backBloodPillBg: [225, 29, 72],
    backEmergencyBoxBg: [30, 41, 59],
    backEmergencyBoxBorder: [51, 65, 85],
    backEmergencyLabel: [148, 163, 184],
    backEmergencyPhone: [255, 255, 255],
    backEmergencySub: [148, 163, 184],
    backAddrBoxBg: [30, 41, 59],
    backAddrBoxBorder: [51, 65, 85],
    backAddrLabel: [148, 163, 184],
    backAddrText: [203, 213, 225],
    backHqLabel: [148, 163, 184],
    backHqText: [148, 163, 184],
    backNoticeText: [100, 116, 139],
    backVerifiedText: [16, 185, 129],
    backSigLine: [71, 85, 105],
    backSigText: [148, 163, 184],
  },
  classic_corporate: {
    cardBase: [255, 255, 255],
    cardBorder: [203, 213, 225],
    headerBg: [15, 23, 42],
    accentBar: [37, 99, 235],
    companyText: [255, 255, 255],
    subtitleText: [147, 197, 253],
    nameText: [15, 23, 42],
    desigText: [37, 99, 235],
    deptBoxBg: [241, 245, 249],
    deptBoxBorder: [203, 213, 225],
    deptText: [51, 65, 85],
    credBoxBg: [248, 250, 252],
    credBoxBorder: [226, 232, 240],
    credLabel: [100, 116, 139],
    credValId: [15, 23, 42],
    credValPhone: [51, 65, 85],
    credDivider: [226, 232, 240],
    barcodeStripe: [30, 41, 59],
    barcodeSub: [100, 116, 139],
    // Back
    backMagStripe: [15, 23, 42],
    backBloodBoxBg: [255, 241, 242],
    backBloodBoxBorder: [254, 205, 211],
    backBloodLabel: [190, 18, 60],
    backBloodPillBg: [225, 29, 72],
    backEmergencyBoxBg: [248, 250, 252],
    backEmergencyBoxBorder: [226, 232, 240],
    backEmergencyLabel: [100, 116, 139],
    backEmergencyPhone: [15, 23, 42],
    backEmergencySub: [100, 116, 139],
    backAddrBoxBg: [248, 250, 252],
    backAddrBoxBorder: [226, 232, 240],
    backAddrLabel: [100, 116, 139],
    backAddrText: [51, 65, 85],
    backHqLabel: [100, 116, 139],
    backHqText: [71, 85, 105],
    backNoticeText: [100, 116, 139],
    backVerifiedText: [5, 150, 105],
    backSigLine: [148, 163, 184],
    backSigText: [100, 116, 139],
  },
  royal_indigo: {
    cardBase: [30, 27, 75],
    cardBorder: [217, 119, 6],
    headerBg: [46, 16, 101],
    accentBar: [245, 158, 11],
    companyText: [255, 255, 255],
    subtitleText: [252, 211, 77],
    nameText: [255, 255, 255],
    desigText: [252, 211, 77],
    deptBoxBg: [49, 46, 129],
    deptBoxBorder: [217, 119, 6],
    deptText: [254, 240, 138],
    credBoxBg: [49, 46, 129],
    credBoxBorder: [217, 119, 6],
    credLabel: [253, 230, 138],
    credValId: [255, 255, 255],
    credValPhone: [254, 243, 199],
    credDivider: [217, 119, 6],
    barcodeStripe: [252, 211, 77],
    barcodeSub: [253, 230, 138],
    // Back
    backMagStripe: [15, 11, 41],
    backBloodBoxBg: [88, 28, 135],
    backBloodBoxBorder: [217, 119, 6],
    backBloodLabel: [253, 164, 175],
    backBloodPillBg: [225, 29, 72],
    backEmergencyBoxBg: [49, 46, 129],
    backEmergencyBoxBorder: [217, 119, 6],
    backEmergencyLabel: [253, 230, 138],
    backEmergencyPhone: [255, 255, 255],
    backEmergencySub: [253, 230, 138],
    backAddrBoxBg: [49, 46, 129],
    backAddrBoxBorder: [217, 119, 6],
    backAddrLabel: [253, 230, 138],
    backAddrText: [254, 243, 199],
    backHqLabel: [253, 230, 138],
    backHqText: [253, 230, 138],
    backNoticeText: [196, 181, 253],
    backVerifiedText: [245, 158, 11],
    backSigLine: [217, 119, 6],
    backSigText: [253, 230, 138],
  },
  emerald_modern: {
    cardBase: [2, 44, 34],
    cardBorder: [5, 150, 105],
    headerBg: [6, 78, 59],
    accentBar: [16, 185, 129],
    companyText: [255, 255, 255],
    subtitleText: [110, 231, 183],
    nameText: [255, 255, 255],
    desigText: [52, 211, 153],
    deptBoxBg: [6, 78, 59],
    deptBoxBorder: [16, 185, 129],
    deptText: [167, 243, 208],
    credBoxBg: [6, 78, 59],
    credBoxBorder: [16, 185, 129],
    credLabel: [110, 231, 183],
    credValId: [255, 255, 255],
    credValPhone: [209, 250, 229],
    credDivider: [16, 185, 129],
    barcodeStripe: [167, 243, 208],
    barcodeSub: [110, 231, 183],
    // Back
    backMagStripe: [2, 6, 23],
    backBloodBoxBg: [76, 5, 25],
    backBloodBoxBorder: [190, 18, 60],
    backBloodLabel: [253, 164, 175],
    backBloodPillBg: [225, 29, 72],
    backEmergencyBoxBg: [6, 78, 59],
    backEmergencyBoxBorder: [16, 185, 129],
    backEmergencyLabel: [110, 231, 183],
    backEmergencyPhone: [255, 255, 255],
    backEmergencySub: [110, 231, 183],
    backAddrBoxBg: [6, 78, 59],
    backAddrBoxBorder: [16, 185, 129],
    backAddrLabel: [110, 231, 183],
    backAddrText: [209, 250, 229],
    backHqLabel: [110, 231, 183],
    backHqText: [167, 243, 208],
    backNoticeText: [110, 231, 183],
    backVerifiedText: [16, 185, 129],
    backSigLine: [16, 185, 129],
    backSigText: [110, 231, 183],
  },
  geometric_blue: {
    cardBase: [255, 255, 255],
    cardBorder: [186, 230, 253],
    headerBg: [29, 78, 216],
    accentBar: [6, 182, 212],
    companyText: [255, 255, 255],
    subtitleText: [207, 250, 254],
    nameText: [15, 23, 42],
    desigText: [37, 99, 235],
    deptBoxBg: [239, 246, 255],
    deptBoxBorder: [186, 230, 253],
    deptText: [30, 58, 138],
    credBoxBg: [240, 249, 255],
    credBoxBorder: [224, 242, 254],
    credLabel: [2, 132, 199],
    credValId: [15, 23, 42],
    credValPhone: [51, 65, 85],
    credDivider: [186, 230, 253],
    barcodeStripe: [23, 37, 84],
    barcodeSub: [37, 99, 235],
    // Back
    backMagStripe: [23, 37, 84],
    backBloodBoxBg: [255, 241, 242],
    backBloodBoxBorder: [254, 205, 211],
    backBloodLabel: [190, 18, 60],
    backBloodPillBg: [225, 29, 72],
    backEmergencyBoxBg: [239, 246, 255],
    backEmergencyBoxBorder: [219, 234, 254],
    backEmergencyLabel: [29, 78, 216],
    backEmergencyPhone: [15, 23, 42],
    backEmergencySub: [37, 99, 235],
    backAddrBoxBg: [239, 246, 255],
    backAddrBoxBorder: [219, 234, 254],
    backAddrLabel: [29, 78, 216],
    backAddrText: [51, 65, 85],
    backHqLabel: [37, 99, 235],
    backHqText: [71, 85, 105],
    backNoticeText: [100, 116, 139],
    backVerifiedText: [8, 145, 178],
    backSigLine: [147, 197, 253],
    backSigText: [37, 99, 235],
  },
  minimal_pearl: {
    cardBase: [250, 250, 250],
    cardBorder: [226, 232, 240],
    headerBg: [30, 41, 59],
    accentBar: [245, 158, 11],
    companyText: [255, 255, 255],
    subtitleText: [252, 211, 77],
    nameText: [15, 23, 42],
    desigText: [71, 85, 105],
    deptBoxBg: [255, 255, 255],
    deptBoxBorder: [203, 213, 225],
    deptText: [30, 41, 59],
    credBoxBg: [255, 255, 255],
    credBoxBorder: [226, 232, 240],
    credLabel: [148, 163, 184],
    credValId: [15, 23, 42],
    credValPhone: [51, 65, 85],
    credDivider: [241, 245, 249],
    barcodeStripe: [15, 23, 42],
    barcodeSub: [148, 163, 184],
    // Back
    backMagStripe: [15, 23, 42],
    backBloodBoxBg: [255, 255, 255],
    backBloodBoxBorder: [226, 232, 240],
    backBloodLabel: [71, 85, 105],
    backBloodPillBg: [225, 29, 72],
    backEmergencyBoxBg: [255, 255, 255],
    backEmergencyBoxBorder: [226, 232, 240],
    backEmergencyLabel: [100, 116, 139],
    backEmergencyPhone: [15, 23, 42],
    backEmergencySub: [148, 163, 184],
    backAddrBoxBg: [255, 255, 255],
    backAddrBoxBorder: [226, 232, 240],
    backAddrLabel: [100, 116, 139],
    backAddrText: [71, 85, 105],
    backHqLabel: [148, 163, 184],
    backHqText: [100, 116, 139],
    backNoticeText: [148, 163, 184],
    backVerifiedText: [51, 65, 85],
    backSigLine: [203, 213, 225],
    backSigText: [148, 163, 184],
  },
  crimson_wave: {
    cardBase: [255, 255, 255],
    cardBorder: [254, 205, 211],
    headerBg: [190, 18, 60],
    accentBar: [245, 158, 11],
    companyText: [255, 255, 255],
    subtitleText: [254, 205, 211],
    nameText: [15, 23, 42],
    desigText: [225, 29, 72],
    deptBoxBg: [255, 241, 242],
    deptBoxBorder: [254, 205, 211],
    deptText: [159, 18, 57],
    credBoxBg: [255, 241, 242],
    credBoxBorder: [254, 205, 211],
    credLabel: [225, 29, 72],
    credValId: [15, 23, 42],
    credValPhone: [51, 65, 85],
    credDivider: [254, 205, 211],
    barcodeStripe: [76, 5, 25],
    barcodeSub: [225, 29, 72],
    // Back
    backMagStripe: [76, 5, 25],
    backBloodBoxBg: [255, 228, 230],
    backBloodBoxBorder: [253, 164, 175],
    backBloodLabel: [159, 18, 57],
    backBloodPillBg: [220, 38, 38],
    backEmergencyBoxBg: [255, 241, 242],
    backEmergencyBoxBorder: [254, 205, 211],
    backEmergencyLabel: [190, 18, 60],
    backEmergencyPhone: [15, 23, 42],
    backEmergencySub: [225, 29, 72],
    backAddrBoxBg: [255, 241, 242],
    backAddrBoxBorder: [254, 205, 211],
    backAddrLabel: [190, 18, 60],
    backAddrText: [51, 65, 85],
    backHqLabel: [225, 29, 72],
    backHqText: [71, 85, 105],
    backNoticeText: [100, 116, 139],
    backVerifiedText: [225, 29, 72],
    backSigLine: [254, 205, 211],
    backSigText: [225, 29, 72],
  },
};

/**
 * Draw Front Side of ID Card matching the given template
 */
export function renderCardFront(
  doc: jsPDF,
  x: number,
  y: number,
  emp: Employee,
  companyName: string,
  templateId: IdCardTemplateId = "cyber_dark"
) {
  const p = TEMPLATE_PALETTES[templateId] || TEMPLATE_PALETTES.cyber_dark;
  const cardW = 54;
  const cardH = 85.6;
  const radius = 3.5;

  // 1. Card Base
  doc.setFillColor(p.cardBase[0], p.cardBase[1], p.cardBase[2]);
  doc.setDrawColor(p.cardBorder[0], p.cardBorder[1], p.cardBorder[2]);
  doc.setLineWidth(0.35);
  doc.roundedRect(x, y, cardW, cardH, radius, radius, "FD");

  // Royal Indigo Double Gold Border
  if (templateId === "royal_indigo") {
    doc.setDrawColor(245, 158, 11);
    doc.setLineWidth(0.3);
    doc.roundedRect(x + 0.8, y + 0.8, cardW - 1.6, cardH - 1.6, radius - 0.4, radius - 0.4, "D");
  }

  // Cyber Dark HUD Corner Brackets
  if (templateId === "cyber_dark") {
    doc.setDrawColor(245, 158, 11);
    doc.setLineWidth(0.5);
    // Top-left bracket
    doc.line(x + 2, y + 2, x + 5, y + 2);
    doc.line(x + 2, y + 2, x + 2, y + 5);
    // Bottom-right bracket
    doc.line(x + cardW - 2, y + cardH - 2, x + cardW - 5, y + cardH - 2);
    doc.line(x + cardW - 2, y + cardH - 2, x + cardW - 2, y + cardH - 5);
  }

  // 2. Top Header Corporate Banner
  doc.setFillColor(p.headerBg[0], p.headerBg[1], p.headerBg[2]);
  if (templateId === "minimal_pearl") {
    // Curved Navy Arch
    doc.roundedRect(x, y, cardW, 14.0, radius, radius, "F");
    doc.roundedRect(x, y + 8, cardW, 6.0, 3.0, 3.0, "F");
  } else {
    doc.roundedRect(x, y, cardW, 21.5, radius, radius, "F");
    doc.rect(x, y + 16, cardW, 5.5, "F");
  }

  // Geometric Blue Angled Wedge Cut
  if (templateId === "geometric_blue") {
    doc.setFillColor(6, 182, 212); // cyan-500
    doc.triangle(x + cardW - 16, y + 21.5, x + cardW, y + 15, x + cardW, y + 21.5, "F");
  }

  // Accent Bar directly below header
  doc.setFillColor(p.accentBar[0], p.accentBar[1], p.accentBar[2]);
  doc.rect(x, y + (templateId === "minimal_pearl" ? 14.0 : 21.0), cardW, 0.8, "F");

  // Brand Logo Badge "WD"
  doc.setFillColor(templateId === "minimal_pearl" ? 245 : 79, templateId === "minimal_pearl" ? 158 : 70, templateId === "minimal_pearl" ? 11 : 229);
  doc.roundedRect(x + 4.5, y + 5.5, 4.0, 4.0, 0.8, 0.8, "F");
  doc.setTextColor(templateId === "minimal_pearl" ? 15 : 255, templateId === "minimal_pearl" ? 23 : 255, templateId === "minimal_pearl" ? 42 : 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(4.8);
  doc.text("WD", x + 6.5, y + 8.3, { align: "center" });

  // Company Name - FULL NAME WRAPPING (NO TRUNCATION / NO '...')
  doc.setTextColor(p.companyText[0], p.companyText[1], p.companyText[2]);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(5.5);
  const cleanComp = companyName.toUpperCase();
  const compLines = doc.splitTextToSize(cleanComp, cardW - 14);
  const lineSpacing = 2.6;
  const startCompY = compLines.length > 1 ? y + 6.8 : y + 8.2;
  compLines.forEach((line: string, idx: number) => {
    doc.text(line, x + cardW / 2 + 1.5, startCompY + idx * lineSpacing, { align: "center" });
  });

  // Subtitle / Tagline
  doc.setTextColor(p.subtitleText[0], p.subtitleText[1], p.subtitleText[2]);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(4.2);
  const subY = compLines.length > 1 ? y + 15.0 : y + 14.2;
  doc.text("OFFICIAL IDENTITY CARD", x + cardW / 2, subY, { align: "center" });

  // 3. Employee Avatar (Distinct shapes per template: Circular vs Square vs Hero Portrait)
  const empName = emp.name || `${emp.firstName} ${emp.lastName}` || "Employee";
  const [ar, ag, ab] = getAvatarRgb(empName);
  const initial = (empName.trim().charAt(0) || "E").toUpperCase();

  const isCircle =
    templateId === "geometric_blue" ||
    templateId === "crimson_wave" ||
    templateId === "royal_indigo";

  let avatarBottomY = y + 36.0;

  if (isCircle) {
    // CIRCULAR Avatar (Samira Hadid & Crimson Wave style)
    const avatarR = 8.5;
    const centerX = x + cardW / 2;
    const centerY = y + 25.5;

    // Outer colored ring
    doc.setFillColor(p.cardBase[0], p.cardBase[1], p.cardBase[2]);
    doc.setDrawColor(p.accentBar[0], p.accentBar[1], p.accentBar[2]);
    doc.setLineWidth(0.6);
    doc.circle(centerX, centerY, avatarR + 0.5, "FD");

    // Inner circle avatar
    doc.setFillColor(ar, ag, ab);
    doc.circle(centerX, centerY, avatarR, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text(initial, centerX, centerY + 4.2, { align: "center" });
    avatarBottomY = centerY + avatarR;
  } else if (templateId === "emerald_modern") {
    // Large Hero Portrait (Olivia Wilson style)
    const heroW = 20;
    const heroH = 21;
    const heroX = x + (cardW - heroW) / 2;
    const heroY = y + 16.5;

    doc.setFillColor(ar, ag, ab);
    doc.setDrawColor(16, 185, 129);
    doc.setLineWidth(0.5);
    doc.roundedRect(heroX, heroY, heroW, heroH, 2.5, 2.5, "FD");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text(initial, heroX + heroW / 2, heroY + heroH / 2 + 4.5, { align: "center" });
    avatarBottomY = heroY + heroH;
  } else {
    // Square / Squircle Avatar (Morgan Maxwell & Cyber Dark style)
    const avatarSize = 17;
    const avatarX = x + (cardW - avatarSize) / 2;
    const avatarY = y + 16.5;

    doc.setFillColor(ar, ag, ab);
    doc.setDrawColor(p.cardBorder[0], p.cardBorder[1], p.cardBorder[2]);
    doc.setLineWidth(0.35);
    const cornerR = templateId === "minimal_pearl" ? 1.5 : 2.8;
    doc.roundedRect(avatarX, avatarY, avatarSize, avatarSize, cornerR, cornerR, "FD");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text(initial, avatarX + avatarSize / 2, avatarY + avatarSize / 2 + 4.5, { align: "center" });
    avatarBottomY = avatarY + avatarSize;
  }

  // 4. Employee Demographics
  let currentY = avatarBottomY + 4.8;

  // Name Rendering (Geometric Blue uses Blue Banner Box!)
  if (templateId === "geometric_blue") {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    const bannerW = Math.min(doc.getTextWidth(empName.toUpperCase()) + 8, cardW - 8);
    const bannerX = x + (cardW - bannerW) / 2;
    doc.setFillColor(37, 99, 235); // blue-600
    doc.roundedRect(bannerX, currentY - 4.8, bannerW, 6.2, 1.2, 1.2, "F");

    doc.setTextColor(255, 255, 255);
    doc.text(empName.toUpperCase(), x + cardW / 2, currentY - 0.7, { align: "center" });
  } else {
    doc.setTextColor(p.nameText[0], p.nameText[1], p.nameText[2]);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.2);
    const safeName = getTruncatedText(doc, empName, cardW - 6);
    doc.text(safeName, x + cardW / 2, currentY, { align: "center" });
  }

  // Designation Rendering (Minimal Pearl uses Yellow/Amber Role Pill!)
  currentY += 3.8;
  const desigText = (emp.designation || "Staff Member").toUpperCase();

  if (templateId === "minimal_pearl") {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(5.2);
    const pillW = Math.min(doc.getTextWidth(desigText) + 6, cardW - 12);
    const pillX = x + (cardW - pillW) / 2;
    doc.setFillColor(245, 158, 11); // amber-400
    doc.roundedRect(pillX, currentY - 3.4, pillW, 4.4, 2.2, 2.2, "F");

    doc.setTextColor(15, 23, 42); // dark slate text
    doc.text(desigText, x + cardW / 2, currentY - 0.3, { align: "center" });
  } else {
    doc.setTextColor(p.desigText[0], p.desigText[1], p.desigText[2]);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.0);
    const safeDesig = getTruncatedText(doc, desigText, cardW - 6);
    doc.text(safeDesig, x + cardW / 2, currentY, { align: "center" });
  }

  // Department Pill Badge
  currentY += 3.4;
  const deptName = (typeof emp.department === "string" ? emp.department : (emp.department as { name?: string })?.name) || "Operations";
  doc.setFontSize(4.6);
  const deptText = getTruncatedText(doc, deptName, cardW - 14);
  const deptW = doc.getTextWidth(deptText) + 5;
  doc.setFillColor(p.deptBoxBg[0], p.deptBoxBg[1], p.deptBoxBg[2]);
  doc.setDrawColor(p.deptBoxBorder[0], p.deptBoxBorder[1], p.deptBoxBorder[2]);
  doc.setLineWidth(0.2);
  doc.roundedRect(x + (cardW - deptW) / 2, currentY - 2.6, deptW, 3.4, 1.2, 1.2, "FD");
  doc.setTextColor(p.deptText[0], p.deptText[1], p.deptText[2]);
  doc.setFont("helvetica", "bold");
  doc.text(deptText, x + cardW / 2, currentY - 0.3, { align: "center" });

  // 5. Credentials Box
  currentY += 4.2;
  const boxW = cardW - 7;
  const boxX = x + 3.5;
  doc.setFillColor(p.credBoxBg[0], p.credBoxBg[1], p.credBoxBg[2]);
  doc.setDrawColor(p.credBoxBorder[0], p.credBoxBorder[1], p.credBoxBorder[2]);
  doc.setLineWidth(0.25);
  doc.roundedRect(boxX, currentY, boxW, 13.0, 1.5, 1.5, "FD");

  // Row 1: Employee ID
  doc.setFont("helvetica", "bold");
  doc.setFontSize(5);
  doc.setTextColor(p.credLabel[0], p.credLabel[1], p.credLabel[2]);
  doc.text("EMPLOYEE ID:", boxX + 3, currentY + 4.0);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.2);
  doc.setTextColor(p.credValId[0], p.credValId[1], p.credValId[2]);
  doc.text(emp.employeeId || "EMP-XXXX", boxX + boxW - 3, currentY + 4.0, { align: "right" });

  // Divider line
  doc.setDrawColor(p.credDivider[0], p.credDivider[1], p.credDivider[2]);
  doc.setLineWidth(0.2);
  doc.line(boxX + 3, currentY + 6.2, boxX + boxW - 3, currentY + 6.2);

  // Row 2: Mobile Number
  doc.setFont("helvetica", "bold");
  doc.setFontSize(5);
  doc.setTextColor(p.credLabel[0], p.credLabel[1], p.credLabel[2]);
  doc.text("MOBILE:", boxX + 3, currentY + 10.4);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(5.6);
  doc.setTextColor(p.credValPhone[0], p.credValPhone[1], p.credValPhone[2]);
  const phoneStr = getTruncatedText(doc, emp.phone || "+91 98765 43210", boxW - 16);
  doc.text(phoneStr, boxX + boxW - 3, currentY + 10.4, { align: "right" });

  // 6. Vector Barcode Strip (Emerald Modern gets Neon Mint Strip!)
  currentY += 15.0;
  const barcodeW = cardW - 12;
  const barcodeX = x + 6;
  const barH = 3.8;

  if (templateId === "emerald_modern") {
    // Neon mint green background banner for barcode
    doc.setFillColor(16, 185, 129);
    doc.roundedRect(x + 3.5, currentY - 1.0, cardW - 7, barH + 4.0, 1.2, 1.2, "F");
  }

  doc.setFillColor(p.barcodeStripe[0], p.barcodeStripe[1], p.barcodeStripe[2]);
  const barPattern = [1, 2, 1, 3, 1, 1, 2, 1, 3, 1, 2, 2, 1, 1, 3, 2, 1, 2, 1, 3, 1];
  let curBarX = barcodeX;
  const scale = barcodeW / 36;
  for (let i = 0; i < barPattern.length; i++) {
    const bw = barPattern[i] * 0.35 * scale;
    if (i % 2 === 0) {
      doc.rect(curBarX, currentY, bw, barH, "F");
    }
    curBarX += bw;
  }

  // Security hash string
  doc.setFont("helvetica", "normal");
  doc.setFontSize(3.8);
  doc.setTextColor(p.barcodeSub[0], p.barcodeSub[1], p.barcodeSub[2]);
  doc.text(`* ${emp.employeeId || "EMP"} • SEC-AUTH *`, x + cardW / 2, currentY + barH + 2.0, {
    align: "center",
  });
}

/**
 * Draw Back Side of ID Card matching the given template
 */
export function renderCardBack(
  doc: jsPDF,
  x: number,
  y: number,
  emp: Employee,
  companyAddress: string,
  templateId: IdCardTemplateId = "cyber_dark"
) {
  const p = TEMPLATE_PALETTES[templateId] || TEMPLATE_PALETTES.cyber_dark;
  const cardW = 54;
  const cardH = 85.6;
  const radius = 3.5;

  // 1. Card Base
  doc.setFillColor(p.cardBase[0], p.cardBase[1], p.cardBase[2]);
  doc.setDrawColor(p.cardBorder[0], p.cardBorder[1], p.cardBorder[2]);
  doc.setLineWidth(0.35);
  doc.roundedRect(x, y, cardW, cardH, radius, radius, "FD");

  // 2. Magnetic Strip Bar
  doc.setFillColor(p.backMagStripe[0], p.backMagStripe[1], p.backMagStripe[2]);
  doc.rect(x, y + 4.5, cardW, 7.0, "F");

  let currentY = y + 14.5;

  // 3. Blood Group Highlight Card
  const bloodGroup = emp.bloodGroup || "O+";
  doc.setFillColor(p.backBloodBoxBg[0], p.backBloodBoxBg[1], p.backBloodBoxBg[2]);
  doc.setDrawColor(p.backBloodBoxBorder[0], p.backBloodBoxBorder[1], p.backBloodBoxBorder[2]);
  doc.setLineWidth(0.3);
  doc.roundedRect(x + 3.5, currentY, cardW - 7, 7.5, 1.5, 1.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(5);
  doc.setTextColor(p.backBloodLabel[0], p.backBloodLabel[1], p.backBloodLabel[2]);
  doc.text("BLOOD GROUP", x + 6.5, currentY + 4.8);

  // Red pill badge for blood group on the right
  doc.setFillColor(p.backBloodPillBg[0], p.backBloodPillBg[1], p.backBloodPillBg[2]);
  doc.roundedRect(x + cardW - 14.5, currentY + 1.5, 8.5, 4.5, 1, 1, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.setTextColor(255, 255, 255);
  doc.text(bloodGroup, x + cardW - 10.2, currentY + 4.8, { align: "center" });

  currentY += 9.5;

  // 4. Emergency Contact Box
  const boxW = cardW - 7;
  const boxX = x + 3.5;
  doc.setFillColor(p.backEmergencyBoxBg[0], p.backEmergencyBoxBg[1], p.backEmergencyBoxBg[2]);
  doc.setDrawColor(p.backEmergencyBoxBorder[0], p.backEmergencyBoxBorder[1], p.backEmergencyBoxBorder[2]);
  doc.setLineWidth(0.25);
  doc.roundedRect(boxX, currentY, boxW, 11.5, 1.5, 1.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(4.8);
  doc.setTextColor(p.backEmergencyLabel[0], p.backEmergencyLabel[1], p.backEmergencyLabel[2]);
  doc.text("EMERGENCY CONTACT", boxX + 2.5, currentY + 3.6);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.2);
  doc.setTextColor(p.backEmergencyPhone[0], p.backEmergencyPhone[1], p.backEmergencyPhone[2]);
  const emgPhone = emp.emergencyContact?.phone || emp.phone || "+91 98765 43210";
  doc.text(emgPhone, boxX + 2.5, currentY + 7.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(4.2);
  doc.setTextColor(p.backEmergencySub[0], p.backEmergencySub[1], p.backEmergencySub[2]);
  const emgRelation = emp.emergencyContact?.name ? `Relation: ${emp.emergencyContact.name}` : "Relation: Primary Guardian";
  doc.text(getTruncatedText(doc, emgRelation, boxW - 5), boxX + 2.5, currentY + 10.3);

  currentY += 13.5;

  // 5. Employee Residential Address Box
  doc.setFillColor(p.backAddrBoxBg[0], p.backAddrBoxBg[1], p.backAddrBoxBg[2]);
  doc.setDrawColor(p.backAddrBoxBorder[0], p.backAddrBoxBorder[1], p.backAddrBoxBorder[2]);
  doc.setLineWidth(0.25);
  doc.roundedRect(boxX, currentY, boxW, 13.0, 1.5, 1.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(4.8);
  doc.setTextColor(p.backAddrLabel[0], p.backAddrLabel[1], p.backAddrLabel[2]);
  doc.text("RESIDENTIAL ADDRESS", boxX + 2.5, currentY + 3.6);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(4.2);
  doc.setTextColor(p.backAddrText[0], p.backAddrText[1], p.backAddrText[2]);
  const empAddr = getEmployeeAddressString(emp);
  const empAddrLines = doc.splitTextToSize(empAddr, boxW - 5);
  doc.text(empAddrLines.slice(0, 2), boxX + 2.5, currentY + 7.2);

  currentY += 15.0;

  // 6. Company Corporate Headquarters Box
  doc.setFillColor(p.backAddrBoxBg[0], p.backAddrBoxBg[1], p.backAddrBoxBg[2]);
  doc.setDrawColor(p.backAddrBoxBorder[0], p.backAddrBoxBorder[1], p.backAddrBoxBorder[2]);
  doc.setLineWidth(0.25);
  doc.roundedRect(boxX, currentY, boxW, 12.0, 1.5, 1.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(4.8);
  doc.setTextColor(p.backHqLabel[0], p.backHqLabel[1], p.backHqLabel[2]);
  doc.text("CORPORATE HEADQUARTERS", boxX + 2.5, currentY + 3.6);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(4.2);
  doc.setTextColor(p.backHqText[0], p.backHqText[1], p.backHqText[2]);
  const compLines = doc.splitTextToSize(companyAddress, boxW - 5);
  doc.text(compLines.slice(0, 2), boxX + 2.5, currentY + 7.2);

  // 7. Security & Property Notice
  const noticeY = y + cardH - 12.5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(3.6);
  doc.setTextColor(p.backNoticeText[0], p.backNoticeText[1], p.backNoticeText[2]);
  const notice = "This badge is property of the company. If found, please return to the corporate address above.";
  const noticeLines = doc.splitTextToSize(notice, cardW - 7);
  doc.text(noticeLines, x + 3.5, noticeY);

  // 8. Verified ID + Signature Block
  const sigY = y + cardH - 3.8;

  // Verified ID badge on left
  doc.setFont("helvetica", "bold");
  doc.setFontSize(4.2);
  doc.setTextColor(p.backVerifiedText[0], p.backVerifiedText[1], p.backVerifiedText[2]);
  doc.text("• VERIFIED ID", x + 4.0, sigY);

  // Signature line on right
  doc.setDrawColor(p.backSigLine[0], p.backSigLine[1], p.backSigLine[2]);
  doc.setLineWidth(0.2);
  doc.line(x + cardW - 19, sigY - 2.5, x + cardW - 4, sigY - 2.5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(3.6);
  doc.setTextColor(p.backSigText[0], p.backSigText[1], p.backSigText[2]);
  doc.text("Auth Signature", x + cardW - 11.5, sigY, { align: "center" });
}

/**
 * Generate Individual High-Resolution Employee ID Card PDF (2 Pages: Page 1 Front, Page 2 Back)
 */
export function generateIndividualIdCardPdf(
  employee: Employee,
  company?: CompanyProfile | null,
  templateId?: IdCardTemplateId
): jsPDF {
  const cardW = 54;
  const cardH = 85.6;
  const activeTemplate = templateId || getDefaultIdCardTemplate();

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: [cardW, cardH],
  });

  const isHospital =
    employee.companyId === "comp-hospital-01" ||
    employee.companyId === "comp-hosp-01" ||
    employee.companyName?.toLowerCase().includes("hospital") ||
    employee.email?.toLowerCase().includes("hospital") ||
    employee.email?.toLowerCase().includes("dynamitehospital") ||
    (company?.companyName || "").toLowerCase().includes("hospital");

  const companyName = isHospital
    ? "Dynamite Metropolitan Super-Specialty Hospital"
    : (company?.companyName || employee.companyName || "Wear Dynamite Technologies");
  const companyAddress = isHospital
    ? "Plot 42, Health City Expressway, Sector 18, New Delhi, Delhi 110001"
    : (company?.address || "Embassy TechVillage, Outer Ring Road, Bellandur, Bengaluru, Karnataka 560103");

  // Page 1: Front
  renderCardFront(doc, 0, 0, employee, companyName, activeTemplate);

  // Page 2: Back
  doc.addPage([cardW, cardH], "portrait");
  renderCardBack(doc, 0, 0, employee, companyAddress, activeTemplate);

  return doc;
}

/**
 * Generate Batch Printable Sheet PDF (Standard A4 with Front & Back Pairs + Cut Lines)
 */
export function generateBatchPrintableSheetsPdf(
  employees: Employee[],
  company?: CompanyProfile | null,
  templateId?: IdCardTemplateId
): jsPDF {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const cardW = 54;
  const cardH = 85.6;
  const activeTemplate = templateId || getDefaultIdCardTemplate();

  const isHospital =
    employees[0]?.companyId === "comp-hospital-01" ||
    employees[0]?.companyId === "comp-hosp-01" ||
    employees[0]?.companyName?.toLowerCase().includes("hospital") ||
    employees[0]?.email?.toLowerCase().includes("hospital") ||
    employees[0]?.email?.toLowerCase().includes("dynamitehospital") ||
    (company?.companyName || "").toLowerCase().includes("hospital");

  const companyName = isHospital
    ? "Dynamite Metropolitan Super-Specialty Hospital"
    : (company?.companyName || "Wear Dynamite Technologies");
  const companyAddress = isHospital
    ? "Plot 42, Health City Expressway, Sector 18, New Delhi, Delhi 110001"
    : (company?.address || "Embassy TechVillage, Outer Ring Road, Bellandur, Bengaluru, Karnataka 560103");

  // Margins and Spacing for A4: 2 pairs per row, 2 rows per page = 2 employees per page
  const pairGap = 4;
  const rowGap = 10;
  const startX = (pageWidth - (cardW * 2 + pairGap)) / 2; // Center horizontally (~49mm)
  const startY = 22; // Top margin

  let empIndex = 0;

  while (empIndex < employees.length) {
    if (empIndex > 0) {
      doc.addPage("a4", "portrait");
    }

    // Sheet Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(30, 27, 75);
    doc.text(`${companyName.toUpperCase()} — EMPLOYEE ID CARD PRINT SHEET`, pageWidth / 2, 10, {
      align: "center",
    });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(
      "Fold horizontally on the center dashed line or cut along border guides. Standard CR-80 format (54mm × 85.6mm).",
      pageWidth / 2,
      14,
      { align: "center" }
    );

    // Render up to 2 employee pairs per A4 page (top row & bottom row)
    for (let row = 0; row < 2 && empIndex < employees.length; row++) {
      const emp = employees[empIndex];
      const y = startY + row * (cardH + rowGap);

      // Label above pair
      doc.setFont("helvetica", "bold");
      doc.setFontSize(6.5);
      doc.setTextColor(79, 70, 229);
      doc.text(`[CARD #${empIndex + 1}]  ${emp.name} (${emp.employeeId}) — ${emp.designation}`, startX, y - 2);

      // Render Front
      renderCardFront(doc, startX, y, emp, companyName, activeTemplate);

      // Center fold / cut line between Front and Back
      const foldX = startX + cardW + pairGap / 2;
      doc.setDrawColor(148, 163, 184);
      doc.setLineDashPattern([1, 1], 0);
      doc.line(foldX, y - 1, foldX, y + cardH + 1);
      doc.setLineDashPattern([], 0); // reset

      // Render Back
      renderCardBack(doc, startX + cardW + pairGap, y, emp, companyAddress, activeTemplate);

      empIndex++;
    }

    // Sheet Footer
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6);
    doc.setTextColor(148, 163, 184);
    const pageNum = Math.ceil(empIndex / 2);
    const totalPages = Math.ceil(employees.length / 2) || 1;
    doc.text(
      `Print Sheet Page ${pageNum} of ${totalPages} • Generated on ${new Date().toLocaleDateString("en-US", { dateStyle: "long" })}`,
      pageWidth / 2,
      pageHeight - 8,
      { align: "center" }
    );
  }

  return doc;
}
