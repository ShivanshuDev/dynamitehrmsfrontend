"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Megaphone,
  Bell,
  Mail,
  Smartphone,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  X,
  RotateCcw,
  BarChart3,
  FileCheck,
  Sparkles,
  RefreshCw,
  Users,
  Building,
  TrendingUp,
  Lock,
  LayoutGrid,
  Table as TableIcon,
  AlertOctagon,
  Radio,
} from "lucide-react";
import {
  BroadcastMessage,
  BroadcastTemplate,
  BroadcastChannel,
  BroadcastFeedViewMode,
} from "@/types/broadcast";
import { BroadcastService, PRESET_TEMPLATES } from "@/services/broadcast.service";
import { metadataService } from "@/services/metadata.service";
import BroadcastCard from "@/components/broadcast/BroadcastCard";
import BroadcastTableView from "@/components/broadcast/BroadcastTableView";
import ComposeBroadcastModal from "@/components/broadcast/ComposeBroadcastModal";
import BroadcastAuditModal from "@/components/broadcast/BroadcastAuditModal";
import KafkaClusterMonitor from "@/components/kafka/KafkaClusterMonitor";
import { useAuth } from "@/providers/AuthProvider";
import { hasSubFeatureAccess, hasPermission } from "@/lib/permissions";

type BroadcastTab = "feeds" | "acknowledgments" | "scheduled" | "templates" | "analytics";

