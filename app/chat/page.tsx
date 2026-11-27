"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { Employee } from "@/types/employee";
import { ChatConversation, ChatMessage, ChatAttachment, ChatReplyPreview } from "@/types/chat";
import { employeeService } from "@/services/employee.service";
import { chatService } from "@/services/chat.service";
import { isSuperAdmin, isTopLevelAuthority } from "@/lib/permissions";
import { ChatSidebar } from "@/components/chat/ChatSidebar";
import { ChatArea } from "@/components/chat/ChatArea";
import { NewChatModal } from "@/components/chat/NewChatModal";
import { NewGroupModal } from "@/components/chat/NewGroupModal";
import { ChatInfoDrawer } from "@/components/chat/ChatInfoDrawer";
import toast from "react-hot-toast";

export default function BranchChatPage() {
  const { user } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<ChatConversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // Modals & Drawers
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const [isNewGroupOpen, setIsNewGroupOpen] = useState(false);
  const [isInfoDrawerOpen, setIsInfoDrawerOpen] = useState(false);

  // Branch Scoping
  const isGlobal = isSuperAdmin(user);
  const userBranchId = user?.branchId || "branch-bgl-01";
  const userBranchName = user?.branchName || "Bangalore Headquarters";
  const [selectedBranchFilter, setSelectedBranchFilter] = useState<string>("all");

  // Load all employees
  useEffect(() => {
    async function loadEmployees() {
      try {
        const res = await employeeService.getEmployees({ limit: 100 });
        setEmployees(res.data);
      } catch (e) {
        console.error("Failed to load employees for chat", e);
      }
    }
    loadEmployees();
  }, []);

  // Compute available branches from employee pool
  const availableBranches = useMemo(() => {
    const set = new Set<string>();
    employees.forEach((e) => {
      if (e.branchName) set.add(e.branchName);
    });
    return Array.from(set);
  }, [employees]);

  // Load conversations
  const loadConversations = useCallback(() => {
    const branchToFilter = isGlobal
      ? selectedBranchFilter === "all"
        ? undefined
        : selectedBranchFilter
      : userBranchId;

    const list = chatService.getConversations(branchToFilter, isGlobal && selectedBranchFilter === "all");
    setConversations(list);

    // Set first conversation as active if none selected
    setActiveConversation((prev) => {
      if (!prev) return list[0] || null;
      const match = list.find((c) => c.id === prev.id);
      return match || list[0] || null;
    });
  }, [isGlobal, userBranchId, selectedBranchFilter]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Load messages whenever active conversation changes
  useEffect(() => {
    if (!activeConversation) {
      setMessages([]);
      return;
    }
    const msgs = chatService.getMessages(activeConversation.id);
    setMessages(msgs);
    chatService.markAsRead(activeConversation.id);
  }, [activeConversation]);

  // Listen for real-time chat updates
  useEffect(() => {
    const handleMessageReceived = (e: any) => {
      const detail = e.detail;
      if (activeConversation && detail?.conversationId === activeConversation.id) {
        setMessages((prev) => [...prev, detail.message]);
      }
      loadConversations();
    };

    const handleConversationsUpdated = () => {
      loadConversations();
    };

    window.addEventListener("hrms_chat_message_received", handleMessageReceived);
    window.addEventListener("hrms_chat_conversations_updated", handleConversationsUpdated);

    return () => {
      window.removeEventListener("hrms_chat_message_received", handleMessageReceived);
      window.removeEventListener("hrms_chat_conversations_updated", handleConversationsUpdated);
    };
  }, [activeConversation, loadConversations]);

  // Handle Send Message (with optional attachments and replyTo)
  const handleSendMessage = (
    content: string,
    attachments?: ChatAttachment[],
    replyTo?: ChatReplyPreview
  ) => {
    if (!activeConversation) return;

    chatService.sendMessage(activeConversation.id, {
      senderId: user?.id || "usr-me",
      senderName: user?.name || "Active User",
      senderAvatar: user?.avatar || "",
      senderRole: user?.role || "employee",
      senderDesignation: user?.designation || "Team Member",
      content,
      attachments,
      replyTo,
      branchId: activeConversation.branchId,
      branchName: activeConversation.branchName,
    });
  };

  // Pin / Unpin message
  const handlePinMessage = (messageId: string, pin: boolean) => {
    if (!activeConversation) return;
    chatService.pinMessage(activeConversation.id, messageId, pin);
    toast.success(pin ? "Message pinned to channel" : "Message unpinned");
  };

  // Star / Unstar message
  const handleStarMessage = (messageId: string, star?: boolean) => {
    if (!activeConversation) return;
    chatService.starMessage(activeConversation.id, messageId, star);
    toast.success("Starred message updated");
  };

  // Delete message for me
  const handleDeleteMessage = (messageId: string) => {
    if (!activeConversation) return;
    chatService.deleteMessageForMe(activeConversation.id, messageId, user?.id || "emp-001");
    toast.success("Message deleted for you");
  };

  // Unsend message for everyone
  const handleUnsendMessage = (messageId: string) => {
    if (!activeConversation) return;
    chatService.unsendMessage(activeConversation.id, messageId);
    toast.success("Message unsent for everyone");
  };

  // React to message with emoji
  const handleReactMessage = (messageId: string, emoji: string) => {
    if (!activeConversation) return;
    chatService.reactToMessage(
      activeConversation.id,
      messageId,
      emoji,
      user?.name || "Active User"
    );
  };

  // Start direct conversation with colleague
  const handleSelectEmployeeForDirectChat = (targetEmployee: Employee) => {
    const conv = chatService.createDirectConversation(
      {
        id: user?.id || "usr-me",
        name: user?.name || "Active User",
        email: user?.email || "user@enterprise.com",
        employeeId: user?.employeeId || "EMP-001",
        avatar: user?.avatar || "",
        role: user?.role || "employee",
        designation: user?.designation || "Team Member",
        branchId: userBranchId,
        branchName: userBranchName,
      } as any,
      targetEmployee
    );

    loadConversations();
    setActiveConversation(conv);
    toast.success(`Direct conversation opened with ${targetEmployee.name}`);
  };

  // Create group conversation
  const handleCreateGroup = (
    name: string,
    description: string,
    selectedEmployees: Employee[]
  ) => {
    const newGroup = chatService.createGroupConversation(
      {
        id: user?.id || "usr-me",
        name: user?.name || "Active User",
        email: user?.email || "user@enterprise.com",
        employeeId: user?.employeeId || "EMP-001",
        avatar: user?.avatar || "",
        role: user?.role || "employee",
        designation: user?.designation || "Team Member",
        branchId: userBranchId,
        branchName: userBranchName,
      },
      {
        name,
        description,
        branchId: userBranchId,
        branchName: userBranchName,
        memberIds: selectedEmployees.map((e) => e.id),
      },
      selectedEmployees
    );

    loadConversations();
    setActiveConversation(newGroup);
    toast.success(`Branch Group "${name}" created successfully!`);
  };

  return (
    <div className="flex h-[calc(100vh-6rem)] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
      {/* Left Sidebar */}
      <div className="w-full sm:w-80 md:w-96 shrink-0 h-full">
        <ChatSidebar
          conversations={conversations}
          activeConversationId={activeConversation?.id || null}
          onSelectConversation={(c) => setActiveConversation(c)}
          branchName={isGlobal && selectedBranchFilter === "all" ? "All Locations" : userBranchName}
          isGlobal={isGlobal}
          onOpenNewChat={() => setIsNewChatOpen(true)}
          onOpenNewGroup={() => setIsNewGroupOpen(true)}
          selectedBranchFilter={selectedBranchFilter}
          onChangeBranchFilter={(b) => setSelectedBranchFilter(b)}
          availableBranches={availableBranches}
        />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 h-full min-w-0">
        <ChatArea
          conversation={activeConversation}
          messages={messages}
          currentUserId={user?.id || "usr-me"}
          currentUserName={user?.name || "Active User"}
          currentUserAvatar={user?.avatar || ""}
          currentUserRole={user?.role || "employee"}
          currentUserDesignation={user?.designation || "Team Member"}
          onSendMessage={handleSendMessage}
          onToggleInfo={() => setIsInfoDrawerOpen((v) => !v)}
          onPinMessage={handlePinMessage}
          onStarMessage={handleStarMessage}
          onDeleteMessage={handleDeleteMessage}
          onUnsendMessage={handleUnsendMessage}
          onReactMessage={handleReactMessage}
        />
      </div>

      {/* Slide-over Info Drawer */}
      <ChatInfoDrawer
        isOpen={isInfoDrawerOpen}
        onClose={() => setIsInfoDrawerOpen(false)}
        conversation={activeConversation}
        messages={messages}
        onStarMessage={handleStarMessage}
        onPinMessage={handlePinMessage}
      />

      {/* Start Direct Chat Modal */}
      <NewChatModal
        isOpen={isNewChatOpen}
        onClose={() => setIsNewChatOpen(false)}
        allEmployees={employees}
        currentUserId={user?.id || "emp-001"}
        branchId={userBranchId}
        branchName={userBranchName}
        isGlobal={isGlobal}
        onSelectEmployee={handleSelectEmployeeForDirectChat}
      />

      {/* Create Branch Group Modal */}
      <NewGroupModal
        isOpen={isNewGroupOpen}
        onClose={() => setIsNewGroupOpen(false)}
        allEmployees={employees}
        currentUserId={user?.id || "emp-001"}
        branchId={userBranchId}
        branchName={userBranchName}
        isGlobal={isGlobal}
        onCreateGroup={handleCreateGroup}
      />
    </div>
  );
}
