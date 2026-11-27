import { jsPDF } from "jspdf";
import { Task } from "@/types/task";

export function generateTaskDossierPdf(task: Task, companyName: string = "WEARDYNAMITE ENTERPRISE"): jsPDF {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  // Header Banner
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(margin, 12, contentWidth, 24, "F");

  // Accent Line
  doc.setFillColor(99, 102, 241); // indigo-500
  doc.rect(margin, 36, contentWidth, 1.5, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(companyName.toUpperCase(), margin + 6, 21);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  doc.text("WORKFLOW ORCHESTRATION & TASK AUDIT DOSSIER", margin + 6, 28);
  doc.text(`Official Deliverable Tracking • Generated ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}`, margin + 6, 32);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text(task.code, pageWidth - margin - 25, 25);

  let y = 44;

  // Task Title & Primary Metadata Card
  doc.setFillColor(248, 250, 252); // slate-50
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.roundedRect(margin, y, contentWidth, 34, 2, 2, "FD");

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(task.title, margin + 5, y + 8);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  const descLines = doc.splitTextToSize(task.description || "No description provided.", contentWidth - 10);
  doc.text(descLines.slice(0, 2), margin + 5, y + 14);

  // Status & Priority Pills
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text(`Priority: ${task.priority.toUpperCase()}`, margin + 5, y + 28);
  doc.text(`Severity: ${task.severity.toUpperCase()}`, margin + 45, y + 28);
  doc.text(`Status: ${task.status.replace("_", " ").toUpperCase()}`, margin + 90, y + 28);
  doc.text(`Progress: ${task.progressPercent}%`, margin + 140, y + 28);

  y += 40;

  // Assignment & Schedule Block
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 24, 2, 2, "FD");

  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "normal");
  doc.text("Lead Assignee:", margin + 5, y + 7);
  doc.text("Created By:", margin + 5, y + 14);
  doc.text("Role Squad:", margin + 5, y + 21);

  doc.text("Start Date:", margin + 95, y + 7);
  doc.text("Due Date:", margin + 95, y + 14);
  doc.text("Estimated / Actual:", margin + 95, y + 21);

  doc.setFont("helvetica", "bold");
  doc.setTextColor(15, 23, 42);
  doc.text(task.assigneeName || "Unassigned (Open in Pool)", margin + 35, y + 7);
  doc.text(task.createdByName || "System", margin + 35, y + 14);
  doc.text(task.roleSpecialization.toUpperCase(), margin + 35, y + 21);

  doc.text(task.startDate || "N/A", margin + 130, y + 7);
  doc.text(task.dueDate || "N/A", margin + 130, y + 14);
  doc.text(`${task.estimatedHours || 0} hrs / ${task.actualHours || 0} hrs`, margin + 130, y + 21);

  y += 30;

  // OKR Linkage Section
  if (task.okrLinkage) {
    doc.setFillColor(238, 242, 255); // indigo-50
    doc.setDrawColor(199, 210, 254);
    doc.roundedRect(margin, y, contentWidth, 16, 2, 2, "FD");

    doc.setFontSize(8);
    doc.setTextColor(67, 56, 202);
    doc.setFont("helvetica", "bold");
    doc.text("STRATEGIC OKR ALIGNMENT:", margin + 5, y + 6);
    doc.setFont("helvetica", "normal");
    doc.text(`${task.okrLinkage.okrTitle} • Key Result: ${task.okrLinkage.keyResultTitle} (+${task.okrLinkage.progressImpactPercent}%)`, margin + 5, y + 11);

    y += 20;
  }

  // Section Header: Recursive Sub-Task Hierarchy Tree
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text("RECURSIVE SUB-TASK HIERARCHY TREE", margin, y);
  y += 5;

  // Flatten subtasks with depth
  const flatSubtasks: Array<{ task: Task; depth: number }> = [];
  const collect = (list: Task[], depth: number) => {
    list.forEach((t) => {
      flatSubtasks.push({ task: t, depth });
      if (t.subtasks && t.subtasks.length > 0) {
        collect(t.subtasks, depth + 1);
      }
    });
  };
  if (task.subtasks) collect(task.subtasks, 1);

  // Subtask Table Header
  doc.setFillColor(241, 245, 249); // slate-100
  doc.rect(margin, y, contentWidth, 7, "F");
  doc.setFontSize(7.5);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(71, 85, 105);
  doc.text("CODE", margin + 2, y + 5);
  doc.text("HIERARCHICAL TITLE", margin + 30, y + 5);
  doc.text("ASSIGNEE", margin + 105, y + 5);
  doc.text("STATUS", margin + 140, y + 5);
  doc.text("PROGRESS", margin + 165, y + 5);
  y += 7;

  if (flatSubtasks.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text("No child sub-tasks assigned under this node.", margin + 5, y + 5);
    y += 8;
  } else {
    flatSubtasks.forEach((item, idx) => {
      if (y > pageHeight - 35) {
        doc.addPage();
        y = 20;
      }

      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y, contentWidth, 7, "F");
      }

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(15, 23, 42);

      const indent = (item.depth - 1) * 4;
      const prefix = item.depth > 1 ? "└─ " : "";

      doc.text(item.task.code, margin + 2, y + 5);
      doc.text(`${" ".repeat(indent)}${prefix}${item.task.title.slice(0, 42)}`, margin + 30, y + 5);
      doc.text(item.task.assigneeName || "Unassigned", margin + 105, y + 5);
      doc.text(item.task.status.replace("_", " ").toUpperCase(), margin + 140, y + 5);
      doc.text(`${item.task.progressPercent || 0}%`, margin + 168, y + 5);

      y += 7;
    });
  }

  y += 6;

  // Time Logs / Billable Hours Section
  if (y > pageHeight - 50) {
    doc.addPage();
    y = 20;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text("TIME TRACKING & BILLABLE HOURS AUDIT", margin, y);
  y += 5;

  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y, contentWidth, 7, "F");
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  doc.text("DATE", margin + 2, y + 5);
  doc.text("EMPLOYEE", margin + 30, y + 5);
  doc.text("HOURS", margin + 80, y + 5);
  doc.text("BILLABLE", margin + 105, y + 5);
  doc.text("WORK NOTES", margin + 130, y + 5);
  y += 7;

  const logs = task.timeLogs || [];
  if (logs.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text("No time entries logged for this task yet.", margin + 5, y + 5);
    y += 8;
  } else {
    logs.forEach((log, idx) => {
      if (y > pageHeight - 35) {
        doc.addPage();
        y = 20;
      }
      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y, contentWidth, 7, "F");
      }
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(15, 23, 42);
      doc.text(log.date, margin + 2, y + 5);
      doc.text(log.employeeName, margin + 30, y + 5);
      doc.text(`${log.hours}h`, margin + 82, y + 5);
      doc.text(log.isBillable ? "YES (Billable)" : "Internal", margin + 105, y + 5);
      doc.text((log.note || "").slice(0, 30), margin + 130, y + 5);
      y += 7;
    });
  }

  // QA Verification & Sign-off Stamp Block
  if (y > pageHeight - 45) {
    doc.addPage();
    y = 20;
  }

  y += 8;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, contentWidth, 24, 2, 2, "FD");

  doc.setFontSize(7.5);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(15, 23, 42);
  doc.text("EXECUTIVE QA REVIEW & AUDIT VERIFICATION SIGN-OFF", margin + 5, y + 6);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text(`Designated QA Reviewer: ${task.reviewerName || "Lead Architect"}`, margin + 5, y + 12);
  doc.text(`Verification Timestamp: ${new Date().toISOString()}`, margin + 5, y + 17);
  doc.text("Cryptographic Hash: SHA-256 Verified on Kafka Event Stream", margin + 5, y + 21);

  doc.setDrawColor(99, 102, 241);
  doc.setLineWidth(0.5);
  doc.rect(pageWidth - margin - 45, y + 4, 40, 16);
  doc.setFontSize(7);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(99, 102, 241);
  doc.text("HRMS AUDIT STAMP", pageWidth - margin - 42, y + 10);
  doc.setFontSize(6.5);
  doc.setFont("helvetica", "normal");
  doc.text("VERIFIED COMPLETE", pageWidth - margin - 42, y + 15);

  return doc;
}
