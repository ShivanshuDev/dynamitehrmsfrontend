import { jsPDF } from "jspdf";
import { AttendanceRecord, AttendanceStats, EmployeeAttendanceSummary } from "@/types/attendance";
import { CompanyProfile } from "@/types/company";

interface AttendancePdfOptions {
  records: AttendanceRecord[];
  stats?: AttendanceStats | null;
  employeeSummary?: EmployeeAttendanceSummary | null;
  company?: CompanyProfile | null;
  scopeTitle?: string;
  dateRangeText?: string;
  selectedDepartment?: string;
  selectedStatus?: string;
}

// Helper: Truncate text strictly to maxWidth using jsPDF's getTextWidth
function getTruncatedText(doc: jsPDF, text: string, maxWidth: number): string {
  if (!text) return "";
  if (doc.getTextWidth(text) <= maxWidth) return text;
  let truncated = text;
  while (truncated.length > 0 && doc.getTextWidth(truncated + "..") > maxWidth) {
    truncated = truncated.slice(0, -1);
  }
  return truncated.length > 0 ? truncated + ".." : "";
}

// Helper: Normalize work mode to WFO / WFH / Hybrid
function formatWorkMode(rawMode?: string): string {
  if (!rawMode) return "WFO";
  const m = rawMode.toLowerCase();
  if (m === "office" || m === "wfo") return "WFO";
  if (m === "remote" || m === "wfh") return "WFH";
  if (m === "hybrid") return "HYBRID";
  return rawMode.toUpperCase().slice(0, 6);
}

