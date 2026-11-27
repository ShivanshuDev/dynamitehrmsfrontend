"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Employee } from "@/types/employee";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  User,
  Briefcase,
  MapPin,
  AlertCircle,
  Network,
  UserPlus,
  Users,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { canManageHierarchy } from "@/lib/permissions";
import { employeeService } from "@/services/employee.service";
import { companyService } from "@/services/company.service";
import {
  classifyHierarchyBand,
  ROLE_BAND_CONFIGS,
  HierarchyRoleBand,
  getDynamicRoleBandConfigs,
} from "@/types/hierarchy";
import { getSectorHierarchyLabels } from "@/data/businessSectors";
import { AssignManagerModal } from "@/components/employee/hierarchy/AssignManagerModal";
import { PromoteEmployeeModal } from "@/components/employee/modals/PromoteEmployeeModal";
import { UserAvatar } from "@/components/common/UserAvatar";


interface EmployeeOverviewProps {
  employee: Employee;
  onEmployeeUpdated?: (updated: Employee) => void;
}

export function EmployeeOverview({
  employee,
  onEmployeeUpdated,
}: EmployeeOverviewProps) {
  const { user } = useAuth();
  const [currentEmployee, setCurrentEmployee] = useState<Employee>(employee);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isPromoteModalOpen, setIsPromoteModalOpen] = useState(false);
  const [allEmployees, setAllEmployees] = useState<Employee[]>([]);

  const [activeSectorInfo, setActiveSectorInfo] = useState(() =>
    companyService.getActiveBusinessSector()
  );

  useEffect(() => {
    const handleSectorUpdate = () => {
      setActiveSectorInfo(companyService.getActiveBusinessSector());
    };
    window.addEventListener("sectorChange", handleSectorUpdate);
    return () => window.removeEventListener("sectorChange", handleSectorUpdate);
  }, []);

  const roleBandConfigs = React.useMemo(() => {
    return getDynamicRoleBandConfigs(activeSectorInfo.sector);
  }, [activeSectorInfo.sector]);

  const sectorLabels = React.useMemo(() => {
    return getSectorHierarchyLabels(activeSectorInfo.sector);
  }, [activeSectorInfo.sector]);

  useEffect(() => {
    setCurrentEmployee(employee);
  }, [employee]);

  useEffect(() => {
    setAllEmployees(employeeService.getStoredEmployees());
  }, [currentEmployee]);

  const canManage = canManageHierarchy(user);

  // Find manager details
  const reportingManager = allEmployees.find(
    (e) => e.id === currentEmployee.managerId
  );
  const managerBand = reportingManager
    ? classifyHierarchyBand(reportingManager.designation, reportingManager.role)
    : null;
  const managerBandConfig = managerBand ? roleBandConfigs[managerBand] : null;

  // Find direct subordinates
  const directReports = allEmployees.filter(
    (e) => e.managerId === currentEmployee.id
  );

  // Group direct reports by hierarchy role band
  const reportsByBand: Record<HierarchyRoleBand, Employee[]> = {
    executive: [],
    manager: [],
    team_lead: [],
    sde_2: [],
    sde_1: [],
    intern: [],
  };

  directReports.forEach((emp) => {
    const band = classifyHierarchyBand(emp.designation, emp.role);
    reportsByBand[band].push(emp);
  });

  const handleManagerAssigned = (updated: Employee) => {
    setCurrentEmployee(updated);
    setAllEmployees(employeeService.getStoredEmployees());
    if (onEmployeeUpdated) {
      onEmployeeUpdated(updated);
    }
  };

  const myBand = classifyHierarchyBand(
    currentEmployee.designation,
    currentEmployee.role
  );
  const myBandConfig = roleBandConfigs[myBand];

  return (
    <div className="space-y-6">
      {/* Reporting Hierarchy & Team Breakdown Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
              <Network size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Organizational Reporting & Team Structure
                </h3>
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold border ${myBandConfig.badgeClass}`}
                >
                  {myBandConfig.label}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Reporting line and managed team breakdown for {currentEmployee.branchCompanyId || "HQ-01"} • {activeSectorInfo.sector.replace(/^\d+\.\s*/, '')}
              </p>
            </div>
          </div>

          {canManage && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsPromoteModalOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-95 dark:bg-emerald-500 dark:hover:bg-emerald-600"
              >
                <TrendingUp size={14} />
                <span>Promote Employee</span>
              </button>
              <button
                onClick={() => setIsAssignModalOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700 active:scale-95 dark:bg-indigo-500 dark:hover:bg-indigo-600"
              >
                <UserPlus size={14} />
                <span>Assign / Change Manager</span>
              </button>
            </div>
          )}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Direct Reporting Manager */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 dark:border-slate-800/60 dark:bg-slate-950/40">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <Users size={14} className="text-indigo-500" />
                Reports Directly To
              </span>
              <span className="font-mono text-[10px] text-slate-400">
                L1 SUPERVISOR
              </span>
            </div>

            {reportingManager ? (
              <div className="mt-3 flex items-start justify-between rounded-xl bg-white p-3.5 shadow-sm border border-slate-200/60 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center gap-3">
                  <UserAvatar
                    name={reportingManager.name}
                    src={reportingManager.avatar}
                    size="md"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                      {reportingManager.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {reportingManager.designation}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      {managerBandConfig && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[9px] font-bold border ${managerBandConfig.badgeClass}`}
                        >
                          {managerBandConfig.label}
                        </span>
                      )}
                      <span className="text-[10px] text-slate-400">
                        • {reportingManager.department}
                      </span>
                    </div>
                  </div>
                </div>

                <Link
                  href={`/employee/${reportingManager.id}`}
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
                  title="View Manager Profile"
                >
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            ) : (
              <div className="mt-3 flex items-center gap-3 rounded-xl border border-dashed border-slate-200 bg-white/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Top-Level Branch Leadership
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Operates at branch apex or reports directly to Executive Board
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Direct Subordinates & Role Band Breakdown */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 dark:border-slate-800/60 dark:bg-slate-950/40">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <Users size={14} className="text-emerald-500" />
                Direct Subordinates
              </span>
              <span className="inline-flex items-center rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {directReports.length} Staff
              </span>
            </div>

            {/* Role Breakdown Badges */}
            {directReports.length > 0 ? (
              <div className="mt-3 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {reportsByBand.team_lead.length > 0 && (
                    <span className="rounded-md bg-purple-50 px-2 py-1 text-[10px] font-bold text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 border border-purple-200 dark:border-purple-900/60">
                      {sectorLabels.leadLabel}: {reportsByBand.team_lead.length}
                    </span>
                  )}
                  {reportsByBand.sde_2.length > 0 && (
                    <span className="rounded-md bg-sky-50 px-2 py-1 text-[10px] font-bold text-sky-700 dark:bg-sky-950/50 dark:text-sky-300 border border-sky-200 dark:border-sky-900/60">
                      {sectorLabels.specialistLabel}: {reportsByBand.sde_2.length}
                    </span>
                  )}
                  {reportsByBand.sde_1.length > 0 && (
                    <span className="rounded-md bg-teal-50 px-2 py-1 text-[10px] font-bold text-teal-700 dark:bg-teal-950/50 dark:text-teal-300 border border-teal-200 dark:border-teal-900/60">
                      {sectorLabels.associateLabel}: {reportsByBand.sde_1.length}
                    </span>
                  )}
                  {reportsByBand.intern.length > 0 && (
                    <span className="rounded-md bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-200 dark:border-amber-900/60">
                      {sectorLabels.traineeLabel}: {reportsByBand.intern.length}
                    </span>
                  )}
                </div>

                {/* Subordinate Avatars / Mini List */}
                <div className="max-h-28 overflow-y-auto space-y-1.5 pr-1">
                  {directReports.map((report) => {
                    const band = classifyHierarchyBand(
                      report.designation,
                      report.role
                    );
                    const bConfig = roleBandConfigs[band];
                    return (
                      <Link
                        key={report.id}
                        href={`/employee/${report.id}`}
                        className="flex items-center justify-between rounded-lg bg-white p-2 text-xs border border-slate-100 hover:border-indigo-200 transition dark:border-slate-800/80 dark:bg-slate-900 dark:hover:border-indigo-800"
                      >
                        <div className="flex items-center gap-2">
                          <UserAvatar
                            name={report.name}
                            src={report.avatar}
                            size="sm"
                          />
                          <div>
                            <span className="font-bold text-slate-800 dark:text-slate-200">
                              {report.name}
                            </span>
                            <span className="ml-1.5 text-[10px] text-slate-400">
                              {report.designation}
                            </span>
                          </div>
                        </div>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[9px] font-bold border ${bConfig.badgeClass}`}
                        >
                          {bConfig.label}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-dashed border-slate-200 bg-white/70 p-3.5 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                <CheckCircle2 size={16} className="text-slate-400" />
                <span>
                  Individual Contributor. No direct subordinates currently report to this employee.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Details Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Personal & Employment Details */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <Briefcase size={18} className="text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Employment & Contract Details
            </h3>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-slate-400">Department</span>
              <p className="mt-0.5 font-bold text-slate-800 dark:text-slate-200">
                {currentEmployee.department}
              </p>
            </div>
            <div>
              <span className="text-slate-400">Designation</span>
              <p className="mt-0.5 font-bold text-slate-800 dark:text-slate-200">
                {currentEmployee.designation}
              </p>
            </div>
            <div>
              <span className="text-slate-400">Employment Type</span>
              <p className="mt-0.5 font-bold capitalize text-slate-800 dark:text-slate-200">
                {currentEmployee.employmentType.replace("_", " ")}
              </p>
            </div>
            <div>
              <span className="text-slate-400">Reporting Manager</span>
              <p className="mt-0.5 font-bold text-slate-800 dark:text-slate-200">
                {reportingManager?.name || currentEmployee.managerName || "Top-Level Leadership"}
              </p>
            </div>
            <div>
              <span className="text-slate-400">Allocated Operating Branch</span>
              <p className="mt-0.5 font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">
                  {currentEmployee.branchCompanyId || "HQ-01"}
                </span>
                <span>• {currentEmployee.branchName || "Assigned Facility"}</span>
              </p>
            </div>
            <div>
              <span className="text-slate-400">Industry Sector & Category</span>
              <p className="mt-0.5 font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 flex-wrap">
                <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                  {currentEmployee.businessSector || activeSectorInfo.sector}
                </span>
                {currentEmployee.businessCategory && (
                  <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {currentEmployee.businessCategory}
                  </span>
                )}
              </p>
            </div>
            <div>
              <span className="text-slate-400">Data Access Boundary</span>
              <p className="mt-0.5 font-bold text-slate-800 dark:text-slate-200">
                {currentEmployee.role === "super_admin" ||
                currentEmployee.accessScope === "all_branches"
                  ? "Global (Unrestricted Multi-Branch)"
                  : `Strict Location Isolation (${currentEmployee.branchCompanyId || "HQ-01"})`}
              </p>
            </div>
            <div>
              <span className="text-slate-400">Annual Fixed CTC</span>
              <p className="mt-0.5 font-bold text-indigo-600 dark:text-indigo-400">
                {formatCurrency(
                  currentEmployee.salary ??
                    (currentEmployee as unknown as Record<string, unknown>).ctc ??
                    0
                )}
              </p>
            </div>
            <div>
              <span className="text-slate-400">Probation / Status</span>
              <p className="mt-0.5 font-bold capitalize text-emerald-600 dark:text-emerald-400">
                {currentEmployee.status}
              </p>
            </div>
          </div>
        </div>

        {/* Basic Demographics */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <User size={18} className="text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Personal Demographics
            </h3>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-slate-400">Full Legal Name</span>
              <p className="mt-0.5 font-bold text-slate-800 dark:text-slate-200">
                {currentEmployee.name}
              </p>
            </div>
            <div>
              <span className="text-slate-400">Gender</span>
              <p className="mt-0.5 font-bold capitalize text-slate-800 dark:text-slate-200">
                {currentEmployee.gender}
              </p>
            </div>
            <div>
              <span className="text-slate-400">Date of Birth</span>
              <p className="mt-0.5 font-bold text-slate-800 dark:text-slate-200">
                {formatDate(currentEmployee.dateOfBirth)}
              </p>
            </div>
            <div>
              <span className="text-slate-400">Work Email</span>
              <p className="mt-0.5 font-bold text-slate-800 dark:text-slate-200">
                {currentEmployee.email}
              </p>
            </div>
            <div>
              <span className="text-slate-400">Contact Number</span>
              <p className="mt-0.5 font-bold text-slate-800 dark:text-slate-200">
                {currentEmployee.phone}
              </p>
            </div>
            <div>
              <span className="text-slate-400">System Role</span>
              <p className="mt-0.5 font-bold uppercase text-slate-800 dark:text-slate-200">
                {currentEmployee.role}
              </p>
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <MapPin size={18} className="text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Residential Address
            </h3>
          </div>
          <div className="mt-4 space-y-2 text-xs">
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              {currentEmployee.address?.street &&
              currentEmployee.address.street !== "."
                ? currentEmployee.address.street
                : "42 High Street, Sector 4"}
            </p>
            <p className="text-slate-500 dark:text-slate-400">
              {currentEmployee.address?.city &&
              currentEmployee.address.city !== "."
                ? currentEmployee.address.city
                : "Bangalore"}
              ,{" "}
              {currentEmployee.address?.state &&
              currentEmployee.address.state !== "."
                ? currentEmployee.address.state
                : "Karnataka"}{" "}
              -{" "}
              {currentEmployee.address?.postalCode &&
              currentEmployee.address.postalCode !== "."
                ? currentEmployee.address.postalCode
                : "560001"}
            </p>
            <p className="text-slate-500 dark:text-slate-400">
              {currentEmployee.address?.country &&
              currentEmployee.address.country !== "."
                ? currentEmployee.address.country
                : "India"}
            </p>
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <AlertCircle size={18} className="text-rose-500" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Emergency Contact Information
            </h3>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-slate-400">Primary Contact</span>
              <p className="mt-0.5 font-bold text-slate-800 dark:text-slate-200">
                {currentEmployee.emergencyContact?.name &&
                currentEmployee.emergencyContact.name !== "N/A"
                  ? currentEmployee.emergencyContact.name
                  : "Primary Guardian"}
              </p>
            </div>
            <div>
              <span className="text-slate-400">Relationship</span>
              <p className="mt-0.5 font-bold text-slate-800 dark:text-slate-200">
                {currentEmployee.emergencyContact?.relationship &&
                currentEmployee.emergencyContact.relationship !== "N/A"
                  ? currentEmployee.emergencyContact.relationship
                  : "Family"}
              </p>
            </div>
            <div className="col-span-2">
              <span className="text-slate-400">Emergency Phone</span>
              <p className="mt-0.5 font-bold text-rose-600 dark:text-rose-400">
                {currentEmployee.emergencyContact?.phone &&
                currentEmployee.emergencyContact.phone !== "N/A"
                  ? currentEmployee.emergencyContact.phone
                  : currentEmployee.phone || "+91 98765 43210"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Reassign Manager Modal */}
      {isAssignModalOpen && (
        <AssignManagerModal
          isOpen={isAssignModalOpen}
          onClose={() => setIsAssignModalOpen(false)}
          employee={currentEmployee}
          onSuccess={handleManagerAssigned}
        />
      )}

      {/* Promote Employee Modal */}
      {isPromoteModalOpen && (
        <PromoteEmployeeModal
          isOpen={isPromoteModalOpen}
          onClose={() => setIsPromoteModalOpen(false)}
          employee={currentEmployee}
          onSuccess={(updated) => {
            setCurrentEmployee(updated);
            onEmployeeUpdated?.(updated);
          }}
        />
      )}
    </div>
  );
}
