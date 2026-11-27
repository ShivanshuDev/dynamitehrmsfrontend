"use client";

import React, { useState } from "react";
import {
  X,
  Users,
  Info,
  MapPin,
  Star,
  Pin,
  Download,
  FileText,
  Image as ImageIcon,
  Music,
} from "lucide-react";
import { ChatConversation, ChatMessage } from "@/types/chat";
import { UserAvatar } from "@/components/common/UserAvatar";

interface ChatInfoDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  conversation: ChatConversation | null;
  messages?: ChatMessage[];
  onStarMessage?: (messageId: string, star?: boolean) => void;
  onPinMessage?: (messageId: string, pin: boolean) => void;
}

export function ChatInfoDrawer({
  isOpen,
  onClose,
  conversation,
  messages = [],
  onStarMessage,
  onPinMessage,
}: ChatInfoDrawerProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "starred" | "pinned">("overview");

  if (!isOpen || !conversation) return null;

  const isGroup = conversation.type === "group";
  const starredMessages = messages.filter((m) => m.isStarred && !m.isUnsent);
  const pinnedMessages = messages.filter((m) => (m.isPinned || m.id === conversation.pinnedMessageId) && !m.isUnsent);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity"
      />
      <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-sm border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-slate-800 shrink-0">
            <div className="flex items-center gap-2">
              <Info size={18} className="text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {isGroup ? "Group Details" : "Contact Information"}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="rounded-xl p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X size={18} />
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="flex border-b border-slate-100 dark:border-slate-800 px-4 pt-2 gap-2 shrink-0 bg-slate-50/50 dark:bg-slate-800/40">
            <button
              type="button"
              onClick={() => setActiveTab("overview")}
              className={`flex items-center gap-1.5 pb-2.5 px-2 text-xs font-bold border-b-2 transition ${
                activeTab === "overview"
                  ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
                  : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400"
              }`}
            >
              <Users size={13} />
              <span>Overview</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("starred")}
              className={`flex items-center gap-1.5 pb-2.5 px-2 text-xs font-bold border-b-2 transition ${
                activeTab === "starred"
                  ? "border-amber-500 text-amber-600 dark:text-amber-400"
                  : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400"
              }`}
            >
              <Star size={13} className={starredMessages.length > 0 ? "fill-amber-400 text-amber-500" : ""} />
              <span>Starred</span>
              <span className="rounded-full bg-slate-200 px-1.5 py-0.2 text-[9px] font-mono dark:bg-slate-700">
                {starredMessages.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("pinned")}
              className={`flex items-center gap-1.5 pb-2.5 px-2 text-xs font-bold border-b-2 transition ${
                activeTab === "pinned"
                  ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
                  : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400"
              }`}
            >
              <Pin size={13} />
              <span>Pinned</span>
              <span className="rounded-full bg-slate-200 px-1.5 py-0.2 text-[9px] font-mono dark:bg-slate-700">
                {pinnedMessages.length}
              </span>
            </button>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto">
            {/* TAB 1: OVERVIEW */}
            {activeTab === "overview" && (
              <div>
                {/* Profile Overview */}
                <div className="p-6 text-center border-b border-slate-100 dark:border-slate-800">
                  {isGroup ? (
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-500/20">
                      <Users size={28} />
                    </div>
                  ) : (
                    <UserAvatar
                      name={conversation.name}
                      src={conversation.avatar}
                      size="xl"
                      shape="circle"
                      className="mx-auto ring-4 ring-indigo-500/10"
                    />
                  )}

                  <h4 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                    {conversation.name}
                  </h4>
                  <div className="mt-1 flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <MapPin size={13} className="text-rose-500 shrink-0" />
                    <span>{conversation.branchName}</span>
                  </div>

                  {conversation.description && (
                    <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300 rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/60">
                      {conversation.description}
                    </p>
                  )}
                </div>

                {/* Metadata */}
                <div className="p-5 border-b border-slate-100 dark:border-slate-800 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                    <span className="text-slate-400">Channel Type</span>
                    <span className="font-semibold uppercase tracking-wider text-[10.5px]">
                      {conversation.type} Chat
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                    <span className="text-slate-400">Branch Location</span>
                    <span className="font-semibold">{conversation.branchName}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                    <span className="text-slate-400">Total Members</span>
                    <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      {conversation.participants.length}
                    </span>
                  </div>
                </div>

                {/* Participants Roster */}
                <div className="p-5">
                  <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
                    Participants ({conversation.participants.length})
                  </h5>
                  <div className="space-y-3 pr-1">
                    {conversation.participants.map((p) => (
                      <div key={p.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="relative">
                            <UserAvatar name={p.name} src={p.avatar} size="sm" shape="circle" />
                            {p.isOnline && (
                              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-900" />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-slate-900 dark:text-white">
                                {p.name}
                              </span>
                              <span className="font-mono text-[9px] text-slate-400">
                                {p.employeeId}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400">
                              {p.designation || "Staff"}
                            </p>
                          </div>
                        </div>

                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                          {p.role || "employee"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: STARRED MESSAGES */}
            {activeTab === "starred" && (
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="font-bold text-slate-700 dark:text-slate-300">
                    Starred Items ({starredMessages.length})
                  </span>
                  <span className="text-[10.5px] text-slate-400">Personal Bookmarks</span>
                </div>

                {starredMessages.length === 0 ? (
                  <div className="py-12 text-center text-slate-400">
                    <Star size={32} className="mx-auto mb-2 opacity-30" />
                    <p className="text-xs font-semibold">No starred messages</p>
                    <p className="text-[11px] mt-1 text-slate-500">
                      Hover over any message and click the star icon to save it here.
                    </p>
                  </div>
                ) : (
                  starredMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/60 shadow-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[11px] text-slate-900 dark:text-white">
                          {msg.senderName}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] text-slate-400">{msg.timestamp}</span>
                          {onStarMessage && (
                            <button
                              type="button"
                              onClick={() => onStarMessage(msg.id, false)}
                              className="text-amber-500 hover:text-slate-400 transition"
                              title="Unstar message"
                            >
                              <Star size={12} className="fill-amber-400" />
                            </button>
                          )}
                        </div>
                      </div>

                      {msg.content && (
                        <p className="text-slate-700 dark:text-slate-300 line-clamp-3">
                          {msg.content}
                        </p>
                      )}

                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 pt-1">
                          <ImageIcon size={12} />
                          <span>{msg.attachments.length} attachment(s)</span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB 3: PINNED MESSAGES */}
            {activeTab === "pinned" && (
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="font-bold text-slate-700 dark:text-slate-300">
                    Pinned Messages ({pinnedMessages.length})
                  </span>
                  <span className="text-[10.5px] text-slate-400">Branch Channel Notice</span>
                </div>

                {pinnedMessages.length === 0 ? (
                  <div className="py-12 text-center text-slate-400">
                    <Pin size={32} className="mx-auto mb-2 opacity-30" />
                    <p className="text-xs font-semibold">No pinned announcements</p>
                    <p className="text-[11px] mt-1 text-slate-500">
                      Pin crucial guidelines or updates so team members see them at the top.
                    </p>
                  </div>
                ) : (
                  pinnedMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-3 text-xs dark:border-indigo-950 dark:bg-indigo-950/30 shadow-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[11px] text-indigo-900 dark:text-indigo-200">
                          {msg.senderName}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] text-slate-400">{msg.timestamp}</span>
                          {onPinMessage && (
                            <button
                              type="button"
                              onClick={() => onPinMessage(msg.id, false)}
                              className="text-indigo-600 hover:text-slate-400 dark:text-indigo-400 transition"
                              title="Unpin message"
                            >
                              <Pin size={12} className="rotate-45" />
                            </button>
                          )}
                        </div>
                      </div>

                      {msg.content && (
                        <p className="text-slate-700 dark:text-slate-300 line-clamp-3">
                          {msg.content}
                        </p>
                      )}

                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 pt-1">
                          <FileText size={12} />
                          <span>{msg.attachments[0].name}</span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
