import { jsPDF } from "jspdf";
import { Department } from "@/types/department";
import { CompanyProfile } from "@/types/company";

interface DepartmentPdfOptions {
  departments: Department[];
  company?: CompanyProfile | null;
}

// Helper: Format currency in INR
function formatInr(val: number): string {
  if (!val && val !== 0) return "INR 0";
  return `INR ${Number(val).toLocaleString("en-IN")}`;
}

// Helper: Truncate text strictly to maxWidth
function getTruncatedText(doc: jsPDF, text: string, maxWidth: number): string {
  if (!text) return "";
  if (doc.getTextWidth(text) <= maxWidth) return text;
  let truncated = text;
  while (truncated.length > 0 && doc.getTextWidth(truncated + "..") > maxWidth) {
    truncated = truncated.slice(0, -1);
  }
  return truncated.length > 0 ? truncated + ".." : "";
}

export function generateDepartmentPdf(options: DepartmentPdfOptions): jsPDF {
  const { departments = [], company } = options;

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 14;
  const contentWidth = pageWidth - marginX * 2; // 182mm

  // Aggregates
  const totalUnits = departments.length;
  const totalHeadcount = departments.reduce((acc, d) => acc + (d.employeeCount || 0), 0);
  const totalBudget = departments.reduce((acc, d) => acc + (d.annualBudget || 0), 0);
  const avgPerHead = totalHeadcount > 0 ? Math.round(totalBudget / totalHeadcount) : 0;

  const companyName = company?.companyName || "WEAR DYNAMITE TECHNOLOGIES PRIVATE LIMITED";
  const companyAddress = company?.address || "Bengaluru, Karnataka, India";

  let currY = 12;

  // 1. Executive Top Header Banner
  doc.setFillColor(15, 23, 42); // slate-900
  doc.roundedRect(marginX, currY, contentWidth, 26, 3, 3, "F");

  // Accent gradient line
  doc.setFillColor(99, 102, 241); // indigo-500
  doc.rect(marginX, currY + 25.2, contentWidth, 0.8, "F");

  // WD Monogram
  doc.setFillColor(79, 70, 229); // indigo-600
  doc.roundedRect(marginX + 4, currY + 4, 10, 10, 2, 2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text("WD", marginX + 9, currY + 10.5, { align: "center" });

  // Company Name
  doc.setFontSize(10.5);
  doc.setTextColor(255, 255, 255);
  doc.text(getTruncatedText(doc, companyName.toUpperCase(), 110), marginX + 17, currY + 9);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184); // slate-400
  doc.text("DEPARTMENT MANAGEMENT & FISCAL BUDGET AUDIT", marginX + 17, currY + 14.5);
  doc.text(getTruncatedText(doc, companyAddress, 110), marginX + 17, currY + 19);

  // Right Metadata
  const dateStr = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text("REPORT SUMMARY", pageWidth - marginX - 4, currY + 8, { align: "right" });
  doc.setFontSize(6.5);
  doc.setTextColor(148, 163, 184);
  doc.text(`Generated: ${dateStr}`, pageWidth - marginX - 4, currY + 13, { align: "right" });
  doc.text("Status: Verified & Audited", pageWidth - marginX - 4, currY + 17.5, { align: "right" });
  doc.text(`Scope: All ${totalUnits} Departments`, pageWidth - marginX - 4, currY + 22, { align: "right" });

  currY += 31;

  // 2. Executive Stat Cards Row (4 KPIs)
  const cardW = (contentWidth - 9) / 4; // ~43.25mm
  const cardH = 17;

  const kpis = [
    { label: "TOTAL UNITS", value: `${totalUnits} Depts`, color: [79, 70, 229] },
    { label: "WORKFORCE", value: `${totalHeadcount} Members`, color: [14, 165, 233] },
    {
      label: "TOTAL BUDGET",
      value: totalBudget >= 10000000 ? `INR ${(totalBudget / 10000000).toFixed(2)} Cr` : formatInr(totalBudget),
      color: [16, 185, 129],
    },
    {
      label: "AVG PER MEMBER",
      value: avgPerHead >= 100000 ? `INR ${(avgPerHead / 100000).toFixed(2)} L` : formatInr(avgPerHead),
      color: [245, 158, 11],
    },
  ];

  kpis.forEach((kpi, idx) => {
    const kX = marginX + idx * (cardW + 3);
    doc.setFillColor(248, 250, 252); // slate-50
    doc.setDrawColor(226, 232, 240); // slate-200
    doc.setLineWidth(0.3);
    doc.roundedRect(kX, currY, cardW, cardH, 2, 2, "FD");

    // Left color pill
    doc.setFillColor(kpi.color[0], kpi.color[1], kpi.color[2]);
    doc.rect(kX, currY + 2, 1.5, cardH - 4, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(6);
    doc.setTextColor(100, 116, 139);
    doc.text(kpi.label, kX + 4.5, currY + 5.5);

    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text(kpi.value, kX + 4.5, currY + 11.5);
  });

  currY += cardH + 7;

  // 3. Section Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text("DEPARTMENTAL ALLOCATIONS & LEADERSHIP ROSTER", marginX, currY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text(`Official Business Units Overview • Currency in INR`, pageWidth - marginX, currY, { align: "right" });

  currY += 4;

  // 4. Structured Table Header
  // Columns: Code(15), Department Name(48), Location(28), Head(35), Headcount(20), Budget(26), Share(10) = 182mm
  const cols = [
    { title: "CODE", width: 14, align: "left" },
    { title: "DEPARTMENT NAME", width: 48, align: "left" },
    { title: "LOCATION", width: 28, align: "left" },
    { title: "DEPARTMENT HEAD", width: 34, align: "left" },
    { title: "HEADCOUNT", width: 19, align: "center" },
    { title: "ANNUAL BUDGET", width: 27, align: "right" },
    { title: "% SHARE", width: 12, align: "right" },
  ];

  const tableHeaderHeight = 6.5;
  doc.setFillColor(30, 41, 59); // slate-800
  doc.roundedRect(marginX, currY, contentWidth, tableHeaderHeight, 1.5, 1.5, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.setTextColor(255, 255, 255);

  let headerX = marginX;
  cols.forEach((col) => {
    const textX =
      col.align === "right"
        ? headerX + col.width - 2
        : col.align === "center"
        ? headerX + col.width / 2
        : headerX + 2;
    doc.text(col.title, textX, currY + 4.3, { align: col.align as "left" | "right" | "center" });
    headerX += col.width;
  });

  currY += tableHeaderHeight;

  // 5. Table Rows
  const rowHeight = 8.5;
  departments.forEach((dept, index) => {
    // Page overflow check
    if (currY + rowHeight > pageHeight - 25) {
      doc.addPage();
      currY = 15;
      // Re-draw table header on new page
      doc.setFillColor(30, 41, 59);
      doc.roundedRect(marginX, currY, contentWidth, tableHeaderHeight, 1.5, 1.5, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(6.5);
      doc.setTextColor(255, 255, 255);
      let hX = marginX;
      cols.forEach((col) => {
        const textX =
          col.align === "right"
            ? hX + col.width - 2
            : col.align === "center"
            ? hX + col.width / 2
            : hX + 2;
        doc.text(col.title, textX, currY + 4.3, { align: col.align as "left" | "right" | "center" });
        hX += col.width;
      });
      currY += tableHeaderHeight;
    }

    // Row alternating background
    const isEven = index % 2 === 0;
    doc.setFillColor(isEven ? 255 : 248, isEven ? 255 : 250, isEven ? 255 : 252);
    doc.rect(marginX, currY, contentWidth, rowHeight, "F");

    // Bottom row separator
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.2);
    doc.line(marginX, currY + rowHeight, marginX + contentWidth, currY + rowHeight);

    let cellX = marginX;

    // 1. Code Badge
    doc.setFillColor(238, 242, 255); // indigo-50
    doc.roundedRect(cellX + 2, currY + 1.8, 10, 4.8, 1, 1, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.5);
    doc.setTextColor(79, 70, 229);
    doc.text(dept.code || "DEP", cellX + 7, currY + 5.2, { align: "center" });
    cellX += cols[0].width;

    // 2. Department Name
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(15, 23, 42);
    doc.text(getTruncatedText(doc, dept.name, cols[1].width - 4), cellX + 2, currY + 5.3);
    cellX += cols[1].width;

    // 3. Location
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(71, 85, 105);
    doc.text(getTruncatedText(doc, dept.location || "Bangalore HQ", cols[2].width - 4), cellX + 2, currY + 5.3);
    cellX += cols[2].width;

    // 4. Head Name
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(15, 23, 42);
    doc.text(getTruncatedText(doc, dept.headName || "Unassigned", cols[3].width - 4), cellX + 2, currY + 5.3);
    cellX += cols[3].width;

    // 5. Headcount
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(14, 165, 233);
    doc.text(`${dept.employeeCount || 0}`, cellX + cols[4].width / 2, currY + 5.3, { align: "center" });
    cellX += cols[4].width;

    // 6. Annual Budget
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(16, 185, 129);
    doc.text(formatInr(dept.annualBudget || 0), cellX + cols[5].width - 2, currY + 5.3, { align: "right" });
    cellX += cols[5].width;

    // 7. % Share
    const share = totalBudget > 0 ? ((dept.annualBudget / totalBudget) * 100).toFixed(1) : "0.0";
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(`${share}%`, cellX + cols[6].width - 2, currY + 5.3, { align: "right" });

    currY += rowHeight;
  });

  // 6. Table Total Footer Row
  doc.setFillColor(241, 245, 249); // slate-100
  doc.roundedRect(marginX, currY, contentWidth, 7.5, 1, 1, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text("TOTAL FISCAL ALLOCATION", marginX + 3, currY + 5);

  // Total Headcount
  doc.text(`${totalHeadcount} Members`, marginX + cols[0].width + cols[1].width + cols[2].width + cols[3].width + cols[4].width / 2, currY + 5, {
    align: "center",
  });

  // Total Budget
  doc.setTextColor(5, 150, 105);
  doc.text(formatInr(totalBudget), marginX + contentWidth - cols[6].width - 2, currY + 5, {
    align: "right",
  });
  doc.setTextColor(15, 23, 42);
  doc.text("100%", marginX + contentWidth - 2, currY + 5, { align: "right" });

  currY += 15;

  // 7. Signature & Governance Footer (if room permits)
  if (currY < pageHeight - 35) {
    const sigY = pageHeight - 32;
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.line(marginX, sigY - 4, marginX + contentWidth, sigY - 4);

    // Left note
    doc.setFont("helvetica", "italic");
    doc.setFontSize(6.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      "Confidential & Proprietary. Wear Dynamite HRMS Department Master Records. Unauthorized distribution prohibited.",
      marginX,
      sigY + 2
    );

    // Right Authorization Signature
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(15, 23, 42);
    doc.text("Authorized Executive Signatory", pageWidth - marginX - 40, sigY + 12);
    doc.line(pageWidth - marginX - 50, sigY + 8, pageWidth - marginX, sigY + 8);
  }

  // 8. Running Page Numbers
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Wear Dynamite HRMS • Page ${i} of ${totalPages}`,
      pageWidth / 2,
      pageHeight - 6,
      { align: "center" }
    );
  }

  return doc;
}

export function downloadDepartmentPdf(options: DepartmentPdfOptions): void {
  const doc = generateDepartmentPdf(options);
  const dateStr = new Date().toISOString().split("T")[0];
  doc.save(`Department_Summary_Report_${dateStr}.pdf`);
}
