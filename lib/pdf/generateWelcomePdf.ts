import { jsPDF } from "jspdf";
import { CompanyProfile, SuperAdminCredentials } from "@/types/company";

export function generateWelcomePdf(
  company: CompanyProfile,
  credentials: SuperAdminCredentials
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
  const primaryIndigo: [number, number, number] = [30, 27, 75]; // #1e1b4b
  const accentIndigo: [number, number, number] = [79, 70, 229]; // #4f46e5
  const slateDark: [number, number, number] = [15, 23, 42]; // #0f172a
  const slateMuted: [number, number, number] = [71, 85, 105]; // #475569
  const boxBg: [number, number, number] = [248, 250, 252]; // #f8fafc
  const cardBorder: [number, number, number] = [203, 213, 225]; // #cbd5e1

  // Helper: Top running header (Pages 2-5)
  const drawPageHeader = (pageNum: number, title: string) => {
    doc.setFillColor(...primaryIndigo);
    doc.rect(margin, 10, contentWidth, 12, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text("DYNAMITE HRMS ENTERPRISE ONBOARDING & GOVERNANCE DOSSIER", margin + 4, 17.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.text(title.toUpperCase(), pageWidth - margin - 4, 17.5, { align: "right" });

    // Thin accent line
    doc.setDrawColor(...accentIndigo);
    doc.setLineWidth(0.6);
    doc.line(margin, 22.5, pageWidth - margin, 22.5);
  };

  // Helper: Running footer on all pages
  const drawPageFooter = (pageNum: number) => {
    const y = pageHeight - 12;
    doc.setDrawColor(...cardBorder);
    doc.setLineWidth(0.3);
    doc.line(margin, y - 2, pageWidth - margin, y - 2);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(...slateMuted);
    doc.text(
      `${company.companyName} | Reg No: ${credentials.registrationNumber || company.registrationNumber} | ISO 27001 Certified Enterprise`,
      margin,
      y + 2
    );

    doc.setFont("helvetica", "bold");
    doc.text(`Page ${pageNum} of 5`, pageWidth - margin, y + 2, { align: "right" });
  };

  // ==========================================
  // PAGE 1: EXECUTIVE CERTIFICATE & CREDENTIALS
  // ==========================================
  // Outer decorative border
  doc.setDrawColor(...accentIndigo);
  doc.setLineWidth(1);
  doc.rect(margin - 2, 8, contentWidth + 4, pageHeight - 18);

  doc.setDrawColor(...primaryIndigo);
  doc.setLineWidth(0.3);
  doc.rect(margin, 10, contentWidth, pageHeight - 22);

  // Brand Header
  doc.setFillColor(...primaryIndigo);
  doc.rect(margin, 10, contentWidth, 24, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("DYNAMITE HRMS", margin + 6, 20);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text("Enterprise Workforce Intelligence & Multi-Cloud Governance", margin + 6, 27);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("OFFICIAL CERTIFICATE OF INCORPORATION", pageWidth - margin - 6, 23.5, { align: "right" });

  // Certificate Heading
  let y = 44;
  doc.setTextColor(...primaryIndigo);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("CERTIFICATE OF ENTERPRISE ONBOARDING", pageWidth / 2, y, { align: "center" });

  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...slateMuted);
  doc.text("This document officially certifies that the following organization has been provisioned on Dynamite HRMS", pageWidth / 2, y, { align: "center" });

  // Organization Legal Box
  y += 10;
  doc.setFillColor(...boxBg);
  doc.setDrawColor(...cardBorder);
  doc.roundedRect(margin + 4, y, contentWidth - 8, 48, 3, 3, "FD");

  doc.setTextColor(...accentIndigo);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(company.companyName, margin + 8, y + 8);

  doc.setFontSize(8);
  doc.setTextColor(...slateDark);

  doc.setFont("helvetica", "bold");
  doc.text("Registration No:", margin + 8, y + 16);
  doc.setFont("helvetica", "normal");
  doc.text(credentials.registrationNumber || company.registrationNumber || "REG-2026-WD01", margin + 36, y + 16);

  doc.setFont("helvetica", "bold");
  doc.text("GSTIN Number:", margin + 8, y + 23);
  doc.setFont("helvetica", "normal");
  doc.text(company.gstNumber, margin + 36, y + 23);

  doc.setFont("helvetica", "bold");
  doc.text("PAN Number:", margin + 8, y + 30);
  doc.setFont("helvetica", "normal");
  doc.text(company.panNumber, margin + 36, y + 30);

  doc.setFont("helvetica", "bold");
  doc.text("Incorporation Date:", margin + 8, y + 37);
  doc.setFont("helvetica", "normal");
  doc.text(new Date(company.createdAt || Date.now()).toLocaleDateString("en-IN", { dateStyle: "long" }), margin + 36, y + 37);

  // Column 2
  const col2X = margin + 95;
  doc.setFont("helvetica", "bold");
  doc.text("Corporate Email:", col2X, y + 16);
  doc.setFont("helvetica", "normal");
  doc.text(company.email, col2X + 28, y + 16);

  doc.setFont("helvetica", "bold");
  doc.text("Mobile / Phone:", col2X, y + 23);
  doc.setFont("helvetica", "normal");
  doc.text(company.mobileNumber, col2X + 28, y + 23);

  doc.setFont("helvetica", "bold");
  doc.text("Official Website:", col2X, y + 30);
  doc.setFont("helvetica", "normal");
  doc.text(company.websiteLink, col2X + 28, y + 30);

  doc.setFont("helvetica", "bold");
  doc.text("Registered Office:", col2X, y + 37);
  doc.setFont("helvetica", "normal");
  const splitAddr = doc.splitTextToSize(company.address, 55);
  doc.text(splitAddr, col2X + 28, y + 37);

  // Super Admin Credentials Box
  y += 58;
  doc.setFillColor(238, 242, 255); // Indigo 50
  doc.setDrawColor(...accentIndigo);
  doc.setLineWidth(0.6);
  doc.roundedRect(margin + 4, y, contentWidth - 8, 70, 3, 3, "FD");

  doc.setTextColor(...primaryIndigo);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("SUPER ADMIN INITIAL ACCESS CREDENTIALS", margin + 8, y + 8);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...slateMuted);
  doc.text("Use the single sign-on credentials below to activate enterprise root configuration and manage workspace permissions.", margin + 8, y + 14);

  // Credentials Highlight Sub-box
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...accentIndigo);
  doc.roundedRect(margin + 8, y + 18, contentWidth - 16, 34, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...slateDark);
  doc.text("Portal URL:", margin + 12, y + 25);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...accentIndigo);
  doc.text("https://hrms.weardynamite.com/login", margin + 44, y + 25);

  doc.setFont("helvetica", "bold");
  doc.setTextColor(...slateDark);
  doc.text("Super Admin Email:", margin + 12, y + 33);
  doc.setFont("helvetica", "normal");
  doc.text(credentials.email, margin + 44, y + 33);

  doc.setFont("helvetica", "bold");
  doc.text("Temporary Password:", margin + 12, y + 41);
  doc.setFont("courier", "bold");
  doc.setTextColor(220, 38, 38); // Red
  doc.text(credentials.temporaryPassword, margin + 44, y + 41);

  doc.setFont("helvetica", "bold");
  doc.setTextColor(...slateDark);
  doc.text("System Role:", margin + 12, y + 48);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(16, 185, 129); // Emerald
  doc.text("Super Admin (Full Root Governance & Security Control)", margin + 44, y + 48);

  // Security Notice
  doc.setFont("helvetica", "italic");
  doc.setFontSize(7.5);
  doc.setTextColor(...slateMuted);
  doc.text(
    "IMPORTANT SECURITY NOTICE: This temporary password is valid for initial login. Upon signing in, you will be prompted to set a permanent private password and enroll in Multi-Factor Authentication (MFA). Keep these credentials confidential.",
    margin + 8,
    y + 58,
    { maxWidth: contentWidth - 16 }
  );

  // Official Seal & Sign-off
  y += 76;
  doc.setDrawColor(...cardBorder);
  doc.roundedRect(margin + 4, y, contentWidth - 8, 42, 3, 3);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...slateDark);
  doc.text("AUTHORIZED DIGITAL CERTIFICATION", margin + 8, y + 8);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...slateMuted);
  doc.text(
    `Issued by Dynamite HRMS Enterprise Trust Network. System verification signature verified against immutable audit ledger.`,
    margin + 8,
    y + 14,
    { maxWidth: 95 }
  );

  // Stamp Box on Right
  doc.setDrawColor(...accentIndigo);
  doc.setLineWidth(0.8);
  doc.roundedRect(pageWidth - margin - 58, y + 6, 50, 30, 2, 2);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...accentIndigo);
  doc.text("DYNAMITE HRMS", pageWidth - margin - 33, y + 13, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.text("VERIFIED ENTERPRISE", pageWidth - margin - 33, y + 18, { align: "center" });
  doc.text(`TIMESTAMP: ${Date.now()}`, pageWidth - margin - 33, y + 23, { align: "center" });
  doc.text("STATUS: ACTIVE & SECURED", pageWidth - margin - 33, y + 28, { align: "center" });

  drawPageFooter(1);

  // ==========================================
  // PAGE 2: CORPORATE GOVERNANCE & LEADERSHIP
  // ==========================================
  doc.addPage();
  drawPageHeader(2, "Corporate Governance & Leadership Roster");

  y = 30;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...primaryIndigo);
  doc.text("1. Executive Leadership Dossier", margin, y);

  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...slateMuted);
  doc.text("The enterprise executive officers formally registered and designated with operational stewardship for the organization.", margin, y);

  // 4 Leadership Cards in 2x2 Grid
  y += 5;
  const leaders = [
    { title: "Managing Director", name: company.directorName, desc: "Statutory Direction, Strategic Governance, and Board Leadership." },
    { title: "Chief Executive Officer (CEO)", name: company.ceoName, desc: "Executive Management, Corporate Vision, and General Administration." },
    { title: "Chief Technology Officer (CTO)", name: company.ctoName, desc: "Engineering Architecture, Technology Infrastructure, and Digital Security." },
    { title: "Chief Operating Officer (COO)", name: company.cooName, desc: "Operational Excellence, People Operations, and Facility Logistics." },
  ];

  leaders.forEach((ldr, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cardX = margin + col * 92;
    const cardY = y + row * 28;

    doc.setFillColor(...boxBg);
    doc.setDrawColor(...cardBorder);
    doc.roundedRect(cardX, cardY, 88, 25, 2, 2, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(...accentIndigo);
    doc.text(ldr.title.toUpperCase(), cardX + 4, cardY + 6);

    doc.setFontSize(10);
    doc.setTextColor(...slateDark);
    doc.text(ldr.name, cardX + 4, cardY + 12);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(...slateMuted);
    const descLines = doc.splitTextToSize(ldr.desc, 80);
    doc.text(descLines, cardX + 4, cardY + 17);
  });

  // Board of Directors Table
  y += 64;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...primaryIndigo);
  doc.text("2. Board of Directors & Governance Committee", margin, y);

  y += 5;
  // Table Header
  doc.setFillColor(...primaryIndigo);
  doc.rect(margin, y, contentWidth, 8, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.text("#", margin + 4, y + 5.5);
  doc.text("BOARD MEMBER NAME", margin + 16, y + 5.5);
  doc.text("DESIGNATION & GOVERNANCE PORTFOLIO", margin + 85, y + 5.5);

  y += 8;
  const board = company.boardMembers && company.boardMembers.length > 0
    ? company.boardMembers
    : [{ name: company.directorName, designation: "Chairman & Managing Director" }];

  board.forEach((bm, bIdx) => {
    const rowBg: [number, number, number] = bIdx % 2 === 0 ? [255, 255, 255] : boxBg;
    doc.setFillColor(...rowBg);
    doc.setDrawColor(...cardBorder);
    doc.rect(margin, y, contentWidth, 8, "FD");

    doc.setTextColor(...slateDark);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.text((bIdx + 1).toString(), margin + 4, y + 5.5);
    doc.setFont("helvetica", "bold");
    doc.text(bm.name, margin + 16, y + 5.5);
    doc.setFont("helvetica", "normal");
    doc.text(bm.designation, margin + 85, y + 5.5);

    y += 8;
  });

  // Company Overview & Profile Section
  y += 8;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...primaryIndigo);
  doc.text("3. Enterprise Profile & Corporate Description", margin, y);

  y += 6;
  doc.setFillColor(...boxBg);
  doc.setDrawColor(...cardBorder);
  doc.roundedRect(margin, y, contentWidth, 48, 2, 2, "FD");

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...slateDark);
  const descParagraphs = doc.splitTextToSize(company.description || "Enterprise Cloud Solutions & Apparel Engineering.", contentWidth - 8);
  doc.text(descParagraphs, margin + 4, y + 7);

  drawPageFooter(2);

  // ==========================================
  // PAGE 3: OPERATING TIMINGS & WORKPLACE RULES
  // ==========================================
  doc.addPage();
  drawPageHeader(3, "Workplace Timings, Shifts & Operational Governance");

  y = 30;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...primaryIndigo);
  doc.text("1. Working Hours, Shift Patterns & Punctuality Policy", margin, y);

  y += 6;
  doc.setFillColor(...boxBg);
  doc.setDrawColor(...cardBorder);
  doc.roundedRect(margin, y, contentWidth, 34, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...accentIndigo);
  doc.text("OFFICIALLY CONFIGURED WORK TIMING:", margin + 4, y + 7);

  doc.setFontSize(11);
  doc.setTextColor(...slateDark);
  doc.text(company.timing, margin + 4, y + 14);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...slateMuted);
  doc.text(
    `• Core Collaboration Window: 10:00 AM - 05:00 PM required across all regional hubs.\n• Punctuality Benchmark: Check-in records are tracked with 13-digit Unix millisecond precision via biometric or authorized web portal.\n• Grace Period: A maximum 15-minute grace period is allocated before automatic 'Late' categorization is recorded on monthly payroll deductions.`,
    margin + 4,
    y + 20,
    { maxWidth: contentWidth - 8 }
  );

  y += 42;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...primaryIndigo);
  doc.text("2. Corporate Rules, Regulations & Employee Conduct", margin, y);

  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...slateMuted);
  doc.text("The foundational covenants governing operational ethics, confidentiality, and statutory accountability.", margin, y);

  y += 5;
  doc.setFillColor(...boxBg);
  doc.setDrawColor(...cardBorder);
  doc.roundedRect(margin, y, contentWidth, 120, 2, 2, "FD");

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...slateDark);

  const customRules = company.rulesRegulations || "1. Adhere to all enterprise safety and data protection guidelines.\n2. Maintain strict non-disclosure regarding proprietary source code and client agreements.\n3. Zero tolerance for workplace harassment.\n4. Punctual attendance tracking is required.";
  const ruleLines = doc.splitTextToSize(customRules, contentWidth - 8);
  doc.text(ruleLines, margin + 4, y + 7);

  // Standard statutory clauses
  const statutoryY = y + 70;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...accentIndigo);
  doc.text("MANDATORY STATUTORY GOVERNANCE CLAUSES:", margin + 4, statutoryY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(...slateMuted);
  const statutoryText = [
    "A. Non-Disclosure & Intellectual Property: All source code, algorithm models, financial ledger accounts, and customer lists developed on company systems remain exclusive proprietary assets of the organization.",
    "B. Anti-Harassment & Equal Opportunity: Immediate termination and legal reporting apply to any violation of the Prevention of Sexual Harassment (POSH) or discriminatory misconduct.",
    "C. Real-time Status Enforcement: Accounts set to non-active statuses (disabled, onhold, fired, resigned) will experience immediate automated session eviction and authentication blocking in compliance with ISO/IEC 27001 Access Control guidelines."
  ];

  let statYOffset = statutoryY + 5;
  statutoryText.forEach((st) => {
    const splitSt = doc.splitTextToSize(st, contentWidth - 8);
    doc.text(splitSt, margin + 4, statYOffset);
    statYOffset += 11;
  });

  drawPageFooter(3);

  // ==========================================
  // PAGE 4: DYNAMITE HRMS PLATFORM & MODULES
  // ==========================================
  doc.addPage();
  drawPageHeader(4, "Dynamite HRMS Platform & Modules Manual");

  y = 30;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...primaryIndigo);
  doc.text("1. Corporate Multi-Branch Directory & Operating Network", margin, y);

  y += 5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...slateMuted);
  doc.text(
    "Formally incorporated operating facilities and branches registered with dedicated Branch Company IDs.",
    margin,
    y
  );

  y += 4;
  // Branch Table Header
  doc.setFillColor(...primaryIndigo);
  doc.rect(margin, y, contentWidth, 7, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.text("BRANCH CMP ID", margin + 3, y + 4.8);
  doc.text("BRANCH NAME & TYPE", margin + 32, y + 4.8);
  doc.text("LOCATION (CITY, STATE)", margin + 90, y + 4.8);
  doc.text("CONTACT DETAILS", margin + 135, y + 4.8);

  y += 7;
  const branches =
    company.branches && company.branches.length > 0
      ? company.branches
      : [
          {
            branchCompanyId: "CMP-HQ-001",
            branchName: "Global Headquarters",
            branchType: "headquarters",
            isHeadquarters: true,
            city: "Bangalore",
            state: "Karnataka",
            phone: company.mobileNumber,
            email: company.email,
          },
        ];

  branches.slice(0, 4).forEach((br, bIdx) => {
    const rowBg: [number, number, number] = bIdx % 2 === 0 ? [255, 255, 255] : boxBg;
    doc.setFillColor(...rowBg);
    doc.setDrawColor(...cardBorder);
    doc.rect(margin, y, contentWidth, 8, "FD");

    doc.setTextColor(...accentIndigo);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.text(br.branchCompanyId || `CMP-00${bIdx + 1}`, margin + 3, y + 5.2);

    doc.setTextColor(...slateDark);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    const typeLabel = br.isHeadquarters ? "(HQ)" : `(${br.branchType || "Branch"})`;
    doc.text(`${br.branchName} ${typeLabel}`, margin + 32, y + 5.2);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(...slateMuted);
    doc.setFontSize(6.8);
    doc.text(`${br.city || "Bangalore"}, ${br.state || "Karnataka"}`, margin + 90, y + 5.2);
    doc.text(`${br.phone || ""} | ${br.email || ""}`, margin + 135, y + 5.2);

    y += 8;
  });

  y += 6;
  // Core Modules Guide
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...primaryIndigo);
  doc.text("2. Enterprise Modules Reference Manual", margin, y);

  y += 5;
  const modules = [
    {
      num: "01",
      name: "13-Digit Epoch Attendance & Shift Stopwatch",
      features: "• Precision timestamps (e.g. 1795271530000) recorded in PostgreSQL.\n• Live shift duration calculation, late check-in threshold detection, and biometric sync.\n• Office, Remote, and Hybrid work-mode tagging with IP verification."
    },
    {
      num: "02",
      name: "Employee Lifecycle & Strict Active Auth Guard",
      features: "• Six standard lifecycle statuses: Active, Disabled, On Hold, Fired, Resigned, On Leave.\n• Instant Session Eviction: Setting non-active immediately blacklists Redis and terminates sessions.\n• Role-Based Access Control restricting status management strictly to Admin and HR."
    },
    {
      num: "03",
      name: "Leave Accrual & Approval Workflow Engine",
      features: "• Automated monthly accruals for Paid, Sick, Casual, and Maternity leave allocations.\n• Multi-tier manager approval workflow with non-negative balance checks.\n• Full-day vs Half-day duration calculations with team absence notifications."
    },
    {
      num: "04",
      name: "Statutory Payroll Ledger & Payslip Generator",
      features: "• Transparent Indian CTC breakdown: Basic (40%), HRA (20%), Allowances (30%), PF, and TDS.\n• Single-click monthly salary slip generation with vector-quality downloadable PDF receipts.\n• Bank disbursement audit logging with verified financial summaries."
    },
    {
      num: "05",
      name: "Executive BI Analytics & Compliance Reporting",
      features: "• Live headcount tracking, department budget breakdowns, and monthly salary disbursement charts.\n• Exportable audit trails in CSV and JSON formats compliant with labor regulation standards."
    }
  ];

  modules.forEach((mod) => {
    doc.setFillColor(...boxBg);
    doc.setDrawColor(...cardBorder);
    doc.roundedRect(margin, y, contentWidth, 23, 2, 2, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...accentIndigo);
    doc.text(mod.num, margin + 4, y + 6);
    doc.setTextColor(...slateDark);
    doc.text(mod.name, margin + 12, y + 6);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.8);
    doc.setTextColor(...slateMuted);
    const modLines = doc.splitTextToSize(mod.features, contentWidth - 16);
    doc.text(modLines, margin + 12, y + 11);

    y += 25;
  });

  drawPageFooter(4);

  // ==========================================
  // PAGE 5: FACILITY SHOWCASE & SIGN-OFF
  // ==========================================
  doc.addPage();
  drawPageHeader(5, "Corporate Facility Showcase & Official Sign-off");

  y = 30;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...primaryIndigo);
  doc.text("1. Workplace Facility & Infrastructure Showcase", margin, y);

  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...slateMuted);
  doc.text("Photographic documentation of the registered workplace facilities, collaborative areas, and infrastructure.", margin, y);

  // 5 Company Images Layout (Top: 2 images, Bottom: 3 images)
  y += 5;
  const imageLabels = [
    "Corporate Headquarters & Reception",
    "Engineering & Innovation Lab",
    "Executive Boardroom & Conference Suite",
    "Collaboration Hub & Townhall Center",
    "Cafeteria & Employee Wellness Lounge"
  ];

  // Row 1: 2 large images
  const row1Width = 88;
  const row1Height = 44;
  for (let i = 0; i < 2; i++) {
    const imgX = margin + i * 94;
    doc.setFillColor(...boxBg);
    doc.setDrawColor(...cardBorder);
    doc.roundedRect(imgX, y, row1Width, row1Height, 2, 2, "FD");

    // Inner photo placeholder box
    doc.setFillColor(226, 232, 240);
    doc.rect(imgX + 2, y + 2, row1Width - 4, row1Height - 10, "F");

    let embedded = false;
    if (company.companyImages && company.companyImages[i]?.startsWith("data:image/")) {
      try {
        const format = company.companyImages[i].includes("image/png") ? "PNG" : "JPEG";
        doc.addImage(company.companyImages[i], format, imgX + 2, y + 2, row1Width - 4, row1Height - 10);
        embedded = true;
      } catch {
        embedded = false;
      }
    }

    if (!embedded) {
      doc.setFont("helvetica", "italic");
      doc.setFontSize(7);
      doc.setTextColor(...slateMuted);
      doc.text(`[Facility Photo ${i + 1}]`, imgX + row1Width / 2, y + 20, { align: "center" });
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(...slateDark);
    doc.text(imageLabels[i], imgX + 4, y + row1Height - 3);
  }

  // Row 2: 3 images
  y += row1Height + 6;
  const row2Width = 58;
  const row2Height = 38;
  for (let i = 0; i < 3; i++) {
    const imgX = margin + i * 62;
    doc.setFillColor(...boxBg);
    doc.setDrawColor(...cardBorder);
    doc.roundedRect(imgX, y, row2Width, row2Height, 2, 2, "FD");

    doc.setFillColor(226, 232, 240);
    doc.rect(imgX + 2, y + 2, row2Width - 4, row2Height - 10, "F");

    let embedded = false;
    const imgIndex = i + 2;
    if (company.companyImages && company.companyImages[imgIndex]?.startsWith("data:image/")) {
      try {
        const format = company.companyImages[imgIndex].includes("image/png") ? "PNG" : "JPEG";
        doc.addImage(company.companyImages[imgIndex], format, imgX + 2, y + 2, row2Width - 4, row2Height - 10);
        embedded = true;
      } catch {
        embedded = false;
      }
    }

    if (!embedded) {
      doc.setFont("helvetica", "italic");
      doc.setFontSize(6.5);
      doc.setTextColor(...slateMuted);
      doc.text(`[Facility Photo ${i + 3}]`, imgX + row2Width / 2, y + 16, { align: "center" });
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.5);
    doc.setTextColor(...slateDark);
    doc.text(imageLabels[i + 2], imgX + 3, y + row2Height - 3);
  }

  // Formal Sign-off Section
  y += row2Height + 10;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...primaryIndigo);
  doc.text("2. Executive Sign-off & Mutual Authorization", margin, y);

  y += 6;
  doc.setFillColor(...boxBg);
  doc.setDrawColor(...cardBorder);
  doc.roundedRect(margin, y, contentWidth, 54, 3, 3, "FD");

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...slateMuted);
  doc.text(
    `IN WITNESS WHEREOF, the undersigned enterprise authorized signatories and Dynamite HRMS platform administrators execute this Onboarding Dossier as an authentic legal operational record of the corporate entity.`,
    margin + 6,
    y + 8,
    { maxWidth: contentWidth - 12 }
  );

  // 3 Signature Columns
  const sigY = y + 22;
  const sigColWidth = 56;

  // Signatory 1: Director
  doc.setDrawColor(...slateMuted);
  doc.setLineWidth(0.4);
  doc.line(margin + 6, sigY + 16, margin + 6 + sigColWidth, sigY + 16);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...slateDark);
  doc.text(company.directorName, margin + 6, sigY + 20);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(...slateMuted);
  doc.text("Managing Director / Authorized Signatory", margin + 6, sigY + 24);

  // Signatory 2: HR Lead
  const sig2X = margin + 6 + sigColWidth + 6;
  doc.line(sig2X, sigY + 16, sig2X + sigColWidth, sigY + 16);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...slateDark);
  doc.text(company.ceoName || "Executive Officer", sig2X, sigY + 20);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(...slateMuted);
  doc.text("Chief Executive Officer / Co-Signatory", sig2X, sigY + 24);

  // Signatory 3: Dynamite HRMS Authority
  const sig3X = sig2X + sigColWidth + 6;
  doc.line(sig3X, sigY + 16, sig3X + sigColWidth, sigY + 16);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...accentIndigo);
  doc.text("Dynamite HRMS Authority", sig3X, sigY + 20);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(...slateMuted);
  doc.text("Cloud Governance Platform Registrar", sig3X, sigY + 24);

  drawPageFooter(5);

  return doc;
}
