import { jsPDF } from "jspdf";
import { OfferLetterItem } from "@/types/offer";
import { formatDate } from "@/lib/utils";

export function generateOfferLetterPdf(offer: OfferLetterItem): jsPDF {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 12;
  const contentWidth = pageWidth - margin * 2;

  // Corporate Color Palette
  const primaryNavy: [number, number, number] = [30, 27, 75]; // #1e1b4b
  const accentIndigo: [number, number, number] = [67, 56, 202]; // #4338ca
  const emeraldGreen: [number, number, number] = [5, 150, 105]; // #059669
  const roseRed: [number, number, number] = [225, 29, 72]; // #e11d48
  const slateDark: [number, number, number] = [15, 23, 42]; // #0f172a
  const slateMuted: [number, number, number] = [71, 85, 105]; // #475569
  const slateLight: [number, number, number] = [148, 163, 184]; // #94a3b8
  const boxBg: [number, number, number] = [248, 250, 252]; // #f8fafc
  const cardBorder: [number, number, number] = [226, 232, 240]; // #e2e8f0
  const watermarkRing: [number, number, number] = [241, 245, 254]; // #f1f5fe
  const watermarkText: [number, number, number] = [232, 238, 252]; // #e8eefc

  // Clean ASCII Currency Formatter to avoid broken Unicode ₹ glyphs in standard PDF fonts
  const formatPdfMoney = (amount: number) => "INR " + Math.round(amount).toLocaleString("en-IN");

  // Financial Calculations
  const monthlyGross = Math.round(offer.ctc / 12);
  const monthlyBasic = Math.round(offer.basicSalary / 12);
  const monthlyHra = Math.round(offer.hra / 12);
  const monthlyAllowances = Math.round(offer.allowances / 12);
  const monthlyPf = offer.pfDeduction || Math.round(monthlyBasic * 0.12);
  const monthlyPt = 200;
  const monthlyTax = offer.taxDeduction || Math.round((offer.ctc * 0.05) / 12);
  const monthlyInsurance = 1500;
  const totalMonthlyDeductions = monthlyPf + monthlyPt + monthlyTax + monthlyInsurance;
  const netInHand = monthlyGross - totalMonthlyDeductions;

  const companyName = offer.companyName || "Wear Dynamite Technologies Private Limited";
  const officeAddress =
    offer.officeAddress ||
    "Prestige Tech Park IV, Outer Ring Road, Kadubeesanahalli, Bengaluru, Karnataka 560103, India";
  const reportingManager = offer.reportingManager || "Director of Engineering";
  const workLocation = offer.workLocation || "Bangalore Corporate Campus (Hybrid / Onsite)";
  const probationMonths = offer.probationPeriodMonths ?? 3;
  const noticeDays = offer.noticePeriodDays ?? 60;

  // Helper: Draw Corporate Watermark on each page
  const drawWatermark = () => {
    doc.saveGraphicsState();
    const centerX = pageWidth / 2;
    const centerY = pageHeight / 2;

    doc.setDrawColor(...watermarkRing);
    doc.setLineWidth(1.4);
    doc.circle(centerX, centerY, 56, "S");
    doc.setLineWidth(0.6);
    doc.circle(centerX, centerY, 50, "S");
    doc.circle(centerX, centerY, 42, "S");

    doc.setTextColor(...watermarkText);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(32);
    doc.text("WD", centerX, centerY - 6, { align: "center" });

    doc.setFontSize(8.5);
    doc.text("WEAR DYNAMITE TECHNOLOGIES", centerX, centerY + 3, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.text("OFFICIAL APPOINTMENT DOSSIER • SECURE DOCUMENT", centerX, centerY + 8, { align: "center" });
    doc.text("STRICTLY CONFIDENTIAL • AUTHORIZED ISSUANCE", centerX, centerY + 13, { align: "center" });

    doc.restoreGraphicsState();
  };

  // Helper: Running Header (Pages 2-5)
  const drawPageHeader = (pageNum: number, title: string) => {
    doc.setFillColor(...primaryNavy);
    doc.rect(margin, 8, contentWidth, 12, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text("WEAR DYNAMITE TECHNOLOGIES", margin + 4, 15.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.text(`REF: ${offer.offerNumber}`, margin + 64, 15.5);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.text(title.toUpperCase(), pageWidth - margin - 4, 15.5, { align: "right" });

    doc.setDrawColor(...accentIndigo);
    doc.setLineWidth(0.6);
    doc.line(margin, 20, pageWidth - margin, 20);
  };

  // Helper: Running Footer on All Pages (Clean non-overlapping coordinates)
  const drawPageFooter = (pageNum: number) => {
    const y = pageHeight - 13;
    doc.setDrawColor(...cardBorder);
    doc.setLineWidth(0.4);
    doc.line(margin, y, pageWidth - margin, y);

    // Left Column: Company & CIN
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.8);
    doc.setTextColor(...slateDark);
    doc.text("WEAR DYNAMITE TECHNOLOGIES PRIVATE LIMITED", margin, y + 4.2);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.2);
    doc.setTextColor(...slateMuted);
    doc.text("CIN: U72200KA2026PTC098214 | ISO 27001 Certified Enterprise", margin, y + 8.2);

    // Center Column: Confidentiality Notice
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.8);
    doc.setTextColor(...accentIndigo);
    doc.text("STRICTLY PRIVATE & CONFIDENTIAL • FOR ADDRESSEE ONLY", pageWidth / 2, y + 4.2, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.2);
    doc.setTextColor(...slateMuted);
    doc.text("Level 8, Prestige Tech Park IV, Outer Ring Road, Bangalore - 560103", pageWidth / 2, y + 8.2, { align: "center" });

    // Right Column: Page Number
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(...primaryNavy);
    doc.text(`Page ${pageNum} of 5`, pageWidth - margin, y + 5.5, { align: "right" });
  };

  // Helper: Policy Clause Box with safe width clipping to prevent text overflow
  const drawClauseBox = (startY: number, title: string, bodyText: string): number => {
    const innerW = contentWidth - 14;
    const splitBody = doc.splitTextToSize(bodyText, innerW);
    const boxH = splitBody.length * 3.4 + 11;

    doc.setFillColor(...boxBg);
    doc.setDrawColor(...cardBorder);
    doc.roundedRect(margin, startY, contentWidth, boxH, 2, 2, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.8);
    doc.setTextColor(...accentIndigo);
    doc.text(title, margin + 5, startY + 5.2);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.1);
    doc.setTextColor(...slateDark);
    doc.text(splitBody, margin + 5, startY + 9.8);

    return startY + boxH + 3.2;
  };

  // ==========================================
  // PAGE 1: FORMAL LETTER OF APPOINTMENT
  // ==========================================
  drawWatermark();

  // Top Corporate Branding Header (Page 1)
  doc.setFillColor(...primaryNavy);
  doc.rect(margin, 8, contentWidth, 23, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("WEAR DYNAMITE TECHNOLOGIES", margin + 6, 17);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.text("Global Software Innovations & Enterprise Cloud Engineering", margin + 6, 23);
  doc.text(officeAddress, margin + 6, 28);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("OFFER OF APPOINTMENT", pageWidth - margin - 6, 16.5, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.2);
  doc.text(`Ref: ${offer.offerNumber}`, pageWidth - margin - 6, 21.5, { align: "right" });
  doc.text(`Date: ${formatDate(offer.createdAt || Date.now())}`, pageWidth - margin - 6, 26, { align: "right" });

  // Addressee Block
  let y = 35;
  doc.setFillColor(...boxBg);
  doc.setDrawColor(...cardBorder);
  doc.roundedRect(margin, y, contentWidth, 24, 2, 2, "FD");

  doc.setTextColor(...primaryNavy);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text("TO CANDIDATE:", margin + 5, y + 5.5);

  doc.setFontSize(10);
  doc.text(offer.candidateName, margin + 5, y + 11);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.4);
  doc.setTextColor(...slateDark);
  doc.text(`Email: ${offer.candidateEmail}  |  Contact: ${offer.candidatePhone}`, margin + 5, y + 16.5);
  doc.text(
    `Residential Address: ${offer.address?.street || "On File"}, ${offer.address?.city || "Bangalore"}, ${offer.address?.state || "Karnataka"} - ${offer.address?.postalCode || "560001"}`,
    margin + 5,
    y + 21
  );

  // Formal Greeting & Appointment Statement
  y += 28;
  doc.setTextColor(...slateDark);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.8);
  doc.text(`Dear ${offer.candidateName},`, margin, y);

  y += 4.5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.6);
  const introP1 =
    `On behalf of Wear Dynamite Technologies Private Limited, we are pleased to extend this formal offer of employment for the position of ` +
    `${offer.designation} in the ${offer.departmentName} department. Following your performance in our technical evaluations and leadership discussions, we are confident that your expertise will play a vital role in our ongoing engineering innovations and enterprise growth.`;
  const splitP1 = doc.splitTextToSize(introP1, contentWidth);
  doc.text(splitP1, margin, y);
  y += splitP1.length * 3.6 + 3;

  // Core Appointment Parameters (2-Column Grid)
  doc.setFillColor(...boxBg);
  doc.setDrawColor(...cardBorder);
  doc.roundedRect(margin, y, contentWidth, 38, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...accentIndigo);
  doc.text("KEY APPOINTMENT PARAMETERS", margin + 5, y + 5.5);

  const col1L = margin + 5;
  const col1V = margin + 42;
  const col2L = margin + 98;
  const col2V = margin + 134;
  let py = y + 12;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.4);
  doc.setTextColor(...slateDark);
  doc.text("Corporate Designation:", col1L, py);
  doc.setFont("helvetica", "normal");
  doc.text(offer.designation, col1V, py);

  doc.setFont("helvetica", "bold");
  doc.text("Whom to Report:", col2L, py);
  doc.setFont("helvetica", "normal");
  doc.text(reportingManager, col2V, py);

  py += 5.5;
  doc.setFont("helvetica", "bold");
  doc.text("Assigned Department:", col1L, py);
  doc.setFont("helvetica", "normal");
  doc.text(offer.departmentName, col1V, py);

  doc.setFont("helvetica", "bold");
  doc.text("Employment Type:", col2L, py);
  doc.setFont("helvetica", "normal");
  doc.text(offer.employmentType.replace("_", " ").toUpperCase(), col2V, py);

  py += 5.5;
  doc.setFont("helvetica", "bold");
  doc.text("Commencement Date:", col1L, py);
  doc.setFont("helvetica", "normal");
  doc.text(formatDate(offer.joiningDate), col1V, py);

  doc.setFont("helvetica", "bold");
  doc.text("Probation Period:", col2L, py);
  doc.setFont("helvetica", "normal");
  doc.text(`${probationMonths} Months`, col2V, py);

  py += 5.5;
  doc.setFont("helvetica", "bold");
  doc.text("Work Location:", col1L, py);
  doc.setFont("helvetica", "normal");
  doc.text(workLocation, col1V, py);

  doc.setFont("helvetica", "bold");
  doc.text("Annual Fixed CTC:", col2L, py);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...accentIndigo);
  doc.text(formatPdfMoney(offer.ctc), col2V, py);

  // Section 1: Detailed Roles & Professional Responsibilities
  y += 42;
  doc.setFillColor(...primaryNavy);
  doc.rect(margin, y, contentWidth, 6.2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.text("SECTION 1: KEY ROLES & PROFESSIONAL RESPONSIBILITIES", margin + 5, y + 4.4);

  y += 9.5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.3);
  doc.setTextColor(...slateDark);

  const fullResponsibilities =
    offer.rolesResponsibilities && offer.rolesResponsibilities.length > 0
      ? offer.rolesResponsibilities
      : [
          `Architect, engineer, and deploy high-performance software modules and microservices aligned with ${offer.designation} standards.`,
          "Own end-to-end production systems, enforce 99.9% uptime SLA, and proactively optimize latency and throughput.",
          "Collaborate actively with Product Management, UX Design, and QA in fast-paced Agile sprint delivery.",
          "Lead technical code reviews, enforce rigorous automated test coverage (>85%), and eliminate technical debt.",
          "Ensure complete adherence to ISO 27001 data protection, enterprise encryption, and security protocols.",
          "Mentor junior software engineers, interns, and contribute to internal architectural blueprints.",
        ];

  fullResponsibilities.slice(0, 6).forEach((resp) => {
    doc.setFillColor(...accentIndigo);
    doc.circle(margin + 3, y - 0.8, 0.7, "F");
    const splitResp = doc.splitTextToSize(resp, contentWidth - 8);
    doc.text(splitResp, margin + 7, y);
    y += splitResp.length * 3.4 + 1.8;
  });

  // Initial 90-Day Milestones & Day 1 Reporting Protocol (Fills Page 1 beautifully)
  y += 2;
  doc.setFillColor(...boxBg);
  doc.setDrawColor(...cardBorder);
  doc.roundedRect(margin, y, contentWidth, 34, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...primaryNavy);
  doc.text("INITIAL 90-DAY MILESTONES & DAY 1 ONBOARDING PROTOCOL", margin + 5, y + 5);

  let subY = y + 10;
  const milestones = [
    "30-Day Milestone: System architecture onboarding, repository walkthrough, and first production PR delivery.",
    "60-Day Milestone: Independent feature development, sprint ownership, and cross-team interface integration.",
    "90-Day Milestone: Comprehensive performance appraisal, confirmation review, and quarterly OKR goal setting.",
    "Day 1 Reporting: Please report at 09:30 AM IST at Bangalore Corporate Campus for HR induction and asset handover.",
  ];

  milestones.forEach((m) => {
    doc.setFillColor(...emeraldGreen);
    doc.circle(margin + 5, subY - 0.8, 0.7, "F");
    const splitM = doc.splitTextToSize(m, contentWidth - 14);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.1);
    doc.setTextColor(...slateDark);
    doc.text(splitM, margin + 9, subY);
    subY += splitM.length * 3.2 + 1.6;
  });

  drawPageFooter(1);

  // ==========================================
  // PAGE 2: ANNEXURE A - COMPENSATION & BENEFITS
  // ==========================================
  doc.addPage();
  drawWatermark();
  drawPageHeader(2, "Annexure A • Compensation & Benefits Architecture");

  y = 25;
  doc.setTextColor(...primaryNavy);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.text("ANNEXURE A: ITEMIZED ANNUAL & MONTHLY COMPENSATION BREAKDOWN", margin, y);

  y += 4.5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.3);
  doc.setTextColor(...slateMuted);
  doc.text(
    `Financial compensation and statutory benefits applicable to ${offer.candidateName} (${offer.designation}):`,
    margin,
    y
  );

  // Compensation Table (Strict columns to prevent text clipping)
  y += 5.5;
  const tableX = margin;
  const tableW = contentWidth;
  const colW1 = tableW * 0.52;
  const colW2 = tableW * 0.24;
  const colW3 = tableW * 0.24;

  // Table Header
  doc.setFillColor(...primaryNavy);
  doc.rect(tableX, y, tableW, 6.5, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.4);
  doc.text("SALARY COMPONENT", tableX + 4, y + 4.5);
  doc.text("MONTHLY (INR)", tableX + colW1 + colW2 - 4, y + 4.5, { align: "right" });
  doc.text("ANNUAL (INR)", tableX + tableW - 4, y + 4.5, { align: "right" });
  y += 6.5;

  const drawRow = (
    label: string,
    monthly: string,
    annual: string,
    isBold = false,
    bg: [number, number, number] | null = null,
    textColor: [number, number, number] = slateDark
  ) => {
    if (bg) {
      doc.setFillColor(...bg);
      doc.rect(tableX, y, tableW, 5.8, "F");
    }
    doc.setDrawColor(...cardBorder);
    doc.line(tableX, y + 5.8, tableX + tableW, y + 5.8);

    doc.setTextColor(...textColor);
    doc.setFont("helvetica", isBold ? "bold" : "normal");
    doc.setFontSize(7.3);
    doc.text(label, tableX + 4, y + 4);
    doc.text(monthly, tableX + colW1 + colW2 - 4, y + 4, { align: "right" });
    doc.text(annual, tableX + tableW - 4, y + 4, { align: "right" });
    y += 5.8;
  };

  // Salary Rows
  drawRow("Basic Salary (50% of Fixed CTC)", formatPdfMoney(monthlyBasic), formatPdfMoney(offer.basicSalary));
  drawRow("House Rent Allowance (HRA - 25% of Fixed CTC)", formatPdfMoney(monthlyHra), formatPdfMoney(offer.hra));
  drawRow("Special & Flexible Executive Allowance", formatPdfMoney(monthlyAllowances), formatPdfMoney(offer.allowances));
  drawRow(
    "GROSS FIXED COMPENSATION (A)",
    formatPdfMoney(monthlyGross),
    formatPdfMoney(offer.ctc),
    true,
    [238, 242, 255],
    accentIndigo
  );

  // Deductions
  drawRow("Employee Provident Fund (PF - 12% of Basic)", `-${formatPdfMoney(monthlyPf)}`, `-${formatPdfMoney(monthlyPf * 12)}`, false, null, slateMuted);
  drawRow("Professional Tax (PT - State Mandate)", `-${formatPdfMoney(monthlyPt)}`, `-${formatPdfMoney(monthlyPt * 12)}`, false, null, slateMuted);
  drawRow("Estimated Tax Deduction at Source (TDS)", `-${formatPdfMoney(monthlyTax)}`, `-${formatPdfMoney(monthlyTax * 12)}`, false, null, slateMuted);
  drawRow("Corporate Comprehensive Group Medical Cover", `-${formatPdfMoney(monthlyInsurance)}`, `-${formatPdfMoney(monthlyInsurance * 12)}`, false, null, slateMuted);
  drawRow(
    "TOTAL MONTHLY DEDUCTIONS (B)",
    `-${formatPdfMoney(totalMonthlyDeductions)}`,
    `-${formatPdfMoney(totalMonthlyDeductions * 12)}`,
    true,
    [255, 241, 242],
    roseRed
  );

  // Net Take-Home Pay
  drawRow(
    "ESTIMATED NET MONTHLY IN-HAND TAKE HOME (A - B)",
    formatPdfMoney(netInHand),
    formatPdfMoney(netInHand * 12),
    true,
    [236, 253, 245],
    emeraldGreen
  );

  // Retiral & Statutory Benefits Section (Fills Page 2 properly)
  y += 6;
  doc.setFillColor(...boxBg);
  doc.setDrawColor(...cardBorder);
  doc.roundedRect(margin, y, contentWidth, 38, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.8);
  doc.setTextColor(...primaryNavy);
  doc.text("STATUTORY RETIRAL & INSURANCE BENEFITS (OVER & ABOVE FIXED CASH)", margin + 5, y + 5.5);

  let benY = y + 11;
  const retiralBenefits = [
    "Gratuity Benefit: Accrued at 4.81% of Basic Salary, payable upon completing 5 continuous years of service under Gratuity Act 1972.",
    "Group Term Life Cover: Life coverage equivalent to 3x Annual Fixed CTC sponsored fully by Wear Dynamite Technologies.",
    "Family Floater Medical Cover: Comprehensive hospitalization coverage of INR 5,00,000 for self, spouse, and up to 2 children.",
    "Provident Fund (Employer Contribution): Matching 12% employer contribution remitted directly to EPFO portal as per statutory norms.",
  ];

  retiralBenefits.forEach((b) => {
    doc.setFillColor(...accentIndigo);
    doc.circle(margin + 5, benY - 0.8, 0.7, "F");
    const splitB = doc.splitTextToSize(b, contentWidth - 14);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.1);
    doc.setTextColor(...slateDark);
    doc.text(splitB, margin + 9, benY);
    benY += splitB.length * 3.2 + 1.8;
  });

  // Corporate Perquisites & Professional Allowances Section
  y += 42;
  doc.setFillColor(...boxBg);
  doc.setDrawColor(...cardBorder);
  doc.roundedRect(margin, y, contentWidth, 38, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.8);
  doc.setTextColor(...primaryNavy);
  doc.text("EXECUTIVE PERQUISITES & REIMBURSEMENT PROVISIONS", margin + 5, y + 5.5);

  let perqY = y + 11;
  const perquisites = [
    "Home Broadband & Remote Allowance: Monthly reimbursement up to INR 2,500 towards high-speed internet connectivity.",
    "Professional Learning & Certification: Annual continuous education grant of INR 50,000 for approved engineering certifications.",
    "Annual Preventive Health Checkup: Complimentary annual executive health screening at partner hospital networks.",
    "Business Travel & Conveyance: Reimbursement of authorized corporate travel and lodging expenses as per Level-A company policy.",
  ];

  perquisites.forEach((p) => {
    doc.setFillColor(...emeraldGreen);
    doc.circle(margin + 5, perqY - 0.8, 0.7, "F");
    const splitP = doc.splitTextToSize(p, contentWidth - 14);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.1);
    doc.setTextColor(...slateDark);
    doc.text(splitP, margin + 9, perqY);
    perqY += splitP.length * 3.2 + 1.8;
  });

  // Payroll Schedule & Tax Disclaimer Box (Eliminates bottom white space)
  y += 42;
  doc.setFillColor(...boxBg);
  doc.setDrawColor(...cardBorder);
  doc.roundedRect(margin, y, contentWidth, 24, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...accentIndigo);
  doc.text("PAYROLL DISBURSEMENT & INCOME TAX WITHHOLDING SCHEDULE", margin + 5, y + 5);

  const taxNotes = [
    "Monthly Salary Credit: Remitted electronically into the employee's designated bank account on the last working day of each calendar month.",
    "Investment Declarations: Employees must submit Form 12BB investment proof documents on the Dynamite HRMS portal by 15th January annually.",
    "Form 16 Tax Certificate: The company will issue annual Part A & Part B TDS certificates on or before 31st May each assessment year.",
  ];

  let taxY = y + 9.5;
  taxNotes.forEach((tn) => {
    doc.setFillColor(...slateLight);
    doc.circle(margin + 5, taxY - 0.8, 0.6, "F");
    const splitT = doc.splitTextToSize(tn, contentWidth - 14);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.9);
    doc.setTextColor(...slateMuted);
    doc.text(splitT, margin + 9, taxY);
    taxY += splitT.length * 3.1 + 1.2;
  });

  drawPageFooter(2);

  // ==========================================
  // PAGE 3: ANNEXURE B - RULES & REGULATIONS
  // ==========================================
  doc.addPage();
  drawWatermark();
  drawPageHeader(3, "Annexure B • Company Rules, Regulations & Code of Conduct");

  y = 25;
  doc.setTextColor(...primaryNavy);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.text("ANNEXURE B: COMPANY RULES, REGULATIONS & CODE OF CONDUCT", margin, y);

  y += 4.5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.3);
  doc.setTextColor(...slateMuted);
  doc.text("All employees must adhere strictly to the following corporate governance standards and operating rules:", margin, y);

  y += 5.5;
  y = drawClauseBox(
    y,
    "1. WORKING HOURS, HYBRID WORK & OPERATING SCHEDULE",
    "The official working week comprises Monday through Friday, 09:30 AM to 06:30 PM Indian Standard Time (IST), with a 45-hour work week commitment. Core collaboration hours are 10:30 AM to 05:00 PM IST. Employees participating in hybrid arrangements must strictly report to their designated office on agreed days and maintain seamless broadband connectivity when remote."
  );

  y = drawClauseBox(
    y,
    "2. ATTENDANCE & BIOMETRIC / HRMS LOGGING PROTOCOLS",
    "Attendance must be logged daily using on-site biometric terminals or the Wear Dynamite HRMS Portal. Regularization of missed punches must be completed within 48 hours with manager approval. Unauthorized absence for three (3) or more consecutive days without prior notification shall be considered job abandonment and termination of employment."
  );

  y = drawClauseBox(
    y,
    "3. PROFESSIONAL ETHICS, INTEGRITY & ANTI-CORRUPTION",
    "Employees are required to maintain the highest standards of professional honesty, fairness, and business decorum. Offering, soliciting, or accepting any bribes, illicit commissions, or personal favors from clients, vendors, or contractors is strictly prohibited and will result in instant summary dismissal and legal action."
  );

  y = drawClauseBox(
    y,
    "4. EQUAL EMPLOYMENT OPPORTUNITY & POSH COMPLIANCE (ZERO TOLERANCE)",
    "Wear Dynamite Technologies provides equal opportunity to all employees without regard to race, religion, gender, sexual orientation, age, or disability. The company enforces zero tolerance for sexual harassment under the Prevention of Sexual Harassment of Women at Workplace (POSH) Act, 2013, supported by an independent Internal Complaints Committee (ICC)."
  );

  y = drawClauseBox(
    y,
    "5. IT ASSETS, HARDWARE CARE & AUTHORIZED SOFTWARE LICENSING",
    "All laptops, monitors, development devices, and corporate access credentials remain the exclusive property of Wear Dynamite. Employees are prohibited from installing unauthorized software, using pirated tools, or utilizing personal USB devices. Assets must be maintained in pristine condition and used solely for company business."
  );

  y = drawClauseBox(
    y,
    "6. INFORMATION SECURITY, PASSWORD HYGIENE & CLEAN DESK POLICY",
    "Employees must strictly uphold ISO 27001 data protection protocols. Multi-Factor Authentication (MFA) must never be bypassed. Passwords must never be shared. Screens must be locked whenever leaving workstations. In compliance with clean desk standards, confidential hardcopy documents must be secured in locked cabinets."
  );

  y = drawClauseBox(
    y,
    "7. SUBSTANCE-FREE WORKPLACE & DISCIPLINARY PROCEDURE MATRIX",
    "The company maintains a strictly drug-free, alcohol-free, and smoke-free workplace. Possession or consumption of prohibited substances on corporate campuses or during business functions will trigger immediate termination. The company reserves the right to initiate disciplinary inquiries in accordance with natural justice."
  );

  drawPageFooter(3);

  // ==========================================
  // PAGE 4: ANNEXURE C - LEAVE POLICY & CORPORATE POLICIES
  // ==========================================
  doc.addPage();
  drawWatermark();
  drawPageHeader(4, "Annexure C • Leave Policy & Corporate Statutory Policies");

  y = 25;
  doc.setTextColor(...primaryNavy);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.text("ANNEXURE C: COMPREHENSIVE LEAVE POLICY & CORPORATE STATUTORY POLICIES", margin, y);

  y += 4.5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.3);
  doc.setTextColor(...slateMuted);
  doc.text("Structured entitlement matrix and mandatory compliance agreements applicable to all full-time personnel:", margin, y);

  // Leave Table
  y += 5.5;
  doc.setFillColor(...primaryNavy);
  doc.rect(tableX, y, tableW, 6.5, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.4);
  doc.text("LEAVE CATEGORY", tableX + 4, y + 4.5);
  doc.text("ENTITLEMENT", tableX + colW1 + 10, y + 4.5);
  doc.text("ACCRUAL & CARRY-FORWARD RULES", tableX + tableW - 4, y + 4.5, { align: "right" });
  y += 6.5;

  const drawLeaveRow = (cat: string, days: string, rules: string) => {
    doc.setDrawColor(...cardBorder);
    doc.line(tableX, y + 5.5, tableX + tableW, y + 5.5);

    doc.setTextColor(...slateDark);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.2);
    doc.text(cat, tableX + 4, y + 3.8);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(...accentIndigo);
    doc.text(days, tableX + colW1 + 10, y + 3.8);

    doc.setTextColor(...slateDark);
    doc.text(rules, tableX + tableW - 4, y + 3.8, { align: "right" });
    y += 5.5;
  };

  drawLeaveRow("Privilege / Earned Leave (PL)", "18 Days / Year", "Accrues at 1.5 days/mo; max 15 days carry-forward; encashable at FNF");
  drawLeaveRow("Casual Leave (CL)", "12 Days / Year", "For urgent personal exigencies; max 3 consecutive days; lapses on Dec 31");
  drawLeaveRow("Sick / Medical Leave (SL)", "12 Days / Year", "Medical certificate from registered practitioner required for >2 days");
  drawLeaveRow("Mandatory Festive Holidays", "10 Days / Year", "Gazetted national and festive holidays declared in corporate calendar");
  drawLeaveRow("Maternity Benefit Leave", "26 Weeks Paid", "As per Maternity Benefit Act, 1961 for eligible female employees");
  drawLeaveRow("Paternity Leave", "10 Days Paid", "Available within 6 months of childbirth; 100% salary paid");
  drawLeaveRow("Compassionate Bereavement", "5 Days Paid", "Applicable for immediate family bereavement with manager notice");

  // Core Legal Clauses
  y += 6;
  y = drawClauseBox(
    y,
    "1. LEAVE APPLICATION & APPROVAL WORKFLOW PROTOCOLS",
    "All planned leaves must be applied for on the Dynamite HRMS portal at least 7 days in advance. Emergency leaves must be regularized within 48 hours of resumption. Unapproved leave exceeding 3 consecutive days will be considered unpaid leave of absence and may trigger disciplinary review."
  );

  y = drawClauseBox(
    y,
    "2. NON-DISCLOSURE & PROPRIETARY INFORMATION PROTECTION (NDA)",
    "During and indefinitely following employment, you shall strictly protect the confidentiality of all proprietary code, software architectures, algorithms, customer databases, pricing, and business strategies. You shall not divulge or exploit any trade secret for personal gain or disclose it to third parties."
  );

  y = drawClauseBox(
    y,
    "3. INTELLECTUAL PROPERTY (IP) & INVENTIONS ASSIGNMENT",
    "All software source code, algorithms, user interfaces, documentation, trade secrets, and patentable inventions developed by you during employment, whether solely or jointly, shall remain the sole and exclusive intellectual property of Wear Dynamite Technologies as work-made-for-hire without separate royalty."
  );

  y = drawClauseBox(
    y,
    "4. EXCLUSIVITY OF SERVICE & ANTI-MOONLIGHTING PROHIBITION",
    "Employment with Wear Dynamite is whole-time and exclusive. You shall not undertake any direct or indirect secondary employment, consulting, freelancing, advisory roles, or external commercial enterprise without written sanction from the Board of Directors. Dual employment will cause immediate dismissal."
  );

  y = drawClauseBox(
    y,
    "5. NON-SOLICITATION & NON-COMPETE COVENANTS",
    "During your employment and for twelve (12) months following separation, you shall not directly or indirectly solicit, induce, or hire any company employee or contractor, nor solicit or divert any client, customer, or business partner of Wear Dynamite Technologies."
  );

  drawPageFooter(4);

  // ==========================================
  // PAGE 5: ANNEXURE D - SEPARATION, NOTICE PERIOD & SIGNATURES
  // ==========================================
  doc.addPage();
  drawWatermark();
  drawPageHeader(5, "Annexure D • Separation, Document Checklist & Dual Signatures");

  y = 25;
  doc.setTextColor(...primaryNavy);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.text("ANNEXURE D: SEPARATION, ONBOARDING FORMALITIES & ACCEPTANCE UNDERTAKING", margin, y);

  y += 4.5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.3);
  doc.setTextColor(...slateMuted);
  doc.text("Terms governing separation, asset handover, verification prerequisites, and execution of acceptance:", margin, y);

  y += 5.5;
  y = drawClauseBox(
    y,
    "1. NOTICE PERIOD & RESIGNATION PROTOCOL",
    `During the probation period (${probationMonths} months), either party may terminate this agreement by providing thirty (30) days written notice. After confirmation, the required notice period shall be ${noticeDays} days. Payment of gross salary in lieu of notice is at the sole discretion of the company. Summary termination applies for gross misconduct, fraud, or integrity violation.`
  );

  y = drawClauseBox(
    y,
    "2. EXIT CLEARANCE, ASSET HANDOVER & FULL AND FINAL SETTLEMENT",
    "Upon resignation or termination, the employee must surrender all company laptops, security badges, access tokens, customer records, and software repositories. Full and Final Settlement (FNF) and issuance of the Relieving & Experience Certificate are conditional upon clearance from IT, Engineering, Finance, and HR departments within 30 days."
  );

  y = drawClauseBox(
    y,
    "3. PRE-JOINING MANDATORY DOCUMENT VERIFICATION CHECKLIST",
    "Prior to or on Day 1, you must present self-attested photocopies of: (a) PAN Card & Aadhaar Card, (b) Degree certificates & academic transcripts, (c) Relieving letter & experience certificate from previous employer, (d) Last 3 months payslips & bank statement, (e) 4 passport photographs, and (f) Signed background verification consent form."
  );

  // Offer Validity Deadline Card
  y += 1;
  doc.setFillColor(...boxBg);
  doc.setDrawColor(...accentIndigo);
  doc.roundedRect(margin, y, contentWidth, 15, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.2);
  doc.setTextColor(...accentIndigo);
  doc.text(`OFFER VALIDITY DEADLINE: ${formatDate(offer.validUntil)}`, margin + 6, y + 5.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.2);
  doc.setTextColor(...slateDark);
  doc.text(
    `Please sign and return the duplicate copy of this 5-page appointment dossier on or before ${formatDate(offer.validUntil)}, failing which this offer shall automatically lapse without further notice.`,
    margin + 6,
    y + 10.5
  );

  // Dual Execution Signature Blocks (Fills Page 5 cleanly to the bottom)
  y += 20;
  const sigBoxW = (contentWidth - 8) / 2;

  // Signatory 1: Company
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...cardBorder);
  doc.roundedRect(margin, y, sigBoxW, 40, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...primaryNavy);
  doc.text("FOR WEAR DYNAMITE TECHNOLOGIES PVT. LTD.", margin + 6, y + 6.5);

  doc.setDrawColor(...slateLight);
  doc.setLineDashPattern([1, 1], 0);
  doc.line(margin + 6, y + 25, margin + sigBoxW - 6, y + 25);
  doc.setLineDashPattern([], 0);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...slateDark);
  doc.text("Authorized Corporate Signatory", margin + 6, y + 30);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.8);
  doc.setTextColor(...slateMuted);
  doc.text("Head of People & Culture • Bangalore Corporate HQ", margin + 6, y + 34.5);

  // Signatory 2: Candidate Acceptance Undertaking
  const sig2X = margin + sigBoxW + 8;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...cardBorder);
  doc.roundedRect(sig2X, y, sigBoxW, 40, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...emeraldGreen);
  doc.text("CANDIDATE ACCEPTANCE UNDERTAKING", sig2X + 6, y + 6.5);

  doc.setFont("helvetica", "italic");
  doc.setFontSize(6.4);
  doc.setTextColor(...slateMuted);
  doc.text("I unconditionally accept this offer and all 5-page terms.", sig2X + 6, y + 10.8);

  doc.setDrawColor(...slateLight);
  doc.setLineDashPattern([1, 1], 0);
  doc.line(sig2X + 6, y + 25, sig2X + sigBoxW - 6, y + 25);
  doc.setLineDashPattern([], 0);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...slateDark);
  doc.text(offer.candidateName, sig2X + 6, y + 30);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.8);
  doc.setTextColor(...slateMuted);
  doc.text("Signature & Acceptance Date: ___________________", sig2X + 6, y + 34.5);

  drawPageFooter(5);

  return doc;
}
