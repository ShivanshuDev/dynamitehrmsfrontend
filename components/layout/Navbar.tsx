"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  ChevronDown,
  User as UserIcon,
  Settings,
  LogOut,
  ShieldCheck,
  Building2,
  MapPin,
  Globe,
  Flame,
  Check,
  Clock,
  AlertTriangle,
  Play,
  Lock,
} from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { useTheme } from "@/providers/ThemeProvider";
import { companyService } from "@/services/company.service";
import { canAccessAllBranches } from "@/lib/permissions";
import { taskNotificationService } from "@/services/taskNotification.service";
import { TaskNotification } from "@/types/taskNotification";
import { CompanyBranch } from "@/types/company";
import { Breadcrumbs } from "./Breadcrumbs";
import { CommandPalette } from "@/components/common/CommandPalette";
import { UserAvatar } from "@/components/common/UserAvatar";
import KafkaClusterMonitor from "@/components/kafka/KafkaClusterMonitor";
import HyperscaleStressTester from "@/components/auth/HyperscaleStressTester";
import { kafkaService } from "@/lib/kafka/kafka.service";

interface NavbarProps {
  onOpenMobileMenu?: () => void;
}

export default function Navbar({ onOpenMobileMenu }: NavbarProps) {
  const { user, logout, switchRole } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showBranchMenu, setShowBranchMenu] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showKafkaMonitor, setShowKafkaMonitor] = useState(false);
  const [showStressTester, setShowStressTester] = useState(false);
  const [kafkaLag, setKafkaLag] = useState(0);
  const [branches, setBranches] = useState<CompanyBranch[]>([]);

  const isGlobalUser = canAccessAllBranches(user);

  React.useEffect(() => {
    const loaded = companyService.getStoredBranches();
    if (loaded && loaded.length > 0) {
      setBranches(loaded);
    }

    const updateLag = () => {
      try {
        const m = kafkaService.getClusterMetrics();
        setKafkaLag(m.totalConsumerLag);
      } catch {}
    };

    updateLag();
    window.addEventListener("hrms_kafka_stream_updated", updateLag);
    return () => {
      window.removeEventListener("hrms_kafka_stream_updated", updateLag);
    };
  }, []);

  const router = useRouter();
  const [notifications, setNotifications] = useState<TaskNotification[]>([]);

  const refreshNotifications = React.useCallback(() => {
    if (!user) {
      setNotifications([]);
      return;
    }
    const userNotifs = taskNotificationService.getNotificationsForUser(user);
    setNotifications(userNotifs);
  }, [user]);

  React.useEffect(() => {
    refreshNotifications();
    window.addEventListener("hrms_task_notification_updated", refreshNotifications);
    window.addEventListener("storage", refreshNotifications);
    return () => {
      window.removeEventListener("hrms_task_notification_updated", refreshNotifications);
      window.removeEventListener("storage", refreshNotifications);
    };
  }, [refreshNotifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    taskNotificationService.markAllAsReadForUser(user);
    refreshNotifications();
  };

  const handleNotificationClick = (item: TaskNotification) => {
    taskNotificationService.markAsRead(item.id);
    refreshNotifications();
    setShowNotifications(false);
    if (item.actionUrl) {
      router.push(item.actionUrl);
    }
  };

  const formatTimeAgo = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <>
      <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/80 px-4 backdrop-blur-md sm:px-6 dark:border-slate-800 dark:bg-slate-900/80">
        {/* Left: Mobile Toggle & Breadcrumbs */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobileMenu}
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 md:hidden dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <Menu size={20} />
          </button>
          <React.Suspense fallback={null}>
            <Breadcrumbs />
          </React.Suspense>
        </div>

        {/* Center: Global Search trigger */}
        <div className="flex flex-1 items-center justify-center px-4 sm:justify-start sm:px-8">
          <button
            onClick={() => setIsCommandOpen(true)}
            className="flex w-full max-w-sm items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs text-slate-400 transition hover:border-indigo-400 hover:bg-white dark:border-slate-800 dark:bg-slate-800/60 dark:hover:border-indigo-500 dark:hover:bg-slate-800"
          >
            <span className="flex items-center gap-2">
              <Search size={15} />
              <span>Search anything...</span>
            </span>
            <kbd className="hidden rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 sm:inline-block dark:bg-slate-700 dark:text-slate-300">
              Ctrl+K
            </kbd>
          </button>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* Branch Switcher / Location Badge */}
          {isGlobalUser ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowBranchMenu(!showBranchMenu)}
                className="hidden md:flex items-center gap-1.5 rounded-xl border border-rose-200/90 bg-rose-50/90 px-3 py-1.5 text-xs font-semibold text-rose-700 shadow-sm transition hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-900/40 cursor-pointer"
                title="Super Admin: Corporate Multi-Branch Directory & Switcher"
              >
                <Globe size={13} className="text-rose-600 dark:text-rose-400" />
                <span className="font-bold">
                  Global View ({branches.length || 3} {(branches.length || 3) === 1 ? "Branch" : "Branches"})
                </span>
                <ChevronDown size={12} className={`transition-transform ${showBranchMenu ? "rotate-180" : ""}`} />
              </button>

              {showBranchMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowBranchMenu(false)} />
                  <div className="absolute right-0 mt-2 w-72 z-50 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2 px-1 dark:border-slate-800">
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">Corporate Branch Network</p>
                        <p className="text-[10px] text-slate-400">Super Admin Global Authority</p>
                      </div>
                      <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                        {branches.length} Active
                      </span>
                    </div>

                    <div className="mt-2 space-y-1">
                      {branches.map((b) => (
                        <div
                          key={b.id}
                          className="flex items-center justify-between rounded-xl p-2 text-xs transition hover:bg-slate-50 dark:hover:bg-slate-800/60"
                        >
                          <div className="truncate pr-2">
                            <p className="font-semibold text-slate-800 dark:text-slate-200 truncate flex items-center gap-1.5">
                              {b.name}
                              {b.isHeadquarters && (
                                <span className="rounded bg-rose-100 px-1 py-0.2 text-[9px] font-bold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                                  HQ
                                </span>
                              )}
                            </p>
                            <p className="text-[10px] text-slate-400 font-mono">
                              {b.branchCompanyId} • {b.city}, {b.state}
                            </p>
                          </div>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {(b.branchType || b.type || "branch").toUpperCase()}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-2 border-t border-slate-100 pt-2 dark:border-slate-800">
                      <Link
                        href="/settings"
                        onClick={() => setShowBranchMenu(false)}
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-50 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:text-indigo-400"
                      >
                        <Settings size={13} />
                        <span>Manage Operating Branches →</span>
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div
              className="hidden md:flex items-center gap-1.5 rounded-xl border border-indigo-200/90 bg-indigo-50/90 px-3 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300"
              title={`Allocated to ${user?.branchName || "Facility"} (${user?.branchCompanyId || "HQ-01"})`}
            >
              <MapPin size={13} className="text-indigo-600 dark:text-indigo-400" />
              <span className="font-mono font-bold text-[11px] text-indigo-800 dark:text-indigo-200">
                {user?.branchCompanyId || "HQ-01"}
              </span>
              <span className="max-w-[130px] truncate text-indigo-900 dark:text-indigo-100 font-semibold">
                {user?.branchName || user?.companyName || "Corporate HQ"}
              </span>
            </div>
          )}

          {/* Company Badge */}
          {user?.companyName && (
            <div className="hidden xl:flex items-center gap-1.5 rounded-xl border border-indigo-200/90 bg-indigo-50/90 px-3 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300">
              <Building2 size={13} className="text-indigo-600 dark:text-indigo-400" />
              <span className="max-w-[170px] truncate font-bold">{user.companyName}</span>
            </div>
          )}

          {/* Apache Kafka Live Event Bus Indicator */}
          <button
            type="button"
            onClick={() => setShowKafkaMonitor(true)}
            className="flex items-center gap-1.5 rounded-xl border border-indigo-200/90 bg-indigo-50/90 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-100 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300 dark:hover:bg-indigo-900/40 cursor-pointer"
            title="Open Apache Kafka Event Stream & Cluster Health Monitor"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
            </span>
            <span className="font-bold">Kafka</span>
            <span className="rounded bg-indigo-200/70 px-1 py-0.2 text-[10px] font-mono dark:bg-indigo-900/80">
              {kafkaLag === 0 ? "0 Lag" : `${kafkaLag} Lag`}
            </span>
          </button>

          {/* 10 Million Concurrency Benchmark Button */}
          <button
            type="button"
            onClick={() => setShowStressTester(true)}
            className="hidden sm:flex items-center gap-1.5 rounded-xl border border-rose-200/90 bg-rose-50/90 px-2.5 py-1.5 text-xs font-semibold text-rose-700 shadow-sm transition hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-900/40 cursor-pointer"
            title="Open 10 Million Concurrent Login SLA Benchmark"
          >
            <Flame className="w-3.5 h-3.5 text-rose-600 animate-pulse dark:text-rose-400" />
            <span className="font-bold">10M Benchmark</span>
            <span className="rounded bg-rose-200/70 px-1 py-0.2 text-[9px] font-black text-rose-800 dark:bg-rose-900/80 dark:text-rose-200">
              &lt;500ms SLA
            </span>
          </button>

          {/* Interactive Role Switcher Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              className="flex items-center gap-1.5 rounded-xl border border-indigo-200/90 bg-indigo-50/80 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-100 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300 dark:hover:bg-indigo-900/40 cursor-pointer"
              title="Switch between your assigned corporate roles"
            >
              <ShieldCheck size={14} className="text-indigo-600 dark:text-indigo-400" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500/80 dark:text-indigo-400/80">
                Access:
              </span>
              <span className="font-bold capitalize text-indigo-950 dark:text-white">
                {user?.role ? user.role.replace("_", " ") : "Employee"}
              </span>
              {((user?.roles && user.roles.length > 1) || false) && (
                <span className="rounded-full bg-indigo-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
                  {user.roles.length} Roles
                </span>
              )}
              <ChevronDown size={12} className={`transition-transform ${showRoleMenu ? "rotate-180" : ""}`} />
            </button>

            {showRoleMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowRoleMenu(false)} />
                <div className="absolute right-0 mt-2 w-80 z-50 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 px-1 dark:border-slate-800">
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <ShieldCheck size={14} className="text-indigo-600" />
                        Assigned User Roles
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {((user?.roles && user.roles.length > 1) || false)
                          ? `Switch between your ${user?.roles?.length} authorized roles`
                          : "Your active role within this branch"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-2 space-y-1">
                    {[
                      {
                        role: "super_admin",
                        name: "Super Admin",
                        desc: "Global authority, master permissions & full control",
                        badge: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
                        badgeText: "Global",
                      },
                      {
                        role: "admin",
                        name: "Branch Admin",
                        desc: "Branch operations, employee records & management",
                        badge: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
                        badgeText: "Branch HQ",
                      },
                      {
                        role: "hr_manager",
                        name: "HR Manager",
                        desc: "Leave approvals, payroll execution & hiring",
                        badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
                        badgeText: "HR & Payroll",
                      },
                      {
                        role: "department_head",
                        name: "Department Head",
                        desc: "Team approvals, out-of-office & collision heatmaps",
                        badge: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
                        badgeText: "Team Lead",
                      },
                      {
                        role: "employee",
                        name: "Regular Employee",
                        desc: "Self-service: personal leaves, payslips & clock-in",
                        badge: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
                        badgeText: "Self-Service",
                      },
                    ]
                      .filter((item) => {
                        const userRoles = (user?.roles && user.roles.length > 0)
                          ? user.roles
                          : (user?.role ? [user.role] : ["employee"]);
                        return userRoles.includes(item.role as any);
                      })
                      .map((item) => {
                        const isActive = user?.role === item.role;
                        return (
                          <button
                            key={item.role}
                            type="button"
                            onClick={async () => {
                              setShowRoleMenu(false);
                              if (!isActive) {
                                await switchRole(item.role as any);
                              }
                            }}
                            className={`flex w-full items-start justify-between rounded-xl p-2.5 text-left text-xs transition cursor-pointer ${
                              isActive
                                ? "bg-indigo-50 border border-indigo-200 dark:bg-indigo-950/50 dark:border-indigo-800"
                                : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                            }`}
                          >
                            <div className="space-y-0.5 pr-2">
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-slate-900 dark:text-white">{item.name}</span>
                                <span className={`rounded-full px-1.5 py-0.2 text-[9px] font-bold ${item.badge}`}>
                                  {item.badgeText}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                                {item.desc}
                              </p>
                            </div>
                            {isActive && <Check size={14} className="text-indigo-600 mt-1 shrink-0" />}
                          </button>
                        );
                      })}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Theme Switcher */}
          <button
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            title="Toggle theme"
          >
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Bell size={17} />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-88 sm:w-96 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xl dark:border-slate-800 dark:bg-slate-900 z-50">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">Task & Time Alerts</h4>
                    <span className="flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      <Lock size={9} />
                      <span>Private to You</span>
                    </span>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400 cursor-pointer"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>

                <div className="mt-2.5 max-h-96 space-y-2 overflow-y-auto pr-1">
                  {notifications.length === 0 ? (
                    <div className="py-8 text-center">
                      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                        <Bell size={18} />
                      </div>
                      <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                        No notifications for your profile.
                      </p>
                      <p className="text-[10px] text-slate-400">
                        Task deadlines, time budget alerts, and blockers assigned to you will appear here.
                      </p>
                    </div>
                  ) : (
                    notifications.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => handleNotificationClick(item)}
                        className={`group relative flex cursor-pointer items-start gap-3 rounded-xl p-3 text-xs transition border ${
                          !item.read
                            ? item.severity === "critical"
                              ? "border-rose-200 bg-rose-50/70 dark:border-rose-900/60 dark:bg-rose-950/40"
                              : item.severity === "urgent" || item.severity === "warning"
                              ? "border-amber-200 bg-amber-50/70 dark:border-amber-900/60 dark:bg-amber-950/40"
                              : "border-indigo-100 bg-indigo-50/60 dark:border-indigo-900/40 dark:bg-indigo-950/30"
                            : "border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/40"
                        }`}
                      >
                        <div
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                            item.severity === "critical"
                              ? "bg-rose-100 text-rose-600 dark:bg-rose-900/80 dark:text-rose-300"
                              : item.severity === "urgent" || item.severity === "warning"
                              ? "bg-amber-100 text-amber-600 dark:bg-amber-900/80 dark:text-amber-300"
                              : "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/80 dark:text-indigo-300"
                          }`}
                        >
                          {item.type === "blocker_alert" || item.type === "deadline_breached" ? (
                            <AlertTriangle size={15} />
                          ) : item.type === "started_work_reminder" ? (
                            <Play size={13} fill="currentColor" />
                          ) : (
                            <Clock size={15} />
                          )}
                        </div>

                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] font-black text-indigo-600 dark:text-indigo-400">
                              {item.taskCode}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {formatTimeAgo(item.createdAt)}
                            </span>
                          </div>
                          <p className="font-bold text-slate-900 dark:text-white leading-tight">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                            {item.message}
                          </p>
                          {item.metrics?.blockerReason && (
                            <div className="mt-1 rounded-md bg-rose-100/80 px-2 py-0.5 text-[10px] font-semibold text-rose-800 dark:bg-rose-900/80 dark:text-rose-200">
                              Blocker: {item.metrics.blockerReason}
                            </div>
                          )}
                        </div>

                        {!item.read && (
                          <span className="absolute top-3 right-3 h-2 w-2 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Menu */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2.5 rounded-xl border border-transparent p-1 transition hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <UserAvatar
                name={user?.name}
                src={user?.avatar}
                size="sm"
                className="ring-2 ring-indigo-500/20"
              />
              <div className="hidden text-left xl:block">
                <p className="text-xs font-bold leading-tight text-slate-800 dark:text-slate-200">{user?.name}</p>
                <p className="text-[10px] text-slate-400">{user?.designation}</p>
              </div>
              <ChevronDown size={14} className="text-slate-400" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center gap-2.5 border-b border-slate-100 p-2.5 dark:border-slate-800">
                  <UserAvatar name={user?.name} src={user?.avatar} size="md" />
                  <div className="truncate">
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{user?.name}</p>
                    <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
                    <div className="mt-1 flex items-center gap-1 text-[10px] text-indigo-600 dark:text-indigo-400 font-medium">
                      <MapPin size={10} />
                      <span className="font-mono font-bold">{user?.branchCompanyId || "HQ-01"}</span>
                      <span>•</span>
                      <span className="truncate">{user?.branchName || user?.companyName || "Corporate HQ"}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-1 space-y-0.5">
                  <Link
                    href={`/employee/${user?.employeeId || "EMP-1001"}`}
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <UserIcon size={14} />
                    <span>My Profile</span>
                  </Link>

                  <Link
                    href="/settings"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Settings size={14} />
                    <span>Settings</span>
                  </Link>
                </div>

                <div className="mt-1 border-t border-slate-100 pt-1 dark:border-slate-800">
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      logout();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30"
                  >
                    <LogOut size={14} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Command Palette Modal */}
      <CommandPalette isOpen={isCommandOpen} onClose={() => setIsCommandOpen(false)} />

      {/* Apache Kafka Event Stream & Operations Monitor */}
      <KafkaClusterMonitor isOpen={showKafkaMonitor} onClose={() => setShowKafkaMonitor(false)} />

      {/* 10 Million Concurrency SLA Benchmark Modal */}
      <HyperscaleStressTester isOpen={showStressTester} onClose={() => setShowStressTester(false)} />
    </>
  );
}