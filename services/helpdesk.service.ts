"use client";

import {
  HelpdeskTicket,
  TicketStatus,
  TicketPriority,
  TicketCategory,
  TicketMessage,
  TicketAttachment,
  KnowledgeBaseArticle,
} from "@/types/helpdesk";
import { companyService } from "./company.service";
import { apiClient } from "./api";

class HelpdeskService {
  private _ticketsCache: Record<string, HelpdeskTicket[]> = {};
  private _articlesCache: Record<string, KnowledgeBaseArticle[]> = {};
  private _loadingCompanies: Set<string> = new Set();

  private isBrowser(): boolean {
    return typeof window !== "undefined";
  }

  private getActiveCompanyId(): string {
    if (!this.isBrowser()) return "comp-it-01";
    try {
      const comp = companyService.getCurrentCompanySync();
      return comp?.id || "comp-it-01";
    } catch {
      return "comp-it-01";
    }
  }

  public async fetchHelpdeskData(companyId?: string): Promise<{
    tickets: HelpdeskTicket[];
    articles: KnowledgeBaseArticle[];
  }> {
    const compId = companyId || this.getActiveCompanyId();
    try {
      const res = await apiClient.get(`/features/helpdesk`, {
        params: { companyId: compId },
      });
      const data = res.data?.data || {};
      this._ticketsCache[compId] = data.tickets || [];
      this._articlesCache[compId] = data.articles || [];

      if (this.isBrowser()) {
        window.dispatchEvent(new CustomEvent("hrms_helpdesk_updated", { detail: { companyId: compId } }));
      }
      return {
        tickets: this._ticketsCache[compId],
        articles: this._articlesCache[compId],
      };
    } catch (err) {
      console.error("Failed to fetch helpdesk data from database:", err);
      return {
        tickets: this._ticketsCache[compId] || [],
        articles: this._articlesCache[compId] || [],
      };
    }
  }

  public getTickets(): HelpdeskTicket[] {
    const compId = this.getActiveCompanyId();
    if (!this._ticketsCache[compId] && !this._loadingCompanies.has(compId)) {
      this._loadingCompanies.add(compId);
      this.fetchHelpdeskData(compId).finally(() => {
        this._loadingCompanies.delete(compId);
      });
    }
    return this._ticketsCache[compId] || [];
  }

  public createTicket(ticket: Partial<HelpdeskTicket>): HelpdeskTicket {
    const compId = this.getActiveCompanyId();
    const newNumber = `TKT-${Math.floor(100 + Math.random() * 900)}`;
    const dueHours = ticket.priority === "urgent" ? 12 : ticket.priority === "high" ? 24 : ticket.priority === "medium" ? 48 : 72;
    const deadline = new Date(Date.now() + dueHours * 3600000).toISOString();

    const newTkt: HelpdeskTicket = {
      id: newNumber,
      ticketNumber: newNumber,
      employeeId: ticket.employeeId || "EMP-001",
      employeeName: ticket.isAnonymous ? "Anonymous Employee" : (ticket.employeeName || "Employee"),
      employeeEmail: ticket.isAnonymous ? undefined : (ticket.employeeEmail || "employee@enterprise.com"),
      department: ticket.department || "Operations",
      designation: ticket.designation || "Staff",
      branchName: ticket.branchName || "Main HQ",
      subject: ticket.subject || "Support Request",
      category: ticket.category || "General Grievance",
      priority: ticket.priority || "medium",
      status: "open",
      description: ticket.description || "",
      slaDueHours: dueHours,
      slaDeadline: deadline,
      assignedToAgent: "Unassigned Helpdesk Queue",
      createdAt: new Date().toISOString().split("T")[0],
      isAnonymous: ticket.isAnonymous || false,
      messages: ticket.description
        ? [
            {
              id: `MSG-${Date.now()}`,
              senderId: ticket.employeeId || "EMP-001",
              senderName: ticket.isAnonymous ? "Anonymous Employee" : (ticket.employeeName || "Employee"),
              senderRole: "employee",
              message: ticket.description,
              isInternalNote: false,
              createdAt: new Date().toISOString(),
              attachments: ticket.attachments || [],
            },
          ]
        : [],
      attachments: ticket.attachments || [],
    };

    if (!this._ticketsCache[compId]) this._ticketsCache[compId] = [];
    this._ticketsCache[compId].unshift(newTkt);

    apiClient
      .post(`/features/helpdesk-tickets`, { ...newTkt, companyId: compId })
      .catch((err) => console.error("Error creating helpdesk ticket in database:", err));

    return newTkt;
  }

