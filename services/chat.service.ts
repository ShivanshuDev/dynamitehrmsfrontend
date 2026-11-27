"use client";

import {
  ChatConversation,
  ChatMessage,
  ChatParticipant,
  NewGroupPayload,
} from "@/types/chat";
import { Employee } from "@/types/employee";
import { companyService } from "./company.service";
import { apiClient } from "./api";

class ChatService {
  private _conversationsCache: Record<string, ChatConversation[]> = {};
  private _messagesCache: Record<string, Record<string, ChatMessage[]>> = {};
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

  /**
   * Fetches chat conversations and messages directly from MongoDB Atlas via backend API.
   */
  public async fetchChatData(companyId?: string): Promise<{
    conversations: ChatConversation[];
    messages: Record<string, ChatMessage[]>;
  }> {
    const compId = companyId || this.getActiveCompanyId();
    try {
      const response = await apiClient.get(`/features/chat`, {
        params: { companyId: compId },
      });
      const data = response.data?.data || { conversations: [], messages: {} };
      this._conversationsCache[compId] = data.conversations || [];
      this._messagesCache[compId] = data.messages || {};

      if (this.isBrowser()) {
        window.dispatchEvent(new CustomEvent("hrms_chat_conversations_updated", { detail: { companyId: compId } }));
      }
      return data;
    } catch (err) {
      console.error("Failed to fetch chat data from database:", err);
      return {
        conversations: this._conversationsCache[compId] || [],
        messages: this._messagesCache[compId] || {},
      };
    }
  }

  /**
   * Synchronous getter that returns memory-cached conversations.
   * If cache is not ready, triggers background fetch from database.
   */
  public getConversations(branchId?: string, isGlobal: boolean = false): ChatConversation[] {
    const compId = this.getActiveCompanyId();
    if (!this._conversationsCache[compId] && !this._loadingCompanies.has(compId)) {
      this._loadingCompanies.add(compId);
      this.fetchChatData(compId).finally(() => {
        this._loadingCompanies.delete(compId);
      });
    }

    const list = this._conversationsCache[compId] || [];
    if (isGlobal || !branchId || branchId === "all") {
      return list;
    }

    return list.filter(
      (c) =>
        !c.branchId ||
        c.branchId === branchId ||
        c.branchId.toLowerCase() === branchId.toLowerCase() ||
        c.branchName?.toLowerCase() === branchId.toLowerCase()
    );
  }

  /**
   * Synchronous getter for messages in a conversation.
   */
  public getMessages(conversationId: string): ChatMessage[] {
    const compId = this.getActiveCompanyId();
    if (!this._messagesCache[compId] && !this._loadingCompanies.has(compId)) {
      this._loadingCompanies.add(compId);
      this.fetchChatData(compId).finally(() => {
        this._loadingCompanies.delete(compId);
      });
    }

    const dict = this._messagesCache[compId] || {};
    return dict[conversationId] || [];
  }

  /**
   * Send a new message, persist to MongoDB Atlas, and update reactive state.
   */
  public sendMessage(
    conversationId: string,
    message: Omit<ChatMessage, "id" | "timestamp" | "conversationId"> & {
      timestamp?: string;
      conversationId?: string;
    }
  ): ChatMessage {
    const compId = this.getActiveCompanyId();
    const now = new Date();
    const timeFormatted = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const newMsg: ChatMessage = {
      ...message,
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      conversationId,
      timestamp: message.timestamp || timeFormatted,
      isRead: false,
    };

    if (!this._messagesCache[compId]) this._messagesCache[compId] = {};
    if (!this._messagesCache[compId][conversationId]) this._messagesCache[compId][conversationId] = [];
    this._messagesCache[compId][conversationId].push(newMsg);

    // Update conversation lastMessage
    if (this._conversationsCache[compId]) {
      this._conversationsCache[compId] = this._conversationsCache[compId].map((c) =>
        c.id === conversationId ? { ...c, lastMessage: newMsg } : c
      );
    }

    // Persist to MongoDB Atlas via backend API
    apiClient
      .post(`/features/chat-messages`, {
        ...newMsg,
        companyId: compId,
      })
      .catch((err) => console.error("Error saving message to database:", err));

    if (this.isBrowser()) {
      window.dispatchEvent(
        new CustomEvent("hrms_chat_message_received", {
          detail: { conversationId, message: newMsg },
        })
      );
    }

    return newMsg;
  }

