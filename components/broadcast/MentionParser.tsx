"use client";

import React from "react";
import { Building2, User, Users } from "lucide-react";
import { BroadcastMention } from "@/types/broadcast";

interface MentionParserProps {
  content: string;
  mentions?: BroadcastMention[];
  className?: string;
}

export function MentionParser({ content, mentions = [], className = "" }: MentionParserProps) {
  if (!content) return null;

  // Regex to match words starting with @ followed by alphanumeric characters, spaces, and & (up to 30 chars)
  const mentionRegex = /(@[A-Za-z0-9_&]+(?: [A-Za-z0-9_&]+)?)/g;
  const parts = content.split(mentionRegex);

  return (
    <span className={className}>
      {parts.map((part, index) => {
        if (!part.startsWith("@")) {
          return <React.Fragment key={index}>{part}</React.Fragment>;
        }

        const tagLabel = part.trim();
        const explicitMention = mentions.find(
          (m) => m.label.toLowerCase() === tagLabel.toLowerCase()
        );

        const lower = tagLabel.toLowerCase();
        let mentionType: "department" | "employee" | "group" =
          explicitMention?.type ||
          (lower.includes("dept") ||
          lower.includes("engineering") ||
          lower.includes("resource") ||
          lower.includes("finance") ||
          lower.includes("sales") ||
          lower.includes("marketing") ||
          lower.includes("product")
            ? "department"
            : lower.includes("team") ||
              lower.includes("group") ||
              lower.includes("all") ||
              lower.includes("staff") ||
              lower.includes("council") ||
              lower.includes("marshals")
            ? "group"
            : "employee");

        if (mentionType === "department") {
          return (
            <span
              key={index}
              className="inline-flex items-center gap-1 mx-0.5 px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800 text-[11px] font-bold shadow-xs hover:bg-purple-100 transition align-baseline select-none"
              title={`Department Mention: ${tagLabel}`}
            >
              <Building2 className="w-3 h-3 text-purple-600 dark:text-purple-400" />
              <span>{tagLabel}</span>
            </span>
          );
        }

        if (mentionType === "group") {
          return (
            <span
              key={index}
              className="inline-flex items-center gap-1 mx-0.5 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[11px] font-bold shadow-xs hover:bg-emerald-100 transition align-baseline select-none"
              title={`Workforce Group Mention: ${tagLabel}`}
            >
              <Users className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              <span>{tagLabel}</span>
            </span>
          );
        }

        return (
          <span
            key={index}
            className="inline-flex items-center gap-1 mx-0.5 px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-[11px] font-bold shadow-xs hover:bg-indigo-100 transition align-baseline select-none"
            title={`Individual Staff Mention: ${tagLabel}`}
          >
            <User className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
            <span>{tagLabel}</span>
          </span>
        );
      })}
    </span>
  );
}

export default MentionParser;
