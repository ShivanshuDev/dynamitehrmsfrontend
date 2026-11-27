"use client";

import React, { useState } from "react";
import { LeaveRequest } from "@/types/leave";
import { Employee } from "@/types/employee";
import { employeeService } from "@/services/employee.service";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Check, X, Download, Contact, Clock, ShieldCheck } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { exportToCSV } from "@/lib/exportUtils";
import { UserAvatar } from "@/components/common/UserAvatar";
import { IdCardModal } from "@/components/id-card/IdCardModal";
import { useAuth } from "@/providers/AuthProvider";
import { hasSubFeatureAccess, isSuperAdmin } from "@/lib/permissions";
import toast from "react-hot-toast";

interface LeaveApprovalTableProps {
  requests: LeaveRequest[];
  onApprove: (id: string) => void;
  onReject: (id: string, reason: string) => void;
}

export function LeaveApprovalTable({ requests, onApprove, onReject }: LeaveApprovalTableProps) {
  const { user } = useAuth();
  const [idCardEmployee, setIdCardEmployee] = useState<Employee | null>(null);

  const canApprove = isSuperAdmin(user) || hasSubFeatureAccess(user, "leave_approve");

  const handleViewIdCard = async (req: LeaveRequest) => {
    try {
      const emp = await employeeService.getEmployeeById(req.employeeId);
      setIdCardEmployee(emp);
    } catch {
      setIdCardEmployee({
        id: req.employeeId,
        employeeId: req.employeeId,
        firstName: req.employeeName.split(" ")[0] || "Employee",
        lastName: req.employeeName.split(" ").slice(1).join(" ") || "",
        name: req.employeeName,
        email: "",
        phone: "+91 98765 43210",
        gender: "other",
        dateOfBirth: Date.now(),
        avatar: req.avatar || "",
        department: req.department,
        departmentId: "",
        designation: "Staff Member",
        role: "employee",
        employmentType: "full_time",
        status: "active",
        salary: 0,
        dateOfJoining: Date.now(),
        bloodGroup: "O+",
      } as Employee);
    }
  };

  const handleRejectPrompt = (id: string) => {
    const reason = prompt("Please provide a reason for rejecting this leave request:");
    if (reason) {
      onReject(id, reason);
    }
  };

  const handleExport = () => {
    exportToCSV(
      "leave_requests_history",
      requests.map((r) => ({
        Employee: r.employeeName,
        ID: r.employeeId,
        Department: r.department,
        LeaveType: r.leaveType,
        StartDate: r.startDate,
        EndDate: r.endDate,
        Days: r.daysCount,
        Status: r.status,
        Reason: r.reason,
      }))
    );
    toast.success("Leave records exported to CSV!");
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Time-Off Requests & Approvals
          </h3>
          <p className="text-xs text-slate-400">
            {canApprove
              ? "Review and authorize employee leave applications"
              : "Track your submitted time-off requisitions"}
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300"
        >
          <Download size={14} />
          <span>Export Sheet</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
            <tr>
              <th className="px-6 py-3.5">Employee</th>
              <th className="px-6 py-3.5">Leave Type</th>
              <th className="px-6 py-3.5">Dates / Duration</th>
              <th className="px-6 py-3.5">Reason</th>
              <th className="px-6 py-3.5">Status</th>
              <th className="px-6 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {requests.map((req) => (
              <tr key={req.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <td className="px-6 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <UserAvatar
                      name={req.employeeName}
                      src={req.avatar}
                      size="sm"
                      className="ring-2 ring-indigo-500/10"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <p className="font-bold text-slate-900 dark:text-white">{req.employeeName}</p>
                        <button
                          type="button"
                          onClick={() => handleViewIdCard(req)}
                          className="rounded p-0.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-800 transition"
                          title="View & Download Employee ID Card"
                        >
                          <Contact size={13} />
                        </button>
                      </div>
                      <span className="text-[10px] text-slate-400">{req.department}</span>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-3.5">
                  <span className="font-semibold capitalize text-slate-800 dark:text-slate-200">
                    {req.leaveType} Leave
                  </span>
                </td>
                <td className="px-6 py-3.5">
                  <p className="font-medium text-slate-800 dark:text-slate-200">
                    {formatDate(req.startDate)} - {formatDate(req.endDate)}
                  </p>
                  <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                    {req.daysCount} Day{req.daysCount > 1 ? "s" : ""}
                  </span>
                </td>
                <td className="px-6 py-3.5 max-w-xs truncate text-slate-600 dark:text-slate-300" title={req.reason}>
                  {req.reason}
                </td>
                <td className="px-6 py-3.5">
                  <StatusBadge status={req.status} />
                </td>
                <td className="px-6 py-3.5 text-right">
                  {req.status === "pending" ? (
                    canApprove ? (
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onApprove(req.id)}
                          className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700"
                        >
                          <Check size={13} />
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRejectPrompt(req.id)}
                          className="flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-rose-700"
                        >
                          <X size={13} />
                          <span>Reject</span>
                        </button>
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                        <Clock size={12} />
                        Awaiting Manager Review
                      </span>
                    )
                  ) : (
                    <span className="text-[11px] text-slate-400">
                      {req.reviewedBy ? `Reviewed by ${req.reviewedBy}` : "Completed"}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {idCardEmployee && (
        <IdCardModal
          employee={idCardEmployee}
          isOpen={!!idCardEmployee}
          onClose={() => setIdCardEmployee(null)}
        />
      )}
    </div>
  );
}