  public pinMessage(conversationId: string, messageId: string, pin: boolean) {
    const compId = this.getActiveCompanyId();
    const msgs = this.getMessages(conversationId);
    if (this._messagesCache[compId]?.[conversationId]) {
      this._messagesCache[compId][conversationId] = msgs.map((m) =>
        m.id === messageId ? { ...m, isPinned: pin } : m
      );
    }
    if (this._conversationsCache[compId]) {
      this._conversationsCache[compId] = this._conversationsCache[compId].map((c) =>
        c.id === conversationId ? { ...c, pinnedMessageId: pin ? messageId : undefined } : c
      );
    }
    apiClient
      .put(`/features/chat-messages/${messageId}`, { isPinned: pin })
      .catch(() => {});
  }

  public starMessage(conversationId: string, messageId: string, star?: boolean) {
    const compId = this.getActiveCompanyId();
    const msgs = this.getMessages(conversationId);
    if (this._messagesCache[compId]?.[conversationId]) {
      this._messagesCache[compId][conversationId] = msgs.map((m) => {
        if (m.id === messageId) {
          return { ...m, isStarred: star !== undefined ? star : !m.isStarred };
        }
        return m;
      });
    }
  }

  public deleteMessageForMe(conversationId: string, messageId: string, userId: string) {
    const compId = this.getActiveCompanyId();
    const msgs = this.getMessages(conversationId);
    if (this._messagesCache[compId]?.[conversationId]) {
      this._messagesCache[compId][conversationId] = msgs.map((m) => {
        if (m.id === messageId) {
          const deletedFor = m.deletedFor || m.deletedForUserIds || [];
          return {
            ...m,
            deletedFor: deletedFor.includes(userId) ? deletedFor : [...deletedFor, userId],
            deletedForUserIds: deletedFor.includes(userId) ? deletedFor : [...deletedFor, userId],
          };
        }
        return m;
      });
    }
  }

  public unsendMessage(conversationId: string, messageId: string) {
    const compId = this.getActiveCompanyId();
    const msgs = this.getMessages(conversationId);
    if (this._messagesCache[compId]?.[conversationId]) {
      this._messagesCache[compId][conversationId] = msgs.filter((m) => m.id !== messageId);
    }
    apiClient.delete(`/features/chat-messages/${messageId}`).catch(() => {});
  }

  public reactToMessage(
    conversationId: string,
    messageId: string,
    emoji: string,
    arg4: string,
    arg5?: string
  ) {
    const userId = arg5 ? arg4 : arg4;
    const userName = arg5 || arg4;
    const compId = this.getActiveCompanyId();
    const msgs = this.getMessages(conversationId);
    if (this._messagesCache[compId]?.[conversationId]) {
      this._messagesCache[compId][conversationId] = msgs.map((m) => {
        if (m.id !== messageId) return m;
        const currentReactions: Record<string, string[]> = { ...(m.reactions || {}) };
        const users = currentReactions[emoji] || [];
        const hasReacted = users.includes(userName) || users.includes(userId);
        if (hasReacted) {
          const nextUsers = users.filter((u) => u !== userName && u !== userId);
          if (nextUsers.length === 0) {
            delete currentReactions[emoji];
          } else {
            currentReactions[emoji] = nextUsers;
          }
        } else {
          currentReactions[emoji] = [...users, userName];
        }
        return { ...m, reactions: currentReactions };
      });
    }
  }

