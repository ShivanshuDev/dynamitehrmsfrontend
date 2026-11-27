"use client";

import React, { useState } from "react";
import {
  X,
  Search,
  BellRing,
  CheckCircle2,
  Clock,
  Eye,
  Send,
  Building,
  MapPin,
  Download,
  AlertTriangle,
} from "lucide-react";
import { BroadcastMessage, BroadcastRecipientAudit } from "@/types/broadcast";
import { BroadcastService } from "@/services/broadcast.service";
import { metadataService } from "@/services/metadata.service";

interface BroadcastAuditModalProps {
  broadcast: BroadcastMessage;
  isOpen: boolean;
  onClose: () => void;
  onRefreshBroadcasts: () => void;
}

export default function BroadcastAuditModal({
  broadcast,
  isOpen,
  onClose,
  onRefreshBroadcasts,
}: BroadcastAuditModalProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [isReminding, setIsReminding] = useState(false);
  const [reminderNotification, setReminderNotification] = useState<string | null>(null);

  if (!isOpen) return null;

  const audits = BroadcastService.getAuditsForBroadcast(broadcast.id);
  const auditStatusOptions = metadataService.getBroadcastAuditStatuses();

  // Dynamic departments from database + active audits
  const dbDepartments = metadataService.getDynamicDepartments().map((d) => d.name);
  const departments = Array.from(new Set([...dbDepartments, ...audits.map((a) => a.department)])).filter(Boolean);

  const filteredAudits = audits.filter((audit) => {
    const matchesSearch =
      audit.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      audit.employeeEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      audit.designation.toLowerCase().includes(searchTerm.toLowerCase()) ||
      audit.branch.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ? true : audit.status === statusFilter;

    const matchesDept =
      departmentFilter === "all" ? true : audit.department === departmentFilter;

    return matchesSearch && matchesStatus && matchesDept;
  });

  const totalRecipients = audits.length;
  const acknowledgedCount = audits.filter((a) => a.status === "acknowledged").length;
  const readCount = audits.filter((a) => a.status === "read" || a.status === "acknowledged").length;
  const pendingCount = audits.filter((a) => a.status === "pending").length;
  const ackPercentage = totalRecipients > 0 ? Math.round((acknowledgedCount / totalRecipients) * 100) : 0;

  const handleSendReminder = () => {
    setIsReminding(true);
    const result = BroadcastService.sendReminderToPending(broadcast.id);
    setTimeout(() => {
      setIsReminding(false);
      setReminderNotification(
        `Dispatched priority reminders to ${result.remindedCount} pending employees across active channels!`
      );
      setTimeout(() => setReminderNotification(null), 4500);
    }, 700);
  };

  const handleManualSign = (employeeId: string) => {
    BroadcastService.acknowledgeBroadcast(
      broadcast.id,
      employeeId,
      "Administrative compliance override by HR/Admin"
    );
    onRefreshBroadcasts();
  };

  const exportCSV = () => {
    const headers = [
      "Employee Name",
      "Email",
      "Department",
      "Branch",
      "Designation",
      "Status",
      "Delivered At",
      "Read At",
      "Acknowledged At",
    ];
    const rows = filteredAudits.map((a) => [
      `"${a.employeeName}"`,
      `"${a.employeeEmail}"`,
      `"${a.department}"`,
      `"${a.branch}"`,
      `"${a.designation}"`,
      `"${a.status}"`,
      `"${a.deliveredAt || ""}"`,
      `"${a.readAt || ""}"`,
      `"${a.acknowledgedAt || ""}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `Compliance_Audit_${broadcast.id}_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-5xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between bg-slate-50 dark:bg-slate-900/60">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-wider bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-400">
                Compliance & Delivery Audit
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                {broadcast.id}
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {broadcast.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Dispatched on {new Date(broadcast.createdAt).toLocaleString()} •{" "}
              {broadcast.requireAcknowledgment
                ? "Mandatory Sign-off Enforced"
                : "Informational Bulletin"}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Reminder Notification */}
        {reminderNotification && (
          <div className="mx-6 mt-4 p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-sm text-emerald-800 dark:text-emerald-300 flex items-center gap-2 animate-slideDown">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{reminderNotification}</span>
          </div>
        )}

        {/* Stats Summary Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">Total Audience</div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {totalRecipients}
            </div>
            <div className="text-xs text-slate-500 mt-1">100% Dispatched</div>
          </div>

          <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30">
            <div className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
              Signed & Acknowledged
            </div>
            <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-300 mt-1">
              {acknowledgedCount}{" "}
              <span className="text-sm font-normal text-emerald-600">({ackPercentage}%)</span>
            </div>
            <div className="w-full bg-emerald-200 dark:bg-emerald-900/60 rounded-full h-1.5 mt-2 overflow-hidden">
              <div
                className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${ackPercentage}%` }}
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30">
            <div className="text-xs text-blue-700 dark:text-blue-400 font-medium">Read Receipts</div>
            <div className="text-2xl font-bold text-blue-700 dark:text-blue-300 mt-1">
              {readCount}
            </div>
            <div className="text-xs text-blue-600 dark:text-blue-400 mt-1">
              {totalRecipients > 0 ? Math.round((readCount / totalRecipients) * 100) : 0}% Engagement
            </div>
          </div>

          <div className="p-4 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30">
            <div className="text-xs text-amber-700 dark:text-amber-400 font-medium">
              Pending Action
            </div>
            <div className="text-2xl font-bold text-amber-700 dark:text-amber-300 mt-1">
              {pendingCount}
            </div>
            <div className="text-xs text-amber-600 dark:text-amber-400 mt-1">
              Requires follow-up
            </div>
          </div>
        </div>

        {/* Toolbar & Filters */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-900/40">
          <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by name, email, branch or role..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {auditStatusOptions.map((opt) => {
                const count =
                  opt.value === "acknowledged"
                    ? acknowledgedCount
                    : opt.value === "read"
                    ? readCount - acknowledgedCount
                    : opt.value === "pending"
                    ? pendingCount
                    : audits.length;
                return (
                  <option key={opt.value} value={opt.value}>
                    {opt.label} ({count})
                  </option>
                );
              })}
            </select>

            {departments.length > 0 && (
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={exportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition"
              title="Export recipient list as CSV"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>

            {broadcast.requireAcknowledgment && pendingCount > 0 && (
              <button
                onClick={handleSendReminder}
                disabled={isReminding}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition disabled:opacity-50"
              >
                <BellRing className={`w-3.5 h-3.5 ${isReminding ? "animate-spin" : ""}`} />
                {isReminding ? "Pinging..." : `Remind Pending (${pendingCount})`}
              </button>
            )}
          </div>
        </div>

        {/* Recipient Roster Table */}
        <div className="flex-1 overflow-y-auto">
          {filteredAudits.length === 0 ? (
            <div className="py-12 text-center text-slate-500 dark:text-slate-400">
              <Search className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm font-medium">No recipients found matching the filter criteria</p>
            </div>
          ) : (
            <table className="w-full text-left text-sm border-collapse">
              <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800/90 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Employee</th>
                  <th className="py-3 px-4">Department & Branch</th>
                  <th className="py-3 px-4">Channels</th>
                  <th className="py-3 px-4">Compliance Status</th>
                  <th className="py-3 px-4">Activity Timeline</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredAudits.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-850/50 transition"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold flex items-center justify-center text-xs">
                          {item.employeeName
                            .split(" ")
                            .map((n) => n[0])
                            .slice(0, 2)
                            .join("")}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {item.employeeName}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {item.employeeEmail}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1 text-xs text-slate-700 dark:text-slate-300">
                        <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{item.department}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate max-w-[180px]">{item.branch}</span>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {item.channelsDelivered.map((ch) => (
                          <span
                            key={ch}
                            className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                          >
                            {ch.replace("_", " ")}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      {item.status === "acknowledged" ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          Acknowledged
                        </span>
                      ) : item.status === "read" ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                          <Eye className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                          Read Only
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                          <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          Pending Sign-off
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400">
                      {item.acknowledgedAt ? (
                        <div>
                          <div className="font-medium text-slate-800 dark:text-slate-200">
                            Signed: {new Date(item.acknowledgedAt).toLocaleDateString()}{" "}
                            {new Date(item.acknowledgedAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </div>
                          {item.notes && (
                            <div className="text-[11px] text-slate-500 italic truncate max-w-[200px]">
                              "{item.notes}"
                            </div>
                          )}
                        </div>
                      ) : item.readAt ? (
                        <div>
                          Read: {new Date(item.readAt).toLocaleDateString()}{" "}
                          {new Date(item.readAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      ) : (
                        <div className="text-slate-400 italic">Not opened yet</div>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right">
                      {broadcast.requireAcknowledgment && item.status !== "acknowledged" && (
                        <button
                          onClick={() => handleManualSign(item.employeeId)}
                          className="text-xs px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-medium transition"
                          title="Manually verify signature"
                        >
                          Mark Signed
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/60 text-xs text-slate-500 dark:text-slate-400">
          <div>
            Showing {filteredAudits.length} of {audits.length} recipients
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg font-medium transition"
          >
            Close Roster
          </button>
        </div>
      </div>
    </div>
  );
}
