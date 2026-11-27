"use client";

import React from "react";
import { Megaphone, ArrowUpRight } from "lucide-react";
import { settingsService } from "@/services/settings.service";
import { AnnouncementItem } from "@/types/settings";

export function CompanyAnnouncements() {
  const [announcements, setAnnouncements] = React.useState<AnnouncementItem[]>([]);

  React.useEffect(() => {
    async function loadAnnouncements() {
      try {
        const data = await settingsService.getAnnouncements();
        setAnnouncements(data);
      } catch (err) {
        console.error("Failed to load bulletins:", err);
      }
    }
    loadAnnouncements();
  }, []);

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
            <Megaphone size={18} />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Company Bulletins
            </h3>
            <p className="text-xs text-slate-400">Official Notices & Policies</p>
          </div>
        </div>
        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-300">
          {announcements.length} Active
        </span>
      </div>

      <div className="space-y-3">
        {announcements.map((item) => (
          <div
            key={item.id}
            className="group rounded-xl border border-slate-100 p-3 transition hover:border-indigo-200 hover:bg-slate-50 dark:border-slate-800/80 dark:hover:border-indigo-900 dark:hover:bg-slate-800/40"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                {item.category} • {item.date}
              </span>
              <ArrowUpRight size={14} className="text-slate-400 opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
            <h4 className="mt-1 text-xs font-bold text-slate-900 dark:text-slate-100">
              {item.title}
            </h4>
            <p className="mt-1 text-xs text-slate-500 line-clamp-2 dark:text-slate-400">
              {item.content}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
