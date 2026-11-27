"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import {
  Users,
  Building2,
  CalendarCheck,
  IndianRupee,
  Download,
  Sparkles,
  LayoutDashboard,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import StatCard from "@/components/dashboard/StatCard";
import { QuickActions } from "@/components/dashboard/QuickActions";
import RecentEmployees from "@/components/dashboard/RecentEmployees";
import RecentActivities from "@/components/dashboard/RecentActivities";
import { UpcomingBirthdays } from "@/components/dashboard/UpcomingBirthdays";
import { CompanyAnnouncements } from "@/components/dashboard/CompanyAnnouncements";
import { ViewModeSwitcher, DashboardViewMode } from "@/components/dashboard/ViewModeSwitcher";
import { PendingApprovalsHub } from "@/components/dashboard/PendingApprovalsHub";
import { LivePunchClockWidget } from "@/components/dashboard/LivePunchClockWidget";
import { MySelfServiceDesk } from "@/components/dashboard/MySelfServiceDesk";
import { ExecutiveHealthRadar } from "@/components/dashboard/ExecutiveHealthRadar";
import { SocialKudosPulse } from "@/components/dashboard/SocialKudosPulse";
import { KpiDrilldownModal } from "@/components/dashboard/KpiDrilldownModal";
import { ChartSkeleton, StatCardSkeleton } from "@/components/common/LoadingSkeleton";
import { generateExecutiveDossierPdf } from "@/lib/pdf/generateExecutiveDossierPdf";
import { companyService } from "@/services/company.service";
import { employeeService } from "@/services/employee.service";
import { departmentService } from "@/services/department.service";
import { attendanceService } from "@/services/attendance.service";
import { payrollService } from "@/services/payroll.service";
import { offerService } from "@/services/offer.service";
import { canAccessPayroll, isTopLevelAuthority } from "@/lib/permissions";
import { sectorConfigService } from "@/services/sectorConfig.service";
import toast from "react-hot-toast";

const EmployeeGrowthChart = dynamic(
  () => import("@/components/dashboard/EmployeeGrowthChart"),
  {
    ssr: false,
    loading: () => <ChartSkeleton title="Headcount Growth" height="h-[200px]" />,
  }
);

const AttendanceChart = dynamic(
  () => import("@/components/dashboard/AttendanceChart"),
  {
    ssr: false,
    loading: () => <ChartSkeleton title="Today's Attendance Rate" height="h-[200px]" />,
  }
);

const DepartmentDistributionChart = dynamic(
  () => import("@/components/dashboard/DepartmentDistributionChart"),
  {
    ssr: false,
    loading: () => <ChartSkeleton title="Department Allocation" height="h-[240px]" />,
  }
);

interface DashboardKpiStat {
  type: "headcount" | "attendance" | "departments" | "payroll";
  title: string;
  value: string;
  icon: any;
  color: string;
  percentage: number;
  increase: boolean;
  subtext: string;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const sectorConfig = sectorConfigService.getUserSectorConfig(user);
  const canViewPayroll = canAccessPayroll(user);
  const canAccessExecutiveView = user ? isTopLevelAuthority(user) || user.role !== "employee" : true;

  const [viewMode, setViewMode] = useState<DashboardViewMode>(() =>
    user?.role === "employee" ? "self_service" : "executive"
  );

  const [loadingStats, setLoadingStats] = useState(true);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [drilldownType, setDrilldownType] = useState<"headcount" | "attendance" | "departments" | "payroll" | null>(null);

  const [stats, setStats] = useState<DashboardKpiStat[]>([
    {
      type: "headcount",
      title: "Total Headcount",
      value: "...",
      icon: Users,
      color: "bg-indigo-600",
      percentage: 12.4,
      increase: true,
      subtext: "Onboarded in directory",
    },
    {
      type: "attendance",
      title: "Active Today",
      value: "...",
      icon: CalendarCheck,
      color: "bg-emerald-600",
      percentage: 94.2,
      increase: true,
      subtext: "Attendance roster",
    },
    {
      type: "departments",
      title: "Departments",
      value: "...",
      icon: Building2,
      color: "bg-amber-500",
      percentage: 8.5,
      increase: true,
      subtext: "Global business units",
    },
    {
      type: "payroll",
      title: "Monthly Payroll",
      value: "...",
      icon: IndianRupee,
      color: "bg-purple-600",
      percentage: 3.2,
      increase: true,
      subtext: "Processed & disbursed",
    },
  ]);

