"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  LifeBuoy,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  Eye,
  Trash2,
  Sparkles,
  Download,
  RotateCcw,
  BookOpen,
  UserCheck,
  ShieldAlert,
  ThumbsUp,
  FileText,
  ChevronRight,
  ChevronLeft,
  X,
  Tag,
  ArrowRight,
  AlertTriangle,
} from "lucide-react";
import {
  HelpdeskTicket,
  TicketStatus,
  TicketCategory,
  KnowledgeBaseArticle,
} from "@/types/helpdesk";
import { helpdeskService } from "@/services/helpdesk.service";
import { TicketModal } from "@/components/helpdesk/TicketModal";
import { TicketDetailModal } from "@/components/helpdesk/TicketDetailModal";
import { UserAvatar } from "@/components/common/UserAvatar";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import toast from "react-hot-toast";
import { useConfirm } from "@/providers/ConfirmProvider";

type TabKey = "all" | "my" | "assigned" | "sla" | "kb";

const STATUS_FILTER_OPTIONS: SelectOption[] = [
  { value: "all", label: "All Statuses" },
  { value: "open", label: "Open", colorDot: "#f59e0b", badge: "Open", badgeColor: "amber" },
  { value: "in_progress", label: "In Progress", colorDot: "#6366f1", badge: "Active", badgeColor: "indigo" },
  { value: "resolved", label: "Resolved", colorDot: "#10b981", badge: "Done", badgeColor: "emerald" },
];

const CATEGORY_FILTER_OPTIONS: SelectOption[] = [
  { value: "all", label: "All Categories" },
  { value: "Payroll & Compensation", label: "Payroll & Compensation", colorDot: "#10b981" },
  { value: "Attendance & Leave", label: "Attendance & Leave", colorDot: "#3b82f6" },
  { value: "IT & Hardware Assets", label: "IT & Hardware Assets", colorDot: "#6366f1" },
  { value: "HR Policies & Benefits", label: "HR Policies & Benefits", colorDot: "#8b5cf6" },
  { value: "Workplace & Facilities", label: "Workplace & Facilities", colorDot: "#06b6d4" },
  { value: "General Grievance", label: "General Grievance", colorDot: "#ec4899" },
];

const PRIORITY_FILTER_OPTIONS: SelectOption[] = [
  { value: "all", label: "All Priorities" },
  { value: "urgent", label: "Urgent Priority", colorDot: "#f43f5e", badge: "Urgent", badgeColor: "rose" },
  { value: "high", label: "High Priority", colorDot: "#f59e0b", badge: "High", badgeColor: "amber" },
  { value: "medium", label: "Medium Priority", colorDot: "#6366f1", badge: "Medium", badgeColor: "indigo" },
  { value: "low", label: "Low Priority", colorDot: "#64748b", badge: "Low", badgeColor: "slate" },
];

