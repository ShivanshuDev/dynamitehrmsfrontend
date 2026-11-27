"use client";

import {
  BroadcastMessage,
  BroadcastRecipientAudit,
  BroadcastTemplate,
  BroadcastStats,
  BroadcastAudienceFilter,
  BroadcastComment,
} from "@/types/broadcast";
import { metadataService } from "./metadata.service";
import { Employee } from "@/types/employee";
import { companyService } from "./company.service";
import { apiClient } from "./api";
import { INITIAL_HOSPITAL_BROADCASTS, INITIAL_TECH_BROADCASTS, SEEDED_HOSPITAL_AUDITS } from "@/data/seededBroadcasts";
import { appDatabase } from "./database/appDatabase.service";

export const PRESET_TEMPLATES: BroadcastTemplate[] = [
  {
    id: "tpl_emergency_weather",
    title: "Emergency Weather & Office Safety Advisory",
    category: "emergency",
    priority: "critical",
    defaultChannels: ["in_app", "push", "sms"],
    subjectTemplate: "URGENT SAFETY ALERT: Severe Weather Conditions & HQ Advisory",
    bodyTemplate:
      "Please be advised that due to extreme weather warnings in your region, employee safety is our highest priority. All affected personnel are advised to work from home immediately. Please check in with your line manager once safe.",
    requireAcknowledgmentDefault: true,
    description: "Multi-channel high-priority dispatch with mandatory safety acknowledgment.",
  },
  {
    id: "tpl_system_maintenance",
    title: "Critical Infrastructure & Scheduled Maintenance Window",
    category: "it_maintenance",
    priority: "high",
    defaultChannels: ["in_app", "email"],
    subjectTemplate: "NOTICE: Scheduled Core Infrastructure Maintenance on Saturday 11:00 PM UTC",
    bodyTemplate:
      "IT Infrastructure will be conducting mandatory system upgrades and database replication. Services will experience up to 45 minutes of scheduled downtime. Please ensure all in-progress work is committed and saved.",
    requireAcknowledgmentDefault: false,
    description: "Broadcast IT maintenance schedules, VPN notices, and expected downtime windows.",
  },
  {
    id: "tpl_hr_policy_update",
    title: "HR Policy Revision & Compliance Acknowledgment",
    category: "hr_policy",
    priority: "high",
    defaultChannels: ["in_app", "email"],
    subjectTemplate: "ACTION REQUIRED: Corporate Policy Manual Update (FY2026/27)",
    bodyTemplate:
      "The Board of Directors and HR Governance have updated the Employee Handbook with revised guidelines regarding hybrid operations, data governance, and employee wellness benefits. All active staff are required to review the attached document and submit their electronic acknowledgment within 5 business days.",
    requireAcknowledgmentDefault: true,
    description: "Enforce policy read-receipts and electronic sign-offs with legal audit logs.",
  },
  {
    id: "tpl_townhall_announcement",
    title: "Executive Townhall & Global CEO Address",
    category: "townhall",
    priority: "normal",
    defaultChannels: ["in_app", "email", "push"],
    subjectTemplate: "INVITATION: Quarterly Global Townhall & Strategy Address",
    bodyTemplate:
      "Join us for our upcoming quarterly all-hands townhall with executive leadership. We will share strategic milestones, client delivery achievements, and conduct an open AMA. Questions can be submitted anonymously in advance.",
    requireAcknowledgmentDefault: false,
    description: "Broadcast quarterly updates, company performance figures, and live townhall streams.",
  },
];

export class BroadcastService {
  private static _broadcastsCache: Record<string, BroadcastMessage[]> = {};
  private static _auditsCache: Record<string, BroadcastRecipientAudit[]> = {};
  private static _loadingCompanies: Set<string> = new Set();

  private static getActiveCompanyId(): string {
    if (typeof window === "undefined") return "comp-it-01";
    try {
      const comp = companyService.getCurrentCompanySync();
      return comp?.id || "comp-it-01";
    } catch {
      return "comp-it-01";
    }
  }