export function generateAttendancePdf(options: AttendancePdfOptions): jsPDF {
  const {
    records = [],
    stats,
    employeeSummary,
    company,
    scopeTitle = "Enterprise Attendance Audit Report",
    dateRangeText = new Date().toLocaleDateString("en-US", { dateStyle: "full" }),
    selectedDepartment,
    selectedStatus,
  } = options;

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 14;
  const contentWidth = pageWidth - margin * 2; // 182mm

  // Corporate Color Palette
  const navy: [number, number, number] = [15, 23, 42]; // #0f172a
  const indigo: [number, number, number] = [67, 56, 202]; // #4338ca
  const green: [number, number, number] = [16, 185, 129]; // #10b981
  const greenBg: [number, number, number] = [236, 253, 245]; // #ecfdf5
  const amber: [number, number, number] = [217, 119, 6]; // #d97706
  const amberBg: [number, number, number] = [254, 243, 199]; // #fef3c7
  const rose: [number, number, number] = [220, 38, 38]; // #dc2626
  const roseBg: [number, number, number] = [254, 226, 226]; // #fee2e2
  const purple: [number, number, number] = [126, 34, 206]; // #7e22ce
  const purpleBg: [number, number, number] = [243, 232, 255]; // #f3e8ff
  const slateDark: [number, number, number] = [51, 65, 85]; // #334155
  const slateMuted: [number, number, number] = [100, 116, 139]; // #64748b
  const slateLight: [number, number, number] = [241, 245, 249]; // #f1f5f9
  const borderCol: [number, number, number] = [226, 232, 240]; // #e2e8f0

  let y = 14;

  const companyName = company?.companyName || "Wear Dynamite Enterprise";
  const companyEmail = company?.email || "hr@weardynamite.com";
  const companyPhone = company?.mobileNumber || "+91 98765 43210";
  const companyAddress = company?.address || "Corporate Headquarters, Tech Park, Bangalore";

  // Function: Header
  const renderHeader = (pageNumber: number) => {
    // Top Accent Bar
    doc.setFillColor(...indigo);
    doc.rect(0, 0, pageWidth, 4, "F");

    // Header Background Box
    doc.setFillColor(...slateLight);
    doc.roundedRect(margin, 8, contentWidth, 24, 2, 2, "F");
    doc.setDrawColor(...borderCol);
    doc.roundedRect(margin, 8, contentWidth, 24, 2, 2, "S");

    // Company Name and Subtitle
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(...navy);
    doc.text(companyName.toUpperCase(), margin + 5, 16);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...slateMuted);
    const contactLine = `${companyAddress} • ${companyEmail} • ${companyPhone}`;
    doc.text(getTruncatedText(doc, contactLine, contentWidth - 55), margin + 5, 21);
    doc.text(`Report: ${scopeTitle} | Period: ${dateRangeText}`, margin + 5, 26);

    // Right-aligned Scope Badge
    doc.setFillColor(...indigo);
    doc.roundedRect(pageWidth - margin - 45, 12, 42, 7, 1.5, 1.5, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(255, 255, 255);
    doc.text("OFFICIAL RECORD", pageWidth - margin - 24, 16.5, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(...slateMuted);
    doc.text(`Generated: ${new Date().toLocaleString()}`, pageWidth - margin - 3, 26, { align: "right" });
  };

  // Function: Footer
  const renderFooter = (pageNumber: number, totalPages: number) => {
    const footerY = pageHeight - 10;
    doc.setDrawColor(...borderCol);
    doc.setLineWidth(0.3);
    doc.line(margin, footerY - 3, pageWidth - margin, footerY - 3);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...slateMuted);
    doc.text("Strictly Confidential • Generated by Enterprise HRMS Attendance Engine", margin, footerY);
    doc.text(`Page ${pageNumber} of ${totalPages}`, pageWidth - margin, footerY, { align: "right" });
  };

  // Initialize Page 1
  renderHeader(1);
  y = 37;

  // 1. Executive KPI Summary Section
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(...navy);
  doc.text("1. Executive Attendance Summary and Ratios", margin, y);
  y += 4;

  const cardWidth = (contentWidth - 12) / 4;
  const cardHeight = 16;

  // Metrics resolution
  const totalEmployees = stats?.totalEmployees || records.length || 0;
  const presentCount = stats?.presentToday ?? records.filter((r) => r.status === "present").length;
  const lateCount = stats?.lateToday ?? records.filter((r) => r.status === "late").length;
  const absentCount = stats?.absentToday ?? records.filter((r) => r.status === "absent").length;
  const onLeaveCount = stats?.onLeaveToday ?? records.filter((r) => r.status === "on_leave").length;
  const attendanceRate = stats?.attendanceRate ?? (totalEmployees > 0 ? Math.round(((presentCount + lateCount) / totalEmployees) * 100) : 0);
  const punctualityScore = stats?.punctualityScore ?? (presentCount + lateCount > 0 ? Math.round((presentCount / (presentCount + lateCount)) * 100) : 100);

  const kpis = [
    { label: "WORKFORCE", val: `${totalEmployees} Active`, sub: "Total Roster", col: indigo },
    { label: "ATTENDANCE RATIO", val: `${attendanceRate}%`, sub: `${presentCount + lateCount} Present Today`, col: green },
    { label: "PUNCTUALITY", val: `${punctualityScore}%`, sub: `${lateCount} Late Arrivals`, col: lateCount > 0 ? amber : green },
    { label: "ABSENT / LEAVE", val: `${absentCount + onLeaveCount}`, sub: `${absentCount} Absent • ${onLeaveCount} Leave`, col: absentCount > 0 ? rose : purple },
  ];

  kpis.forEach((kpi, idx) => {
    const kpiX = margin + idx * (cardWidth + 4);
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(kpiX, y, cardWidth, cardHeight, 1.5, 1.5, "F");
    doc.setDrawColor(...borderCol);
    doc.roundedRect(kpiX, y, cardWidth, cardHeight, 1.5, 1.5, "S");

    // Left color pill
    doc.setFillColor(...kpi.col);
    doc.rect(kpiX, y, 2.5, cardHeight, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(...slateMuted);
    doc.text(kpi.label, kpiX + 5, y + 4.5);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...navy);
    doc.text(kpi.val, kpiX + 5, y + 10);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(...slateDark);
    doc.text(kpi.sub, kpiX + 5, y + 14);
  });

  y += cardHeight + 6;

  // Single Employee Profile Box (If single employee report)
  if (employeeSummary) {
    const emp = employeeSummary.employee;
    const m = employeeSummary.metrics;

    doc.setFillColor(...slateLight);
    doc.roundedRect(margin, y, contentWidth, 20, 1.5, 1.5, "F");
    doc.setDrawColor(...borderCol);
    doc.roundedRect(margin, y, contentWidth, 20, 1.5, 1.5, "S");

    // Monogram Circle
    doc.setFillColor(...indigo);
    doc.circle(margin + 10, y + 10, 7, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    const initial = emp.name ? emp.name.charAt(0).toUpperCase() : "E";
    doc.text(initial, margin + 10, y + 12.5, { align: "center" });

    // Details
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...navy);
    doc.text(emp.name, margin + 21, y + 6);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...slateMuted);
    doc.text(`ID: ${emp.employeeId} • Dept: ${emp.department} • Designation: ${emp.designation}`, margin + 21, y + 11);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(...indigo);
    doc.text(`Monthly Attendance Ratio: ${m.attendanceRatio}% | Punctuality: ${m.punctualityRatio}% | Avg Hours: ${m.averageHoursPerDay}h/day`, margin + 21, y + 16);

    y += 24;
  }

  // 2. Department Ratios Mini-Table (If present in stats and company-wide)
  if (stats?.departmentRatios && stats.departmentRatios.length > 0 && !employeeSummary) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...navy);
    doc.text("2. Department Attendance Ratios and Compliance", margin, y);
    y += 4;

    // Table Header
    doc.setFillColor(...slateLight);
    doc.rect(margin, y, contentWidth, 6, "F");
    doc.setDrawColor(...borderCol);
    doc.rect(margin, y, contentWidth, 6, "S");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(...slateDark);
    doc.text("DEPARTMENT", 16, y + 4.2);
    doc.text("HEADCOUNT", 85, y + 4.2, { align: "center" });
    doc.text("PRESENT", 107, y + 4.2, { align: "center" });
    doc.text("LATE", 129, y + 4.2, { align: "center" });
    doc.text("ON LEAVE", 151, y + 4.2, { align: "center" });
    doc.text("ATTENDANCE RATIO", 193, y + 4.2, { align: "right" });

    y += 6;

    stats.departmentRatios.slice(0, 6).forEach((dept, i) => {
      const rowBg = i % 2 === 0 ? 255 : 249;
      doc.setFillColor(rowBg, rowBg, rowBg);
      doc.rect(margin, y, contentWidth, 5.5, "F");
      doc.setDrawColor(...borderCol);
      doc.line(margin, y + 5.5, pageWidth - margin, y + 5.5);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(7);
      doc.setTextColor(...navy);
      doc.text(getTruncatedText(doc, dept.departmentName, 52), 16, y + 3.8);

      doc.setFont("helvetica", "normal");
      doc.setTextColor(...slateDark);
      doc.text(String(dept.total), 85, y + 3.8, { align: "center" });
      doc.text(String(dept.present), 107, y + 3.8, { align: "center" });
      doc.text(String(dept.late), 129, y + 3.8, { align: "center" });
      doc.text(String(dept.onLeave), 151, y + 3.8, { align: "center" });

      // Ratio badge
      const ratioCol = dept.ratio >= 90 ? green : dept.ratio >= 75 ? amber : rose;
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...ratioCol);
      doc.text(`${dept.ratio}%`, 193, y + 3.8, { align: "right" });

      y += 5.5;
    });

    y += 4;
  }

  // 3. Detailed Attendance Roster Table Header
  const sectionTitle = employeeSummary ? "2. Attendance Records History" : "3. Detailed Attendance Roster";
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...navy);
  doc.text(sectionTitle, margin, y);

  if (selectedDepartment || selectedStatus) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...slateMuted);
    const filterInfo = [
      selectedDepartment ? `Dept: ${selectedDepartment}` : null,
      selectedStatus ? `Status: ${selectedStatus.toUpperCase()}` : null,
    ].filter(Boolean).join(" • ");
    doc.text(`(Filters: ${filterInfo})`, margin + 60, y);
  }

  y += 4;

  // Strict column layout (total contentWidth = 182mm, margin = 14mm)
  // [14..34]: Date (20mm)
  // [34..78]: Employee & ID (44mm)
  // [78..112]: Department (34mm)
  // [112..129]: Punch In (17mm)
  // [129..148]: Punch Out (19mm)
  // [148..162]: Hours (14mm)
  // [162..175]: Mode (13mm)
  // [175..196]: Status Pill (21mm)
  const renderRosterTableHeader = (currY: number) => {
    doc.setFillColor(...slateLight);
    doc.rect(margin, currY, contentWidth, 6.5, "F");
    doc.setDrawColor(...borderCol);
    doc.rect(margin, currY, contentWidth, 6.5, "S");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(...slateDark);

    doc.text("DATE", 16, currY + 4.5);
    doc.text("EMPLOYEE & ID", 36, currY + 4.5);
    doc.text("DEPARTMENT", 80, currY + 4.5);
    doc.text("PUNCH IN", 113, currY + 4.5);
    doc.text("PUNCH OUT", 130, currY + 4.5);
    doc.text("HOURS", 149, currY + 4.5);
    doc.text("MODE", 164, currY + 4.5);
    doc.text("STATUS", 185, currY + 4.5, { align: "center" });
  };

  renderRosterTableHeader(y);
  y += 6.5;

  let currentPage = 1;
  const rowHeight = 8.2; // Generous 8.2mm per row to comfortably host two-line employee info

  records.forEach((rec, idx) => {
    // Page break check with safe margin from footer
    if (y + rowHeight > pageHeight - 20) {
      doc.addPage();
      currentPage++;
      renderHeader(currentPage);
      y = 36;
      renderRosterTableHeader(y);
      y += 6.5;
    }

    const rowBg = idx % 2 === 0 ? 255 : 251;
    doc.setFillColor(rowBg, rowBg, rowBg);
    doc.rect(margin, y, contentWidth, rowHeight, "F");
    doc.setDrawColor(...borderCol);
    doc.setLineWidth(0.2);
    doc.line(margin, y + rowHeight, pageWidth - margin, y + rowHeight);

    // 1. DATE [14..34]: Text at 16
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.8);
    doc.setTextColor(...slateDark);
    const dateStr = rec.dateFormatted || (typeof rec.date === "string" ? rec.date : new Date(Number(rec.date)).toISOString().slice(0, 10));
    doc.text(getTruncatedText(doc, dateStr, 17), 16, y + 4.9);

    // 2. EMPLOYEE & ID [34..78]: Two distinct lines to completely eliminate horizontal collision!
    // Line 1: Employee Name (bold navy)
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.2);
    doc.setTextColor(...navy);
    const empDisplay = rec.employeeName || "Employee";
    doc.text(getTruncatedText(doc, empDisplay, 40), 36, y + 3.4);

    // Line 2: ID and Designation (normal slate muted)
    doc.setFont("helvetica", "normal");
    doc.setFontSize(5.8);
    doc.setTextColor(...slateMuted);
    const empSub = rec.internalEmployeeId || rec.employeeId;
    const subText = rec.designation ? `${empSub} • ${rec.designation}` : `${empSub}`;
    doc.text(getTruncatedText(doc, subText, 40), 36, y + 6.7);

    // 3. DEPARTMENT [78..112]: Text at 80
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.6);
    doc.setTextColor(...slateDark);
    const deptStr = rec.department || "General";
    doc.text(getTruncatedText(doc, deptStr, 31), 80, y + 4.9);

    // 4. PUNCH IN [112..129]: Text at 113
    const punchIn = rec.checkInFormatted || (rec.checkIn ? new Date(Number(rec.checkIn)).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "--:--");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.6);
    doc.setTextColor(...slateDark);
    doc.text(punchIn, 113, y + 4.9);

    // 5. PUNCH OUT [129..148]: Text at 130
    const punchOut = rec.checkOutFormatted || (rec.checkOut ? new Date(Number(rec.checkOut)).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Active Shift");
    if (punchOut.includes("Active")) {
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...green);
    } else {
      doc.setFont("helvetica", "normal");
      doc.setTextColor(...slateDark);
    }
    doc.text(getTruncatedText(doc, punchOut, 17), 130, y + 4.9);

    // 6. DURATION HOURS [148..162]: Text at 149
    const duration = rec.workingHoursFormatted || (rec.workingHours ? `${rec.workingHours.toFixed(1)} hrs` : "0.0 hrs");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.8);
    doc.setTextColor(...indigo);
    doc.text(duration, 149, y + 4.9);

    // 7. WORK MODE [162..175]: Text at 164
    const mode = formatWorkMode(rec.workMode);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.2);
    doc.setTextColor(...slateMuted);
    doc.text(mode, 164, y + 4.9);

    // 8. STATUS PILL [175..196]: Pill from 176 to 194 (width 18mm, height 4.6mm)
    let statusTextCol = green;
    let statusBgCol = greenBg;
    let statusLabel = "PRESENT";

    if (rec.status === "late") {
      statusTextCol = amber;
      statusBgCol = amberBg;
      statusLabel = "LATE";
    } else if (rec.status === "absent") {
      statusTextCol = rose;
      statusBgCol = roseBg;
      statusLabel = "ABSENT";
    } else if (rec.status === "on_leave") {
      statusTextCol = purple;
      statusBgCol = purpleBg;
      statusLabel = "ON LEAVE";
    } else if (rec.status === "half_day") {
      statusTextCol = amber;
      statusBgCol = amberBg;
      statusLabel = "HALF DAY";
    }

    // Render Pill Background
    doc.setFillColor(...statusBgCol);
    doc.roundedRect(176, y + 2.0, 18, 4.6, 1.2, 1.2, "F");

    // Render Pill Text Centered
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.0);
    doc.setTextColor(...statusTextCol);
    doc.text(statusLabel, 185, y + 5.2, { align: "center" });

    y += rowHeight;
  });

  // Check space for signatory box
  if (y + 26 > pageHeight - 20) {
    doc.addPage();
    currentPage++;
    renderHeader(currentPage);
    y = 38;
  } else {
    y += 8;
  }

  // Signatory Block
  doc.setDrawColor(...borderCol);
  doc.line(margin + 5, y + 10, margin + 55, y + 10);
  doc.line(pageWidth - margin - 55, y + 10, pageWidth - margin - 5, y + 10);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...slateDark);
  doc.text("Prepared by HR Operations", margin + 5, y + 14);
  doc.text("Executive Approval / Signature", pageWidth - margin - 55, y + 14);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(...slateMuted);
  doc.text("Enterprise HRM Platform", margin + 5, y + 18);
  doc.text("Verified & System Audited", pageWidth - margin - 55, y + 18);

  // Apply footers to all generated pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    renderFooter(i, totalPages);
  }

  return doc;
}
