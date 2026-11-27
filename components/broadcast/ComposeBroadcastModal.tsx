"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import {
  X,
  Megaphone,
  Bell,
  Mail,
  Smartphone,
  MessageSquare,
  AlertOctagon,
  ShieldAlert,
  Info,
  Calendar,
  CheckCircle,
  Users,
  Building,
  Building2,
  MapPin,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Eye,
  Lock,
  Tag,
  Clock,
  UploadCloud,
  Image as ImageIcon,
  Paperclip,
  Trash2,
  User,
  Pin,
  Plus,
  ChevronDown,
  Check,
  FileText,
} from "lucide-react";
import {
  BroadcastMessage,
  BroadcastCategory,
  BroadcastPriority,
  BroadcastChannel,
  BroadcastTargetType,
  BroadcastTemplate,
  BroadcastAttachment,
  BroadcastMention,
} from "@/types/broadcast";
import { BroadcastService, PRESET_TEMPLATES } from "@/services/broadcast.service";
import { metadataService } from "@/services/metadata.service";
import { useAuth } from "@/providers/AuthProvider";
import { hasSubFeatureAccess } from "@/lib/permissions";

interface ComposeBroadcastModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBroadcastCreated: (broadcast: BroadcastMessage) => void;
  initialTemplate?: BroadcastTemplate | null;
}