export default function BroadcastPage() {
  const { user } = useAuth();

  // Dynamic dropdown metadata and workforce records from database
  const priorities = metadataService.getBroadcastPriorities();
  const categories = metadataService.getBroadcastCategories();
  const channels = metadataService.getBroadcastChannels();
  const databaseDepartments = metadataService.getDynamicDepartments();

  // Granular Sub-feature permissions
  const canCompose = hasSubFeatureAccess(user, "bc_compose");
  const canInApp = hasSubFeatureAccess(user, "bc_inapp");
  const canEmail = hasSubFeatureAccess(user, "bc_email");
  const canPush = hasSubFeatureAccess(user, "bc_push");
  const canAck = hasSubFeatureAccess(user, "bc_ack");
  const canTemplates = hasSubFeatureAccess(user, "bc_templates");

  const activePermCount = [
    canCompose,
    canInApp,
    canEmail,
    canPush,
    canAck,
    canTemplates,
  ].filter(Boolean).length;

  const [activeTab, setActiveTab] = useState<BroadcastTab>("feeds");
  const [broadcasts, setBroadcasts] = useState<BroadcastMessage[]>([]);
  const [stats, setStats] = useState(BroadcastService.getBroadcastStats());
  const [feedViewMode, setFeedViewMode] = useState<BroadcastFeedViewMode>("cards");

  const canDelete = hasPermission(user, "broadcast", "canDelete");

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPriority, setSelectedPriority] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedChannel, setSelectedChannel] = useState<string>("all");

  // Modals state
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [activeTemplateForCompose, setActiveTemplateForCompose] =
    useState<BroadcastTemplate | null>(null);
  const [auditModalBroadcast, setAuditModalBroadcast] =
    useState<BroadcastMessage | null>(null);
  const [isKafkaOpen, setIsKafkaOpen] = useState(false);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const loadData = () => {
    const list = BroadcastService.getBroadcasts();
    setBroadcasts(list);
    setStats(BroadcastService.getBroadcastStats());
  };

  useEffect(() => {
    loadData();
    if (typeof window !== "undefined") {
      const savedMode = localStorage.getItem("hrms_broadcast_view_mode") as BroadcastFeedViewMode;
      if (savedMode === "cards" || savedMode === "table") {
        setFeedViewMode(savedMode);
      }
    }
  }, []);

  const handleSetViewMode = (mode: BroadcastFeedViewMode) => {
    setFeedViewMode(mode);
    if (typeof window !== "undefined") {
      localStorage.setItem("hrms_broadcast_view_mode", mode);
    }
  };

  const handleBroadcastCreated = (newBc: BroadcastMessage) => {
    loadData();
    showToast(
      newBc.status === "scheduled"
        ? `Broadcast scheduled successfully for ${newBc.scheduledAt ? new Date(newBc.scheduledAt).toLocaleString() : "future dispatch"}`
        : `Broadcast dispatched immediately to ${newBc.targetRecipientCount} employees across ${newBc.channels.length} channels!`
    );
  };

  const handleOpenTemplateCompose = (tpl: BroadcastTemplate) => {
    setActiveTemplateForCompose(tpl);
    setIsComposeOpen(true);
  };

  // Filtered Feeds
  const filteredBroadcasts = broadcasts.filter((bc) => {
    // Only active broadcasts on feeds tab
    if (activeTab === "feeds" && bc.status !== "active") return false;
    if (activeTab === "scheduled" && bc.status !== "scheduled") return false;
    if (activeTab === "acknowledgments" && !bc.requireAcknowledgment) return false;

    const matchesSearch =
      bc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bc.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bc.summary?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bc.tags?.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesPriority =
      selectedPriority === "all" ? true : bc.priority === selectedPriority;

    const matchesCategory =
      selectedCategory === "all" ? true : bc.category === selectedCategory;

    const matchesChannel =
      selectedChannel === "all"
        ? true
        : bc.channels.includes(selectedChannel as BroadcastChannel);

    return matchesSearch && matchesPriority && matchesCategory && matchesChannel;
  });

  const pinnedAlerts = filteredBroadcasts.filter((b) => b.pinned || b.priority === "critical");
  const regularAlerts = filteredBroadcasts.filter((b) => !b.pinned && b.priority !== "critical");
  const activeCriticalAlert = broadcasts.find(
    (b) => b.status === "active" && (b.priority === "critical" || b.category === "emergency")
  );

  return (
    <div className="space-y-6 pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 p-4 bg-slate-900 text-white rounded-2xl shadow-xl border border-slate-700 flex items-center gap-3 animate-slideUp">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Emergency Alert Floating Ticker */}
      {activeCriticalAlert && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-rose-600 via-rose-700 to-amber-600 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-rose-400/40">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <AlertOctagon className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-[10px] uppercase tracking-wider bg-white/25 px-2 py-0.5 rounded-md">
                  Emergency Broadcast
                </span>
                <span className="text-[11px] text-rose-100 font-medium">
                  {new Date(activeCriticalAlert.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <h3 className="text-sm font-bold mt-0.5 line-clamp-1">
                {activeCriticalAlert.title}
              </h3>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {activeCriticalAlert.requireAcknowledgment && (
              <button
                onClick={() => {
                  BroadcastService.acknowledgeBroadcast(
                    activeCriticalAlert.id,
                    user?.id || "current-user",
                    "Signed via Emergency Alert Ticker"
                  );
                  showToast("Emergency Directive acknowledged and signed!");
                  loadData();
                }}
                className="px-3 py-1.5 rounded-xl bg-white text-rose-700 hover:bg-rose-50 text-xs font-black shadow transition"
              >
                Acknowledge Directive
              </button>
            )}
            <button
              onClick={() => {
                setActiveTab("feeds");
                setSelectedPriority("all");
              }}
              className="px-3 py-1.5 rounded-xl bg-rose-950/40 hover:bg-rose-950/60 text-white text-xs font-semibold transition"
            >
              View Feed Notice →
            </button>
          </div>
        </div>
      )}

      {/* Header & Governance Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            <span>Corporate Communications</span>
            <span>•</span>
            <span>Enterprise Multi-Channel Feeds</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1 flex items-center gap-2.5">
            <Megaphone className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
            Broadcasts, Alerts & Announcements
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Dispatch urgent alerts, policy acknowledgments, and news across In-App, Email, Push & SMS.
          </p>
        </div>

        {/* Action Controls & Permissions Badge */}
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/permissions"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/30 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition"
            title="Configure role templates & sub-feature overrides"
          >
            <ShieldCheck className="w-4 h-4 text-indigo-500" />
            <span>Permissions: {activePermCount}/6 Active</span>
            <span className="text-[10px] text-indigo-400">• Configure →</span>
          </Link>

          <button
            onClick={loadData}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition"
            title="Refresh Feeds"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsKafkaOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/30 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition"
            title="Inspect Apache Kafka Event Stream & Cluster Health"
          >
            <Radio className="w-4 h-4 text-emerald-500 animate-pulse" />
            <span>Kafka Stream</span>
          </button>

          {canCompose ? (
            <button
              onClick={() => {
                setActiveTemplateForCompose(null);
                setIsComposeOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition"
            >
              <Plus className="w-4 h-4" />
              <span>Compose Broadcast</span>
            </button>
          ) : (
            <div
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-400 text-xs font-medium cursor-not-allowed"
              title="Compose permission revoked in Governance matrix"
            >
              <Lock className="w-4 h-4" />
              <span>Compose Restricted</span>
            </div>
          )}
        </div>
      </div>

      {/* KPI Highlights Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Total Broadcasts */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Dispatches
            </span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Megaphone className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
            {stats.totalBroadcasts}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{stats.activeAlerts} Active Live Feeds</span>
          </div>
        </div>

        {/* KPI 2: Delivery Success Rate */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Delivery Success
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-2">
            {stats.deliverySuccessRate}%
          </div>
          <div className="text-xs text-slate-500 mt-1">Across In-App, Email, Push & SMS</div>
        </div>

        {/* KPI 3: Total Audience Reached */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Audience Reach
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
            {stats.totalAudienceReached}
          </div>
          <div className="text-xs text-blue-600 dark:text-blue-400 font-medium mt-1">
            Total Recipient Touchpoints
          </div>
        </div>

        {/* KPI 4: Pending Sign-Offs */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Pending Sign-Offs
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <FileCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-600 dark:text-amber-400 mt-2">
            {stats.pendingAcknowledgments}
          </div>
          <div className="text-xs text-amber-600 dark:text-amber-400 font-medium mt-1">
            Mandatory policy compliance
          </div>
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="border-b border-slate-200 dark:border-slate-800 flex items-center gap-1 sm:gap-2 overflow-x-auto pb-px">
        {[
          { id: "feeds", label: "Live Bulletin Feed", icon: Megaphone, count: broadcasts.filter((b) => b.status === "active").length },
          { id: "acknowledgments", label: "Compliance Sign-Offs", icon: FileCheck, count: broadcasts.filter((b) => b.requireAcknowledgment).length },
          { id: "scheduled", label: "Scheduled Dispatches", icon: Clock, count: stats.scheduledCount },
          { id: "templates", label: "Preset Templates", icon: Sparkles, count: PRESET_TEMPLATES.length },
          { id: "analytics", label: "Channel Delivery Matrix", icon: BarChart3 },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as BroadcastTab)}
              className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 transition whitespace-nowrap ${
                isActive
                  ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
                  : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {typeof tab.count === "number" && (
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full ${
                    isActive
                      ? "bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 font-bold"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: FEEDS */}
      {activeTab === "feeds" && (
        <div className="space-y-6 animate-fadeIn">
          {/* Search & Filter Toolbar */}
          <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-xs">
            {/* Top: Full-Width Search */}
            <div className="relative w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search announcements, tags, or keywords..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 text-xs bg-slate-50/50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 outline-none transition focus:border-indigo-600 focus:bg-white dark:focus:bg-slate-800"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Bottom: Responsive Filter Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-2.5 items-center">
              {/* Priority Filter */}
              <select
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value)}
                className="w-full text-xs bg-slate-50/50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600"
              >
                <option value="all">All Priorities</option>
                {priorities.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>

              {/* Category Filter */}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full text-xs bg-slate-50/50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600"
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>

              {/* Channel Filter */}
              <select
                value={selectedChannel}
                onChange={(e) => setSelectedChannel(e.target.value)}
                className="w-full text-xs bg-slate-50/50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600"
              >
                <option value="all">All Channels</option>
                {channels.map((ch) => (
                  <option key={ch.value} value={ch.value}>
                    {ch.label}
                  </option>
                ))}
              </select>

              {/* View Mode Toggle: Cards vs Table */}
              <div className="flex h-9 items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-2.5 dark:border-slate-700 dark:bg-slate-800/80">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">View</span>
                <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => handleSetViewMode("cards")}
                    className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold transition cursor-pointer ${
                      feedViewMode === "cards"
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                    }`}
                    title="Grid Cards View"
                  >
                    <LayoutGrid className="w-3 h-3" />
                    <span>Cards</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetViewMode("table")}
                    className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold transition cursor-pointer ${
                      feedViewMode === "table"
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                    }`}
                    title="Table View"
                  >
                    <TableIcon className="w-3 h-3" />
                    <span>Table</span>
                  </button>
                </div>
              </div>

              {/* Reset or Count */}
              {(searchTerm || selectedPriority !== "all" || selectedCategory !== "all" || selectedChannel !== "all") ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedPriority("all");
                    setSelectedCategory("all");
                    setSelectedChannel("all");
                  }}
                  className="flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/80 px-3 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-400 dark:hover:bg-rose-900/60 cursor-pointer"
                >
                  <RotateCcw size={13} />
                  <span>Reset Filters</span>
                </button>
              ) : (
                <div className="hidden lg:flex h-9 items-center justify-center rounded-xl border border-dashed border-slate-200 px-3 text-[11px] font-medium text-slate-400 dark:border-slate-800">
                  <span>Showing {filteredBroadcasts.length} bulletins</span>
                </div>
              )}
            </div>
          </div>

          {/* FEED CONTENT: TABLE VIEW vs CARDS VIEW */}
          {feedViewMode === "table" ? (
            <BroadcastTableView
              broadcasts={filteredBroadcasts}
              onOpenAudit={(bc) => setAuditModalBroadcast(bc)}
              onRefresh={loadData}
              canDelete={canDelete}
            />
          ) : (
            <div className="space-y-6">
              {/* Pinned / Critical Priority Section */}
              {pinnedAlerts.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                    <ShieldAlert className="w-4 h-4" />
                    <span>Priority Emergency & Pinned Notices ({pinnedAlerts.length})</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {pinnedAlerts.map((b) => (
                      <BroadcastCard
                        key={b.id}
                        broadcast={b}
                        onOpenAudit={(bc) => setAuditModalBroadcast(bc)}
                        onRefresh={loadData}
                        canDelete={canDelete}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Regular Announcements Feed */}
              <div className="space-y-3">
                {pinnedAlerts.length > 0 && (
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    General Company Bulletins ({regularAlerts.length})
                  </div>
                )}

                {regularAlerts.length === 0 && pinnedAlerts.length === 0 ? (
                  <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <Megaphone className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-700 mb-3" />
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      No broadcasts found
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Try adjusting your search query or priority filters.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {regularAlerts.map((b) => (
                      <BroadcastCard
                        key={b.id}
                        broadcast={b}
                        onOpenAudit={(bc) => setAuditModalBroadcast(bc)}
                        onRefresh={loadData}
                        canDelete={canDelete}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: COMPLIANCE SIGN-OFFS */}
      {activeTab === "acknowledgments" && (
        <div className="space-y-6 animate-fadeIn">
          <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-indigo-950 dark:text-indigo-200 flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                Mandatory Policy Sign-Offs & Legal Compliance Tracking
              </h3>
              <p className="text-xs text-indigo-800/80 dark:text-indigo-300/80 mt-0.5">
                Every employee sign-off logs an immutable audit trail with timestamp, IP, and
                electronic signature.
              </p>
            </div>
            <Link
              href="/permissions"
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shrink-0 transition"
            >
              Auditor Permissions →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {broadcasts
              .filter((b) => b.requireAcknowledgment)
              .map((b) => (
                <BroadcastCard
                  key={b.id}
                  broadcast={b}
                  onOpenAudit={(bc) => setAuditModalBroadcast(bc)}
                  onRefresh={loadData}
                />
              ))}
          </div>
        </div>
      )}

      {/* TAB 3: SCHEDULED DISPATCHES */}
      {activeTab === "scheduled" && (
        <div className="space-y-6 animate-fadeIn">
          {broadcasts.filter((b) => b.status === "scheduled").length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              <Clock className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-700 mb-3" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                No scheduled dispatches
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                When you compose an announcement with a future date-time, it will appear here for
                scheduled automated delivery across all designated channels.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {broadcasts
                .filter((b) => b.status === "scheduled")
                .map((b) => (
                  <BroadcastCard
                    key={b.id}
                    broadcast={b}
                    onOpenAudit={(bc) => setAuditModalBroadcast(bc)}
                    onRefresh={loadData}
                  />
                ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: PRESET TEMPLATES */}
      {activeTab === "templates" && (
        <div className="space-y-6 animate-fadeIn">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Corporate Announcement Presets & Standards
              </h3>
              <p className="text-xs text-slate-500">
                Pre-configured multi-channel announcement templates adhering to corporate governance
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PRESET_TEMPLATES.map((tpl) => (
              <div
                key={tpl.id}
                className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 transition flex flex-col justify-between shadow-xs group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {tpl.category.replace("_", " ")}
                    </span>
                    <span className="text-xs font-semibold uppercase text-indigo-600 dark:text-indigo-400">
                      {tpl.priority}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                    {tpl.title}
                  </h4>

                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">
                    {tpl.description}
                  </p>

                  <div className="pt-2 flex items-center gap-1.5 flex-wrap">
                    {tpl.defaultChannels.map((c) => (
                      <span
                        key={c}
                        className="text-[10px] px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold"
                      >
                        {c.replace("_", " ").toUpperCase()}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    {tpl.requireAcknowledgmentDefault ? "Requires Sign-off" : "Informational"}
                  </span>
                  <button
                    onClick={() => handleOpenTemplateCompose(tpl)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition"
                  >
                    Use Template →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: ANALYTICS & CHANNEL DELIVERY MATRIX */}
      {activeTab === "analytics" && (
        <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Channel Reach Distribution */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-500" />
                Delivery Channel Touchpoints
              </h3>
              <div className="space-y-3">
                {[
                  { name: "In-App Sticky Banner & Bell", count: 96, pct: 100, icon: Bell },
                  { name: "Corporate Email Blasts", count: 72, pct: 75, icon: Mail },
                  { name: "Mobile App Push", count: 62, pct: 64, icon: Smartphone },
                  { name: "Emergency SMS Gateway", count: 38, pct: 39, icon: MessageSquare },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                          <Icon className="w-3.5 h-3.5 text-slate-400" /> {item.name}
                        </span>
                        <span className="text-slate-500">{item.count} Dispatches</span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-indigo-600 h-full rounded-full"
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Audience Taxonomy Distribution */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Building className="w-4 h-4 text-indigo-500" />
                Departmental Delivery Mix
              </h3>
              <div className="space-y-2 text-xs">
                {databaseDepartments.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40"
                  >
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {d.name}
                    </span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                      100%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Compliance & SLA Metrics */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                Governance & Read Speed SLAs
              </h3>
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                  <div className="text-slate-500 text-[11px]">Median Acknowledgment Time</div>
                  <div className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                    1.8 Business Hours
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                  <div className="text-slate-500 text-[11px]">Emergency Push Latency</div>
                  <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                    &lt; 340 Milliseconds
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                  <div className="text-slate-500 text-[11px]">Audit Roster Export Formats</div>
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-0.5">
                    CSV, JSON, Immutable Audit Trail
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Compose Broadcast Modal */}
      <ComposeBroadcastModal
        isOpen={isComposeOpen}
        onClose={() => setIsComposeOpen(false)}
        onBroadcastCreated={handleBroadcastCreated}
        initialTemplate={activeTemplateForCompose}
      />

      {/* Recipient Compliance Audit Modal */}
      {auditModalBroadcast && (
        <BroadcastAuditModal
          broadcast={auditModalBroadcast}
          isOpen={!!auditModalBroadcast}
          onClose={() => setAuditModalBroadcast(null)}
          onRefreshBroadcasts={loadData}
        />
      )}

      {/* Apache Kafka Event Stream & Telemetry Monitor */}
      <KafkaClusterMonitor
        isOpen={isKafkaOpen}
        onClose={() => setIsKafkaOpen(false)}
      />
    </div>
  );
}