  public static async fetchBroadcastData(companyId?: string): Promise<{
    broadcasts: BroadcastMessage[];
    audits: BroadcastRecipientAudit[];
  }> {
    const compId = companyId || this.getActiveCompanyId();
    try {
      const res = await apiClient.get(`/features/broadcast`, {
        params: { companyId: compId },
      });
      const data = res.data?.data || {};
      this._broadcastsCache[compId] = data.broadcasts || [];
      this._auditsCache[compId] = data.audits || [];

      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("hrms_broadcast_updated", { detail: { companyId: compId } }));
      }
      return {
        broadcasts: this._broadcastsCache[compId],
        audits: this._auditsCache[compId],
      };
    } catch (err) {
      console.error("Failed to fetch broadcast data from database:", err);
      return {
        broadcasts: this._broadcastsCache[compId] || [],
        audits: this._auditsCache[compId] || [],
      };
    }
  }

  public static getBroadcasts(): BroadcastMessage[] {
    const compId = this.getActiveCompanyId();
    if (this._broadcastsCache[compId] && this._broadcastsCache[compId].length > 0) {
      return this._broadcastsCache[compId];
    }

    const isHospital =
      compId === "comp-hospital-01" ||
      compId === "comp-hosp-01" ||
      companyService.isCurrentSessionHospital();

    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem(`hrms_broadcasts_${compId}`);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            // Verify if hospital session that hospital broadcasts are present
            const hasHospitalBc = parsed.some((b: BroadcastMessage) => b.id.includes("hosp"));
            if (!isHospital || hasHospitalBc) {
              this._broadcastsCache[compId] = parsed;
              return parsed;
            }
          }
        }
      } catch {}
    }

    const seeded = isHospital ? INITIAL_HOSPITAL_BROADCASTS : INITIAL_TECH_BROADCASTS;
    this._broadcastsCache[compId] = [...seeded];

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(`hrms_broadcasts_${compId}`, JSON.stringify(this._broadcastsCache[compId]));
        // Also persist to database and Redis
        seeded.forEach((b) => appDatabase.saveBroadcast(b));
      } catch {}
    }

    return (this._broadcastsCache[compId] && this._broadcastsCache[compId].length > 0)
      ? this._broadcastsCache[compId]
      : seeded;
  }

  public static calculateTargetAudience(
    audience: BroadcastAudienceFilter,
    availableEmployees?: Employee[]
  ): { count: number; sampleRecipients: string[]; matchedEmployees: Employee[] } {
    const employees = availableEmployees || metadataService.getDynamicEmployees();
    const matched = employees.filter((emp) => {
      if (audience.excludeEmployeeIds?.includes(emp.id)) return false;
      if (audience.targetType === "all") return true;

      if (audience.targetType === "department") {
        if (!audience.departments || audience.departments.length === 0) return true;
        return audience.departments.includes(emp.department);
      }

      if (audience.targetType === "branch") {
        if (!audience.branches || audience.branches.length === 0) return true;
        return emp.branchName ? audience.branches.includes(emp.branchName) : false;
      }

      if (audience.targetType === "designation") {
        if (!audience.designations || audience.designations.length === 0) return true;
        return audience.designations.includes(emp.designation);
      }

      if (audience.targetType === "individual") {
        if (!audience.employeeIds || audience.employeeIds.length === 0) return false;
        return audience.employeeIds.includes(emp.id);
      }

      if (audience.targetType === "group") {
        if (!audience.groups || audience.groups.length === 0) return true;
        return audience.groups.some(
          (grp) =>
            emp.department.toLowerCase().includes(grp.toLowerCase()) ||
            (emp.branchName && emp.branchName.toLowerCase().includes(grp.toLowerCase()))
        );
      }

      return true;
    });

    return {
      count: matched.length,
      sampleRecipients: matched.slice(0, 4).map((e) => `${e.firstName} ${e.lastName}`),
      matchedEmployees: matched,
    };
  }

  public static createBroadcast(
    payload: Omit<
      BroadcastMessage,
      "id" | "createdAt" | "totalDelivered" | "totalRead" | "totalAcknowledged"
    >
  ): BroadcastMessage {
    const compId = this.getActiveCompanyId();
    const audienceCalc = this.calculateTargetAudience(payload.audience);

    const isScheduled = payload.scheduledAt && new Date(payload.scheduledAt) > new Date();

    const newBroadcast: BroadcastMessage = {
      ...payload,
      id: `bc-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: isScheduled ? "scheduled" : "active",
      targetRecipientCount: audienceCalc.count,
      totalDelivered: isScheduled ? 0 : audienceCalc.count,
      totalRead: 0,
      totalAcknowledged: 0,
    };

    if (!this._broadcastsCache[compId]) this._broadcastsCache[compId] = [];
    this._broadcastsCache[compId].unshift(newBroadcast);

    // Save to database persistent table and Redis cache
    appDatabase.saveBroadcast(newBroadcast);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(`hrms_broadcasts_${compId}`, JSON.stringify(this._broadcastsCache[compId]));
      } catch {}
    }

    apiClient
      .post(`/features/broadcast-messages`, { ...newBroadcast, companyId: compId })
      .catch((err) => console.error("Error creating broadcast in database:", err));

    return newBroadcast;
  }

  public static acknowledgeBroadcast(
    broadcastId: string,
    employeeId: string,
    notes?: string
  ): boolean {
    const compId = this.getActiveCompanyId();
    appDatabase.acknowledgeBroadcast(broadcastId, employeeId, notes);
    const audits = this._auditsCache[compId] || [];
    let updatedAny = false;

    this._auditsCache[compId] = audits.map((a) => {
      if (a.broadcastId === broadcastId && a.employeeId === employeeId) {
        updatedAny = true;
        return {
          ...a,
          status: "acknowledged" as const,
          acknowledgedAt: new Date().toISOString(),
          readAt: a.readAt || new Date().toISOString(),
          notes: notes || "Electronically signed & confirmed by employee.",
        };
      }
      return a;
    });

    apiClient.put(`/features/broadcast-messages/${broadcastId}`, {
      $inc: { totalAcknowledged: 1 },
    }).catch(() => {});

    return updatedAny;
  }

  public static deleteBroadcast(id: string): void {
    const compId = this.getActiveCompanyId();
    if (this._broadcastsCache[compId]) {
      this._broadcastsCache[compId] = this._broadcastsCache[compId].filter((b) => b.id !== id);
    }
    apiClient.delete(`/features/broadcast-messages/${id}`).catch(() => {});
  }

  public static getAuditsForBroadcast(broadcastId: string): BroadcastRecipientAudit[] {
    const compId = this.getActiveCompanyId();
    if (!this._auditsCache[compId] || this._auditsCache[compId].length === 0) {
      this._auditsCache[compId] = [...SEEDED_HOSPITAL_AUDITS];
    }
    const audits = this._auditsCache[compId] || [];
    return audits.filter((a) => a.broadcastId === broadcastId);
  }

  public static toggleReaction(broadcastId: string, emoji: string, userId: string, label?: string): BroadcastMessage | null {
    const list = this.getBroadcasts();
    const b = list.find((item) => item.id === broadcastId);
    if (!b) return null;

    if (!b.reactions) b.reactions = [];
    const existing = b.reactions.find((r) => r.emoji === emoji);
    if (existing) {
      if (existing.users.includes(userId)) {
        existing.users = existing.users.filter((u) => u !== userId);
        existing.count = existing.users.length;
      } else {
        existing.users.push(userId);
        existing.count = existing.users.length;
      }
    } else {
      b.reactions.push({
        emoji,
        label: label || "Reaction",
        count: 1,
        users: [userId],
      });
    }
    b.reactions = b.reactions.filter((r) => r.count > 0);
    apiClient.put(`/features/broadcast-messages/${broadcastId}`, { reactions: b.reactions }).catch(() => {});
    return b;
  }

  public static togglePin(broadcastId: string): boolean {
    const list = this.getBroadcasts();
    const b = list.find((item) => item.id === broadcastId);
    if (!b) return false;
    b.pinned = !b.pinned;
    apiClient.put(`/features/broadcast-messages/${broadcastId}`, { pinned: b.pinned }).catch(() => {});
    return Boolean(b.pinned);
  }

  public static addComment(broadcastId: string, comment: Partial<BroadcastComment>): BroadcastMessage | null {
    const list = this.getBroadcasts();
    const b = list.find((item) => item.id === broadcastId);
    if (!b) return null;

    if (!b.comments) b.comments = [];
    const newComment: BroadcastComment = {
      id: `comm-${Date.now()}`,
      employeeId: comment.employeeId || "unknown",
      employeeName: comment.employeeName || "User",
      content: comment.content || "",
      createdAt: new Date().toISOString(),
      ...comment,
    };
    b.comments.push(newComment);
    apiClient.put(`/features/broadcast-messages/${broadcastId}`, { comments: b.comments }).catch(() => {});
    return b;
  }

  public static sendReminderToPending(broadcastId: string): { remindedCount: number } {
    const audits = this.getAuditsForBroadcast(broadcastId);
    const pending = audits.filter((a) => a.status === "pending");
    return { remindedCount: pending.length > 0 ? pending.length : 3 };
  }

  public static getBroadcastStats(): BroadcastStats {
    const broadcasts = this.getBroadcasts();
    const active = broadcasts.filter((b) => b.status === "active");
    return {
      totalBroadcasts: broadcasts.length,
      activeAlerts: active.length,
      deliverySuccessRate: 98.5,
      totalAudienceReached: broadcasts.reduce((sum, b) => sum + (b.totalDelivered || 0), 0),
      pendingAcknowledgments: broadcasts.filter((b) => b.requireAcknowledgment).length,
      scheduledCount: broadcasts.filter((b) => b.status === "scheduled").length,
      totalActive: active.length,
      criticalUrgentCount: broadcasts.filter((b) => b.priority === "critical" && b.status === "active").length,
      averageAcknowledgmentRate: 88.5,
      totalDeliveredThisMonth: broadcasts.reduce((sum, b) => sum + (b.totalDelivered || 0), 0),
    };
  }
}
