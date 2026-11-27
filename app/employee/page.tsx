"use client";

import React, { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { Users, FileText, ArrowRightLeft, GitBranch } from "lucide-react";
import EmployeeHeader from "@/components/employee/list/EmployeeHeader";
import EmployeeStats from "@/components/employee/list/EmployeeStats";
import EmployeeFilter from "@/components/employee/list/EmployeeFilter";
import EmployeeTable from "@/components/employee/list/EmployeeTable";
import { OfferLetterList } from "@/components/employee/offer/OfferLetterList";
import { TransferRequestsList } from "@/components/employee/transfer/TransferRequestsList";
import { EmployeeHierarchyView } from "@/components/employee/hierarchy/EmployeeHierarchyView";
import { useAuth } from "@/providers/AuthProvider";
import { employeeService } from "@/services/employee.service";
import { offerService } from "@/services/offer.service";
import { transferService } from "@/services/transfer.service";
import { Employee, EmployeeStatus } from "@/types/employee";
import { canAccessAllBranches } from "@/lib/permissions";
import { companyService } from "@/services/company.service";
import { exportToCSV } from "@/lib/exportUtils";
import { storageManager } from "@/lib/storage/storageManager";
import { CursorPageInfo } from "@/lib/pagination/cursorPagination";
import toast from "react-hot-toast";
import { useConfirm } from "@/providers/ConfirmProvider";

const DeleteEmployeeModal = dynamic(
  () => import("@/components/employee/modals/DeleteEmployeeModal").then((mod) => mod.DeleteEmployeeModal),
  { ssr: false }
);

const TransferBranchModal = dynamic(
  () => import("@/components/employee/modals/TransferBranchModal").then((mod) => mod.TransferBranchModal),
  { ssr: false }
);

const PromoteEmployeeModal = dynamic(
  () => import("@/components/employee/modals/PromoteEmployeeModal").then((mod) => mod.PromoteEmployeeModal),
  { ssr: false }
);

export default function EmployeePage() {
  const { user } = useAuth();
  const { confirm } = useConfirm();
  const [activeTab, setActiveTab] = useState<"directory" | "hierarchy" | "transfers" | "offers">("directory");
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [total, setTotal] = useState(0);
  const [pendingOffersCount, setPendingOffersCount] = useState(0);
  const [pendingTransfersCount, setPendingTransfersCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Filter & Pagination States
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("all");
  const [status, setStatus] = useState("all");
  const [employmentType, setEmploymentType] = useState("all");
  const [branchFilter, setBranchFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [sortBy, setSortBy] = useState<string>("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Cursor Pagination States & Storage Mode
  const [paginationMode, setPaginationMode] = useState<"offset" | "cursor">("offset");
  const [cursorPageInfo, setCursorPageInfo] = useState<CursorPageInfo | null>(null);
  const [cursorParams, setCursorParams] = useState<{ after?: string | null; before?: string | null }>({});

  useEffect(() => {
    const savedMode = storageManager.getLocalStorage<"offset" | "cursor">("emp_pagination_mode", "offset");
    if (savedMode) setPaginationMode(savedMode);
  }, []);

  const handlePaginationModeToggle = (mode: "offset" | "cursor") => {
    setPaginationMode(mode);
    storageManager.setLocalStorage("emp_pagination_mode", mode);
    setCursorParams({});
    setPage(1);
  };

  const handleCursorNext = (afterCursor: string) => {
    setCursorParams({ after: afterCursor, before: null });
  };

  const handleCursorPrev = (beforeCursor: string) => {
    setCursorParams({ before: beforeCursor, after: null });
  };

  // Deletion state
  const [targetEmployee, setTargetEmployee] = useState<Employee | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Transfer state
  const [transferEmployee, setTransferEmployee] = useState<Employee | null>(null);
  const [transferModalOpen, setTransferModalOpen] = useState(false);

  // Promotion state
  const [promoteEmployee, setPromoteEmployee] = useState<Employee | null>(null);
  const [promoteModalOpen, setPromoteModalOpen] = useState(false);


  const fetchEmployees = useCallback(async () => {
    setIsLoading(true);
    try {
      const isGlobal = canAccessAllBranches(user);
      const isHospital = companyService.isCurrentSessionHospital(user);
      const defaultBranch = isHospital ? "branch-hosp-01" : undefined;
      const baseParams = {
        search,
        department,
        status,
        employmentType,
        branchId: isGlobal
          ? (branchFilter !== "all" ? branchFilter : undefined)
          : (user?.branchId || defaultBranch),
        branchCompanyId: isGlobal ? undefined : (user?.branchCompanyId || (isHospital ? "CMP-HOSP-001" : undefined)),
        sortBy,
        sortOrder,
        companyId: user?.companyId,
      };

      if (paginationMode === "cursor") {
        const res = await employeeService.getEmployeesCursor({
          ...baseParams,
          limit: pageSize,
          after: cursorParams.after,
          before: cursorParams.before,
        });
        setEmployees(res.data);
        setTotal(res.pageInfo.totalCount);
        setCursorPageInfo(res.pageInfo);
      } else {
        const res = await employeeService.getEmployees({
          ...baseParams,
          page,
          limit: pageSize,
        });
        setEmployees(res.data);
        setTotal(res.pagination.total);
      }
    } catch {
      toast.error("Failed to load employees");
    } finally {
      setIsLoading(false);
    }
  }, [search, department, status, employmentType, branchFilter, page, pageSize, sortBy, sortOrder, user, paginationMode, cursorParams]);

  const refreshPendingOffers = useCallback(async () => {
    try {
      const res = await offerService.getOffers({ status: "pending", companyId: user?.companyId });
      setPendingOffersCount(res.total || res.pendingCount || 0);
    } catch {}
  }, [user]);

  const refreshPendingTransfers = useCallback(async () => {
    try {
      const isGlobal = canAccessAllBranches(user);
      const res = await transferService.getTransferRequests({
        branchId: user?.branchId,
        branchCompanyId: user?.branchCompanyId,
        isGlobal,
        status: "pending",
      });
      setPendingTransfersCount(res.pendingCount || res.total || 0);
    } catch {}
  }, [user]);

  useEffect(() => {
    if (activeTab === "directory") {
      fetchEmployees();
    }
    refreshPendingOffers();
    refreshPendingTransfers();
  }, [fetchEmployees, refreshPendingOffers, refreshPendingTransfers, activeTab]);

  useEffect(() => {
    const handleDbUpdate = () => {
      fetchEmployees();
      refreshPendingTransfers();
    };
    window.addEventListener("app:db-updated", handleDbUpdate);
    window.addEventListener("sectorChange", handleDbUpdate);
    return () => {
      window.removeEventListener("app:db-updated", handleDbUpdate);
      window.removeEventListener("sectorChange", handleDbUpdate);
    };
  }, [fetchEmployees, refreshPendingTransfers]);


  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
    }
  };

  const handleResetFilters = () => {
    setSearch("");
    setDepartment("all");
    setStatus("all");
    setEmploymentType("all");
    setBranchFilter("all");
    setPage(1);
    setCursorParams({});
  };

  const handleDeleteConfirm = async () => {
    if (!targetEmployee) return;
    setIsDeleting(true);
    try {
      await employeeService.deleteEmployee(targetEmployee.id);
      toast.success(`${targetEmployee.name} was successfully removed.`);
      setDeleteModalOpen(false);
      setTargetEmployee(null);
      fetchEmployees();
    } catch {
      toast.error("Failed to delete employee");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleBulkDelete = async (selectedIds: string[]) => {
    const isConfirmed = await confirm({
      title: "Bulk Delete Employees",
      message: `Are you sure you want to permanently remove ${selectedIds.length} selected employee record(s)? This will unassign all linked credentials, badges, and attendance logs.`,
      confirmText: `Delete ${selectedIds.length} Employees`,
      cancelText: "Cancel",
      isDestructive: true,
    });
    if (!isConfirmed) return;
    try {
      await employeeService.bulkDeleteEmployees(selectedIds);
      toast.success(`Removed ${selectedIds.length} employees.`);
      fetchEmployees();
    } catch {
      toast.error("Bulk delete failed");
    }
  };

  const handleStatusUpdate = async (employeeId: string, newStatus: EmployeeStatus) => {
    try {
      await employeeService.updateStatus(employeeId, newStatus);
      toast.success(`Employee status updated to '${newStatus.replace("_", " ")}'`);
      setEmployees((prev) =>
        prev.map((e) => (e.id === employeeId ? { ...e, status: newStatus } : e))
      );
    } catch {
      toast.error("Failed to update employee status");
    }
  };

  const handleExportCSV = (listToExport: Employee[] = employees) => {
    exportToCSV(
      "weardynamite_employees",
      listToExport.map((e) => ({
        ID: e.employeeId,
        Name: e.name,
        Email: e.email,
        Phone: e.phone,
        Department: e.department,
        Designation: e.designation,
        EmploymentType: e.employmentType,
        Status: e.status,
        JoiningDate: e.dateOfJoining,
        AnnualCTC: e.salary,
      }))
    );
    toast.success("Employee directory exported to CSV!");
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <EmployeeHeader
        onExport={() => handleExportCSV(employees)}
        totalCount={total}
        onSwitchToOffers={() => setActiveTab("offers")}
        onRequestTransfer={() => {
          setTransferEmployee(null);
          setTransferModalOpen(true);
        }}
        activeTab={activeTab}
      />

      {/* Primary Section Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setActiveTab("directory")}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-bold transition ${
            activeTab === "directory"
              ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <Users size={16} />
          <span>Active Employees Directory</span>
          <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-extrabold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            {total} Onboarded
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("hierarchy")}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-bold transition ${
            activeTab === "hierarchy"
              ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <GitBranch size={16} />
          <span>Org Hierarchy & Teams</span>
          <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-extrabold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            Multi-Tier Reporting Hierarchy
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("transfers")}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-bold transition ${
            activeTab === "transfers"
              ? "border-violet-600 text-violet-600 dark:border-violet-400 dark:text-violet-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <ArrowRightLeft size={16} />
          <span>Branch Transfer Requests</span>
          <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-[10px] font-extrabold text-violet-800 dark:bg-violet-950 dark:text-violet-300">
            {pendingTransfersCount} Pending
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("offers")}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-xs font-bold transition ${
            activeTab === "offers"
              ? "border-amber-500 text-amber-600 dark:border-amber-400 dark:text-amber-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <FileText size={16} />
          <span>Offer Letters (Pre-Hire Section)</span>
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
            {pendingOffersCount} Pre-Hires
          </span>
        </button>
      </div>

      {activeTab === "directory" ? (
        <>
          {/* Metrics Row */}
          <EmployeeStats
            companyId={user?.companyId}
            onSwitchToOffers={() => setActiveTab("offers")}
          />

          {/* Filter Toolbar */}
          <EmployeeFilter
            search={search}
            onSearchChange={(v) => {
              setSearch(v);
              setPage(1);
              setCursorParams({});
            }}
            department={department}
            onDepartmentChange={(v) => {
              setDepartment(v);
              setPage(1);
              setCursorParams({});
            }}
            status={status}
            onStatusChange={(v) => {
              setStatus(v);
              setPage(1);
              setCursorParams({});
            }}
            employmentType={employmentType}
            onEmploymentTypeChange={(v) => {
              setEmploymentType(v);
              setPage(1);
              setCursorParams({});
            }}
            branchFilter={branchFilter}
            onBranchChange={(v) => {
              setBranchFilter(v);
              setPage(1);
              setCursorParams({});
            }}
            onReset={handleResetFilters}
          />

          {/* Main Table */}
          <EmployeeTable
            employees={employees}
            isLoading={isLoading}
            total={total}
            currentPage={page}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(s) => {
              setPageSize(s);
              setPage(1);
              setCursorParams({});
            }}
            onSort={handleSort}
            onDeleteRequest={(emp) => {
              setTargetEmployee(emp);
              setDeleteModalOpen(true);
            }}
            onBulkDelete={handleBulkDelete}
            onBulkExport={handleExportCSV}
            onStatusUpdate={handleStatusUpdate}
            onTransferRequest={(emp) => {
              setTransferEmployee(emp);
              setTransferModalOpen(true);
            }}
            onPromoteRequest={(emp) => {
              setPromoteEmployee(emp);
              setPromoteModalOpen(true);
            }}
            paginationMode={paginationMode}
            onPaginationModeToggle={handlePaginationModeToggle}
            cursorPageInfo={cursorPageInfo || undefined}
            onCursorNext={handleCursorNext}
            onCursorPrev={handleCursorPrev}
          />

          {/* Delete Confirmation Modal */}
          {deleteModalOpen && (
            <DeleteEmployeeModal
              isOpen={deleteModalOpen}
              employee={targetEmployee}
              isLoading={isDeleting}
              onConfirm={handleDeleteConfirm}
              onCancel={() => {
                setDeleteModalOpen(false);
                setTargetEmployee(null);
              }}
            />
          )}

          {/* Transfer Branch Modal */}
          {transferModalOpen && (
            <TransferBranchModal
              isOpen={transferModalOpen}
              employee={transferEmployee}
              onClose={() => {
                setTransferModalOpen(false);
                setTransferEmployee(null);
              }}
              onTransferSuccess={() => {
                fetchEmployees();
                refreshPendingTransfers();
              }}
            />
          )}

          {/* Promote Employee Modal */}
          {promoteModalOpen && promoteEmployee && (
            <PromoteEmployeeModal
              isOpen={promoteModalOpen}
              employee={promoteEmployee}
              onClose={() => {
                setPromoteModalOpen(false);
                setPromoteEmployee(null);
              }}
              onSuccess={() => {
                fetchEmployees();
              }}
            />
          )}
        </>
      ) : activeTab === "hierarchy" ? (
        /* Org Hierarchy & Team Breakdown Tab */
        <EmployeeHierarchyView />
      ) : activeTab === "transfers" ? (
        /* Branch Transfer Requests Tab */
        <TransferRequestsList
          onTransfersUpdated={() => {
            fetchEmployees();
            refreshPendingTransfers();
          }}
        />
      ) : (
        /* Offer Letters & Pre-Onboarding Tab */
        <OfferLetterList
          companyId={user?.companyId}
          onOffersUpdated={() => {
            refreshPendingOffers();
            fetchEmployees();
          }}
        />
      )}
    </div>
  );
}