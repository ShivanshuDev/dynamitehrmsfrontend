import { jsPDF } from "jspdf";
import { Candidate, JobOpening, DEFAULT_EVALUATION_CRITERIA, CandidateEvaluations } from "@/types/recruitment";
import { CompanyProfile } from "@/types/company";

interface CandidatePdfOptions {
  candidate: Candidate;
  job?: JobOpening | null;
  company?: CompanyProfile | null;
}

// Clean non-ASCII characters & convert currency glyphs for standard PDF Helvetica font
function sanitizePdfText(str?: string): string {
  if (!str) return "";
  return str
    .replace(/₹/g, "INR ")
    .replace(/[^\x20-\x7E\t\n\r]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function generateCandidateProfilePdf({
  candidate,
  job,
  company,
}: CandidatePdfOptions): jsPDF {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 16;
  const contentWidth = pageWidth - marginX * 2; // 178mm

  const companyName = sanitizePdfText(company?.companyName || "WEAR DYNAMITE TECHNOLOGIES PRIVATE LIMITED");
  const companyAddress = sanitizePdfText(company?.address || "Bengaluru HQ, Karnataka, India");
  const dateStr = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  let currY = 14;

  // 1. Header Logo & Monogram
  doc.setFillColor(15, 23, 42); // slate-900
  doc.roundedRect(marginX, currY, 11, 11, 2, 2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("WD", marginX + 5.5, currY + 7, { align: "center" });

  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(companyName.toUpperCase(), marginX + 14, currY + 5.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text(companyAddress, marginX + 14, currY + 9.5);

  // Right Reference & Date
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Ref: WD/ATS/${sanitizePdfText(candidate.id)}`, pageWidth - marginX, currY + 5, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.text(`Date: ${dateStr}`, pageWidth - marginX, currY + 9.5, { align: "right" });

  currY += 15;

  // Divider Line
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.4);
  doc.line(marginX, currY, marginX + contentWidth, currY);

  currY += 4.5;

  // Document Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(67, 56, 202); // indigo-700
  doc.text("CANDIDATE ASSESSMENT & INTERVIEW EVALUATION DOSSIER", pageWidth / 2, currY, { align: "center" });

  currY += 5;

  // 2. Candidate Overview Header Card
  const safeName = sanitizePdfText(candidate.name) || "Candidate Profile";
  const safeTitle = sanitizePdfText(candidate.appliedJobTitle) || "Software Engineer";
  const safeDept = sanitizePdfText(candidate.department) || "Engineering & Tech";
  const safeEmail = sanitizePdfText(candidate.email) || "Not Disclosed";
  const safePhone = sanitizePdfText(candidate.phone) || "Not Disclosed";

  doc.setFillColor(248, 250, 252); // slate-50
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(marginX, currY, contentWidth, 18, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text(safeName, marginX + 4, currY + 5.5);

  doc.setFontSize(8);
  doc.setTextColor(79, 70, 229);
  doc.text(`Target Role: ${safeTitle}  •  Department: ${safeDept}`, marginX + 4, currY + 10.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.2);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Email: ${safeEmail}  |  Phone: ${safePhone}  |  Applied: ${candidate.appliedDate || dateStr}`,
    marginX + 4,
    currY + 15
  );

  currY += 21;

  // 3. AI Match Meter & Referral Row (2 columns)
  const matchScore = candidate.jobMatchScore ?? 85;
  const hasReferral = Boolean(candidate.isReferral);

  const bannerW = hasReferral ? (contentWidth - 4) / 2 : contentWidth;

  // Match Score Box
  doc.setFillColor(240, 249, 255); // sky-50
  doc.setDrawColor(186, 230, 253);
  doc.roundedRect(marginX, currY, bannerW, 13, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(3, 105, 161);
  doc.text(`AI ROLE MATCH COMPATIBILITY: ${matchScore}%`, marginX + 3.5, currY + 5);

  // Match Track
  const trackW = bannerW - 7;
  doc.setFillColor(224, 242, 254);
  doc.roundedRect(marginX + 3.5, currY + 7, trackW, 3, 1, 1, "F");

  // Filled Bar
  const filledW = (trackW * matchScore) / 100;
  doc.setFillColor(matchScore >= 80 ? 16 : 79, matchScore >= 80 ? 185 : 70, matchScore >= 80 ? 129 : 229);
  doc.roundedRect(marginX + 3.5, currY + 7, filledW, 3, 1, 1, "F");

  // Internal Referral Box (if applicable)
  if (hasReferral) {
    const refX = marginX + bannerW + 4;
    doc.setFillColor(254, 243, 199); // amber-100
    doc.setDrawColor(252, 211, 77);
    doc.roundedRect(refX, currY, bannerW, 13, 2, 2, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(146, 64, 14);
    doc.text(`INTERNAL EMPLOYEE REFERRAL`, refX + 3.5, currY + 5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(180, 83, 9);
    const refEmpName = sanitizePdfText(candidate.referralEmployeeName || "Employee");
    const refEmpId = sanitizePdfText(candidate.referralEmployeeId || "WD-1001");
    doc.text(`Referred by: ${refEmpName} (${refEmpId})`, refX + 3.5, currY + 9);
  }

  currY += 16;

  // 4. Demographics & Parameters Table Grid
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(marginX, currY, contentWidth, 23, 1.5, 1.5, "D");

  const leftParams = [
    { label: "Total Experience:", val: `${candidate.experienceYears || 0} Years` },
    { label: "Current Employer:", val: sanitizePdfText(candidate.currentCompany || "N/A") },
    { label: "Education / Degree:", val: sanitizePdfText(candidate.education || "Bachelor Degree") },
  ];

  const rightParams = [
    { label: "Notice Period:", val: sanitizePdfText(candidate.noticePeriod || "Immediate / 30 Days") },
    { label: "Hiring Stage:", val: sanitizePdfText(candidate.stage ? candidate.stage.toUpperCase().replace("_", " ") : "SHORTLISTED") },
    { label: "Application Ref:", val: sanitizePdfText(candidate.id || "CAND-DRAFT") },
  ];

  const colHalfW = contentWidth / 2;
  doc.setFontSize(7.5);

  leftParams.forEach((item, idx) => {
    const py = currY + 5 + idx * 6.5;
    doc.setFont("helvetica", "bold");
    doc.setTextColor(100, 116, 139);
    doc.text(item.label, marginX + 4, py);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 23, 42);
    doc.text(item.val, marginX + 35, py);
  });

  rightParams.forEach((item, idx) => {
    const py = currY + 5 + idx * 6.5;
    doc.setFont("helvetica", "bold");
    doc.setTextColor(100, 116, 139);
    doc.text(item.label, marginX + colHalfW + 4, py);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 23, 42);
    doc.text(item.val, marginX + colHalfW + 35, py);
  });

  currY += 27;

  // 5. INTERVIEW EVALUATION & COMPETENCY MATRIX TABLE (Table Form with 5 options per parameter)
  const evalData: CandidateEvaluations = candidate.evaluations || {};

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text("INTERVIEW EVALUATION & COMPETENCY MATRIX (LEVEL 1 TO 5)", marginX, currY);

  currY += 3.5;

  // Table Column Definitions
  // Total width: 178mm
  const colW = {
    param: 52, // Competency Parameter
    opt1: 18,  // 1: Novice
    opt2: 18,  // 2: Basic
    opt3: 20,  // 3: Proficient
    opt4: 20,  // 4: Advanced
    opt5: 18,  // 5: Expert
    score: 32, // Final Score & Rating
  };

  // Table Header Row
  doc.setFillColor(30, 41, 59); // slate-800
  doc.setDrawColor(30, 41, 59);
  doc.rect(marginX, currY, contentWidth, 6, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.8);
  doc.setTextColor(255, 255, 255);

  let headerX = marginX;
  doc.text("Evaluation Competency", headerX + 3, currY + 4.2);

  headerX += colW.param;
  doc.text("1: Novice", headerX + colW.opt1 / 2, currY + 4.2, { align: "center" });

  headerX += colW.opt1;
  doc.text("2: Basic", headerX + colW.opt2 / 2, currY + 4.2, { align: "center" });

  headerX += colW.opt2;
  doc.text("3: Proficient", headerX + colW.opt3 / 2, currY + 4.2, { align: "center" });

  headerX += colW.opt3;
  doc.text("4: Advanced", headerX + colW.opt4 / 2, currY + 4.2, { align: "center" });

  headerX += colW.opt4;
  doc.text("5: Expert", headerX + colW.opt5 / 2, currY + 4.2, { align: "center" });

  headerX += colW.opt5;
  doc.text("Score & Level", headerX + 3, currY + 4.2);

  currY += 6;

  // Evaluation Parameters List
  const criteriaRows = [
    { key: "communication", label: "1. Communication Skills", val: evalData.communication },
    { key: "culturalFit", label: "2. Cultural Fit & Values", val: evalData.culturalFit },
    { key: "frontend", label: "3. Frontend Engineering", val: evalData.frontend },
    { key: "backend", label: "4. Backend Architecture", val: evalData.backend },
    { key: "technologies", label: "5. Technologies & Cloud", val: evalData.technologies },
    { key: "experience", label: "6. Relevant Experience", val: evalData.experience },
    { key: "problemSolving", label: "7. Problem Solving / Logic", val: evalData.problemSolving },
    { key: "leadership", label: "8. Leadership & Initiative", val: evalData.leadership },
  ];

  let totalScore = 0;
  let ratedCount = 0;
  const levelLabels = ["Novice", "Basic", "Proficient", "Advanced", "Expert"];

  criteriaRows.forEach((row, idx) => {
    const hasRating = typeof row.val === "number" && row.val >= 1 && row.val <= 5;
    if (hasRating && typeof row.val === "number") {
      totalScore += row.val;
      ratedCount++;
    }

    const isEven = idx % 2 === 0;
    const rowH = 5.2;

    // Row Background
    doc.setFillColor(isEven ? 255 : 248, isEven ? 255 : 250, isEven ? 255 : 252);
    doc.setDrawColor(226, 232, 240);
    doc.rect(marginX, currY, contentWidth, rowH, "FD");

    // Parameter Name
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.8);
    doc.setTextColor(30, 41, 59);
    doc.text(row.label, marginX + 3, currY + 3.6);

    // 5 Option Indicators
    let cellX = marginX + colW.param;
    const optWidths = [colW.opt1, colW.opt2, colW.opt3, colW.opt4, colW.opt5];

    for (let opt = 1; opt <= 5; opt++) {
      const w = optWidths[opt - 1];
      const isSelected = hasRating && row.val === opt;

      if (isSelected) {
        // Highlight active level cell
        doc.setFillColor(224, 231, 255); // indigo-100
        doc.rect(cellX + 1.5, currY + 0.8, w - 3, rowH - 1.6, "F");

        doc.setFont("helvetica", "bold");
        doc.setFontSize(7);
        doc.setTextColor(67, 56, 202); // indigo-700
        doc.text("[ X ]", cellX + w / 2, currY + 3.6, { align: "center" });
      } else {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(6.5);
        doc.setTextColor(203, 213, 225); // slate-300
        doc.text("[   ]", cellX + w / 2, currY + 3.6, { align: "center" });
      }

      cellX += w;
    }

    // Score & Level Column
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.8);
    if (hasRating && typeof row.val === "number") {
      doc.setTextColor(row.val >= 4 ? 16 : 79, row.val >= 4 ? 185 : 70, row.val >= 4 ? 129 : 229);
      doc.text(`Level ${row.val} / 5 (${levelLabels[row.val - 1]})`, cellX + 3, currY + 3.6);
    } else {
      doc.setFont("helvetica", "normal");
      doc.setTextColor(148, 163, 184); // slate-400
      doc.text("Pending Evaluation", cellX + 3, currY + 3.6);
    }

    currY += rowH;
  });

  // Table Summary / Total Row
  doc.setFillColor(241, 245, 249); // slate-100
  doc.setDrawColor(203, 213, 225);
  doc.rect(marginX, currY, contentWidth, 6, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(15, 23, 42);

  if (ratedCount > 0) {
    const totalPercentage = ((totalScore / 40) * 100).toFixed(1);
    const avg = totalScore / ratedCount;
    const recommendation =
      evalData.recommendation ||
      (avg >= 4.2 ? "Strong Hire" : avg >= 3.2 ? "Hire" : avg >= 2.5 ? "Hold / Re-evaluate" : "Do Not Hire");

    doc.text(`TOTAL SCORE: ${totalScore} / 40 (${totalPercentage}%)`, marginX + 3, currY + 4.2);
    doc.setTextColor(67, 56, 202);
    doc.text(`HIRING RECOMMENDATION: ${recommendation.toUpperCase()}`, pageWidth - marginX - 3, currY + 4.2, {
      align: "right",
    });
  } else {
    doc.text("TOTAL SCORE: PENDING INTERVIEW EVALUATION", marginX + 3, currY + 4.2);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `HIRING RECOMMENDATION: ${(evalData.recommendation || "PENDING EVALUATION").toUpperCase()}`,
      pageWidth - marginX - 3,
      currY + 4.2,
      { align: "right" }
    );
  }

  currY += 10;

  // 6. Extracted Core Competencies
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text("Candidate Competencies & Extracted Skill Portfolio", marginX, currY);

  currY += 3.5;

  const skillsList =
    candidate.skills && candidate.skills.length > 0
      ? candidate.skills.join(", ")
      : "React, Next.js, TypeScript, Node.js, System Design, REST APIs, Git";

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(51, 65, 85);
  const splitSkills = doc.splitTextToSize(skillsList, contentWidth - 8);
  const skillsBoxH = Math.min(14, splitSkills.length * 3.8 + 5);

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(marginX, currY, contentWidth, skillsBoxH, 1.5, 1.5, "FD");
  doc.text(splitSkills.slice(0, 3), marginX + 4, currY + 4.2);

  currY += skillsBoxH + 5;

  // 7. Interview Feedback & Evaluator Notes Box
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text("Interview Assessment & Feedback Log", marginX, currY);

  currY += 3.5;

  const notesText = sanitizePdfText(
    candidate.notes ||
      "Candidate demonstrates strong technical competence, problem-solving skills, and clear communication. Recommended for subsequent evaluation."
  );

  const splitNotes = doc.splitTextToSize(notesText, contentWidth - 8);
  const notesBoxH = Math.min(16, splitNotes.length * 3.8 + 8);

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(marginX, currY, contentWidth, notesBoxH, 1.5, 1.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(79, 70, 229);
  doc.text(`CURRENT STAGE: ${candidate.stage.replace(/_/g, " ").toUpperCase()}`, marginX + 4, currY + 4.5);

  doc.setTextColor(217, 119, 6);
  doc.text(`OVERALL RATING: ${candidate.rating || 4} / 5.0 STARS`, marginX + colHalfW, currY + 4.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.8);
  doc.setTextColor(51, 65, 85);
  doc.text(splitNotes.slice(0, 3), marginX + 4, currY + 9);

  currY += notesBoxH + 9;

  // 8. Signatory & Authorization Sign-off Lines
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.line(marginX, currY + 8, marginX + 50, currY + 8);
  doc.line(pageWidth - marginX - 50, currY + 8, pageWidth - marginX, currY + 8);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(15, 23, 42);
  doc.text("Technical Lead / Interview Panel", marginX, currY + 11.5);
  doc.text("Head of People Operations", pageWidth - marginX - 50, currY + 11.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(148, 163, 184);
  doc.text("Date & Signature", marginX, currY + 15);
  doc.text("Date & Approval Seal", pageWidth - marginX - 50, currY + 15);

  // 9. Confidential Bottom Footer
  doc.setFontSize(6.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(148, 163, 184);
  doc.text(
    "Dynamite HRMS • Talent Acquisition & Recruitment Pipeline Engine. This candidate dossier is strictly confidential.",
    pageWidth / 2,
    pageHeight - 8,
    { align: "center" }
  );

  return doc;
}

export function downloadCandidateProfilePdf(
  candidate: Candidate,
  job?: JobOpening | null,
  company?: CompanyProfile | null
): void {
  const doc = generateCandidateProfilePdf({ candidate, job, company });
  const safeName = (candidate.name || "Candidate").replace(/[^a-zA-Z0-9]/g, "_");
  doc.save(`Candidate_Dossier_${candidate.id}_${safeName}.pdf`);
}

export function getCandidateProfilePdfBlobUrl(
  candidate: Candidate,
  job?: JobOpening | null,
  company?: CompanyProfile | null
): string {
  const doc = generateCandidateProfilePdf({ candidate, job, company });
  const blob = doc.output("blob");
  return URL.createObjectURL(blob);
}
