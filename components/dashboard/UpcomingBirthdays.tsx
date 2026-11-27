"use client";

import React from "react";
import { Cake, Sparkles } from "lucide-react";
import { employeeService } from "@/services/employee.service";
import { UserAvatar } from "@/components/common/UserAvatar";
import { useAuth } from "@/providers/AuthProvider";

interface CelebrationItem {
  id: string;
  name: string;
  department: string;
  avatar?: string;
  type: "Birthday" | "Work Anniversary";
  dateFormatted: string;
  daysRemaining: number;
}

export function UpcomingBirthdays() {
  const { user } = useAuth();
  const [celebrations, setCelebrations] = React.useState<CelebrationItem[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    async function loadCelebrations() {
      try {
        setLoading(true);
        const res = await employeeService.getEmployees({ limit: 50, companyId: user?.companyId });
        const now = new Date();
        const currentYear = now.getFullYear();

        const items: CelebrationItem[] = [];

        (res.data || []).forEach((emp) => {
          // Check Birthday
          if (emp.dateOfBirth) {
            const dob = new Date(emp.dateOfBirth);
            if (!isNaN(dob.getTime())) {
              let nextBday = new Date(currentYear, dob.getMonth(), dob.getDate());
              if (nextBday.getTime() < now.getTime() - 86400000) {
                nextBday = new Date(currentYear + 1, dob.getMonth(), dob.getDate());
              }
              const diffDays = Math.ceil((nextBday.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
              if (diffDays >= 0 && diffDays <= 45) {
                const monthName = nextBday.toLocaleDateString("en-US", { month: "short" });
                const dayNum = nextBday.getDate();
                const text =
                  diffDays === 0
                    ? "Today! 🎂"
                    : diffDays === 1
                    ? "Tomorrow"
                    : `${monthName} ${dayNum}`;
                items.push({
                  id: `bday-${emp.id}`,
                  name: emp.name,
                  department: emp.department || "General",
                  avatar: emp.avatar,
                  type: "Birthday",
                  dateFormatted: text,
                  daysRemaining: diffDays,
                });
              }
            }
          }

          // Check Work Anniversary
          if (emp.dateOfJoining) {
            const doj = new Date(emp.dateOfJoining);
            if (!isNaN(doj.getTime())) {
              let nextAnniv = new Date(currentYear, doj.getMonth(), doj.getDate());
              if (nextAnniv.getTime() < now.getTime() - 86400000) {
                nextAnniv = new Date(currentYear + 1, doj.getMonth(), doj.getDate());
              }
              const diffDays = Math.ceil((nextAnniv.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
              const years = nextAnniv.getFullYear() - doj.getFullYear();
              if (diffDays >= 0 && diffDays <= 45 && years > 0) {
                const monthName = nextAnniv.toLocaleDateString("en-US", { month: "short" });
                const dayNum = nextAnniv.getDate();
                const text =
                  diffDays === 0
                    ? `Today (${years}y 🎉)`
                    : diffDays === 1
                    ? `Tomorrow (${years}y)`
                    : `${monthName} ${dayNum} (${years}y)`;
                items.push({
                  id: `anniv-${emp.id}`,
                  name: emp.name,
                  department: emp.department || "General",
                  avatar: emp.avatar,
                  type: "Work Anniversary",
                  dateFormatted: text,
                  daysRemaining: diffDays,
                });
              }
            }
          }
        });

        // Sort by closest date
        items.sort((a, b) => a.daysRemaining - b.daysRemaining);
        setCelebrations(items.slice(0, 4));
      } catch (err) {
        console.error("Failed to load birthdays:", err);
      } finally {
        setLoading(false);
      }
    }
    loadCelebrations();
  }, [user?.companyId]);

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-pink-50 text-pink-600 dark:bg-pink-950/50 dark:text-pink-400">
            <Cake size={18} />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Upcoming Celebrations
            </h3>
            <p className="text-xs text-slate-400">Real-time Birthdays & Anniversaries</p>
          </div>
        </div>
        <Sparkles size={16} className="text-amber-500 animate-pulse" />
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="py-4 text-center text-xs text-slate-400">Checking milestone dates...</div>
        ) : celebrations.length === 0 ? (
          <div className="py-4 text-center text-xs text-slate-400">No celebrations in next 45 days</div>
        ) : (
          celebrations.map((person, idx) => (
            <div
              key={`${person.id}-${idx}`}
              className="flex items-center justify-between rounded-xl bg-slate-50 p-2.5 transition hover:bg-slate-100 dark:bg-slate-800/50 dark:hover:bg-slate-800"
            >
              <div className="flex items-center gap-3">
                <UserAvatar
                  name={person.name}
                  src={person.avatar}
                  size="md"
                  shape="circle"
                  className="ring-2 ring-pink-500/20"
                />
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {person.name}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {person.department} • {person.type}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-pink-100 px-2.5 py-1 text-[10px] font-bold text-pink-700 dark:bg-pink-950/60 dark:text-pink-300">
                {person.dateFormatted}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
