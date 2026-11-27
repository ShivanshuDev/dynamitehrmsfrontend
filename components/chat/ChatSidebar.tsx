"use client";

import React, { useState } from "react";
import {
  Search,
  MessageSquare,
  Users,
  Plus,
  MapPin,
  ChevronDown,
  Building2,
  Sparkles,
} from "lucide-react";
import { ChatConversation } from "@/types/chat";
import { UserAvatar } from "@/components/common/UserAvatar";

interface ChatSidebarProps {
  conversations: ChatConversation[];
  activeConversationId: string | null;
  onSelectConversation: (conv: ChatConversation) => void;
  branchName: string;
  isGlobal?: boolean;
  onOpenNewChat: () => void;
  onOpenNewGroup: () => void;
  selectedBranchFilter: string;
  onChangeBranchFilter?: (branch: string) => void;
  availableBranches?: string[];
}

export function ChatSidebar({
  conversations,
  activeConversationId,
  onSelectConversation,
  branchName,
  isGlobal = false,
  onOpenNewChat,
  onOpenNewGroup,
  selectedBranchFilter,
  onChangeBranchFilter,
  availableBranches = [],
}: ChatSidebarProps) {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"all" | "direct" | "group">("all");

  const filteredConversations = conversations.filter((c) => {
    // Type filter
    if (filterType !== "all" && c.type !== filterType) return false;

    // Search query
    if (search.trim()) {
      const q = search.toLowerCase();
      const nameMatch = c.name.toLowerCase().includes(q);
      const descMatch = (c.description || "").toLowerCase().includes(q);
      const msgMatch = (c.lastMessage?.content || "").toLowerCase().includes(q);
      const memberMatch = c.participants.some(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.employeeId.toLowerCase().includes(q) ||
          p.email.toLowerCase().includes(q)
      );
      if (!nameMatch && !descMatch && !msgMatch && !memberMatch) return false;
    }

    return true;
  });

  return (
    <div className="flex h-full flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      {/* Branch Header Banner */}
      <div className="border-b border-slate-100 p-4 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
              <MapPin size={16} />
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Location Channel Scope
              </span>
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[160px]">
                {branchName}
              </p>
            </div>
          </div>

          {/* Super Admin Branch Switcher if applicable */}
          {isGlobal && availableBranches.length > 0 && onChangeBranchFilter && (
            <select
              value={selectedBranchFilter}
              onChange={(e) => onChangeBranchFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="all">🌐 All Locations</option>
              {availableBranches.map((b) => (
                <option key={b} value={b}>
                  🏢 {b}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenNewChat}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-700 transition"
          >
            <MessageSquare size={13} />
            <span>New Chat</span>
          </button>
          <button
            type="button"
            onClick={onOpenNewGroup}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition"
          >
            <Users size={13} />
            <span>New Group</span>
          </button>
        </div>
      </div>

      {/* Search Input */}
      <div className="p-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/20">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search messages or colleagues..."
            className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white placeholder:text-slate-400 shadow-2xs"
          />
        </div>

        {/* Filter Type Pills */}
        <div className="mt-2.5 flex items-center gap-1 text-[11px]">
          <button
            type="button"
            onClick={() => setFilterType("all")}
            className={`rounded-lg px-2.5 py-1 font-semibold transition ${
              filterType === "all"
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            }`}
          >
            All ({conversations.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterType("direct")}
            className={`rounded-lg px-2.5 py-1 font-semibold transition ${
              filterType === "direct"
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            }`}
          >
            Direct ({conversations.filter((c) => c.type === "direct").length})
          </button>
          <button
            type="button"
            onClick={() => setFilterType("group")}
            className={`rounded-lg px-2.5 py-1 font-semibold transition ${
              filterType === "group"
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            }`}
          >
            Groups ({conversations.filter((c) => c.type === "group").length})
          </button>
        </div>
      </div>

      {/* Conversations Stream */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60 p-2 space-y-1">
        {filteredConversations.length === 0 ? (
          <div className="p-8 text-center text-slate-400">
            <MessageSquare size={28} className="mx-auto mb-2 text-slate-300 dark:text-slate-600" />
            <p className="text-xs font-semibold">No conversations found</p>
            <p className="text-[11px] text-slate-400 mt-1">
              Start a new direct chat or create a branch group above.
            </p>
          </div>
        ) : (
          filteredConversations.map((c) => {
            const isActive = c.id === activeConversationId;
            const isGroup = c.type === "group";

            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectConversation(c)}
                className={`group flex w-full items-start gap-3 rounded-2xl p-3 text-left transition ${
                  isActive
                    ? "bg-indigo-50/90 text-slate-900 dark:bg-indigo-950/40 dark:text-white ring-1 ring-indigo-500/30"
                    : "hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300"
                }`}
              >
                {/* Avatar */}
                <div className="relative shrink-0">
                  {isGroup ? (
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-600 font-bold text-white shadow-xs">
                      <Users size={18} />
                    </div>
                  ) : (
                    <UserAvatar
                      name={c.name}
                      src={c.avatar}
                      size="md"
                      shape="circle"
                      className="ring-2 ring-indigo-500/20"
                    />
                  )}
                  {/* Online dot for direct */}
                  {!isGroup && (
                    <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-900" />
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 overflow-hidden">
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`font-bold text-xs truncate ${
                        isActive
                          ? "text-indigo-950 dark:text-white"
                          : "text-slate-900 dark:text-slate-100"
                      }`}
                    >
                      {c.name}
                    </span>
                    {c.lastMessage && (
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {c.lastMessage.timestamp}
                      </span>
                    )}
                  </div>

                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {c.lastMessage ? (
                        <>
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {isGroup && c.lastMessage.senderName ? `${c.lastMessage.senderName.split(" ")[0]}: ` : ""}
                          </span>
                          {c.lastMessage.content}
                        </>
                      ) : (
                        "No messages yet"
                      )}
                    </p>

                    {c.unreadCount > 0 && (
                      <span className="flex h-4 min-w-[16px] shrink-0 items-center justify-center rounded-full bg-indigo-600 px-1 text-[9px] font-black text-white">
                        {c.unreadCount}
                      </span>
                    )}
                  </div>

                  <div className="mt-1 flex items-center gap-1.5 text-[9.5px] text-slate-400">
                    <span className="rounded-md bg-slate-100 px-1.5 py-0.2 dark:bg-slate-800">
                      {isGroup ? `${c.participants.length} members` : "Direct"}
                    </span>
                    <span>•</span>
                    <span className="truncate">{c.branchName}</span>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
