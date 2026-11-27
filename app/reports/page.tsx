"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Printer,
  Download,
  Calendar,
  FileCheck2,
  TrendingUp,
  Sliders,
  Clock,
  Sparkles,
  Layers,
  ShieldCheck,
  Award,
} from "lucide-react";
import {
  MetricCardData,
  ReportCategory,
  StatutoryReportItem,
  AttritionRiskEmployee,
  NineBoxTalentItem,
  PayEquityMetric,
  ScheduledReportRule,
} from "@/types/report";
import { reportService } from "@/services/report.service";
import { companyService } from "@/services/company.service";
import { generateExecutiveDossierPdf } from "@/lib/pdf/generateExecutiveDossierPdf";
import { exportToCSV, triggerPrint } from "@/lib/exportUtils";
import { StatCardSkeleton } from "@/components/common/LoadingSkeleton";
import { useAuth } from "@/providers/AuthProvider";
import { hasSubFeatureAccess, isSuperAdmin } from "@/lib/permissions";
import { OperationalReportsTab } from "@/components/reports/tabs/OperationalReportsTab";
import { StatutoryComplianceTab } from "@/components/reports/tabs/StatutoryComplianceTab";
import { WorkforceAnalyticsTab } from "@/components/reports/tabs/WorkforceAnalyticsTab";
import { CustomReportBuilderTab } from "@/components/reports/tabs/CustomReportBuilderTab";
import { ScheduledDispatchesTab } from "@/components/reports/tabs/ScheduledDispatchesTab";
import toast from "react-hot-toast";

type ReportTabId =
  | "operational"
  | "statutory"
  | "workforce_analytics"
  | "custom_builder"
  | "scheduled";

