"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import dynamic from "next/dynamic";
import {
  Plus,
  Search,
  Download,
  FileText,
  LayoutGrid,
  List,
  Building2,
  Users,
  IndianRupee,
  PieChart,
  Filter,
  X,
  ArrowUpDown,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { departmentService } from "@/services/department.service";
import { companyService } from "@/services/company.service";
import { Department, CreateDepartmentDTO } from "@/types/department";
import { CompanyProfile } from "@/types/company";
import { DepartmentCard } from "@/components/department/DepartmentCard";
import { DepartmentTable } from "@/components/department/DepartmentTable";
import { CardGridSkeleton } from "@/components/common/LoadingSkeleton";
import { ConfirmModal } from "@/components/common/ConfirmModal";
import { exportToCSV } from "@/lib/exportUtils";
import { downloadDepartmentPdf } from "@/lib/pdf/generateDepartmentPdf";
import { formatCurrency } from "@/lib/utils";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import toast from "react-hot-toast";

const SORT_OPTIONS: SelectOption[] = [
  { value: "budget_desc", label: "Budget: High to Low" },
  { value: "budget_asc", label: "Budget: Low to High" },
  { value: "headcount_desc", label: "Headcount: High to Low" },
  { value: "headcount_asc", label: "Headcount: Low to High" },
  { value: "name_asc", label: "Name: A to Z" },
  { value: "name_desc", label: "Name: Z to A" },
];

const DepartmentModal = dynamic(
  () => import("@/components/department/DepartmentModal").then((mod) => mod.DepartmentModal),
  { ssr: false }
);

const DepartmentDetailModal = dynamic(
  () => import("@/components/department/DepartmentDetailModal").then((mod) => mod.DepartmentDetailModal),
  { ssr: false }
);

type SortOption = "budget_desc" | "budget_asc" | "headcount_desc" | "headcount_asc" | "name_asc" | "name_desc";

export default function DepartmentPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [company, setCompany] = useState<CompanyProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("budget_desc");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Modals state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Department Dossier / Team Roster Modal
  const [detailDept, setDetailDept] = useState<Department | null>(null);

  // Delete Confirm Modal
  const [deleteTarget, setDeleteTarget] = useState<Department | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const [deptData, compData] = await Promise.all([
        departmentService.getDepartments(),
        companyService.getCompanyProfile().catch(() => null),
      ]);
      setDepartments(deptData);
      setCompany(compData);
    } catch {
      toast.error("Failed to load departments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  // Keyboard shortcut Ctrl+K to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Unique locations for filter
  const uniqueLocations = useMemo(() => {
    const locs = new Set<string>();
    departments.forEach((d) => {
      if (d.location && d.location.trim()) {
        locs.add(d.location.trim());
      }
    });
    return Array.from(locs).sort();
  }, [departments]);

  // Aggregate Metrics
  const totalUnits = departments.length;
  const totalHeadcount = useMemo(
    () => departments.reduce((acc, d) => acc + (d.employeeCount || 0), 0),
    [departments]
  );
  const totalBudget = useMemo(
    () => departments.reduce((acc, d) => acc + (d.annualBudget || 0), 0),
    [departments]
  );
  const avgCostPerHead = totalHeadcount > 0 ? Math.round(totalBudget / totalHeadcount) : 0;

  // Filtered & Sorted Departments
  const filteredDepartments = useMemo(() => {
    return departments
      .filter((d) => {
        const matchesSearch =
          search.trim() === "" ||
          d.name.toLowerCase().includes(search.toLowerCase()) ||
          d.code.toLowerCase().includes(search.toLowerCase()) ||
          d.headName.toLowerCase().includes(search.toLowerCase()) ||
          (d.location && d.location.toLowerCase().includes(search.toLowerCase()));

        const matchesLocation =
          locationFilter === "all" ||
          (d.location && d.location.trim().toLowerCase() === locationFilter.toLowerCase());

        return matchesSearch && matchesLocation;
      })
      .sort((a, b) => {
        if (sortBy === "budget_desc") return (b.annualBudget || 0) - (a.annualBudget || 0);
        if (sortBy === "budget_asc") return (a.annualBudget || 0) - (b.annualBudget || 0);
        if (sortBy === "headcount_desc") return (b.employeeCount || 0) - (a.employeeCount || 0);
        if (sortBy === "headcount_asc") return (a.employeeCount || 0) - (b.employeeCount || 0);
        if (sortBy === "name_asc") return a.name.localeCompare(b.name);
        if (sortBy === "name_desc") return b.name.localeCompare(a.name);
        return 0;
      });
  }, [departments, search, locationFilter, sortBy]);

  const handleSaveDepartment = async (dto: CreateDepartmentDTO) => {
    setIsSaving(true);
    try {
      if (selectedDept) {
        await departmentService.updateDepartment(selectedDept.id, dto);
        toast.success("Department updated successfully!");
      } else {
        await departmentService.createDepartment(dto);
        toast.success("New department established!");
      }
      setModalOpen(false);
      setSelectedDept(null);
      fetchDepartments();
    } catch {
      toast.error("Failed to save department");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await departmentService.deleteDepartment(deleteTarget.id);
      toast.success(`Department ${deleteTarget.name} removed.`);
      setDeleteTarget(null);
      fetchDepartments();
    } catch {
      toast.error("Failed to delete department");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExportCSV = () => {
    exportToCSV(
      "weardynamite_departments",
      filteredDepartments.map((d) => ({
        Code: d.code,
        Name: d.name,
        Head: d.headName,
        EmployeeCount: d.employeeCount,
        AnnualBudget: d.annualBudget,
        Location: d.location,
      }))
    );
    toast.success("Department list exported to CSV!");
  };

  const handleExportPDF = () => {
    try {
      downloadDepartmentPdf({
        departments: filteredDepartments,
        company,
      });
      toast.success("Executive Department PDF Report downloaded!");
    } catch {
      toast.error("Failed to generate PDF report");
    }
  };

  const hasActiveFilters = search.trim() !== "" || locationFilter !== "all" || sortBy !== "budget_desc";

  const resetFilters = () => {
    setSearch("");
    setLocationFilter("all");
    setSortBy("budget_desc");
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Page Header with Action Suite */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Department Management
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Sparkles size={11} /> Enterprise Roster
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            Operational business units, leadership hierarchies, and fiscal budget allocations
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Export PDF Report */}
          <button
            type="button"
            onClick={handleExportPDF}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            title="Download Executive Vector PDF Report"
          >
            <FileText size={15} className="text-indigo-600 dark:text-indigo-400" />
            <span className="hidden sm:inline">Export PDF</span>
          </button>

          {/* Export CSV */}
          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            title="Download CSV spreadsheet"
          >
            <Download size={15} />
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          {/* Add Department */}
          <button
            type="button"
            onClick={() => {
              setSelectedDept(null);
              setModalOpen(true);
            }}
            className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 transition hover:bg-indigo-700 active:scale-95"
          >
            <Plus size={16} />
            <span>Add Department</span>
          </button>
        </div>
      </div>

      {/* 2. Top KPI Metric Cards (Executive Overview) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {/* KPI 1: Total Units */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Units</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
              <Building2 size={16} />
            </div>
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {totalUnits}
          </p>
          <p className="mt-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <span>100% active operational units</span>
          </p>
        </div>

        {/* KPI 2: Total Workforce */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Workforce</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600 dark:bg-cyan-950/70 dark:text-cyan-400">
              <Users size={16} />
            </div>
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {totalHeadcount}{" "}
            <span className="text-xs font-semibold text-slate-400">
              {totalHeadcount === 1 ? "Member" : "Members"}
            </span>
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Across {totalUnits} core business teams
          </p>
        </div>

        {/* KPI 3: Total Budget */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Fiscal Budget</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400">
              <IndianRupee size={16} />
            </div>
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-mono truncate">
            {totalBudget >= 10000000
              ? `₹${(totalBudget / 10000000).toFixed(2)} Cr`
              : formatCurrency(totalBudget)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Total annual organization allocation
          </p>
        </div>

        {/* KPI 4: Avg Investment / Member */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Avg / Member</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400">
              <PieChart size={16} />
            </div>
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-mono truncate">
            {avgCostPerHead >= 100000
              ? `₹${(avgCostPerHead / 100000).toFixed(2)} L`
              : formatCurrency(avgCostPerHead)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Annual investment per staff member
          </p>
        </div>
      </div>

      {/* 3. Comprehensive Filter & Search Toolbar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
        {/* Top: Full-Width Search */}
        <div className="relative w-full">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search by department name, code, head, or location... (Ctrl+K)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-10 text-xs text-slate-800 placeholder-slate-400 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-100"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              title="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Bottom: Aligned Filters, Sort & View Mode Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 items-center">
          {/* Location Filter */}
          <CustomSelect
            value={locationFilter}
            onChange={(val) => setLocationFilter(val)}
            options={[
              { value: "all", label: "All Locations" },
              ...uniqueLocations.map((loc) => ({ value: loc, label: loc })),
            ]}
            placeholder="Filter location..."
            size="sm"
            className="w-full"
          />

          {/* Sort Dropdown */}
          <CustomSelect
            value={sortBy}
            onChange={(val) => setSortBy(val as SortOption)}
            options={SORT_OPTIONS}
            placeholder="Sort by..."
            size="sm"
            className="w-full"
          />

          {/* View Mode Toggle */}
          <div className="flex h-9 items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 dark:border-slate-800 dark:bg-slate-800/50">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Layout</span>
            <div className="flex items-center rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`rounded-md p-1 transition cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                }`}
                title="Grid View"
                aria-label="Switch to Card Grid View"
              >
                <LayoutGrid size={14} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`rounded-md p-1 transition cursor-pointer ${
                  viewMode === "table"
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                }`}
                title="Table View"
                aria-label="Switch to Interactive Table View"
              >
                <List size={14} />
              </button>
            </div>
          </div>

          {/* Reset Filters button */}
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/80 px-3 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-400 dark:hover:bg-rose-900/60 cursor-pointer"
              title="Reset all search and filters"
            >
              <RotateCcw size={13} />
              <span>Reset Filters</span>
            </button>
          ) : (
            <div className="hidden lg:flex h-9 items-center justify-center rounded-xl border border-dashed border-slate-200 px-3 text-[11px] font-medium text-slate-400 dark:border-slate-800">
              <span>All Locations Active</span>
            </div>
          )}
        </div>
      </div>

      {/* Showing count indicator */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
        <span>
          Showing <strong className="text-slate-900 dark:text-white">{filteredDepartments.length}</strong> of{" "}
          <strong className="text-slate-900 dark:text-white">{departments.length}</strong> business units
        </span>
        <span className="text-[11px] text-slate-400">
          💡 Click any department to view assigned team roster and details
        </span>
      </div>

      {/* 4. Department Content (Grid or Table) */}
      {loading ? (
        <CardGridSkeleton count={6} />
      ) : filteredDepartments.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-12 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <Building2 size={40} className="mx-auto text-slate-300 dark:text-slate-600" />
          <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
            No departments found
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            {hasActiveFilters
              ? "No departments match your active search and filter criteria. Try resetting filters."
              : "No departments have been established yet. Click '+ Add Department' to create the first unit."}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 transition"
            >
              <RotateCcw size={13} />
              <span>Clear Search & Filters</span>
            </button>
          )}
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredDepartments.map((dept) => (
            <DepartmentCard
              key={dept.id}
              department={dept}
              totalCompanyBudget={totalBudget}
              onSelectDepartment={(d) => setDetailDept(d)}
              onEdit={(d) => {
                setSelectedDept(d);
                setModalOpen(true);
              }}
              onDelete={(d) => setDeleteTarget(d)}
            />
          ))}
        </div>
      ) : (
        <DepartmentTable
          departments={filteredDepartments}
          totalCompanyBudget={totalBudget}
          onSelectDepartment={(d) => setDetailDept(d)}
          onEdit={(d) => {
            setSelectedDept(d);
            setModalOpen(true);
          }}
          onDelete={(d) => setDeleteTarget(d)}
        />
      )}

      {/* 5. Department Dossier & Team Roster Modal */}
      {detailDept && (
        <DepartmentDetailModal
          isOpen={!!detailDept}
          department={detailDept}
          totalCompanyBudget={totalBudget}
          onClose={() => setDetailDept(null)}
          onEdit={(dept) => {
            setDetailDept(null);
            setSelectedDept(dept);
            setModalOpen(true);
          }}
        />
      )}

      {/* 6. Create / Edit Department Modal */}
      {modalOpen && (
        <DepartmentModal
          isOpen={modalOpen}
          department={selectedDept}
          isLoading={isSaving}
          onSave={handleSaveDepartment}
          onClose={() => {
            setModalOpen(false);
            setSelectedDept(null);
          }}
        />
      )}

      {/* 7. Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Disband Department"
        message={`Are you sure you want to delete ${deleteTarget?.name}? All ${deleteTarget?.employeeCount} assigned employees must be reassigned before final archiving.`}
        confirmText="Confirm & Delete"
        cancelText="Cancel"
        isDestructive
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