  useEffect(() => {
    async function loadDashboardKpis() {
      try {
        const [empRes, deptRes, attRes, payRes, offRes] = await Promise.allSettled([
          employeeService.getEmployees({ limit: 1, companyId: user?.companyId }),
          departmentService.getDepartments(user?.companyId),
          attendanceService.getAttendanceStats(user?.companyId),
          payrollService.getPayrollSummary(user?.companyId),
          offerService.getOffers({ status: "pending", limit: 1, companyId: user?.companyId }),
        ]);

        const totalEmployees = empRes.status === "fulfilled" ? empRes.value.pagination.total : 0;
        const totalDepartments = deptRes.status === "fulfilled" ? deptRes.value.length : 0;
        const presentCount = attRes.status === "fulfilled" ? attRes.value.presentToday : 0;
        const attRate = attRes.status === "fulfilled" ? (attRes.value.attendanceRate ?? 0) : 0;
        const paySummary = payRes.status === "fulfilled" ? payRes.value : null;
        const pendingOffers =
          offRes.status === "fulfilled"
            ? offRes.value.total || offRes.value.pendingCount || 0
            : 0;
        const rawDisbursed =
          paySummary?.netPay ??
          paySummary?.totalDisbursed ??
          paySummary?.totalCost ??
          0;
        const validDisbursedNum = isNaN(Number(rawDisbursed)) ? 0 : Number(rawDisbursed);
        const netDisbursed =
          validDisbursedNum >= 10000000
            ? `₹${(validDisbursedNum / 10000000).toFixed(2)} Cr`
            : validDisbursedNum >= 100000
            ? `₹${(validDisbursedNum / 100000).toFixed(2)} L`
            : `₹${validDisbursedNum.toLocaleString("en-IN")}`;

        const sectorConfig = sectorConfigService.getUserSectorConfig(user);
        const memberTerm = sectorConfig.terminology.memberTitle.split("/")[0].trim() || "Headcount";
        const unitTerm = sectorConfig.terminology.unitTitle.split("/")[0].trim() || "Departments";

        const kpiCards: DashboardKpiStat[] = [
          {
            type: "headcount",
            title: `Total ${memberTerm}`,
            value: totalEmployees.toString(),
            icon: Users,
            color: "bg-indigo-600",
            percentage: 0,
            increase: true,
            subtext:
              pendingOffers > 0
                ? `${totalEmployees} onboarded (${pendingOffers} pre-hires in offers)`
                : `${totalEmployees} onboarded in directory`,
          },
          {
            type: "attendance",
            title: "Active Today",
            value: presentCount.toString(),
            icon: CalendarCheck,
            color: "bg-emerald-600",
            percentage: attRate,
            increase: true,
            subtext: `${attRate}% attendance rate`,
          },
          {
            type: "departments",
            title: unitTerm,
            value: totalDepartments.toString(),
            icon: Building2,
            color: "bg-amber-500",
            percentage: 0,
            increase: true,
            subtext: `${sectorConfig.sectorName.replace(/^\\d+\\.\\s*/, "")} units`,
          },
        ];

        if (canViewPayroll) {
          kpiCards.push({
            type: "payroll",
            title: "Monthly Payroll",
            value: netDisbursed,
            icon: IndianRupee,
            color: "bg-purple-600",
            percentage: 0,
            increase: true,
            subtext: `${paySummary?.processedCount ?? 0} slips disbursed`,
          });
        }

        setStats(kpiCards);
      } catch (err) {
        console.error("Dashboard KPI fetch failed:", err);
      } finally {
        setLoadingStats(false);
      }
    }

    loadDashboardKpis();
  }, [user?.companyId, canViewPayroll]);

  const [currentDate, setCurrentDate] = useState("");

  useEffect(() => {
    setCurrentDate(
      new Date().toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    );
  }, []);