export default function ReportsPage() {
  const { user } = useAuth();

  // Tab State
  const [activeTab, setActiveTab] = useState<ReportTabId>("operational");

  // Operational Subcategory State
  const [operationalCategory, setOperationalCategory] = useState<ReportCategory>("attendance_monthly");

  // Data State
  const [metrics, setMetrics] = useState<MetricCardData[]>([]);
  const [operationalData, setOperationalData] = useState<Record<string, unknown>[]>([]);
  const [statutoryReports, setStatutoryReports] = useState<StatutoryReportItem[]>([]);
  const [attritionData, setAttritionData] = useState<AttritionRiskEmployee[]>([]);
  const [nineBoxData, setNineBoxData] = useState<NineBoxTalentItem[]>([]);
  const [payEquityData, setPayEquityData] = useState<PayEquityMetric[]>([]);
  const [scheduledRules, setScheduledRules] = useState<ScheduledReportRule[]>([]);
  const [loading, setLoading] = useState(true);

  // Granular RBAC Permissions
  const isSuper = isSuperAdmin(user);
  const canOperational =
    isSuper ||
    hasSubFeatureAccess(user, "rep_operational") ||
    hasSubFeatureAccess(user, "rep_attendance");
  const canFinancial = isSuper || hasSubFeatureAccess(user, "rep_financial");
  const canStatutory = isSuper || hasSubFeatureAccess(user, "rep_statutory");
  const canTalentAnalytics = isSuper || hasSubFeatureAccess(user, "rep_talent_analytics");
  const canCustomBuilder = isSuper || hasSubFeatureAccess(user, "rep_custom_builder");
  const canScheduled = isSuper || hasSubFeatureAccess(user, "rep_scheduled");
  const canExport = isSuper || hasSubFeatureAccess(user, "rep_export");

  // Compute Allowed Tabs
  const allowedTabs = useMemo(() => {
    const tabs: Array<{
      id: ReportTabId;
      label: string;
      icon: React.ComponentType<{ size?: number; className?: string }>;
      badge?: string;
    }> = [];

    // Operational tab is always available (scoped for employee)
    tabs.push({ id: "operational", label: "Operational Rosters & Costs", icon: Layers });

    if (canStatutory || canFinancial) {
      tabs.push({
        id: "statutory",
        label: "Statutory & Tax Filings (EPF / ESI / TDS)",
        icon: FileCheck2,
        badge: "100% Filed",
      });
    }

    if (canTalentAnalytics || canFinancial) {
      tabs.push({
        id: "workforce_analytics",
        label: "Workforce & Talent Analytics",
        icon: TrendingUp,
      });
    }

    if (canCustomBuilder || canFinancial) {
      tabs.push({
        id: "custom_builder",
        label: "Custom Report Query Designer",
        icon: Sliders,
      });
    }

    if (canScheduled) {
      tabs.push({
        id: "scheduled",
        label: "Scheduled Dispatches & Kafka",
        icon: Clock,
      });
    }

    return tabs;
  }, [canStatutory, canFinancial, canTalentAnalytics, canCustomBuilder, canScheduled]);

  // Auto-switch if tab becomes forbidden
  useEffect(() => {
    const isCurrentAllowed = allowedTabs.some((t) => t.id === activeTab);
    if (!isCurrentAllowed && allowedTabs.length > 0) {
      setActiveTab(allowedTabs[0].id);
    }
  }, [allowedTabs, activeTab]);

  // Load Initial Overview and Tab Datasets
  useEffect(() => {
    const loadOverviewData = async () => {
      setLoading(true);
      try {
        const [met, stat, attr, nine, pay, rules] = await Promise.all([
          reportService.getOverviewMetrics(user),
          reportService.getStatutoryReports(),
          reportService.getAttritionRiskData(),
          reportService.getNineBoxGridData(),
          reportService.getPayEquityData(),
          reportService.getScheduledReports(),
        ]);
        setMetrics(met);
        setStatutoryReports(stat);
        setAttritionData(attr);
        setNineBoxData(nine);
        setPayEquityData(pay);
        setScheduledRules(rules);
      } catch {
        toast.error("Failed to load reports intelligence metrics");
      } finally {
        setLoading(false);
      }
    };
    loadOverviewData();
  }, [user]);

  // Load Operational Category Data
  useEffect(() => {
    const fetchOperationalData = async () => {
      try {
        const data = await reportService.getReportData(operationalCategory, undefined, user);
        setOperationalData(data);
      } catch {
        toast.error("Failed to load operational category data");
      }
    };
    fetchOperationalData();
  }, [operationalCategory, user]);

  // Handlers
  const handleDownloadDossierPdf = () => {
    try {
      const company = companyService.getCurrentCompanySync();
      const doc = generateExecutiveDossierPdf(company);
      doc.save("Executive-Workforce-Dossier-2026.pdf");
      toast.success("Executive Workforce Dossier PDF downloaded!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate Dossier PDF");
    }
  };

  const handleExportCSV = () => {
    exportToCSV(`hrms_${operationalCategory}_ledger`, operationalData);
    toast.success("Operational report exported to CSV!");
  };

  const handleTriggerDispatch = async (ruleId: string) => {
    await reportService.triggerScheduleDispatch(ruleId);
    const updated = await reportService.getScheduledReports();
    setScheduledRules(updated);
  };

  return (
    <div className="space-y-6 pb-14">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Reports & Workforce Intelligence
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Sparkles size={12} />
              People Analytics Suite
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            Audited organizational insights, statutory compliance filings, predictive attrition modeling, and scheduled dispatches
          </p>
        </div>

        {canExport && (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadDossierPdf}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 active:scale-95 whitespace-nowrap"
            >
              <Printer size={15} />
              <span>Print Dossier (PDF)</span>
            </button>
            <button
              type="button"
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 transition hover:bg-indigo-700 active:scale-95 whitespace-nowrap"
            >
              <Download size={15} />
              <span>Export Excel / CSV</span>
            </button>
          </div>
        )}
      </div>

      {/* Top 4 KPI Metrics */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 sm:gap-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
          : metrics.map((m) => (
              <div
                key={m.title}
                className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {m.title}
                  </span>
                  {m.change && (
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                      {m.change}
                    </span>
                  )}
                </div>
                <div className="mt-2">
                  <span className="text-xl sm:text-2xl font-black font-mono text-slate-900 dark:text-white truncate">
                    {m.value}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">{m.subtext}</p>
              </div>
            ))}
      </div>

      {/* Tab Navigation Bar */}
      <div className="flex overflow-x-auto rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-1.5 min-w-max">
          {allowedTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition whitespace-nowrap ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white"
                }`}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`rounded-full px-2 py-0.2 text-[10px] font-extrabold ${
                      isActive
                        ? "bg-white text-indigo-700"
                        : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content Panels */}
      {activeTab === "operational" && (
        <OperationalReportsTab
          category={operationalCategory}
          onSelectCategory={(cat) => setOperationalCategory(cat)}
          tableData={operationalData}
          loading={loading}
        />
      )}

      {activeTab === "statutory" && (
        <StatutoryComplianceTab
          reports={statutoryReports}
          onDownloadDossier={handleDownloadDossierPdf}
          canExport={canExport}
        />
      )}

      {activeTab === "workforce_analytics" && (
        <WorkforceAnalyticsTab
          attritionData={attritionData}
          nineBoxData={nineBoxData}
          payEquityData={payEquityData}
        />
      )}

      {activeTab === "custom_builder" && <CustomReportBuilderTab />}

      {activeTab === "scheduled" && (
        <ScheduledDispatchesTab
          scheduledRules={scheduledRules}
          onTriggerDispatch={handleTriggerDispatch}
          canScheduled={canScheduled}
        />
      )}
    </div>
  );
}
