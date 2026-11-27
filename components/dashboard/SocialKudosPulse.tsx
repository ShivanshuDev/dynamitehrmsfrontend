"use client";

import React, { useState } from "react";
import {
  Heart,
  Sparkles,
  Send,
  Smile,
  X,
  MessageSquare,
  Award,
  Zap,
  Users,
} from "lucide-react";
import { UserAvatar } from "@/components/common/UserAvatar";
import { useAuth } from "@/providers/AuthProvider";
import toast from "react-hot-toast";

interface KudosItem {
  id: string;
  senderName: string;
  senderRole: string;
  receiverName: string;
  receiverRole: string;
  badge: "Team Player 🤝" | "Tech Catalyst ⚡" | "Customer Champion 🎯" | "Mentorship Hero 🌟";
  message: string;
  timeAgo: string;
}

const INITIAL_KUDOS: KudosItem[] = [
  {
    id: "kud-1",
    senderName: "Operations Lead",
    senderRole: "Team Lead",
    receiverName: "Senior Engineer",
    receiverRole: "Technical Specialist",
    badge: "Tech Catalyst ⚡",
    message: "Outstanding work refactoring our real-time WebSocket session clustering with zero downtime!",
    timeAgo: "2 hours ago",
  },
  {
    id: "kud-2",
    senderName: "Pooja Singhania",
    senderRole: "Chief Risk & Compliance",
    receiverName: "Ananya Deshmukh",
    receiverRole: "Finance & Payroll Lead",
    badge: "Customer Champion 🎯",
    message: "Flawless turnaround on statutory TDS returns and monthly salary disbursement ledger.",
    timeAgo: "5 hours ago",
  },
  {
    id: "kud-3",
    senderName: "Aarav Sharma",
    senderRole: "HR Manager",
    receiverName: "Rohan Verma",
    receiverRole: "Principal UI Designer",
    badge: "Team Player 🤝",
    message: "Terrific collaboration facilitating the dark-mode design token system across squads.",
    timeAgo: "Yesterday",
  },
];

export function SocialKudosPulse() {
  const { user } = useAuth();
  const [kudosList, setKudosList] = useState<KudosItem[]>(INITIAL_KUDOS);
  const [selectedMood, setSelectedMood] = useState<string | null>("great");
  const [isKudosModalOpen, setIsKudosModalOpen] = useState(false);

  // Form state for sending kudos
  const [receiverName, setReceiverName] = useState("");
  const [badge, setBadge] = useState<KudosItem["badge"]>("Team Player 🤝");
  const [message, setMessage] = useState("");

  const handleSendKudos = (e: React.FormEvent) => {
    e.preventDefault();
    if (!receiverName.trim() || !message.trim()) {
      toast.error("Please fill in recipient name and appreciation note.");
      return;
    }

    const newKudos: KudosItem = {
      id: `kud-${Date.now()}`,
      senderName: user?.name || "Colleague",
      senderRole: user?.role?.replace("_", " ") || "Team Member",
      receiverName: receiverName.trim(),
      receiverRole: "Team Member",
      badge,
      message: message.trim(),
      timeAgo: "Just now",
    };

    setKudosList([newKudos, ...kudosList]);
    setIsKudosModalOpen(false);
    setReceiverName("");
    setMessage("");
    toast.success(`Kudos sent to ${newKudos.receiverName}! Appreciation posted to wall.`);
  };

  const handleSelectMood = (moodKey: string) => {
    setSelectedMood(moodKey);
    toast.success("Thank you for sharing your daily sentiment! Vibe logged anonymously.");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Peer Recognition Wall (2 cols) */}
      <div className="lg:col-span-2 rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-400">
              <Heart size={16} fill="currentColor" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Peer Recognition & Kudos Wall
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Celebrate extraordinary team contributions and culture wins
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsKudosModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-md shadow-rose-500/20 hover:from-rose-600 hover:to-pink-700 transition active:scale-95 cursor-pointer shrink-0"
          >
            <Sparkles size={13} />
            <span>Give Kudos</span>
          </button>
        </div>

        <div className="mt-4 space-y-3 max-h-[320px] overflow-y-auto">
          {kudosList.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5 dark:border-slate-800/80 dark:bg-slate-950/40 space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UserAvatar name={item.receiverName} className="h-6 w-6 text-[10px]" />
                  <div className="text-xs">
                    <strong className="text-slate-900 dark:text-white">{item.receiverName}</strong>
                    <span className="text-slate-400"> received from </span>
                    <strong className="text-slate-700 dark:text-slate-300">{item.senderName}</strong>
                  </div>
                </div>
                <span className="rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:bg-rose-950/70 dark:text-rose-300">
                  {item.badge}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 italic pl-8">
                &ldquo;{item.message}&rdquo;
              </p>
              <div className="text-[10px] text-slate-400 pl-8">{item.timeAgo}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Daily Team Energy Pulse Check (1 col) */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400">
              <Zap size={16} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Daily Sentiment Pulse
              </h3>
              <p className="text-[11px] text-slate-400">Anonymous team energy check</p>
            </div>
          </div>

          <p className="mt-3.5 text-xs text-slate-600 dark:text-slate-300 font-medium">
            How energized do you feel today, {user?.name?.split(" ")[0] || "colleague"}?
          </p>

          <div className="mt-3 grid grid-cols-2 gap-2">
            {[
              { id: "super", label: "🚀 Energized", desc: "Ready to ship" },
              { id: "great", label: "🙂 Good Vibe", desc: "Steady & focused" },
              { id: "okay", label: "😐 Neutral", desc: "Just getting by" },
              { id: "tired", label: "😴 Fatigued", desc: "Need a breather" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleSelectMood(m.id)}
                className={`flex flex-col items-center justify-center rounded-xl border p-2.5 text-center transition cursor-pointer ${
                  selectedMood === m.id
                    ? "border-indigo-600 bg-indigo-50/70 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-500 font-bold"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                <span className="text-xs font-semibold">{m.label}</span>
                <span className="text-[10px] text-slate-400 mt-0.5">{m.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Team Pulse Aggregate */}
        <div className="mt-4 rounded-xl bg-slate-50 p-3 dark:bg-slate-950/50">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
            <span>Overall Team Vibe Today:</span>
            <strong className="text-emerald-600 font-bold">89% Positive</strong>
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: "89%" }} />
          </div>
        </div>
      </div>

      {/* Give Kudos Modal */}
      {isKudosModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30">
              <div className="flex items-center gap-2">
                <Heart size={18} className="text-rose-500" fill="currentColor" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Give Peer Kudos</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsKudosModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSendKudos} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Recipient Name
                </label>
                <input
                  type="text"
                  required
                  value={receiverName}
                  onChange={(e) => setReceiverName(e.target.value)}
                  placeholder="e.g. Ananya Deshmukh"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-rose-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Recognition Badge
                </label>
                <select
                  value={badge}
                  onChange={(e) => setBadge(e.target.value as KudosItem["badge"])}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-rose-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                >
                  <option value="Team Player 🤝">Team Player 🤝</option>
                  <option value="Tech Catalyst ⚡">Tech Catalyst ⚡</option>
                  <option value="Customer Champion 🎯">Customer Champion 🎯</option>
                  <option value="Mentorship Hero 🌟">Mentorship Hero 🌟</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Appreciation Note
                </label>
                <textarea
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="What did they do that was awesome?"
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-900 shadow-2xs focus:border-rose-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsKudosModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-rose-600/30 hover:bg-rose-500 transition active:scale-95 cursor-pointer"
                >
                  <Send size={13} />
                  <span>Post Appreciation</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
