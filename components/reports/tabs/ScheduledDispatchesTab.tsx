"use client";

import React, { useState } from "react";
import {
  Clock,
  Send,
  Calendar,
  CheckCircle2,
  Mail,
  Activity,
  FileText,
  Play,
  RefreshCw,
} from "lucide-react";
import { ScheduledReportRule } from "@/types/report";
import toast from "react-hot-toast";

interface ScheduledDispatchesTabProps {
  scheduledRules: ScheduledReportRule[];
  onTriggerDispatch: (ruleId: string) => Promise<void>;
  canScheduled?: boolean;
}

export function ScheduledDispatchesTab({
  scheduledRules,
  onTriggerDispatch,
  canScheduled = true,
}: ScheduledDispatchesTabProps) {
  const [dispatchingId, setDispatchingId] = useState<string | null>(null);

  const handleDispatch = async (rule: ScheduledReportRule) => {
    setDispatchingId(rule.id);
    try {
      await onTriggerDispatch(rule.id);
      toast.success(`Dispatched "${rule.reportName}" to ${rule.recipients.length} recipients via Kafka!`);
    } catch {
      toast.error("Failed to dispatch scheduled report");
    } finally {
      setDispatchingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-3xl border border-indigo-200 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-950 p-6 text-white shadow-xl dark:border-indigo-900/50">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                Automated Report Distribution Engine
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black">
              Enterprise Email & Kafka Scheduled Dispatches
            </h2>
            <p className="text-xs text-slate-300 max-w-xl">
              Configure automated cron dispatches delivering executive dossiers, compliance packets, and
              biometric exception rosters directly to stakeholder inboxes and Apache Kafka event bus.
            </p>
          </div>

          <div className="flex items-center gap-1.5 rounded-2xl bg-indigo-900/60 border border-indigo-700/60 px-4 py-3 text-xs text-indigo-200">
            <Activity size={15} className="text-emerald-400" />
            <span>Target Topic: <strong>hrms.reports.dispatches</strong></span>
          </div>
        </div>

        {/* 3 KPI Cards */}
        <div className="mt-5 border-t border-slate-800 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <span className="text-[10px] uppercase text-slate-400 block">Active Subscriptions</span>
            <span className="font-mono text-base font-bold text-white">
              {scheduledRules.length} Cron Rules
            </span>
          </div>
          <div>
            <span className="text-[10px] uppercase text-slate-400 block">Next Scheduled Dispatch</span>
            <span className="font-mono text-base font-bold text-emerald-400">
              Tomorrow 10:30 AM (Daily Exceptions)
            </span>
          </div>
          <div>
            <span className="text-[10px] uppercase text-slate-400 block">Delivery Reliability</span>
            <span className="font-mono text-base font-bold text-indigo-300">
              99.98% Idempotent Delivery
            </span>
          </div>
        </div>
      </div>

      {/* Rules Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-100 p-4 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Active Scheduled Distribution Rules
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage automated reporting frequencies, recipient distribution lists, and trigger immediate test dispatches
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-200">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Report Name & Dataset</th>
                <th className="px-4 py-3 text-center">Frequency</th>
                <th className="px-4 py-3 text-center">Format</th>
                <th className="px-4 py-3">Recipients</th>
                <th className="px-4 py-3">Next Dispatch</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {scheduledRules.map((rule) => {
                const isRunning = dispatchingId === rule.id;

                return (
                  <tr key={rule.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-slate-900 dark:text-white">{rule.reportName}</p>
                      <span className="text-[10px] text-slate-400">{rule.dataset}</span>
                    </td>

                    <td className="px-4 py-3.5 text-center">
                      <span className="inline-flex rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400">
                        {rule.frequency}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-center">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {rule.format}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex flex-col gap-0.5">
                        {rule.recipients.map((r, i) => (
                          <span key={i} className="text-[11px] text-slate-600 dark:text-slate-300 flex items-center gap-1">
                            <Mail size={11} className="text-slate-400" /> {r}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300 text-[11px]">
                      <p className="font-semibold">{rule.nextDispatch}</p>
                      {rule.lastDispatched && (
                        <span className="text-[10px] text-slate-400">
                          Last: {rule.lastDispatched}
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      {canScheduled && (
                        <button
                          type="button"
                          disabled={isRunning}
                          onClick={() => handleDispatch(rule)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-indigo-700 transition active:scale-95 disabled:opacity-50"
                        >
                          {isRunning ? (
                            <>
                              <RefreshCw size={12} className="animate-spin" />
                              <span>Dispatching...</span>
                            </>
                          ) : (
                            <>
                              <Send size={12} />
                              <span>Dispatch Now</span>
                            </>
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