  public createDirectConversation(
    arg1: any,
    arg2: any
  ): ChatConversation {
    const userA = arg1;
    const userB = arg2;
    const compId = this.getActiveCompanyId();
    const convs = this.getConversations(undefined, true);
    const existing = convs.find(
      (c) =>
        c.type === "direct" &&
        c.participants.some((p) => p.id === userA.id) &&
        c.participants.some((p) => p.id === userB.id)
    );
    if (existing) return existing;

    const newConv: ChatConversation = {
      id: `conv-dm-${Date.now()}`,
      type: "direct",
      name: userB.name || userA.name,
      avatar: userB.avatar || userA.avatar,
      description: `Direct conversation between ${userA.name} and ${userB.name}`,
      branchId: userB.branchId || userA.branchId || "branch-01",
      branchName: userB.branchName || userA.branchName || "Main HQ",
      createdBy: userA.id,
      createdAt: new Date().toISOString(),
      unreadCount: 0,
      participants: [
        {
          id: userA.id,
          employeeId: userA.employeeId || userA.id,
          name: userA.name,
          email: userA.email,
          avatar: userA.avatar || "",
          role: userA.role as any,
          designation: userA.designation || "Team Member",
          branchId: userA.branchId || "branch-01",
          branchName: userA.branchName || "Main HQ",
          isOnline: true,
        },
        {
          id: userB.id,
          employeeId: userB.employeeId || userB.id,
          name: userB.name,
          email: userB.email,
          avatar: userB.avatar || "",
          role: (userB as any).role || "employee",
          designation: userB.designation || "Team Member",
          branchId: userB.branchId || "branch-01",
          branchName: userB.branchName || "Main HQ",
          isOnline: false,
        },
      ],
    };

    if (!this._conversationsCache[compId]) this._conversationsCache[compId] = [];
    this._conversationsCache[compId].unshift(newConv);

    apiClient.post(`/features/chat-conversations`, { ...newConv, companyId: compId }).catch(() => {});
    return newConv;
  }

  public createGroupConversation(
    arg1: any,
    arg2?: any,
    arg3?: any
  ): ChatConversation {
    const compId = this.getActiveCompanyId();
    let payload: NewGroupPayload;
    if (arg2) {
      // Called with (currentUser, payload, selectedEmployees)
      payload = {
        ...arg2,
        createdBy: arg1?.id || "usr-current",
        participants: arg3
          ? [
              arg1,
              ...arg3.map((e: any) => ({
                id: e.id,
                employeeId: e.employeeId || e.id,
                name: e.name,
                email: e.email,
                avatar: e.avatar,
                role: e.role,
                designation: e.designation,
                branchId: e.branchId,
                branchName: e.branchName,
              })),
            ]
          : [],
      };
    } else {
      payload = arg1;
    }

    const newConv: ChatConversation = {
      id: `conv-grp-${Date.now()}`,
      type: "group",
      name: payload.name,
      avatar: "",
      description: payload.description,
      branchId: payload.branchId,
      branchName: payload.branchName,
      createdBy: payload.createdBy || "usr-current",
      createdAt: new Date().toISOString(),
      unreadCount: 0,
      participants: payload.participants || [],
    };

    if (!this._conversationsCache[compId]) this._conversationsCache[compId] = [];
    this._conversationsCache[compId].unshift(newConv);

    apiClient.post(`/features/chat-conversations`, { ...newConv, companyId: compId }).catch(() => {});
    return newConv;
  }

  public searchBranchColleagues(
    arg1: any,
    arg2?: any,
    arg3?: any,
    arg4?: any,
    arg5?: any
  ): Employee[] {
    let allEmployees: Employee[] = [];
    let branchId: string | undefined;
    let isGlobal = false;
    let query = "";
    let currentUserId: string | undefined;

    if (Array.isArray(arg1)) {
      // Called as: (allEmployees, branchId, isGlobal, search, currentUserId)
      allEmployees = arg1;
      branchId = arg2;
      isGlobal = Boolean(arg3);
      query = (arg4 || "").toLowerCase().trim();
      currentUserId = arg5;
    } else {
      // Called as: (query, branchId, allEmployees)
      query = (arg1 || "").toLowerCase().trim();
      branchId = arg2;
      allEmployees = arg3 || [];
    }

    return allEmployees.filter((e) => {
      if (currentUserId && e.id === currentUserId) return false;
      const matchBranch = isGlobal || !branchId || branchId === "all" || e.branchId === branchId;
      const matchQuery =
        !query ||
        e.name.toLowerCase().includes(query) ||
        (e.designation && e.designation.toLowerCase().includes(query)) ||
        (e.email && e.email.toLowerCase().includes(query));
      return matchBranch && matchQuery;
    });
  }

  public markAsRead(conversationId: string) {
    const compId = this.getActiveCompanyId();
    if (this._conversationsCache[compId]) {
      this._conversationsCache[compId] = this._conversationsCache[compId].map((c) =>
        c.id === conversationId ? { ...c, unreadCount: 0 } : c
      );
    }
  }

  public resetDemoData() {
    const compId = this.getActiveCompanyId();
    delete this._conversationsCache[compId];
    delete this._messagesCache[compId];
    this.fetchChatData(compId);
  }
}

export const chatService = new ChatService();
