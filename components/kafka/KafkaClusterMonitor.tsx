"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Activity,
  Radio,
  Layers,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  Play,
  Pause,
  Search,
  Send,
  RefreshCw,
  Trash2,
  Cpu,
  Database,
  ChevronRight,
  ChevronDown,
  Copy,
  X,
  Server,
  Zap,
} from "lucide-react";
import { kafkaService, KAFKA_TOPIC_REGISTRY } from "@/lib/kafka/kafka.service";
import {
  KafkaMessage,
  KafkaTopic,
  KafkaClusterMetrics,
  KafkaTopicMetadata,
  KafkaConsumerGroup,
  KafkaDeadLetterItem,
} from "@/types/kafka";

interface KafkaClusterMonitorProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = "stream" | "topics" | "consumers" | "dlq" | "simulator";

const TOPIC_BADGE_COLORS: Record<string, string> = {
  communications: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800",
  time_finance: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800",
  workforce: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800",
  governance: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800",
  system: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800",
};

export default function KafkaClusterMonitor({ isOpen, onClose }: KafkaClusterMonitorProps) {
  const [activeTab, setActiveTab] = useState<TabType>("stream");
  const [metrics, setMetrics] = useState<KafkaClusterMetrics | null>(null);
  const [messages, setMessages] = useState<KafkaMessage[]>([]);
  const [topicsMeta, setTopicsMeta] = useState<KafkaTopicMetadata[]>([]);
  const [consumerGroups, setConsumerGroups] = useState<KafkaConsumerGroup[]>([]);
  const [dlqItems, setDlqItems] = useState<KafkaDeadLetterItem[]>([]);

  // Stream controls
  const [isPaused, setIsPaused] = useState(false);
  const [selectedTopicFilter, setSelectedTopicFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedMessageId, setExpandedMessageId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Simulator state
  const [simTopic, setSimTopic] = useState<KafkaTopic>("hrms.broadcasts.dispatch");
  const [simKey, setSimKey] = useState("EMP-1001");
  const [simPayload, setSimPayload] = useState(
    JSON.stringify(
      {
        message: "Emergency drill simulation",
        priority: "critical",
        alertLevel: 1,
      },
      null,
      2
    )
  );
  const [simFeedback, setSimFeedback] = useState<string | null>(null);

  // Refresh telemetry
  const refreshData = useCallback(() => {
    setMetrics(kafkaService.getClusterMetrics());
    setTopicsMeta(kafkaService.getTopicMetadataList());
    setConsumerGroups(kafkaService.getConsumerGroups());
    setDlqItems(kafkaService.getDeadLetterQueue());
    if (!isPaused) {
      setMessages(kafkaService.getRecentMessageStream(80));
    }
  }, [isPaused]);

  useEffect(() => {
    if (!isOpen) return;

    refreshData();
    const interval = setInterval(refreshData, 1500);

    const handleStreamUpdate = () => {
      if (!isPaused) {
        refreshData();
      }
    };

    window.addEventListener("hrms_kafka_stream_updated", handleStreamUpdate);

    return () => {
      clearInterval(interval);
      window.removeEventListener("hrms_kafka_stream_updated", handleStreamUpdate);
    };
  }, [isOpen, refreshData, isPaused]);

  // Filtered messages
  const filteredMessages = useMemo(() => {
    return messages.filter((msg) => {
      if (selectedTopicFilter !== "all" && msg.topic !== selectedTopicFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTopic = msg.topic.toLowerCase().includes(q);
        const matchesKey = msg.key?.toLowerCase().includes(q);
        const matchesVal = JSON.stringify(msg.value).toLowerCase().includes(q);
        return matchesTopic || matchesKey || matchesVal;
      }
      return true;
    });
  }, [messages, selectedTopicFilter, searchQuery]);

  const copyPayload = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSimulateProduce = async () => {
    try {
      const parsed = JSON.parse(simPayload);
      const msg = await kafkaService.produce({
        topic: simTopic,
        key: simKey,
        value: parsed,
        headers: {
          sourceModule: "operator.simulator",
          senderId: "super-admin",
        },
      });
      setSimFeedback(`Produced ${msg.id} (P:${msg.partition}, Offset:${msg.offset})`);
      refreshData();
      setTimeout(() => setSimFeedback(null), 4000);
    } catch (err) {
      setSimFeedback(`Error: Invalid JSON payload (${err instanceof Error ? err.message : String(err)})`);
    }
  };

  const handleSimulateFailure = async () => {
    // Produce bad payload to trigger simulated error in DLQ
    try {
      await kafkaService.produce({
        topic: "hrms.payroll.disbursements",
        key: "POISON-PILL-999",
        value: {
          corrupted: true,
          errorTrigger: "DivisionByZeroException: Salary deduction overflow",
        },
        headers: {
          sourceModule: "stress.test",
          simulatedFailure: true,
        },
      });
      setSimFeedback("Simulated failure event published. Processed by consumer and quarantined to DLQ.");
      refreshData();
      setTimeout(() => setSimFeedback(null), 4000);
    } catch {
      setSimFeedback("Simulation triggered.");
    }
  };

  const handleRedriveDlqItem = async (id: string) => {
    await kafkaService.redriveDeadLetter(id);
    refreshData();
  };

  const handleRedriveAll = async () => {
    await kafkaService.redriveAllDeadLetters();
    refreshData();
  };

  const handlePurgeDlq = () => {
    kafkaService.purgeDeadLetterQueue(true);
    refreshData();
  };

  const handleSeekBeginning = (groupId: string, topic: KafkaTopic) => {
    kafkaService.seekToBeginning(groupId, topic);
    refreshData();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-md">
      <div className="relative flex h-[92vh] w-full max-w-7xl flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
        {/* Top Header & Telemetry Bar */}
        <div className="border-b border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-600/20">
                <Radio className="h-5 w-5 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    Apache Kafka Event Engine
                  </h2>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                    Cluster Online
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Node 101 • Port 9092 • Zero Data Loss WAL • In-Order Hashing • Partition Log
                </p>
              </div>
            </div>

            {/* Quick Metrics Bar */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-4">
              <div className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <span className="text-slate-500 dark:text-slate-400">Topics:</span>{" "}
                <span className="font-bold text-slate-900 dark:text-white">
                  {metrics?.totalTopics ?? 12}
                </span>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <span className="text-slate-500 dark:text-slate-400">Partitions:</span>{" "}
                <span className="font-bold text-slate-900 dark:text-white">
                  {metrics?.totalPartitions ?? 36}
                </span>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <span className="text-slate-500 dark:text-slate-400">Total Logged:</span>{" "}
                <span className="font-bold text-indigo-600 dark:text-indigo-400">
                  {metrics?.totalMessagesLogged.toLocaleString() ?? 0}
                </span>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <span className="text-slate-500 dark:text-slate-400">Rate:</span>{" "}
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {metrics?.throughputInMsgsPerSec ?? 0} msg/s
                </span>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <span className="text-slate-500 dark:text-slate-400">DLQ Backlog:</span>{" "}
                <span
                  className={`font-bold ${
                    (metrics?.deadLetterQueueCount ?? 0) > 0
                      ? "text-rose-600 dark:text-rose-400"
                      : "text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {metrics?.deadLetterQueueCount ?? 0}
                </span>
              </div>

              <button
                onClick={refreshData}
                title="Refresh metrics"
                className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RefreshCw size={15} />
              </button>
              <button
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="mt-4 flex items-center gap-1 border-t border-slate-200/80 pt-3 dark:border-slate-800/80">
            {[
              { id: "stream", label: "Live Event Stream", icon: Activity, count: filteredMessages.length },
              { id: "topics", label: "Topics & Partitions", icon: Layers, count: topicsMeta.length },
              { id: "consumers", label: "Consumer Groups & Lag", icon: Cpu, count: consumerGroups.length },
              { id: "dlq", label: "Dead Letter Queue (DLQ)", icon: AlertTriangle, count: dlqItems.length },
              { id: "simulator", label: "Test Producer & Chaos", icon: Send },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/30"
                      : "text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200"
                  }`}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                  {typeof tab.count === "number" && (
                    <span
                      className={`ml-1 rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-4">
          {/* TAB 1: LIVE EVENT STREAM */}
          {activeTab === "stream" && (
            <div className="flex flex-col gap-3">
              {/* Stream Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 dark:border-slate-800 dark:bg-slate-950/40">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative min-w-[200px]">
                    <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Filter by key or content..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                    />
                  </div>

                  <select
                    value={selectedTopicFilter}
                    onChange={(e) => setSelectedTopicFilter(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                  >
                    <option value="all">All Topics (12)</option>
                    {Object.keys(KAFKA_TOPIC_REGISTRY).map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsPaused(!isPaused)}
                    className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      isPaused
                        ? "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                    }`}
                  >
                    {isPaused ? <Play size={13} /> : <Pause size={13} />}
                    <span>{isPaused ? "Resume Live Ingest" : "Pause Stream"}</span>
                  </button>

                  <button
                    onClick={() => {
                      kafkaService.clearAllStreams();
                      refreshData();
                    }}
                    className="flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300"
                  >
                    <Trash2 size={13} />
                    <span>Clear Stream Log</span>
                  </button>
                </div>
              </div>

              {/* Messages Feed */}
              {filteredMessages.length === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 text-center dark:border-slate-800">
                  <Radio className="mb-2 h-8 w-8 text-slate-400" />
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    No matching Kafka messages found
                  </p>
                  <p className="text-xs text-slate-500">
                    Events will stream live as broadcast, attendance, or payroll actions occur.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredMessages.map((msg) => {
                    const isExpanded = expandedMessageId === msg.id;
                    const meta = KAFKA_TOPIC_REGISTRY[msg.topic];
                    const categoryClass =
                      TOPIC_BADGE_COLORS[meta?.category || "workforce"] ||
                      TOPIC_BADGE_COLORS.workforce;

                    return (
                      <div
                        key={msg.id}
                        className="rounded-xl border border-slate-200 bg-white transition-all hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-slate-700"
                      >
                        <div
                          onClick={() => setExpandedMessageId(isExpanded ? null : msg.id)}
                          className="flex cursor-pointer flex-wrap items-center justify-between gap-3 p-3 text-xs"
                        >
                          <div className="flex items-center gap-2.5">
                            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${categoryClass}`}
                            >
                              {msg.topic}
                            </span>
                            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                              Partition: <strong className="text-slate-800 dark:text-slate-200">P{msg.partition}</strong>
                            </span>
                            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                              Offset: <strong className="text-slate-800 dark:text-slate-200">#{msg.offset}</strong>
                            </span>
                            {msg.key && (
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                Key: {msg.key}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="text-[11px] text-slate-400">
                              {new Date(msg.timestamp).toLocaleTimeString()}
                            </span>
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                              {msg.sizeBytes} B
                            </span>
                          </div>
                        </div>

                        {/* Expandable JSON Inspector */}
                        {isExpanded && (
                          <div className="border-t border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                            <div className="mb-2 flex items-center justify-between">
                              <span className="font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                Message ID: {msg.id}
                              </span>
                              <button
                                onClick={() => copyPayload(msg.id, JSON.stringify(msg.value, null, 2))}
                                className="flex items-center gap-1 rounded bg-white px-2 py-1 text-[10px] font-medium text-slate-600 shadow-sm hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300"
                              >
                                <Copy size={11} />
                                <span>{copiedId === msg.id ? "Copied!" : "Copy Payload"}</span>
                              </button>
                            </div>

                            {/* Headers Bar */}
                            <div className="mb-2 flex flex-wrap gap-2 text-[10px]">
                              <span className="rounded border border-slate-200 bg-white px-2 py-0.5 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                                Source: {msg.headers.sourceModule || "core"}
                              </span>
                              {msg.headers.senderId && (
                                <span className="rounded border border-slate-200 bg-white px-2 py-0.5 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                                  Sender: {msg.headers.senderId}
                                </span>
                              )}
                              <span className="rounded border border-slate-200 bg-white px-2 py-0.5 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                                CorrId: {msg.headers.correlationId}
                              </span>
                            </div>

                            <pre className="max-h-60 overflow-x-auto rounded-lg border border-slate-200 bg-white p-2.5 font-mono text-[11px] text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                              {JSON.stringify(msg.value, null, 2)}
                            </pre>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: TOPICS & PARTITIONS TOPOLOGY */}
          {activeTab === "topics" && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {topicsMeta.map((t) => {
                const totalMsgs = t.partitions.reduce((sum, p) => sum + p.messageCount, 0);
                const badgeClass = TOPIC_BADGE_COLORS[t.category] || TOPIC_BADGE_COLORS.workforce;

                return (
                  <div
                    key={t.topic}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className={`rounded-md border px-2 py-0.5 text-xs font-bold ${badgeClass}`}>
                          {t.topic}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          {totalMsgs} total msgs
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                        {t.description}
                      </p>
                    </div>

                    <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                      <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-slate-500">
                        <span>Partitions Distribution (3 Nodes)</span>
                        <span>Replication: 3x</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {t.partitions.map((p) => (
                          <div
                            key={p.partitionId}
                            className="rounded-lg border border-slate-100 bg-slate-50 p-2 text-center dark:border-slate-800 dark:bg-slate-950"
                          >
                            <span className="block text-[10px] font-semibold text-slate-500">
                              Partition {p.partitionId}
                            </span>
                            <span className="block font-mono text-xs font-bold text-slate-900 dark:text-white">
                              {p.messageCount} msgs
                            </span>
                            <span className="block text-[9px] text-emerald-600 dark:text-emerald-400">
                              ISR: [101,102]
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 3: CONSUMER GROUPS & LAG */}
          {activeTab === "consumers" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-blue-50/50 p-3 text-xs text-blue-800 dark:border-blue-900/40 dark:bg-blue-950/20 dark:text-blue-300">
                <strong>Consumer Coordination:</strong> Background consumer groups process topic partitions in parallel. Replayability allows seeking back offsets to reprocess historical logs.
              </div>

              {consumerGroups.map((cg) => (
                <div
                  key={cg.groupId}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <Cpu className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                        <h4 className="font-bold text-slate-900 dark:text-white">{cg.groupId}</h4>
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                          {cg.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">Member: {cg.memberId}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <span className="block text-xs font-bold text-slate-900 dark:text-white">
                          Lag: {cg.currentLag} msgs
                        </span>
                        <span className="block text-[10px] text-slate-500">
                          Assigned: {cg.assignedPartitions.length} partitions
                        </span>
                      </div>

                      <button
                        onClick={() => handleSeekBeginning(cg.groupId, "hrms.broadcasts.dispatch")}
                        title="Seek to beginning and replay stream"
                        className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
                      >
                        <RotateCcw size={12} />
                        <span>Seek 0 (Replay)</span>
                      </button>
                    </div>
                  </div>

                  {/* Offset Progress */}
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {cg.assignedPartitions.slice(0, 4).map((p) => {
                      const offsetKey = `${p.topic}-${p.partition}`;
                      const committed = cg.committedOffsets[offsetKey] ?? 0;
                      return (
                        <div
                          key={offsetKey}
                          className="rounded-lg border border-slate-100 bg-slate-50 p-2 text-xs dark:border-slate-800 dark:bg-slate-950"
                        >
                          <span className="block truncate text-[10px] text-slate-500">
                            {p.topic} (P{p.partition})
                          </span>
                          <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                            Offset: {committed}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: DEAD LETTER QUEUE (DLQ) */}
          {activeTab === "dlq" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-950/40">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    Quarantined Poison Pills ({dlqItems.length})
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Failed messages after exhausting exponential retry policies are isolated here to protect consumers.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    disabled={dlqItems.length === 0}
                    onClick={handleRedriveAll}
                    className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
                  >
                    <RotateCcw size={13} />
                    <span>Re-drive All to Topics</span>
                  </button>

                  <button
                    disabled={dlqItems.length === 0}
                    onClick={handlePurgeDlq}
                    className="flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
                  >
                    <Trash2 size={13} />
                    <span>Purge DLQ</span>
                  </button>
                </div>
              </div>

              {dlqItems.length === 0 ? (
                <div className="flex h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 text-center dark:border-slate-800">
                  <ShieldCheck className="mb-2 h-8 w-8 text-emerald-500" />
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Dead Letter Queue is Clean
                  </p>
                  <p className="text-xs text-slate-500">
                    All consumers are operating cleanly with zero unhandled exceptions.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {dlqItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-rose-200 bg-rose-50/30 p-3.5 dark:border-rose-900/40 dark:bg-rose-950/20"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                          <span className="font-mono text-xs font-bold text-rose-700 dark:text-rose-300">
                            {item.originalTopic} (P{item.originalPartition}, Offset {item.originalOffset})
                          </span>
                          <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-semibold text-rose-800 dark:bg-rose-900/60 dark:text-rose-200">
                            {item.status.toUpperCase()}
                          </span>
                        </div>

                        <button
                          onClick={() => handleRedriveDlqItem(item.id)}
                          className="flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-indigo-600 shadow-sm hover:bg-indigo-50 dark:bg-slate-800 dark:text-indigo-400"
                        >
                          <RotateCcw size={12} />
                          <span>Re-drive</span>
                        </button>
                      </div>

                      <p className="mt-2 text-xs font-medium text-rose-800 dark:text-rose-200">
                        Failure Reason: {item.errorReason}
                      </p>

                      <div className="mt-2 rounded-lg border border-rose-200/80 bg-white p-2 font-mono text-[11px] text-slate-800 dark:border-rose-900/50 dark:bg-slate-900 dark:text-slate-300">
                        {JSON.stringify(item.payload, null, 2)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: TEST PRODUCER & SIMULATOR */}
          {activeTab === "simulator" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-950/40">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                  Event Producer Bench & Chaos Engine
                </h4>
                <p className="text-[11px] text-slate-500">
                  Emit custom test messages into any topic to verify key partitioning, consumer responsiveness, and DLQ quarantine.
                </p>

                {simFeedback && (
                  <div className="mt-3 rounded-lg border border-indigo-200 bg-indigo-50 p-2.5 text-xs text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-300">
                    {simFeedback}
                  </div>
                )}

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Target Topic
                    </label>
                    <select
                      value={simTopic}
                      onChange={(e) => setSimTopic(e.target.value as KafkaTopic)}
                      className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                    >
                      {Object.keys(KAFKA_TOPIC_REGISTRY).map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Partition Key (Deterministic Hashing)
                    </label>
                    <input
                      type="text"
                      value={simKey}
                      onChange={(e) => setSimKey(e.target.value)}
                      placeholder="e.g. EMP-1001 or partition-key-01"
                      className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                    />
                  </div>
                </div>

                <div className="mt-3">
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    JSON Value Payload
                  </label>
                  <textarea
                    rows={6}
                    value={simPayload}
                    onChange={(e) => setSimPayload(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2 font-mono text-xs text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                  />
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    onClick={handleSimulateProduce}
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-700"
                  >
                    <Send size={13} />
                    <span>Produce Event to Kafka</span>
                  </button>

                  <button
                    onClick={handleSimulateFailure}
                    className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
                  >
                    <Zap size={13} />
                    <span>Simulate Poison Pill (Test DLQ)</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