  public addMessage(
    ticketId: string,
    message: string,
    arg3: any,
    arg4?: any,
    arg5?: any,
    arg6?: any,
    arg7?: any
  ): HelpdeskTicket | null {
    const compId = this.getActiveCompanyId();
    const list = this.getTickets();
    const tkt = list.find((t) => t.id === ticketId);
    if (!tkt) return null;

    let senderId = "agent-01";
    let senderName = "Agent";
    let senderRole: "employee" | "agent" | "system" = "agent";
    let isInternalNote = false;
    let attachments: TicketAttachment[] = [];

    if (typeof arg3 === "boolean") {
      isInternalNote = arg3;
      senderRole = arg4 || "agent";
      senderName = arg5 || "Agent";
      senderId = "agent-01";
      attachments = arg6 || [];
    } else {
      senderId = arg3 || "agent-01";
      senderName = arg4 || "Agent";
      senderRole = arg5 || "agent";
      isInternalNote = Boolean(arg6);
      attachments = arg7 || [];
    }

    const newMsg: TicketMessage = {
      id: `MSG-${Date.now()}`,
      senderId,
      senderName,
      senderRole,
      message,
      isInternalNote,
      createdAt: new Date().toISOString(),
      attachments,
    };

    if (!tkt.messages) tkt.messages = [];
    tkt.messages.push(newMsg);

    apiClient.put(`/features/helpdesk-tickets/${ticketId}`, { messages: tkt.messages }).catch(() => {});
    return tkt;
  }

  public updateStatus(
    ticketId: string,
    status: TicketStatus,
    resolutionNotes?: string,
    agentName?: string
  ): HelpdeskTicket | null {
    const compId = this.getActiveCompanyId();
    const list = this.getTickets();
    const tkt = list.find((t) => t.id === ticketId);
    if (!tkt) return null;

    tkt.status = status;
    if (status === "resolved") {
      tkt.resolvedAt = new Date().toISOString().split("T")[0];
    }
    if (resolutionNotes) tkt.resolutionNotes = resolutionNotes;
    if (agentName) tkt.assignedToAgent = agentName;

    apiClient.put(`/features/helpdesk-tickets/${ticketId}`, { status, resolvedAt: tkt.resolvedAt, resolutionNotes, assignedToAgent: tkt.assignedToAgent }).catch(() => {});
    return tkt;
  }

  public submitCsat(ticketId: string, rating: number, comment?: string): HelpdeskTicket | null {
    const compId = this.getActiveCompanyId();
    const list = this.getTickets();
    const tkt = list.find((t) => t.id === ticketId);
    if (!tkt) return null;

    tkt.csatRating = rating;
    tkt.csatComment = comment;

    apiClient.put(`/features/helpdesk-tickets/${ticketId}`, { csatRating: rating, csatComment: comment }).catch(() => {});
    return tkt;
  }

  public assignTicket(ticketId: string, agentName: string, agentRole?: string): HelpdeskTicket | null {
    const list = this.getTickets();
    const tkt = list.find((t) => t.id === ticketId);
    if (!tkt) return null;
    tkt.assignedToAgent = agentName;
    if (agentRole) tkt.assignedToAgentRole = agentRole;
    if (tkt.status === "open") tkt.status = "in_progress";
    apiClient.put(`/features/helpdesk-tickets/${ticketId}`, { assignedToAgent: agentName, assignedToAgentRole: agentRole, status: tkt.status }).catch(() => {});
    return tkt;
  }

  public reopenTicket(ticketId: string, reason: string): HelpdeskTicket | null {
    const list = this.getTickets();
    const tkt = list.find((t) => t.id === ticketId);
    if (!tkt) return null;
    tkt.status = "open";
    tkt.resolvedAt = undefined;
    if (!tkt.messages) tkt.messages = [];
    tkt.messages.push({
      id: `MSG-${Date.now()}`,
      senderId: "system",
      senderName: "System",
      senderRole: "system",
      message: `Ticket re-opened: ${reason}`,
      isInternalNote: false,
      createdAt: new Date().toISOString(),
    });
    apiClient.put(`/features/helpdesk-tickets/${ticketId}`, { status: "open", resolvedAt: null, messages: tkt.messages }).catch(() => {});
    return tkt;
  }

  public getKnowledgeBase(): KnowledgeBaseArticle[] {
    const compId = this.getActiveCompanyId();
    if (!this._articlesCache[compId] && !this._loadingCompanies.has(compId)) {
      this._loadingCompanies.add(compId);
      this.fetchHelpdeskData(compId).finally(() => {
        this._loadingCompanies.delete(compId);
      });
    }
    return this._articlesCache[compId] || [];
  }

  public incrementHelpful(articleId: string): void {
    const compId = this.getActiveCompanyId();
    const list = this.getKnowledgeBase();
    const art = list.find((a) => a.id === articleId);
    if (art) {
      art.helpfulCount = (art.helpfulCount || 0) + 1;
      apiClient.put(`/features/kb-articles/${articleId}`, { helpfulCount: art.helpfulCount }).catch(() => {});
    }
  }

  public updateTicketStatus(id: string, status: TicketStatus, notes?: string, agent?: string): HelpdeskTicket | null {
    return this.updateStatus(id, status, notes, agent);
  }

  public deleteTicket(id: string): void {
    const compId = this.getActiveCompanyId();
    if (this._ticketsCache[compId]) {
      this._ticketsCache[compId] = this._ticketsCache[compId].filter((t) => t.id !== id);
    }
    apiClient.delete(`/features/helpdesk-tickets/${id}`).catch(() => {});
  }

  public resetToDefault(): void {
    const compId = this.getActiveCompanyId();
    this.fetchHelpdeskData(compId);
  }
}

export const helpdeskService = new HelpdeskService();