export default function HelpdeskPage() {
  const { confirm } = useConfirm();
  const [tickets, setTickets] = useState<HelpdeskTicket[]>([]);
  const [knowledgeBase, setKnowledgeBase] = useState<KnowledgeBaseArticle[]>([]);
  const [activeTab, setActiveTab] = useState<TabKey>("all");

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");

  // Knowledge Base State
  const [kbSearch, setKbSearch] = useState("");
  const [kbCategory, setKbCategory] = useState<string>("all");
  const [expandedKbId, setExpandedKbId] = useState<string | null>(null);
  const [upvotedArticles, setUpvotedArticles] = useState<Record<string, number>>({});

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Modals
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [initialCategoryForNew, setInitialCategoryForNew] = useState<TicketCategory | undefined>(undefined);
  const [selectedTicket, setSelectedTicket] = useState<HelpdeskTicket | null>(null);

  const loadData = () => {
    const list = helpdeskService.getTickets();
    setTickets(list);
    setKnowledgeBase(helpdeskService.getKnowledgeBase());

    // Sync selected ticket if opened
    if (selectedTicket) {
      const refreshed = list.find((t) => t.id === selectedTicket.id);
      if (refreshed) setSelectedTicket(refreshed);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateTicket = (ticket: Partial<HelpdeskTicket>) => {
    helpdeskService.createTicket(ticket);
    toast.success("Support ticket raised successfully!");
    loadData();
  };

  const handleUpdateStatus = (id: string, status: TicketStatus, notes?: string, agent?: string) => {
    helpdeskService.updateTicketStatus(id, status, notes, agent);
    loadData();
  };

  const handleDeleteTicket = async (id: string) => {
    const isConfirmed = await confirm({
      title: "Delete Support Ticket",
      message: "Are you sure you want to permanently delete this helpdesk ticket record? This cannot be undone.",
      confirmText: "Delete Ticket",
      cancelText: "Cancel",
      isDestructive: true,
    });
    if (!isConfirmed) return;
    helpdeskService.deleteTicket(id);
    toast.success("Ticket record removed.");
    loadData();
  };

  const handleResetDefaults = () => {
    helpdeskService.resetToDefault();
    toast.success("Restored demo tickets and SLA deadlines.");
    loadData();
  };

  const handleUpvoteKb = (articleId: string) => {
    setUpvotedArticles((prev) => ({
      ...prev,
      [articleId]: (prev[articleId] || 0) + 1,
    }));
    toast.success("Marked as helpful! Thank you.");
  };

  // SLA Calculation helper
  const getSlaBadge = (ticket: HelpdeskTicket) => {
    if (ticket.status === "resolved" || ticket.status === "closed") {
      return { text: "SLA Met", color: "emerald", isBreached: false };
    }
    if (!ticket.slaDeadline) {
      return { text: `${ticket.slaDueHours}h target`, color: "slate", isBreached: false };
    }
    const diff = new Date(ticket.slaDeadline).getTime() - Date.now();
    const isBreached = diff < 0;
    const absDiff = Math.abs(diff);
    const hours = Math.floor(absDiff / 3600000);
    const minutes = Math.floor((absDiff % 3600000) / 60000);

    if (isBreached) {
      return {
        text: `Breached by ${hours > 0 ? `${hours}h ` : ""}${minutes}m`,
        color: "rose",
        isBreached: true,
      };
    }
    if (hours < 4) {
      return {
        text: `${hours}h ${minutes}m left`,
        color: "rose",
        isBreached: false,
      };
    }
    if (hours < 12) {
      return {
        text: `${hours}h ${minutes}m left`,
        color: "amber",
        isBreached: false,
      };
    }
    return {
      text: `${hours}h ${minutes}m left`,
      color: "emerald",
      isBreached: false,
    };
  };

  // Aggregates
  const totalTickets = tickets.length;
  const openTickets = tickets.filter((t) => t.status === "open");
  const inProgressTickets = tickets.filter((t) => t.status === "in_progress");
  const resolvedTickets = tickets.filter((t) => t.status === "resolved");
  const resolvedRate = totalTickets > 0 ? Math.round((resolvedTickets.length / totalTickets) * 100) : 100;

  // Urgent SLA Radar Tickets (< 12h or breached)
  const slaRadarTickets = useMemo(() => {
    return tickets.filter((t) => {
      if (t.status === "resolved" || t.status === "closed") return false;
      if (!t.slaDeadline) return false;
      const diff = new Date(t.slaDeadline).getTime() - Date.now();
      return diff < 12 * 3600000; // less than 12h or breached
    });
  }, [tickets]);

  // Tab Filtering
  const tabFilteredTickets = useMemo(() => {
    switch (activeTab) {
      case "my":
        return tickets.filter((t) => t.employeeId === "WD-1001");
      case "assigned":
        return tickets.filter(
          (t) =>
            t.assignedToAgent?.includes("Ananya") ||
            t.assignedToAgent?.includes("Aarav") ||
            t.assignedToAgent?.includes("Vikram")
        );
      case "sla":
        return slaRadarTickets;
      case "all":
      default:
        return tickets;
    }
  }, [tickets, activeTab, slaRadarTickets]);

  // Multi-Filter Search
  const filteredTickets = useMemo(() => {
    return tabFilteredTickets.filter((t) => {
      const q = search.toLowerCase().trim();
      const matchesSearch =
        q === "" ||
        t.ticketNumber.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.employeeName.toLowerCase().includes(q) ||
        t.department.toLowerCase().includes(q);

      const matchesStatus = statusFilter === "all" || t.status === statusFilter;
      const matchesCategory = categoryFilter === "all" || t.category === categoryFilter;
      const matchesPriority = priorityFilter === "all" || t.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
    });
  }, [tabFilteredTickets, search, statusFilter, categoryFilter, priorityFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredTickets.length / pageSize) || 1;
  const paginatedTickets = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredTickets.slice(start, start + pageSize);
  }, [filteredTickets, currentPage, pageSize]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, categoryFilter, priorityFilter, activeTab]);

  // Export to CSV
  const handleExportCsv = () => {
    if (filteredTickets.length === 0) {
      toast.error("No ticket records to export.");
      return;
    }

    const headers = [
      "Ticket Number",
      "Employee Name",
      "Employee ID",
      "Department",
      "Subject",
      "Category",
      "Priority",
      "Status",
      "Assigned Agent",
      "Created Date",
      "Resolved Date",
      "SLA Deadline",
    ];

    const rows = filteredTickets.map((t) => [
      `"${t.ticketNumber}"`,
      `"${t.employeeName}"`,
      `"${t.employeeId}"`,
      `"${t.department}"`,
      `"${t.subject.replace(/"/g, '""')}"`,
      `"${t.category}"`,
      `"${t.priority}"`,
      `"${t.status}"`,
      `"${t.assignedToAgent || "Unassigned"}"`,
      `"${t.createdAt}"`,
      `"${t.resolvedAt || "N/A"}"`,
      `"${t.slaDeadline || "N/A"}"`,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `HR_Helpdesk_Tickets_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success(`Exported ${filteredTickets.length} ticket records.`);
  };

  const isFiltered =
    search.trim() !== "" ||
    statusFilter !== "all" ||
    categoryFilter !== "all" ||
    priorityFilter !== "all";

  const handleClearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setCategoryFilter("all");
    setPriorityFilter("all");
  };

  // Filtered Knowledge Base Articles
  const filteredKb = useMemo(() => {
    return knowledgeBase.filter((art) => {
      const q = kbSearch.toLowerCase().trim();
      const matchesSearch =
        q === "" ||
        art.title.toLowerCase().includes(q) ||
        art.summary.toLowerCase().includes(q) ||
        art.tags.some((tag) => tag.toLowerCase().includes(q));

      const matchesCat = kbCategory === "all" || art.category === kbCategory;
      return matchesSearch && matchesCat;
    });
  }, [knowledgeBase, kbSearch, kbCategory]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              HR Helpdesk & Service Tickets
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Sparkles size={11} /> Enterprise HRSD
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            Employee service requests, SLA escalation countdowns, internal HR notes, and self-service knowledge base
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 transition"
            title="Restore default demo tickets"
          >
            <RotateCcw size={14} />
            <span className="hidden md:inline">Reset Demo</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setInitialCategoryForNew(undefined);
              setIsSubmitModalOpen(true);
            }}
            className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 hover:bg-indigo-700 transition active:scale-95"
          >
            <Plus size={16} />
            <span>Raise Support Ticket</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Tickets</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
              <LifeBuoy size={16} />
            </div>
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">{totalTickets} Inquiries</p>
          <p className="mt-1 text-[11px] text-slate-400">Recorded workforce inquiries</p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Open & In Queue</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400">
              <Clock size={16} />
            </div>
          </div>
          <p className="mt-2 text-2xl font-black text-amber-600 dark:text-amber-400">
            {openTickets.length + inProgressTickets.length} Active
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            {openTickets.length} new, {inProgressTickets.length} in progress
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Resolved Rate</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400">
              <CheckCircle2 size={16} />
            </div>
          </div>
          <p className="mt-2 text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono">{resolvedRate}%</p>
          <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
            {resolvedTickets.length} closed satisfactorily
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">SLA Radar Escalations</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400">
              <AlertCircle size={16} />
            </div>
          </div>
          <p className="mt-2 text-2xl font-black text-rose-600 dark:text-rose-400 font-mono">
            {slaRadarTickets.length} Urgent
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Under 12h or breached</p>
        </div>
      </div>

      {/* Main Tab Navigation Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-slate-200 pb-1 text-xs font-bold dark:border-slate-800">
        <button
          type="button"
          onClick={() => setActiveTab("all")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 transition whitespace-nowrap ${
            activeTab === "all"
              ? "bg-indigo-50 text-indigo-700 shadow-2xs dark:bg-indigo-950/60 dark:text-indigo-300"
              : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          }`}
        >
          <LifeBuoy size={15} />
          <span>All Inquiries Directory</span>
          <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] dark:bg-slate-800">
            {tickets.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("my")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 transition whitespace-nowrap ${
            activeTab === "my"
              ? "bg-indigo-50 text-indigo-700 shadow-2xs dark:bg-indigo-950/60 dark:text-indigo-300"
              : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          }`}
        >
          <UserCheck size={15} />
          <span>My Tickets</span>
          <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] dark:bg-slate-800">
            {tickets.filter((t) => t.employeeId === "WD-1001").length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("assigned")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 transition whitespace-nowrap ${
            activeTab === "assigned"
              ? "bg-indigo-50 text-indigo-700 shadow-2xs dark:bg-indigo-950/60 dark:text-indigo-300"
              : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          }`}
        >
          <LifeBuoy size={15} />
          <span>Assigned to Me</span>
          <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] dark:bg-slate-800">
            {
              tickets.filter(
                (t) =>
                  t.assignedToAgent?.includes("Ananya") ||
                  t.assignedToAgent?.includes("Aarav") ||
                  t.assignedToAgent?.includes("Vikram")
              ).length
            }
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("sla")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 transition whitespace-nowrap ${
            activeTab === "sla"
              ? "bg-rose-50 text-rose-700 shadow-2xs dark:bg-rose-950/60 dark:text-rose-300"
              : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          }`}
        >
          <Clock size={15} className={slaRadarTickets.length > 0 ? "text-rose-500 animate-pulse" : ""} />
          <span>SLA Escalation Radar</span>
          {slaRadarTickets.length > 0 && (
            <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-black text-white">
              {slaRadarTickets.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("kb")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 transition whitespace-nowrap ${
            activeTab === "kb"
              ? "bg-indigo-50 text-indigo-700 shadow-2xs dark:bg-indigo-950/60 dark:text-indigo-300"
              : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          }`}
        >
          <BookOpen size={15} />
          <span>Knowledge Base & FAQs</span>
          <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] dark:bg-slate-800">
            {knowledgeBase.length}
          </span>
        </button>
      </div>

      {/* Main Content Area */}
      {activeTab === "kb" ? (
        /* Knowledge Base Tab View */
        <div className="space-y-5">
          {/* KB Search and Filter Toolbar */}
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-2xs dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search knowledge base articles, policies, or tax keywords..."
                value={kbSearch}
                onChange={(e) => setKbSearch(e.target.value)}
                className="w-full rounded-xl bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-800 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="flex items-center gap-2">
              <CustomSelect
                value={kbCategory}
                onChange={(val) => setKbCategory(val)}
                options={CATEGORY_FILTER_OPTIONS}
                placeholder="Category filter..."
                size="sm"
              />
              {(kbSearch || kbCategory !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setKbSearch("");
                    setKbCategory("all");
                  }}
                  className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* KB Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredKb.map((art) => {
              const isExpanded = expandedKbId === art.id;
              const helpfulCount = art.helpfulCount + (upvotedArticles[art.id] || 0);

              return (
                <div
                  key={art.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 transition hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400">
                        {art.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleUpvoteKb(art.id)}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-500 hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-slate-800"
                      >
                        <ThumbsUp size={12} />
                        <span>{helpfulCount} found helpful</span>
                      </button>
                    </div>

                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug">
                      {art.title}
                    </h3>
                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {art.summary}
                    </p>

                    {/* Expandable full content */}
                    {isExpanded && (
                      <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                        {art.content}
                      </div>
                    )}

                    {/* Tag Pills */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {art.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[9.5px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                        >
                          <Tag size={9} />
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setExpandedKbId(isExpanded ? null : art.id)}
                      className="text-xs font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                    >
                      {isExpanded ? "Collapse Guide" : "Read Full Solution →"}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setInitialCategoryForNew(art.category);
                        setIsSubmitModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition"
                    >
                      <span>Need Help? Raise Ticket</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Table Directory View */
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          {/* Top Card Header Banner (Standardized with EmployeeTable) */}
          <div className="flex flex-col justify-between gap-3 border-b border-slate-200/80 bg-slate-50/60 px-5 py-4 dark:border-slate-800 dark:bg-slate-900/60 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {activeTab === "all"
                    ? "Service Requests & Inquiries Directory"
                    : activeTab === "my"
                    ? "My Personal Support Requests"
                    : activeTab === "assigned"
                    ? "Inquiries Assigned to My Desk"
                    : "SLA Escalation Radar & Urgent Queue"}
                </h3>
                <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-black text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  Showing {filteredTickets.length} of {tabFilteredTickets.length} inquiries
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {activeTab === "sla"
                  ? "Time-critical and breached support tickets requiring immediate supervisor intervention"
                  : "Live SLA countdowns, priority triage, and multi-channel resolution threads"}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition"
              >
                <Download size={13} />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* Filter Toolbar */}
          <div className="flex flex-col gap-3 border-b border-slate-100 p-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search ticket #, subject, employee, or department..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl bg-slate-50 py-1.5 pl-8 pr-8 text-xs text-slate-800 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:bg-slate-800 dark:text-slate-100"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <CustomSelect
                value={statusFilter}
                onChange={(val) => setStatusFilter(val)}
                options={STATUS_FILTER_OPTIONS}
                placeholder="Filter status..."
                size="sm"
              />

              <CustomSelect
                value={categoryFilter}
                onChange={(val) => setCategoryFilter(val)}
                options={CATEGORY_FILTER_OPTIONS}
                placeholder="Filter category..."
                size="sm"
              />

              <CustomSelect
                value={priorityFilter}
                onChange={(val) => setPriorityFilter(val)}
                options={PRIORITY_FILTER_OPTIONS}
                placeholder="Filter priority..."
                size="sm"
              />

              {isFiltered && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 transition"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Table Container */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 dark:text-slate-200">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Ticket #</th>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Subject & Category</th>
                  <th className="px-4 py-3 text-center">Priority</th>
                  <th className="px-4 py-3">SLA Countdown</th>
                  <th className="px-4 py-3">Assigned Specialist</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {paginatedTickets.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center text-slate-400">
                      <LifeBuoy size={32} className="mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                      <p className="font-bold text-slate-700 dark:text-slate-300">No support tickets found</p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Try adjusting your filters or raise a new inquiry
                      </p>
                    </td>
                  </tr>
                ) : (
                  paginatedTickets.map((tkt) => {
                    const sla = getSlaBadge(tkt);

                    return (
                      <tr
                        key={tkt.id}
                        className="group transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                      >
                        {/* Ticket Number */}
                        <td className="px-4 py-3 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                          <button
                            type="button"
                            onClick={() => setSelectedTicket(tkt)}
                            className="hover:underline flex items-center gap-1 font-mono"
                          >
                            <span>{tkt.ticketNumber}</span>
                          </button>
                        </td>

                        {/* Employee */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <UserAvatar
                              name={tkt.isAnonymous ? "Anon" : tkt.employeeName}
                              size="sm"
                              shape="circle"
                            />
                            <div>
                              <p className="font-bold text-slate-900 dark:text-white">
                                {tkt.isAnonymous ? "Anonymous Employee" : tkt.employeeName}
                              </p>
                              <span className="text-[10px] text-slate-400">
                                {tkt.employeeId} • {tkt.department}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Subject & Category */}
                        <td className="px-4 py-3 max-w-xs">
                          <div>
                            <p className="font-bold text-slate-800 dark:text-slate-200 line-clamp-1">
                              {tkt.subject}
                            </p>
                            <span className="text-[10px] text-slate-400">{tkt.category}</span>
                          </div>
                        </td>

                        {/* Priority */}
                        <td className="px-4 py-3 text-center">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-bold uppercase ${
                              tkt.priority === "urgent"
                                ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200/60 dark:border-rose-900/40"
                                : tkt.priority === "high"
                                ? "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200/60 dark:border-amber-900/40"
                                : tkt.priority === "medium"
                                ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-900/40"
                                : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                            }`}
                          >
                            <span className="h-1 w-1 rounded-full bg-current" />
                            {tkt.priority}
                          </span>
                        </td>

                        {/* SLA Due Countdown */}
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-0.5 text-[11px] font-mono font-bold ${
                              sla.color === "rose"
                                ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200/60 dark:border-rose-900/40"
                                : sla.color === "amber"
                                ? "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200/60 dark:border-amber-900/40"
                                : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-900/40"
                            }`}
                          >
                            <Clock size={11} className={sla.isBreached ? "animate-pulse" : ""} />
                            <span>{sla.text}</span>
                          </span>
                        </td>

                        {/* Assigned Specialist */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <UserAvatar
                              name={tkt.assignedToAgent || "Unassigned"}
                              size="sm"
                              shape="circle"
                            />
                            <div className="truncate">
                              <p className="font-semibold text-slate-800 dark:text-slate-200 truncate text-[11px]">
                                {tkt.assignedToAgent || "Unassigned"}
                              </p>
                              <span className="text-[9.5px] text-slate-400 truncate block">
                                {tkt.assignedToAgentRole || "Queue"}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Status */}
                        <td className="px-4 py-3 text-center">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                              tkt.status === "resolved"
                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                                : tkt.status === "in_progress"
                                ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400"
                                : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400"
                            }`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            {tkt.status.replace("_", " ")}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setSelectedTicket(tkt)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400 transition"
                              title="Open Detail Workspace"
                            >
                              <Eye size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteTicket(tkt.id)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 transition"
                              title="Delete Ticket"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer with Pagination */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row">
            <span>
              Page {currentPage} of {totalPages} ({filteredTickets.length} total records)
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ChevronLeft size={13} />
                <span>Prev</span>
              </button>

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <span>Next</span>
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ticket Submit Modal */}
      {isSubmitModalOpen && (
        <TicketModal
          isOpen={isSubmitModalOpen}
          initialCategory={initialCategoryForNew}
          onSave={handleCreateTicket}
          onClose={() => setIsSubmitModalOpen(false)}
        />
      )}

      {/* Ticket Detail Modal Workspace */}
      {selectedTicket && (
        <TicketDetailModal
          isOpen={!!selectedTicket}
          ticket={selectedTicket}
          onUpdateStatus={handleUpdateStatus}
          onTicketUpdated={loadData}
          onClose={() => setSelectedTicket(null)}
        />
      )}
    </div>
  );
}

