"use client";

import React, { useState, useEffect } from "react";
import { X, Calendar, Clock, Video, User, Briefcase, Link2, Sparkles } from "lucide-react";
import { Candidate, InterviewSchedule } from "@/types/recruitment";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import toast from "react-hot-toast";
import { useAuth } from "@/providers/AuthProvider";

interface ScheduleInterviewModalProps {
  isOpen: boolean;
  candidates: Candidate[];
  preselectedCandidateId?: string;
  onSchedule: (interview: Partial<InterviewSchedule>) => void;
  onClose: () => void;
}

const ROUND_OPTIONS: SelectOption[] = [
  { value: "Technical Deep-Dive", label: "Technical Deep-Dive", badge: "Engineering", badgeColor: "blue" },
  { value: "System Architecture", label: "System Architecture", badge: "Arch", badgeColor: "purple" },
  { value: "HR Culture & Values", label: "HR Culture & Values", badge: "HR", badgeColor: "pink" },
  { value: "Executive Final", label: "Executive Final", badge: "Leadership", badgeColor: "emerald" },
];

const DURATION_OPTIONS: SelectOption[] = [
  { value: "30", label: "30 Minutes (Screening)" },
  { value: "45", label: "45 Minutes (Standard)" },
  { value: "60", label: "60 Minutes (Deep Dive)" },
  { value: "90", label: "90 Minutes (System Design)" },
];

export function ScheduleInterviewModal({
  isOpen,
  candidates,
  preselectedCandidateId,
  onSchedule,
  onClose,
}: ScheduleInterviewModalProps) {
  const { user } = useAuth();
  const [candidateId, setCandidateId] = useState(preselectedCandidateId || "");
  const [roundName, setRoundName] = useState<InterviewSchedule["roundName"]>("Technical Deep-Dive");
  const [scheduledDate, setScheduledDate] = useState(() => {
    const tomorrow = new Date(Date.now() + 86400000);
    return tomorrow.toISOString().split("T")[0];
  });
  const [scheduledTime, setScheduledTime] = useState("02:30 PM");
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [interviewerName, setInterviewerName] = useState(() => user?.name || "Hiring Manager");
  const [interviewerEmail, setInterviewerEmail] = useState(() => user?.email || "interviews@company.com");
  const [meetingLink, setMeetingLink] = useState(() => `https://meet.google.com/hms-${Math.random().toString(36).substring(2, 6)}-${Math.random().toString(36).substring(2, 5)}`);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (preselectedCandidateId) {
      setCandidateId(preselectedCandidateId);
    } else if (candidates.length > 0 && !candidateId) {
      setCandidateId(candidates[0].id);
    }
  }, [preselectedCandidateId, candidates, candidateId]);

  if (!isOpen) return null;

  const selectedCand = candidates.find((c) => c.id === candidateId);

  const candidateOptions: SelectOption[] = candidates.map((c) => ({
    value: c.id,
    label: `${c.name} — ${c.appliedJobTitle}`,
    badge: c.stage.replace("_", " ").toUpperCase(),
    badgeColor: c.stage === "hired" ? "emerald" : "blue",
  }));

  const handleGenerateNewLink = () => {
    const code1 = Math.random().toString(36).substring(2, 6);
    const code2 = Math.random().toString(36).substring(2, 5);
    setMeetingLink(`https://meet.google.com/hms-${code1}-${code2}`);
    toast.success("New Google Meet virtual conference room generated!");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCand) {
      toast.error("Please select a candidate for this interview round.");
      return;
    }

    onSchedule({
      candidateId: selectedCand.id,
      candidateName: selectedCand.name,
      jobTitle: selectedCand.appliedJobTitle,
      department: selectedCand.department,
      roundName,
      scheduledDate,
      scheduledTime,
      durationMinutes,
      interviewerName,
      interviewerEmail,
      meetingLink,
      notes,
      status: "scheduled",
    });

    toast.success(`Interview scheduled for ${selectedCand.name}! Calendar invite dispatched.`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-100 text-purple-600 dark:bg-purple-950/70 dark:text-purple-400">
              <Calendar size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Schedule Candidate Interview Round
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Synchronize panel availability, generate meeting room, and dispatch calendar invites
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Candidate Selection */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Target Candidate & Applied Requisition
            </label>
            <CustomSelect
              options={candidateOptions}
              value={candidateId}
              onChange={(val) => setCandidateId(val)}
              placeholder="Select Candidate..."
            />
          </div>

          {/* Round & Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Interview Round / Rubric Track
              </label>
              <CustomSelect
                options={ROUND_OPTIONS}
                value={roundName}
                onChange={(val) => setRoundName(val as InterviewSchedule["roundName"])}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Duration
              </label>
              <CustomSelect
                options={DURATION_OPTIONS}
                value={durationMinutes.toString()}
                onChange={(val) => setDurationMinutes(Number(val))}
              />
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Date (YYYY-MM-DD)
              </label>
              <div className="relative">
                <Calendar size={14} className="absolute left-3 top-3 text-slate-400 pointer-events-none" />
                <input
                  type="date"
                  required
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Slot Time
              </label>
              <div className="relative">
                <Clock size={14} className="absolute left-3 top-3 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  placeholder="e.g. 02:30 PM"
                  className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Panelist Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Lead Panelist / Interviewer Name
              </label>
              <div className="relative">
                <User size={14} className="absolute left-3 top-3 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={interviewerName}
                  onChange={(e) => setInterviewerName(e.target.value)}
                  placeholder="e.g. Lead Technical Interviewer"
                  className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Interviewer Work Email
              </label>
              <input
                type="email"
                required
                value={interviewerEmail}
                onChange={(e) => setInterviewerEmail(e.target.value)}
                placeholder="e.g. interviewer@company.com"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          {/* Video Conference Link */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Virtual Video Conference Room Link
              </label>
              <button
                type="button"
                onClick={handleGenerateNewLink}
                className="flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                <Sparkles size={12} />
                Regenerate Link
              </button>
            </div>
            <div className="relative">
              <Video size={14} className="absolute left-3 top-3 text-slate-400 pointer-events-none" />
              <input
                type="url"
                required
                value={meetingLink}
                onChange={(e) => setMeetingLink(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs font-mono text-indigo-600 shadow-2xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-950 dark:text-indigo-400"
              />
            </div>
          </div>

          {/* Agenda / Preparation Notes */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Panel Evaluation Notes & Agenda (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Focus on distributed systems architecture, state machines, and microservice resiliency."
              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-900 shadow-2xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-950 dark:text-white"
            />
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-purple-600/30 hover:from-purple-500 hover:to-indigo-500 transition active:scale-95 cursor-pointer"
            >
              <Calendar size={14} />
              Confirm & Dispatch Invite
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
