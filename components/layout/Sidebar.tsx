"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAVIGATION_ITEMS, NavSection } from "@/constants/navigation";
import { useAuth } from "@/providers/AuthProvider";
import {
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";

import {
  isTopLevelAuthority,
  hasPermission,
} from "@/lib/permissions";
import { companyService } from "@/services/company.service";
import { sectorFeatureService } from "@/services/sectorFeature.service";
import { sectorConfigService } from "@/services/sectorConfig.service";

interface SidebarProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  isMobile?: boolean;
  onMobileClose?: () => void;
}

export default function Sidebar({
  collapsed = false,
  onToggleCollapse,
  isMobile = false,
  onMobileClose,
}: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const isAuthority = isTopLevelAuthority(user);

  // Dynamic reactive permission & sector feature updates
  const [updateVersion, setUpdateVersion] = useState(0);

  useEffect(() => {
    const handleUpdate = () => setUpdateVersion((v) => v + 1);
    window.addEventListener("hrms_permissions_updated", handleUpdate);
    window.addEventListener("hrms_sector_features_updated", handleUpdate);
    window.addEventListener("hrms_sector_config_updated", handleUpdate);
    window.addEventListener("hrms_business_sector_changed", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener("hrms_permissions_updated", handleUpdate);
      window.removeEventListener("hrms_sector_features_updated", handleUpdate);
      window.removeEventListener("hrms_sector_config_updated", handleUpdate);
      window.removeEventListener("hrms_business_sector_changed", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  const sectorConfig = useMemo(() => {
    return sectorConfigService.getUserSectorConfig(user);
  }, [user, updateVersion]);

  const companyProfile = useMemo(() => {
    return companyService.getCurrentCompanySync();
  }, [user, updateVersion]);

  const companyName = user?.companyName || companyProfile?.companyName || "Enterprise HRMS";
  const brandInitials = useMemo(() => {
    const words = companyName.split(" ").filter(Boolean);
    if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
    return companyName.slice(0, 2).toUpperCase() || "HR";
  }, [companyName]);

  const allowedItems = useMemo(() => {
    // 1. First filter by user role permissions
    const permFiltered = NAVIGATION_ITEMS.filter((item) => {
      if (item.href === "/permissions") {
        return isAuthority;
      }
      return hasPermission(user, item.module, "canView");
    });

    // 2. Filter through Sector Feature Matrix & apply dynamic adaptive badges/titles from sector JSON
    return sectorFeatureService.filterNavigationItems(permFiltered, sectorConfig.sectorId);
  }, [user, isAuthority, sectorConfig, updateVersion]);

  const sections: NavSection[] = [
    "MAIN",
    "CORE WORKFORCE",
    "TIME & FINANCE",
    "TALENT & LIFECYCLE",
    "ORGANIZATION & GOVERNANCE",
  ];

  return (
    <aside
      className={`relative flex flex-col border-r border-slate-200 bg-white transition-all duration-300 dark:border-slate-800 dark:bg-slate-900 ${
        collapsed ? "w-20" : "w-68"
      } ${
        isMobile
          ? "fixed inset-y-0 left-0 z-50 shadow-2xl"
          : "sticky top-16 h-[calc(100vh-64px)]"
      }`}
    >
      {/* Brand & Workspace */}
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800 shrink-0">
        <Link
          href="/dashboard"
          className="flex items-center gap-3 overflow-hidden"
          onClick={isMobile ? onMobileClose : undefined}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 font-bold text-white shadow-md shadow-indigo-500/25">
            {brandInitials}
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="font-bold tracking-tight text-slate-900 dark:text-white truncate max-w-[170px]" title={companyName}>
                {companyName}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 truncate max-w-[170px]">
                {sectorConfig.sectorName.replace(/^\d+\.\s*/, "")}
              </span>
            </div>
          )}
        </Link>

        {!isMobile && onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:border-slate-800 dark:hover:bg-slate-800"
          >
            {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        )}
      </div>

      {/* Navigation List */}
      <div className="flex flex-1 flex-col justify-between overflow-y-auto custom-scrollbar px-3 pt-3 pb-10 space-y-4">
        <nav className="space-y-4">
          {sections.map((sectionName) => {
            const sectionItems = allowedItems.filter((i) => i.section === sectionName);
            if (sectionItems.length === 0) return null;

            return (
              <div key={sectionName} className="space-y-1">
                {!collapsed && (
                  <p className="px-3 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {sectionName === "MAIN" ? "NAVIGATION" : sectionName}
                  </p>
                )}
                {collapsed && (
                  <div className="my-2 border-t border-slate-200 dark:border-slate-800" />
                )}
                {sectionItems.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.href === "/dashboard"
                      ? pathname === "/dashboard"
                      : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={isMobile ? onMobileClose : undefined}
                      className={`group flex items-center gap-2.5 rounded-xl px-3 py-2 text-[12.5px] font-medium transition-all duration-150 ${
                        isActive
                          ? "bg-indigo-600 text-white font-semibold shadow-xs"
                          : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200"
                      } ${collapsed ? "justify-center" : ""}`}
                      title={collapsed ? item.title : undefined}
                    >
                      <Icon
                        size={17}
                        className={`shrink-0 transition-transform group-hover:scale-105 ${
                          isActive
                            ? "text-white"
                            : "text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400"
                        }`}
                      />
                      {!collapsed && (
                        <div className="flex flex-1 items-center justify-between overflow-hidden">
                          <span className="truncate">{item.title}</span>
                          {item.badge && (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-tight ${
                                isActive
                                  ? "bg-white/20 text-white"
                                  : "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300"
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </div>
                      )}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* Bottom Role & Logout */}
        <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
          {!collapsed && user && (
            <div className="mb-2 rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/40">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-indigo-600 dark:text-indigo-400" />
                <span className="text-xs font-semibold capitalize text-slate-700 dark:text-slate-300">
                  {user.role.replace("_", " ")}
                </span>
              </div>
              <p className="mt-0.5 truncate text-[11px] text-slate-400">
                {user.department}
              </p>
            </div>
          )}

          <button
            onClick={logout}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30 ${
              collapsed ? "justify-center" : ""
            }`}
            title={collapsed ? "Logout" : undefined}
          >
            <LogOut size={18} className="shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </div>
    </aside>
  );
}