export default function ComposeBroadcastModal({
  isOpen,
  onClose,
  onBroadcastCreated,
  initialTemplate,
}: ComposeBroadcastModalProps) {
  const { user } = useAuth();

  // Sub-feature permissions
  const canSendEmail = hasSubFeatureAccess(user, "bc_email");
  const canSendPush = hasSubFeatureAccess(user, "bc_push");
  const canRequireAck = hasSubFeatureAccess(user, "bc_ack");

  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Form State
  const [title, setTitle] = useState(initialTemplate?.subjectTemplate || "");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState(initialTemplate?.bodyTemplate || "");
  const [category, setCategory] = useState<BroadcastCategory>(
    initialTemplate?.category || "announcement"
  );
  const [priority, setPriority] = useState<BroadcastPriority>(
    initialTemplate?.priority || "normal"
  );
  const [channels, setChannels] = useState<BroadcastChannel[]>(
    initialTemplate?.defaultChannels || ["in_app", "email"]
  );

  // Audience State
  const [targetType, setTargetType] = useState<BroadcastTargetType>("all");
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const [selectedDesignations, setSelectedDesignations] = useState<string[]>([]);
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<string[]>([]);

  // Compliance & Scheduling
  const [requireAcknowledgment, setRequireAcknowledgment] = useState(
    initialTemplate?.requireAcknowledgmentDefault || false
  );
  const [acknowledgmentDeadline, setAcknowledgmentDeadline] = useState("");
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledDate, setScheduledDate] = useState("");
  const [actionButtonLabel, setActionButtonLabel] = useState("");
  const [actionButtonUrl, setActionButtonUrl] = useState("");
  const [actionButtonVariant, setActionButtonVariant] = useState<"primary" | "secondary" | "danger">(
    "primary"
  );
  const [bannerImageUrl, setBannerImageUrl] = useState("");
  const [bannerImageMode, setBannerImageMode] = useState<"upload" | "url">("upload");
  const [bannerImageName, setBannerImageName] = useState("");
  const [tagInput, setTagInput] = useState("Announcement");
  const [attachedFiles, setAttachedFiles] = useState<BroadcastAttachment[]>([]);
  const [activeMentions, setActiveMentions] = useState<BroadcastMention[]>([]);
  const [allowComments, setAllowComments] = useState(true);
  const [isPinned, setIsPinned] = useState(false);
  const [activeMentionDropdown, setActiveMentionDropdown] = useState<"dept" | "emp" | "grp" | null>(null);
  const [mentionEmpSearch, setMentionEmpSearch] = useState("");

  // Device Preview tab
  const [previewTab, setPreviewTab] = useState<"in_app" | "email" | "push">("in_app");

  if (!isOpen) return null;

  // Dynamic metadata & workforce taxonomy from database
  const categories = metadataService.getBroadcastCategories();
  const priorities = metadataService.getBroadcastPriorities();
  const channelsList = metadataService.getBroadcastChannels();
  const targetTiers = metadataService.getBroadcastTargetTiers();

  const allDepartments: string[] = metadataService.getDynamicDepartments().map((d) => d.name);
  const allBranches: string[] = metadataService.getDynamicBranchNames();
  const allDesignations: string[] = metadataService.getDynamicDesignations();
  const dynamicEmployees = metadataService.getDynamicEmployees();
  const allGroups: string[] = metadataService.getDynamicGroups();

  const filteredMentionEmployees = dynamicEmployees.filter((emp) =>
    mentionEmpSearch
      ? `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(mentionEmpSearch.toLowerCase()) ||
        emp.designation.toLowerCase().includes(mentionEmpSearch.toLowerCase())
      : true
  ).slice(0, 8);

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      toast.error("Image file size exceeds 8MB limit.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setBannerImageUrl(event.target.result as string);
        setBannerImageName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDocumentFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const sizeFormatted =
        file.size > 1024 * 1024
          ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
          : `${Math.round(file.size / 1024)} KB`;

      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        const newAttachment: BroadcastAttachment = {
          id: `att-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          name: file.name,
          size: sizeFormatted,
          type: file.type || file.name.split(".").pop() || "doc",
          dataUrl,
          uploadedAt: new Date().toISOString(),
        };
        setAttachedFiles((prev) => [...prev, newAttachment]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachedFiles((prev) => prev.filter((a) => a.id !== id));
  };

  const insertMention = (type: "department" | "employee" | "group", id: string, name: string) => {
    const token = `@${name}`;
    setContent((prev) => prev + (prev.endsWith(" ") || prev === "" ? "" : " ") + token + " ");
    if (!activeMentions.some((m) => m.id === id && m.type === type)) {
      setActiveMentions((prev) => [...prev, { type, id, label: token }]);
    }
    setActiveMentionDropdown(null);
  };

  // Real-time audience count
  const calculatedAudience = BroadcastService.calculateTargetAudience({
    targetType,
    departments: selectedDepartments,
    branches: selectedBranches,
    designations: selectedDesignations,
    employeeIds: selectedEmployeeIds,
  });

  const handleApplyTemplate = (tpl: BroadcastTemplate) => {
    setTitle(tpl.subjectTemplate);
    setContent(tpl.bodyTemplate);
    setCategory(tpl.category);
    setPriority(tpl.priority);
    setChannels(tpl.defaultChannels);
    setRequireAcknowledgment(tpl.requireAcknowledgmentDefault);
    setSummary(`Corporate bulletin regarding ${tpl.title.toLowerCase()}`);
  };

  const handleChannelToggle = (channel: BroadcastChannel) => {
    if (channels.includes(channel)) {
      if (channels.length > 1) {
        setChannels(channels.filter((c) => c !== channel));
      }
    } else {
      setChannels([...channels, channel]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      toast.error("Please provide both a title and message content for this broadcast.");
      return;
    }

    const payload = {
      title,
      summary: summary || title,
      content,
      category,
      priority,
      channels,
      audience: {
        targetType,
        departments: selectedDepartments,
        branches: selectedBranches,
        designations: selectedDesignations,
        employeeIds: selectedEmployeeIds,
      },
      targetRecipientCount: calculatedAudience.count,
      sender: {
        id: user?.id || "admin-emp",
        name: user?.name || "Corporate Administration",
        email: user?.email || "admin@weardynamite.com",
        role: user?.role ? user.role.toUpperCase() : "HR & Operations",
      },
      scheduledAt: isScheduled && scheduledDate ? new Date(scheduledDate).toISOString() : null,
      status: (isScheduled ? "scheduled" : "active") as "scheduled" | "active",
      requireAcknowledgment,
      acknowledgmentDeadline:
        requireAcknowledgment && acknowledgmentDeadline
          ? new Date(acknowledgmentDeadline).toISOString()
          : null,
      bannerImage: bannerImageUrl.trim() || null,
      actionButton: actionButtonLabel
        ? {
            label: actionButtonLabel,
            url: actionButtonUrl || "#",
            variant: actionButtonVariant,
          }
        : null,
      tags: tagInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      pinned: isPinned || priority === "critical" || priority === "high",
      attachments: attachedFiles,
      mentions: activeMentions,
      allowComments,
    };

    const created = BroadcastService.createBroadcast(payload);
    onBroadcastCreated(created);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-inner">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Compose Enterprise Broadcast
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Multi-channel dispatch, targeted delivery, and compliance tracking
              </p>
            </div>
          </div>

          {/* Stepper Tabs */}
          <div className="hidden sm:flex items-center gap-2 bg-slate-200/60 dark:bg-slate-800/80 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setStep(1)}
              className={`px-3 py-1.5 rounded-lg transition ${
                step === 1
                  ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              1. Content & Priority
            </button>
            <button
              onClick={() => setStep(2)}
              className={`px-3 py-1.5 rounded-lg transition ${
                step === 2
                  ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              2. Channels & Audience ({calculatedAudience.count})
            </button>
            <button
              onClick={() => setStep(3)}
              className={`px-3 py-1.5 rounded-lg transition ${
                step === 3
                  ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              3. Compliance & Preview
            </button>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* STEP 1: Content & Priority */}
          {step === 1 && (
            <div className="space-y-6 animate-fadeIn">
              {/* Presets Quick Picker */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                  Quick Load Corporate Template
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {PRESET_TEMPLATES.slice(0, 3).map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleApplyTemplate(tpl)}
                      className="p-2.5 text-left rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 bg-slate-50/50 dark:bg-slate-800/30 hover:bg-indigo-50/30 transition text-xs group"
                    >
                      <div className="font-semibold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate">
                        {tpl.title}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {tpl.description}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Title & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Broadcast Title / Subject Line *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Critical IT Infrastructure Window & MFA Reset"
                    className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as BroadcastCategory)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                  >
                    {categories.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Priority Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Broadcast Priority & Urgency Level
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {priorities.map((p) => {
                    const Icon =
                      p.iconName === "AlertOctagon"
                        ? AlertOctagon
                        : p.iconName === "ShieldAlert"
                        ? ShieldAlert
                        : p.iconName === "Info"
                        ? Info
                        : CheckCircle;
                    const isSelected = priority === p.value;
                    return (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => setPriority(p.value as BroadcastPriority)}
                        className={`p-3 text-left rounded-xl border transition flex flex-col justify-between ${
                          isSelected
                            ? `${p.borderClass || "border-indigo-500"} ring-2 ring-indigo-500 shadow-sm`
                            : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/40 text-slate-600 dark:text-slate-400 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <Icon className="w-4 h-4" />
                          {isSelected && (
                            <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
                          )}
                        </div>
                        <div className="mt-2">
                          <div className="font-bold text-xs">{p.label}</div>
                          <div className="text-[10px] text-slate-500 mt-0.5">{p.description}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Summary / Subheading */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Brief Summary / Lock-Screen Subhead
                </label>
                <input
                  type="text"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Appears on notification previews and email subject preview snippets..."
                  className="w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Message Content with Mention Insertion Bar */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Detailed Message Content *
                  </label>

                  {/* Quick-Mentions Toolbar */}
                  <div className="relative flex items-center gap-1.5 text-xs">
                    <span className="text-[10px] uppercase font-bold text-slate-400 hidden sm:inline">
                      Insert Mention:
                    </span>

                    {/* Mention Department */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveMentionDropdown((prev) => (prev === "dept" ? null : "dept"))
                        }
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 text-[11px] font-bold hover:bg-purple-100 transition shadow-xs"
                      >
                        <Building2 className="w-3 h-3 text-purple-600" />
                        <span>@ Department</span>
                        <ChevronDown className="w-2.5 h-2.5 opacity-60" />
                      </button>

                      {activeMentionDropdown === "dept" && (
                        <div className="absolute right-0 mt-1.5 w-56 z-50 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl p-1.5 max-h-48 overflow-y-auto custom-scrollbar">
                          <p className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            Select Department
                          </p>
                          {allDepartments.map((deptName) => (
                            <button
                              key={deptName}
                              type="button"
                              onClick={() =>
                                insertMention("department", `dept-${deptName}`, deptName)
                              }
                              className="w-full text-left px-2 py-1.5 rounded-lg text-xs text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 hover:text-purple-700 transition flex items-center gap-2"
                            >
                              <Building2 className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                              <span className="truncate">{deptName}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Mention Employee */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveMentionDropdown((prev) => (prev === "emp" ? null : "emp"))
                        }
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold hover:bg-indigo-100 transition shadow-xs"
                      >
                        <User className="w-3 h-3 text-indigo-600" />
                        <span>@ Employee</span>
                        <ChevronDown className="w-2.5 h-2.5 opacity-60" />
                      </button>

                      {activeMentionDropdown === "emp" && (
                        <div className="absolute right-0 mt-1.5 w-64 z-50 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl p-2 max-h-56 overflow-y-auto custom-scrollbar">
                          <input
                            type="text"
                            placeholder="Search employee..."
                            value={mentionEmpSearch}
                            onChange={(e) => setMentionEmpSearch(e.target.value)}
                            className="w-full px-2.5 py-1 text-xs bg-slate-100 dark:bg-slate-800 rounded-lg outline-none mb-1 text-slate-800 dark:text-white"
                          />
                          {filteredMentionEmployees.map((emp) => (
                            <button
                              key={emp.id}
                              type="button"
                              onClick={() =>
                                insertMention(
                                  "employee",
                                  emp.id,
                                  `${emp.firstName} ${emp.lastName}`
                                )
                              }
                              className="w-full text-left px-2 py-1.5 rounded-lg text-xs text-slate-700 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:text-indigo-700 transition flex items-center gap-2"
                            >
                              <div className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 font-bold flex items-center justify-center text-[9px] shrink-0">
                                {emp.firstName[0]}
                              </div>
                              <div className="truncate">
                                <p className="font-semibold leading-tight">
                                  {emp.firstName} {emp.lastName}
                                </p>
                                <p className="text-[10px] text-slate-400">{emp.designation}</p>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Mention Group */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveMentionDropdown((prev) => (prev === "grp" ? null : "grp"))
                        }
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold hover:bg-emerald-100 transition shadow-xs"
                      >
                        <Users className="w-3 h-3 text-emerald-600" />
                        <span>@ Group</span>
                        <ChevronDown className="w-2.5 h-2.5 opacity-60" />
                      </button>

                      {activeMentionDropdown === "grp" && (
                        <div className="absolute right-0 mt-1.5 w-60 z-50 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl p-1.5 max-h-48 overflow-y-auto custom-scrollbar">
                          <p className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            Select Group
                          </p>
                          {allGroups.map((grpName) => (
                            <button
                              key={grpName}
                              type="button"
                              onClick={() => insertMention("group", `grp-${grpName}`, grpName)}
                              className="w-full text-left px-2 py-1.5 rounded-lg text-xs text-slate-700 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-700 transition flex items-center gap-2"
                            >
                              <Users className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                              <span className="truncate">{grpName}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <textarea
                  required
                  rows={5}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Enter full announcement details, timeline, action points, and guidelines... (Use @ to mention staff or departments)"
                  className="w-full p-3.5 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed font-sans"
                />

                {/* Active Mentions Chips */}
                {activeMentions.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    <span className="text-[10px] font-bold uppercase text-slate-400">Tagged:</span>
                    {activeMentions.map((m) => (
                      <span
                        key={`${m.type}-${m.id}`}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                      >
                        {m.label}
                        <button
                          type="button"
                          onClick={() =>
                            setActiveMentions((prev) => prev.filter((x) => x.id !== m.id))
                          }
                          className="hover:text-rose-500 transition"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Cover Banner Image: Upload File or Image URL */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-indigo-500" />
                    Cover Banner Image
                  </label>
                  <div className="flex items-center gap-1 bg-slate-200/80 dark:bg-slate-800 p-0.5 rounded-lg text-xs">
                    <button
                      type="button"
                      onClick={() => setBannerImageMode("upload")}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition ${
                        bannerImageMode === "upload"
                          ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                      }`}
                    >
                      Upload File
                    </button>
                    <button
                      type="button"
                      onClick={() => setBannerImageMode("url")}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition ${
                        bannerImageMode === "url"
                          ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                      }`}
                    >
                      Image URL
                    </button>
                  </div>
                </div>

                {bannerImageMode === "upload" ? (
                  <div>
                    {bannerImageUrl ? (
                      <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 max-h-40 group">
                        <img
                          src={bannerImageUrl}
                          alt="Banner Preview"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setBannerImageUrl("");
                              setBannerImageName("");
                            }}
                            className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold text-xs inline-flex items-center gap-1 shadow-md hover:bg-rose-700"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove Image</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center p-5 border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 rounded-xl cursor-pointer bg-white dark:bg-slate-800/40 transition">
                        <UploadCloud className="w-7 h-7 text-indigo-500 mb-1.5" />
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          Click to upload cover image or drag & drop
                        </span>
                        <span className="text-[10px] text-slate-400 mt-0.5">
                          PNG, JPG, WEBP, or SVG up to 8MB
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageFileUpload}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                ) : (
                  <input
                    type="url"
                    value={bannerImageUrl}
                    onChange={(e) => setBannerImageUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                )}
              </div>

              {/* Document Attachments Manager */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Paperclip className="w-4 h-4 text-indigo-500" />
                    Attach Official Documents & Runbooks ({attachedFiles.length})
                  </label>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer transition shadow-xs">
                    <Plus className="w-3.5 h-3.5" />
                    <span>Attach Files</span>
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.docx,.doc,.xlsx,.xls,.pptx,.txt,.zip"
                      onChange={handleDocumentFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {attachedFiles.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {attachedFiles.map((att) => (
                      <div
                        key={att.id}
                        className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-xs"
                      >
                        <div className="flex items-center gap-2 truncate pr-2">
                          <FileText className="w-4 h-4 text-indigo-500 shrink-0" />
                          <div className="truncate text-xs">
                            <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                              {att.name}
                            </p>
                            <p className="text-[10px] text-slate-400">{att.size}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveAttachment(att.id)}
                          className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition shrink-0"
                          title="Remove file"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400">
                    No documents attached yet. You can attach PDFs, Word documents, Excel spreadsheets, or checklists.
                  </p>
                )}
              </div>

              {/* Tags & Enterprise Settings */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Tags (Comma Separated)
                  </label>
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    placeholder="Engineering, Security, Urgent"
                    className="w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex flex-col justify-center space-y-2 pt-2 sm:pt-0">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={allowComments}
                      onChange={(e) => setAllowComments(e.target.checked)}
                      className="rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>Enable Employee Discussion & Q&A Thread</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isPinned}
                      onChange={(e) => setIsPinned(e.target.checked)}
                      className="rounded text-amber-500 focus:ring-amber-400"
                    />
                    <span>Pin this bulletin to the top of the feed</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Multi-Channel & Granular Audience */}
          {step === 2 && (
            <div className="space-y-6 animate-fadeIn">
              {/* Channel Selectors */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Delivery Channels (Select One or More)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {channelsList.map((ch) => {
                    const Icon =
                      ch.iconName === "Bell"
                        ? Bell
                        : ch.iconName === "Mail"
                        ? Mail
                        : ch.iconName === "Smartphone"
                        ? Smartphone
                        : MessageSquare;
                    const isAllowed =
                      ch.permissionRequired === "bc_email"
                        ? canSendEmail
                        : ch.permissionRequired === "bc_push"
                        ? canSendPush
                        : true;
                    const isChecked = channels.includes(ch.value as BroadcastChannel);
                    return (
                      <div
                        key={ch.value}
                        onClick={() => isAllowed && handleChannelToggle(ch.value as BroadcastChannel)}
                        className={`p-3.5 rounded-xl border transition flex items-start gap-3 cursor-pointer ${
                          !isAllowed
                            ? "opacity-60 bg-slate-100 dark:bg-slate-800/20 border-dashed border-slate-300 dark:border-slate-700 cursor-not-allowed"
                            : isChecked
                            ? "border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/30 text-indigo-900 dark:text-indigo-200 shadow-sm"
                            : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-800/40"
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            isChecked
                              ? "bg-indigo-600 text-white"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-xs text-slate-900 dark:text-white">
                              {ch.label}
                            </span>
                            {!isAllowed && (
                              <span className="flex items-center gap-1 text-[10px] text-amber-600 dark:text-amber-400 font-semibold bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.5 rounded">
                                <Lock className="w-3 h-3" /> Locked
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                            {ch.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Targeting Scope */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                      Audience Targeting Tier
                    </h3>
                    <p className="text-xs text-slate-500">
                      Determine who receives this message based on organization taxonomy
                    </p>
                  </div>
                  <div className="px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold text-xs flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    <span>{calculatedAudience.count} Eligible Staff</span>
                  </div>
                </div>

                {/* Target Type Radio Buttons */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {targetTiers.map((tier) => (
                    <button
                      key={tier.value}
                      type="button"
                      onClick={() => setTargetType(tier.value as BroadcastTargetType)}
                      className={`px-3 py-2 text-xs font-semibold rounded-lg border text-center transition ${
                        targetType === tier.value
                          ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                          : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100"
                      }`}
                    >
                      {tier.label}
                    </button>
                  ))}
                </div>

                {/* Granular Multi-Selects based on Target Type */}
                {targetType === "department" && (
                  <div className="space-y-2 animate-fadeIn">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Select Departments:
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {allDepartments.map((dept) => {
                        const isSelected = selectedDepartments.includes(dept);
                        return (
                          <button
                            key={dept}
                            type="button"
                            onClick={() => {
                              setSelectedDepartments(
                                isSelected
                                  ? selectedDepartments.filter((d) => d !== dept)
                                  : [...selectedDepartments, dept]
                              );
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                              isSelected
                                ? "bg-indigo-50 border-indigo-500 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                                : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            {dept}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {targetType === "branch" && (
                  <div className="space-y-2 animate-fadeIn">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Select Branches / Locations:
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {allBranches.map((br) => {
                        const isSelected = selectedBranches.includes(br);
                        return (
                          <button
                            key={br}
                            type="button"
                            onClick={() => {
                              setSelectedBranches(
                                isSelected
                                  ? selectedBranches.filter((b) => b !== br)
                                  : [...selectedBranches, br]
                              );
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                              isSelected
                                ? "bg-indigo-50 border-indigo-500 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                                : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            {br}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {targetType === "designation" && (
                  <div className="space-y-2 animate-fadeIn">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Select Designations:
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {allDesignations.map((desig) => {
                        const isSelected = selectedDesignations.includes(desig);
                        return (
                          <button
                            key={desig}
                            type="button"
                            onClick={() => {
                              setSelectedDesignations(
                                isSelected
                                  ? selectedDesignations.filter((d) => d !== desig)
                                  : [...selectedDesignations, desig]
                              );
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                              isSelected
                                ? "bg-indigo-50 border-indigo-500 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                                : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            {desig}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {targetType === "individual" && (
                  <div className="space-y-2 animate-fadeIn">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Select Specific Employees:
                    </label>
                    <div className="max-h-40 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 bg-white dark:bg-slate-800">
                      {dynamicEmployees.map((emp) => {
                        const isChecked = selectedEmployeeIds.includes(emp.id);
                        return (
                          <label
                            key={emp.id}
                            className="flex items-center gap-2 p-1.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded cursor-pointer text-xs"
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {
                                setSelectedEmployeeIds(
                                  isChecked
                                    ? selectedEmployeeIds.filter((id) => id !== emp.id)
                                    : [...selectedEmployeeIds, emp.id]
                                );
                              }}
                              className="rounded text-indigo-600 focus:ring-indigo-500"
                            />
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              {emp.name}
                            </span>
                            <span className="text-slate-400">({emp.department})</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Audience Sample Feedback */}
                <div className="text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <span>
                    Sample Recipients:{" "}
                    <strong>
                      {calculatedAudience.sampleRecipients.length > 0
                        ? calculatedAudience.sampleRecipients.join(", ")
                        : "None"}
                    </strong>
                    {calculatedAudience.count > 4 && ` +${calculatedAudience.count - 4} more`}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Compliance & Live Previews */}
          {step === 3 && (
            <div className="space-y-6 animate-fadeIn">
              {/* Compliance Sign-off & Deadline */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                      <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      Mandatory Policy Sign-Off & Legal Read Receipt
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Require all targeted employees to click "I Acknowledge" and log electronic
                      signature
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={requireAcknowledgment}
                      onChange={(e) => setRequireAcknowledgment(e.target.checked)}
                      disabled={!canRequireAck}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>

                {requireAcknowledgment && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800 animate-fadeIn">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Sign-off Deadline (Enforced)
                      </label>
                      <input
                        type="datetime-local"
                        value={acknowledgmentDeadline}
                        onChange={(e) => setAcknowledgmentDeadline(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="flex items-center text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 p-3 rounded-lg border border-amber-200 dark:border-amber-900/50">
                      Unacknowledged employees will receive automated reminder pings prior to the
                      deadline.
                    </div>
                  </div>
                )}
              </div>

              {/* Scheduling Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/40">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-indigo-500" />
                      Dispatch Schedule
                    </span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isScheduled}
                        onChange={(e) => setIsScheduled(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>
                  {isScheduled ? (
                    <input
                      type="datetime-local"
                      required
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                    />
                  ) : (
                    <p className="text-xs text-slate-500">
                      Will be dispatched immediately to all {calculatedAudience.count} recipients.
                    </p>
                  )}
                </div>

                {/* Call-to-Action Link */}
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/40">
                  <span className="block text-xs font-bold text-slate-900 dark:text-white mb-2">
                    Action Button / External Link (Optional)
                  </span>
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={actionButtonLabel}
                      onChange={(e) => setActionButtonLabel(e.target.value)}
                      placeholder="Button Label (e.g. Join Video Stream)"
                      className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                    />
                    <input
                      type="url"
                      value={actionButtonUrl}
                      onChange={(e) => setActionButtonUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Multi-Device Live Previews */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-indigo-500" />
                    Live Multi-Channel Delivery Previews
                  </label>
                  <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg text-xs">
                    <button
                      type="button"
                      onClick={() => setPreviewTab("in_app")}
                      className={`px-2.5 py-1 rounded-md transition ${
                        previewTab === "in_app"
                          ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 font-bold shadow-xs"
                          : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      In-App
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewTab("email")}
                      className={`px-2.5 py-1 rounded-md transition ${
                        previewTab === "email"
                          ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 font-bold shadow-xs"
                          : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      Email
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewTab("push")}
                      className={`px-2.5 py-1 rounded-md transition ${
                        previewTab === "push"
                          ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 font-bold shadow-xs"
                          : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      Mobile / SMS
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-950 flex items-center justify-center min-h-[160px]">
                  {/* IN APP PREVIEW */}
                  {previewTab === "in_app" && (
                    <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-xl shadow-md border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide">
                          HRMS Notification Bell & Banner
                        </span>
                        <span className="text-slate-400">Just Now</span>
                      </div>
                      <div className="font-bold text-sm text-slate-900 dark:text-white">
                        {title || "Untitled Corporate Broadcast"}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                        {summary || content || "Message content preview..."}
                      </p>
                      {requireAcknowledgment && (
                        <div className="pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 text-[11px]">
                          <span className="text-amber-600 dark:text-amber-400 font-medium">
                            Mandatory Sign-off Required
                          </span>
                          <span className="px-2 py-0.5 rounded bg-indigo-600 text-white font-medium">
                            I Acknowledge
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* EMAIL PREVIEW */}
                  {previewTab === "email" && (
                    <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-xl shadow-md border border-slate-200 dark:border-slate-800 overflow-hidden text-xs">
                      <div className="bg-slate-50 dark:bg-slate-800/60 p-3 border-b border-slate-200 dark:border-slate-700">
                        <div className="text-slate-500">
                          To: <span className="text-slate-800 dark:text-slate-200">staff@weardynamite.com</span>
                        </div>
                        <div className="font-semibold text-slate-900 dark:text-white mt-1">
                          Subject: [{priority.toUpperCase()}] {title || "Broadcast Subject"}
                        </div>
                      </div>
                      <div className="p-4 space-y-3">
                        <div className="font-bold text-sm text-slate-900 dark:text-white">
                          Hello Team,
                        </div>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                          {content || "Broadcast content will appear here..."}
                        </p>
                        {actionButtonLabel && (
                          <div className="pt-2">
                            <span className="inline-block px-4 py-1.5 rounded-lg bg-indigo-600 text-white font-semibold">
                              {actionButtonLabel}
                            </span>
                          </div>
                        )}
                        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400">
                          Dynamite Corporate People Operations • Confidential & Internal Only
                        </div>
                      </div>
                    </div>
                  )}

                  {/* MOBILE PUSH PREVIEW */}
                  {previewTab === "push" && (
                    <div className="w-full max-w-xs bg-slate-900/90 text-white rounded-2xl p-3.5 shadow-xl border border-slate-700/80 space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span className="flex items-center gap-1 font-semibold text-white">
                          <Megaphone className="w-3 h-3 text-indigo-400" /> Dynamite HR
                        </span>
                        <span>Now</span>
                      </div>
                      <div className="font-bold text-xs truncate">
                        {title || "Urgent Announcement"}
                      </div>
                      <p className="text-[11px] text-slate-300 line-clamp-2">
                        {summary || content || "Lock screen push notification snippet..."}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Stepper Footer Controls */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((step - 1) as 1 | 2)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                Cancel
              </button>

              {step < 3 ? (
                <button
                  type="button"
                  onClick={() => setStep((step + 1) as 2 | 3)}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition"
                >
                  Continue <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md transition"
                >
                  <Megaphone className="w-4 h-4" />
                  {isScheduled ? "Schedule Broadcast" : "Dispatch Broadcast Now"}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