  const handleExportExecutiveDossier = () => {
    try {
      setDownloadingPdf(true);
      const company = companyService.getCurrentCompanySync();
      const doc = generateExecutiveDossierPdf(company);
      const fileName = `${(company?.companyName || "WearDynamite").replace(/[^a-zA-Z0-9]/g, "_")}_Executive_Briefing_Dossier.pdf`;
      doc.save(fileName);
      toast.success("Executive C-Suite Briefing Dossier downloaded successfully!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate executive dossier.");
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Welcome Banner & Mode Switcher */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Good day, {user?.name?.split(" ")[0] || "Team Member"} 👋
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:border-emerald-800/80 dark:bg-emerald-950/40 dark:text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Live Sync Active
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-indigo-50/80 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:border-indigo-800/80 dark:bg-indigo-950/40 dark:text-indigo-400">
              <Building2 size={12} />
              {sectorConfig.sectorName.replace(/^\d+\.\s*/, "")}
              {user?.businessCategory ? ` • ${user.businessCategory}` : ""}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            {viewMode === "executive"
              ? `Enterprise Command Center • ${user?.department || "Operations"}${currentDate ? ` • ${currentDate}` : ""}`
              : `Employee Self-Service Desk • ${user?.role ? user.role.replace("_", " ").toUpperCase() : "STAFF"}${currentDate ? ` • ${currentDate}` : ""}`}
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Dual-Persona View Switcher */}
          <ViewModeSwitcher
            mode={viewMode}
            onChangeMode={setViewMode}
            userRole={user?.role}
            canAccessExecutiveView={canAccessExecutiveView}
          />

          {/* Export Executive Briefing PDF */}
          <button
            type="button"
            disabled={downloadingPdf}
            onClick={handleExportExecutiveDossier}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 shadow-2xs hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition active:scale-95 cursor-pointer disabled:opacity-50"
          >
            <Download size={14} />
            <span className="hidden sm:inline">Export Executive PDF</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Stat Cards (Clickable for Inspection Drilldown) */}
      <div className={`grid gap-4 sm:grid-cols-2 ${canViewPayroll ? "xl:grid-cols-4" : "xl:grid-cols-3"}`}>
        {loadingStats
          ? Array.from({ length: canViewPayroll ? 4 : 3 }).map((_, i) => <StatCardSkeleton key={i} />)
          : stats.map((item) => (
              <StatCard
                key={item.title}
                title={item.title}
                value={item.value}
                icon={item.icon}
                color={item.color}
                percentage={item.percentage}
                increase={item.increase}
                subtext={item.subtext}
                onClick={() => setDrilldownType(item.type)}
              />
            ))}
      </div>

      {/* Live Web Biometric & Turnstile Clock Widget (Present in Both Modes) */}
      <LivePunchClockWidget />

      {/* Sector-Specific Intelligence KPIs from Sector JSON */}
      {sectorConfig?.kpis && sectorConfig.kpis.length > 0 && (
        <div className="rounded-2xl border border-slate-200/80 bg-gradient-to-r from-slate-50 via-white to-slate-50 p-4 shadow-2xs dark:border-slate-800 dark:from-slate-900/60 dark:via-slate-900 dark:to-slate-900/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-600 text-white text-[10px] font-bold">
                KPI
              </span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                {sectorConfig.sectorName.replace(/^\d+\.\s*/, "")} Operational Benchmarks
              </h3>
            </div>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Dynamic Sector JSON Intelligence
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {sectorConfig.kpis.map((kpi, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200/60 bg-white p-3 dark:border-slate-800/80 dark:bg-slate-800/40">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate block">
                  {kpi.label}
                </span>
                <div className="flex items-baseline gap-1.5 mt-1">
                  <span className="text-base font-extrabold text-slate-900 dark:text-white">
                    {kpi.target}
                  </span>
                  <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                    {kpi.unit}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODE 1: EXECUTIVE COMMAND CENTER */}
      {viewMode === "executive" && (
        <div className="space-y-6">
          {/* Centralized Action Center & Approvals Hub */}
          <PendingApprovalsHub />

          {/* Quick Actions Shortcuts */}
          <QuickActions />

          {/* Primary Workforce Analytics Charts */}
          <div className="grid gap-5 lg:grid-cols-2">
            <EmployeeGrowthChart />
            <AttendanceChart />
          </div>

          {/* Department Breakdown & Engagement */}
          <div className="grid gap-5 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <DepartmentDistributionChart />
            </div>
            <div>
              <UpcomingBirthdays />
            </div>
          </div>

          {/* Executive Health Radar: Budget Burn, DEI Parity & Retention */}
          <ExecutiveHealthRadar />

          {/* Recent Activity & Global Workforce Additions */}
          <div className="grid gap-5 lg:grid-cols-2">
            <RecentEmployees />
            <RecentActivities />
          </div>

          {/* Peer Kudos Wall & Culture Sentiment Pulse */}
          <SocialKudosPulse />

          {/* Bulletins & Corporate Policies */}
          <CompanyAnnouncements />
        </div>
      )}

      {/* MODE 2: EMPLOYEE SELF-SERVICE WORKSPACE (MY DAY) */}
      {viewMode === "self_service" && (
        <div className="space-y-6">
          {/* My Balances, Payslip, Assets Desk */}
          <MySelfServiceDesk />

          {/* Peer Recognition Wall & Daily Sentiment */}
          <SocialKudosPulse />

          {/* Celebrations & Announcements */}
          <div className="grid gap-5 lg:grid-cols-2">
            <UpcomingBirthdays />
            <CompanyAnnouncements />
          </div>
        </div>
      )}

      {/* KPI Drilldown Inspection Modal */}
      <KpiDrilldownModal
        isOpen={Boolean(drilldownType)}
        type={drilldownType}
        onClose={() => setDrilldownType(null)}
      />
    </div>
  );
}