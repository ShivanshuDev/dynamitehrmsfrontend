"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  CheckCircle2,
  AlertTriangle,
  Upload,
  Calendar,
  Clock,
  User,
  ShieldCheck,
  Target,
  FileText,
} from "lucide-react";
import {
  Task,
  TaskPriority,
  TaskSeverity,
  TaskStatus,
  TaskRoleSpecialization,
  TaskAttachment,
} from "@/types/task";
import { employeeService } from "@/services/employee.service";
import { taskService } from "@/services/task.service";
import { Employee } from "@/types/employee";
import { companyService } from "@/services/company.service";
import { useAuth } from "@/providers/AuthProvider";
import toast from "react-hot-toast";

interface TaskModalProps {
  isOpen: boolean;
  parentTask?: Task | null;
  onClose: () => void;
  onTaskCreated: () => void;
}

export function TaskModal({ isOpen, parentTask, onClose, onTaskCreated }: TaskModalProps) {
  const { user } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [severity, setSeverity] = useState<TaskSeverity>("moderate");
  const [roleSpecialization, setRoleSpecialization] = useState<TaskRoleSpecialization>("developer");
  const [assigneeId, setAssigneeId] = useState<string>("");
  const [reviewerId, setReviewerId] = useState<string>("");
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
  );
  const [estimatedHours, setEstimatedHours] = useState<number>(16);
  const [attachments, setAttachments] = useState<TaskAttachment[]>([]);
  const [uploadFileName, setUploadFileName] = useState("");
  const [leaveWarning, setLeaveWarning] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    employeeService.getEmployees({ limit: 200, companyId: user?.companyId }).then((res) => {
      setEmployees(res.data || []);
    });
  }, [isOpen, user?.companyId]);

  // Check leave conflict when assignee or dates change
  useEffect(() => {
    if (!assigneeId || !startDate || !dueDate) {
      setLeaveWarning(null);
      return;
    }
    taskService.checkLeaveConflict(assigneeId, startDate, dueDate).then((res) => {
      if (res.hasConflict) {
        setLeaveWarning(res.note || "Selected assignee is on leave during this period.");
      } else {
        setLeaveWarning(null);
      }
    });
  }, [assigneeId, startDate, dueDate]);

  if (!isOpen) return null;

  const handleSimulateUpload = () => {
    if (!uploadFileName.trim()) return;
    const newAtt: TaskAttachment = {
      id: `att-${Date.now()}`,
      name: uploadFileName.trim(),
      size: `${(Math.random() * 2 + 0.5).toFixed(1)} MB`,
      type: uploadFileName.endsWith(".pdf") ? "application/pdf" : "application/octet-stream",
      uploadedAt: new Date().toISOString(),
      uploadedBy: user?.name || "System",
    };
    setAttachments([...attachments, newAtt]);
    setUploadFileName("");
    toast.success(`Attached ${newAtt.name}`);
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments(attachments.filter((a) => a.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Please enter a task title.");
      return;
    }

    setSubmitting(true);
    try {
      const selectedAssignee = employees.find((emp) => emp.id === assigneeId);
      const selectedReviewer = employees.find((emp) => emp.id === reviewerId);

      const baseTaskData = {
        title: title.trim(),
        description: description.trim(),
        priority,
        severity,
        status: (assigneeId ? "todo" : "backlog") as TaskStatus,
        roleSpecialization,
        createdById: user?.employeeId || user?.id || "EMP-001",
        createdByName: user?.name || "Team Member",
        createdByRole: user?.designation || user?.role || "Team Lead",
        assigneeId: selectedAssignee ? selectedAssignee.id : null,
        assigneeName: selectedAssignee ? selectedAssignee.name : null,
        assigneeAvatar: selectedAssignee?.avatar,
        assigneeRole: selectedAssignee?.designation,
        reviewerId: selectedReviewer ? selectedReviewer.id : null,
        reviewerName: selectedReviewer ? selectedReviewer.name : null,
        startDate,
        dueDate,
        estimatedHours: Number(estimatedHours) || 0,
        actualHours: 0,
        progressPercent: 0,
        attachments,
        comments: [],
        timeLogs: [],
        isLeaveConflict: Boolean(leaveWarning),
        leaveConflictNote: leaveWarning || undefined,
        companyId: user?.companyId || companyService.getCurrentCompanySync().id,
      };

      if (parentTask) {
        // Add subtask
        await taskService.addSubtask(parentTask.id, {
          ...baseTaskData,
          parentId: parentTask.id,
        }, baseTaskData.companyId);
        toast.success(`Sub-task added under ${parentTask.code}!`);
      } else {
        // Root task
        const isHosp = baseTaskData.companyId === "comp-hospital-01";
        const codeNum = Math.floor(Math.random() * 800 + 100);
        const rootTask: Task = {
          ...baseTaskData,
          id: `tsk-root-${Date.now()}`,
          code: isHosp ? `HOSP-TSK-${codeNum}` : `TSK-${codeNum}`,
          parentId: null,
          depth: 0,
          subtasks: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        await taskService.saveTask(rootTask, baseTaskData.companyId);
        toast.success(`Enterprise task ${rootTask.code} created!`);
      }

      onTaskCreated();
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to create task.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {parentTask ? `Create Sub-Task under ${parentTask.code}` : "Create Root Task / Epic"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {parentTask
                ? `Parent: ${parentTask.title}`
                : "Orchestrate work across developers, testers, devops, and interns"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 max-h-[75vh] overflow-y-auto space-y-4">
          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Task Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Implement WebSocket cluster event partitioner"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Technical Description & Acceptance Criteria
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed spec, test cases, and delivery scope..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {/* Grid: Priority, Severity, Role Specialization */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Severity
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as TaskSeverity)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="blocker">Blocker (P0)</option>
                <option value="critical">Critical (P1)</option>
                <option value="major">Major (P2)</option>
                <option value="moderate">Moderate (P3)</option>
                <option value="minor">Minor (P4)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Role Squad
              </label>
              <select
                value={roleSpecialization}
                onChange={(e) => setRoleSpecialization(e.target.value as TaskRoleSpecialization)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="developer">Developer</option>
                <option value="tester">QA / Tester</option>
                <option value="devops_cicd">DevOps / CI-CD</option>
                <option value="product_design">Product & Design</option>
                <option value="intern">Intern / Trainee</option>
                <option value="security">Security & Risk</option>
                <option value="doctor">Doctor / Consultant</option>
                <option value="nurse">Nursing Specialist</option>
                <option value="paramedical">Paramedical / Tech</option>
                <option value="operations">Hospital Operations</option>
                <option value="general">General Operations</option>
              </select>
            </div>
          </div>

          {/* Grid: Assignee & Reviewer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Delegate Assignee
              </label>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="">Leave Unassigned (Open Pool Claim)</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.designation})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                QA Reviewer / Sign-off
              </label>
              <select
                value={reviewerId}
                onChange={(e) => setReviewerId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="">Designate QA Approver</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.designation})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Biometric Leave Conflict Warning */}
          {leaveWarning && (
            <div className="flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
              <AlertTriangle size={16} className="shrink-0 text-amber-600" />
              <span>{leaveWarning}</span>
            </div>
          )}

          {/* Grid: Dates & Estimated Hours */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Estimated Hours
              </label>
              <input
                type="number"
                min="1"
                max="500"
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          {/* Attachment Upload Simulator */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Document Upload & Spec Attachments
            </label>
            <div className="mt-1 flex items-center gap-2">
              <input
                type="text"
                value={uploadFileName}
                onChange={(e) => setUploadFileName(e.target.value)}
                placeholder="e.g. system-architecture-v2.pdf"
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="button"
                onClick={handleSimulateUpload}
                className="flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
              >
                <Upload size={13} />
                <span>Attach</span>
              </button>
            </div>

            {attachments.length > 0 && (
              <div className="mt-2 space-y-1.5">
                {attachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs dark:bg-slate-800/50"
                  >
                    <div className="flex items-center gap-2">
                      <FileText size={13} className="text-indigo-500" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {att.name}
                      </span>
                      <span className="text-[10px] text-slate-400">({att.size})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveAttachment(att.id)}
                      className="text-rose-500 hover:text-rose-700 cursor-pointer"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-500 transition active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? "Saving..." : parentTask ? "Create Sub-Task" : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
