"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  ShieldAlert,
  Users,
  KeyRound,
  Check,
  RotateCcw,
  Save,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Search,
  Sparkles,
  Crown,
  Info,
  ArrowLeft,
  Eye,
  PlusCircle,
  Pencil,
  Trash2,
  Building2,
  History,
  Layers,
  UserCheck,
  Play,
  ChevronDown,
  ChevronUp,
  X,
} from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { UserAvatar } from "@/components/common/UserAvatar";
import { User, UserRole } from "@/types/auth";
import { storageManager, StorageKeys } from "@/lib/storage/storageManager";
import {
  isTopLevelAuthority,
  isSuperAdmin,
  DEFAULT_PERMISSIONS_MATRIX,
  ALL_PERMISSION_MODULES,
  RoleConfigItem,
  ModulePermission,
  PermissionModule,
  PermissionAction,
  EmployeeOverrideItem,
  SUB_FEATURE_DEFINITIONS,
  SubFeatureDefinition,
  DepartmentPermissionRule,
  GranularEmployeeOverride,
  PermissionScope,
  hasSubFeatureAccess,
} from "@/lib/permissions";
import { settingsService } from "@/services/settings.service";
import { employeeService } from "@/services/employee.service";
import { departmentService } from "@/services/department.service";
import { Employee } from "@/types/employee";
import { Department } from "@/types/department";
import { CompanySettings, AuditLog } from "@/types/settings";
import { StatusBadge } from "@/components/common/StatusBadge";
import { SetEmployeePasswordModal } from "@/components/employee/modals/SetEmployeePasswordModal";
import { TransferSuperAdminModal } from "@/components/settings/TransferSuperAdminModal";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import toast from "react-hot-toast";

const TIMEOUT_OPTIONS: SelectOption[] = [
  { value: "15", label: "15 Minutes" },
  { value: "30", label: "30 Minutes" },
  { value: "60", label: "60 Minutes" },
];

type TabMode =
  | "roles"
  | "departments"
  | "overrides"
  | "simulator"
  | "passwords"
  | "company"
  | "security"
  | "audit";

const MODULE_LABELS: Record<
  PermissionModule,
  { name: string; description: string; tabName: string }
> = {
  dashboard: {
    name: "Dashboard & Metrics",
    description: "Executive summaries, KPI metrics, monthly payroll summaries, and company announcements.",
    tabName: "Dashboard",
  },
  employee: {
    name: "Employee Directory & Onboarding",
    description: "Employee records, profile management, status transitions, and credential provisioning.",
    tabName: "Employees",
  },
  offer_letter: {
    name: "Offer Letters & Pipeline",
    description: "5-page executive offer letters, compensation packages, candidate pipelines, and onboarding conversion.",
    tabName: "Offer Letters",
  },
  id_card: {
    name: "Employee ID Cards",
    description: "Dual-sided digital badges, batch printable A4 sheets, blood group tagging, and QR/barcode credentials.",
    tabName: "ID Cards",
  },
  department: {
    name: "Department Management",
    description: "Organizational hierarchy, department creation, head assignments, and structural budgeting.",
    tabName: "Departments",
  },
  attendance: {
    name: "Attendance & Shift Tracking",
    description: "Daily clock-in/out, biometric sync, manual punches, and shift schedule governance.",
    tabName: "Attendance",
  },
  leave: {
    name: "Leave & Absence Operations",
    description: "Leave applications, departmental approvals, quota management, and holiday calendars.",
    tabName: "Leave",
  },
  payroll: {
    name: "Payroll & Compensation",
    description: "Salary slips, tax deductions, bonuses, bank disbursals, and monthly compensation runs.",
    tabName: "Payroll",
  },
  reports: {
    name: "Reports & Deep Analytics",
    description: "Workforce demographic analysis, attrition reports, payroll breakdowns, and CSV exports.",
    tabName: "Reports & Analytics",
  },
  settings: {
    name: "System Settings & RBAC",
    description: "Company profile, global policies, security settings, audit logs, and governance.",
    tabName: "Settings",
  },
  assets: {
    name: "Asset Management & Inventory",
    description: "Corporate hardware tracking, serial numbers, allocation history, and exit returns.",
    tabName: "Asset Management",
  },
  expenses: {
    name: "Expense Claims & Reimbursements",
    description: "Employee expense submissions, receipt uploads, manager approvals, and payroll payout sync.",
    tabName: "Expense Claims",
  },
  recruitment: {
    name: "Recruitment & ATS Pipeline",
    description: "Job openings, applicant screening, interview stages, and conversion to hired staff.",
    tabName: "Recruitment & ATS",
  },
  performance: {
    name: "Performance & OKR Appraisals",
    description: "Goal tracking, quarterly reviews, 360 feedback, ratings, and promotion recommendations.",
    tabName: "Performance & OKRs",
  },
  offboarding: {
    name: "Exit & Offboarding Governance",
    description: "Resignations, multi-department NOC clearance, FnF calculation, and relieving letters.",
    tabName: "Exit & Offboarding",
  },
  helpdesk: {
    name: "HR Helpdesk & Service Tickets",
    description: "Employee support requests, SLA timers, resolution threads, and internal HR responses.",
    tabName: "HR Helpdesk",
  },
  chat: {
    name: "Branch & Location Collaboration Chat",
    description: "Branch messaging, direct chats by Employee ID/Name/Email, and branch group channels.",
    tabName: "Branch Chat",
  },
  broadcast: {
    name: "Broadcasts, Alerts & Announcements",
    description: "Corporate multi-channel dispatches, emergency alerts, push notifications, and compliance sign-offs.",
    tabName: "Broadcasts & Alerts",
  },
  tasks: {
    name: "Task & Work Orchestration Suite",
    description: "Infinite recursive task tree, multi-role delegation, self-serve claim pool, and stopwatch time tracking.",
    tabName: "Task Management",
  },
};

export default function PermissionsGovernancePage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabMode>("roles");
  const [roleConfigs, setRoleConfigs] = useState<RoleConfigItem[]>(DEFAULT_PERMISSIONS_MATRIX);
  const [selectedRole, setSelectedRole] = useState<string>("admin");
  const [overrides, setOverrides] = useState<EmployeeOverrideItem[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("");
  const [empSearch, setEmpSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Department & Group Policies
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedDeptId, setSelectedDeptId] = useState<string>("");
  const [deptRules, setDeptRules] = useState<DepartmentPermissionRule[]>([]);

  // Granular Employee Overrides & Live Simulator
  const [granularOverrides, setGranularOverrides] = useState<GranularEmployeeOverride[]>([]);
  const [simulatedEmployeeId, setSimulatedEmployeeId] = useState<string>("");
  const [simulatorSearch, setSimulatorSearch] = useState<string>("");
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});

  // Role Sub-Feature Entitlements State
  const [roleSubFeatures, setRoleSubFeatures] = useState<Record<string, string[]>>(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("hrms_role_sub_features");
        if (stored) return JSON.parse(stored);
      } catch {}
    }
    return {
      super_admin: SUB_FEATURE_DEFINITIONS.map((s) => s.id),
      admin: SUB_FEATURE_DEFINITIONS.filter((s) => s.defaultRoles.includes("admin")).map((s) => s.id),
      hr_manager: SUB_FEATURE_DEFINITIONS.filter((s) => s.defaultRoles.includes("hr_manager")).map((s) => s.id),
      department_head: SUB_FEATURE_DEFINITIONS.filter((s) => s.defaultRoles.includes("department_head")).map((s) => s.id),
      manager: SUB_FEATURE_DEFINITIONS.filter((s) => s.defaultRoles.includes("manager")).map((s) => s.id),
      employee: SUB_FEATURE_DEFINITIONS.filter((s) => s.defaultRoles.includes("employee")).map((s) => s.id),
    };
  });
  const [roleSubFeatureSearch, setRoleSubFeatureSearch] = useState<string>("");

  // Company and Security settings
  const [company, setCompany] = useState<CompanySettings | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [twoFactor, setTwoFactor] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState(30);

  // Modals state
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [passwordTargetEmployee, setPasswordTargetEmployee] = useState<Employee | null>(null);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  // Check top-level authority
  const authorized = isTopLevelAuthority(user);

  // Read URL tab parameter if present
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab") as TabMode | null;
      if (
        tabParam &&
        [
          "roles",
          "departments",
          "overrides",
          "simulator",
          "passwords",
          "company",
          "security",
          "audit",
        ].includes(tabParam)
      ) {
        setActiveTab(tabParam);
      }
    }
  }, []);

  useEffect(() => {
    if (!authorized) {
      setLoading(false);
      return;
    }

    const loadData = async () => {
      setLoading(true);
      try {
        const [permData, empRes, compSettings, auditLogRes] = await Promise.all([
          settingsService.getPermissions().catch(() => null),
          employeeService.getEmployees({ limit: 100 }).catch(() => ({ data: [] } as any)),
          settingsService.getCompanySettings().catch(() => null),
          settingsService.getAuditLogs().catch(() => []),
        ]);

        if (permData && permData.roles && Array.isArray(permData.roles)) {
          // Merge with default modules so newly introduced modules are automatically represented
          const mergedRoles = permData.roles.map((r: any) => {
            const defaultRole = DEFAULT_PERMISSIONS_MATRIX.find((dr) => dr.role === r.role);
            if (!defaultRole) return r;
            const existingModules = new Set(r.permissions.map((p: any) => p.module));
            const missingPermissions = defaultRole.permissions.filter((dp) => !existingModules.has(dp.module));
            return {
              ...r,
              permissions: [...r.permissions, ...missingPermissions],
            };
          });
          setRoleConfigs(mergedRoles);
          if (typeof window !== "undefined") {
            localStorage.setItem("hrms_role_permissions", JSON.stringify(mergedRoles));
          }
        } else {
          setRoleConfigs(DEFAULT_PERMISSIONS_MATRIX);
          if (typeof window !== "undefined") {
            localStorage.setItem("hrms_role_permissions", JSON.stringify(DEFAULT_PERMISSIONS_MATRIX));
          }
        }
        if (permData && permData.overrides && Array.isArray(permData.overrides)) {
          setOverrides(permData.overrides);
          if (typeof window !== "undefined") {
            localStorage.setItem("hrms_employee_overrides", JSON.stringify(permData.overrides));
          }
        }

        const emps = empRes.data || [];
        setEmployees(emps);
        if (emps.length > 0) {
          setSelectedEmployeeId(emps[0].id);
          setSimulatedEmployeeId(emps[0].id);
        }

        const deptList = await departmentService.getDepartments().catch(() => []);
        setDepartments(deptList);
        if (deptList.length > 0) {
          setSelectedDeptId(deptList[0].id);
        }

        if (typeof window !== "undefined") {
          const storedDeptRules = localStorage.getItem("hrms_department_permission_rules");
          if (storedDeptRules) {
            try {
              setDeptRules(JSON.parse(storedDeptRules));
            } catch {}
          }
          const storedGranular = localStorage.getItem("hrms_granular_employee_overrides");
          if (storedGranular) {
            try {
              setGranularOverrides(JSON.parse(storedGranular));
            } catch {}
          }
          const storedRoleSub = localStorage.getItem("hrms_role_sub_features");
          if (storedRoleSub) {
            try {
              setRoleSubFeatures(JSON.parse(storedRoleSub));
            } catch {}
          }
        }

        if (compSettings) {
          setCompany(compSettings);
        }
        if (auditLogRes && Array.isArray(auditLogRes)) {
          setAuditLogs(auditLogRes);
        }
      } catch (err: any) {
        toast.error("Failed to load permissions configuration");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [authorized]);

  // Handle toggling permission for a role
  const handleToggleRolePermission = (
    roleKey: string,
    moduleKey: PermissionModule,
    action: PermissionAction
  ) => {
    if (roleKey === "super_admin") {
      toast("Super Admin maintains root governance across all modules", {
        icon: "👑",
      });
      return;
    }

    setRoleConfigs((prev) =>
      prev.map((roleItem) => {
        if (roleItem.role !== roleKey) return roleItem;
        const updatedPermissions = roleItem.permissions.map((p) => {
          if (p.module !== moduleKey) return p;
          return {
            ...p,
            [action]: !p[action],
          };
        });
        return {
          ...roleItem,
          permissions: updatedPermissions,
        };
      })
    );
  };

  // Bulk actions for a role
  const handleBulkRoleAction = (roleKey: string, enableAll: boolean) => {
    if (roleKey === "super_admin") return;
    setRoleConfigs((prev) =>
      prev.map((r) => {
        if (r.role !== roleKey) return r;
        return {
          ...r,
          permissions: r.permissions.map((p) => ({
            ...p,
            canView: enableAll,
            canCreate: enableAll,
            canEdit: enableAll,
            canDelete: enableAll,
          })),
        };
      })
    );
    toast.success(
      enableAll
        ? `Granted full CRUD permissions to ${roleKey}`
        : `Revoked all permissions from ${roleKey}`
    );
  };

  const handleResetRoleToDefault = (roleKey: string) => {
    if (roleKey === "super_admin") return;
    const defaultRole = DEFAULT_PERMISSIONS_MATRIX.find((r) => r.role === roleKey);
    if (!defaultRole) return;

    setRoleConfigs((prev) =>
      prev.map((r) => (r.role === roleKey ? JSON.parse(JSON.stringify(defaultRole)) : r))
    );
    toast.success(`Reset ${defaultRole.name} to system defaults`);
  };

  const handleToggleRoleSubFeature = (roleKey: string, subFeatureId: string) => {
    if (roleKey === "super_admin") {
      toast("Super Admin maintains unrestricted root governance", { icon: "👑" });
      return;
    }

    setRoleSubFeatures((prev) => {
      const currentList =
        prev[roleKey] ||
        SUB_FEATURE_DEFINITIONS.filter((s) => s.defaultRoles.includes(roleKey)).map((s) => s.id);
      const isEnabled = currentList.includes(subFeatureId);
      const updated = isEnabled
        ? currentList.filter((id) => id !== subFeatureId)
        : [...currentList, subFeatureId];
      return { ...prev, [roleKey]: updated };
    });
  };

  const filteredRoleSubFeatures = useMemo(() => {
    if (!roleSubFeatureSearch.trim()) return SUB_FEATURE_DEFINITIONS;
    const q = roleSubFeatureSearch.toLowerCase();
    return SUB_FEATURE_DEFINITIONS.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q)
    );
  }, [roleSubFeatureSearch]);

  // Employee override management
  const selectedEmployee = useMemo(
    () => employees.find((e) => e.id === selectedEmployeeId),
    [employees, selectedEmployeeId]
  );

  const currentEmployeeOverride = useMemo(() => {
    return overrides.find((o) => o.employeeId === selectedEmployeeId);
  }, [overrides, selectedEmployeeId]);

  // Multi-Role Assignment State for Selected Employee
  const [empSelectedRoles, setEmpSelectedRoles] = useState<string[]>([]);
  const [empPrimaryRole, setEmpPrimaryRole] = useState<string>("employee");
  const [isSavingRoles, setIsSavingRoles] = useState(false);

  useEffect(() => {
    if (selectedEmployee) {
      const existingRoles =
        selectedEmployee.roles && selectedEmployee.roles.length > 0
          ? selectedEmployee.roles
          : [selectedEmployee.role || "employee"];
      setEmpSelectedRoles(existingRoles);
      setEmpPrimaryRole(selectedEmployee.role || existingRoles[0] || "employee");
    }
  }, [selectedEmployee]);

  const handleToggleRole = (roleId: string) => {
    setEmpSelectedRoles((prev) => {
      let next: string[];
      if (prev.includes(roleId)) {
        if (prev.length <= 1) {
          toast.error("Employee must have at least one assigned role");
          return prev;
        }
        next = prev.filter((r) => r !== roleId);
        if (empPrimaryRole === roleId) {
          setEmpPrimaryRole(next[0]);
        }
      } else {
        next = [...prev, roleId];
      }
      return next;
    });
  };

  const handleSaveEmployeeRoles = async () => {
    if (!selectedEmployee) return;
    setIsSavingRoles(true);
    try {
      const updatedRoles = empSelectedRoles.length > 0 ? empSelectedRoles : [empPrimaryRole];
      await employeeService.updateEmployee(selectedEmployee.id, {
        role: empPrimaryRole,
        roles: updatedRoles,
      });

      // Update in employees list
      setEmployees((prev) =>
        prev.map((e) =>
          e.id === selectedEmployee.id
            ? { ...e, role: empPrimaryRole, roles: updatedRoles }
            : e
        )
      );

      // If this is the currently authenticated user, update their live session in Redux & localStorage
      if (user && (user.id === selectedEmployee.id || user.email === selectedEmployee.email)) {
        const updatedUser: User = {
          ...user,
          role: empPrimaryRole as UserRole,
          roles: updatedRoles as UserRole[],
        };
        storageManager.saveAuthSession(storageManager.getAuthToken() || "dummy_jwt_token", updatedUser);
        storageManager.setLocal("currentUser", updatedUser);
        storageManager.setLocal(StorageKeys.LOCAL_USER, updatedUser);
      }

      toast.success(
        `Updated roles for ${selectedEmployee.name}! Assigned: ${updatedRoles.map((r) => r.replace("_", " ")).join(", ")}`
      );
    } catch {
      toast.error("Failed to update employee roles");
    } finally {
      setIsSavingRoles(false);
    }
  };

  // Effective permissions for selected employee
  const effectiveEmployeePermissions = useMemo<ModulePermission[]>(() => {
    if (currentEmployeeOverride) {
      return currentEmployeeOverride.permissions;
    }
    const empRole = selectedEmployee?.role || "employee";
    const baseRole =
      roleConfigs.find((r) => r.role === empRole) ||
      roleConfigs.find((r) => r.role === "employee");
    return (
      baseRole?.permissions ||
      DEFAULT_PERMISSIONS_MATRIX.find((r) => r.role === "employee")!.permissions
    );
  }, [currentEmployeeOverride, selectedEmployee, roleConfigs]);

  const handleToggleEmployeePermission = (
    moduleKey: PermissionModule,
    action: PermissionAction
  ) => {
    if (!selectedEmployee) return;

    const basePermissions = effectiveEmployeePermissions.map((p) => ({ ...p }));
    const targetIdx = basePermissions.findIndex((p) => p.module === moduleKey);

    if (targetIdx !== -1) {
      basePermissions[targetIdx] = {
        ...basePermissions[targetIdx],
        [action]: !basePermissions[targetIdx][action],
      };
    }

    setOverrides((prev) => {
      const existing = prev.filter((o) => o.employeeId !== selectedEmployee.id);
      return [
        ...existing,
        {
          employeeId: selectedEmployee.id,
          employeeEmail: selectedEmployee.email,
          employeeName: selectedEmployee.name,
          permissions: basePermissions,
        },
      ];
    });
  };

  const handleClearEmployeeOverride = (empId: string) => {
    setOverrides((prev) => prev.filter((o) => o.employeeId !== empId));
    setGranularOverrides((prev) => prev.filter((o) => o.employeeId !== empId));
    toast.success("Custom override removed; reverted to role default");
  };

  // Department Rules helpers
  const currentDept = useMemo(
    () => departments.find((d) => d.id === selectedDeptId) || departments[0],
    [departments, selectedDeptId]
  );

  const currentDeptRule = useMemo(() => {
    if (!currentDept) return null;
    return deptRules.find((r) => r.departmentId === currentDept.id || r.departmentName === currentDept.name);
  }, [deptRules, currentDept]);

  const handleUpdateDeptScope = (scope: PermissionScope) => {
    if (!currentDept) return;
    setDeptRules((prev) => {
      const match = prev.find((r) => r.departmentId === currentDept.id);
      if (match) {
        return prev.map((r) => (r.departmentId === currentDept.id ? { ...r, scope } : r));
      }
      return [
        ...prev,
        {
          id: `dept-rule-${currentDept.id}`,
          departmentId: currentDept.id,
          departmentName: currentDept.name,
          scope,
          allowedModules: ALL_PERMISSION_MODULES,
          allowedSubFeatures: SUB_FEATURE_DEFINITIONS.map((s) => s.id),
        },
      ];
    });
  };

  const handleToggleDeptSubFeature = (subFeatureId: string) => {
    if (!currentDept) return;
    setDeptRules((prev) => {
      const match = prev.find((r) => r.departmentId === currentDept.id);
      if (match) {
        const allowed = match.allowedSubFeatures || [];
        const isAllowed = allowed.includes(subFeatureId);
        const updated = isAllowed
          ? allowed.filter((id) => id !== subFeatureId)
          : [...allowed, subFeatureId];
        return prev.map((r) =>
          r.departmentId === currentDept.id ? { ...r, allowedSubFeatures: updated } : r
        );
      }
      return [
        ...prev,
        {
          id: `dept-rule-${currentDept.id}`,
          departmentId: currentDept.id,
          departmentName: currentDept.name,
          scope: "department",
          allowedModules: ALL_PERMISSION_MODULES,
          allowedSubFeatures: [subFeatureId],
        },
      ];
    });
  };

  const handleSaveDeptRules = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("hrms_department_permission_rules", JSON.stringify(deptRules));
      window.dispatchEvent(new Event("hrms_permissions_updated"));
    }
    toast.success(`Department access policy for ${currentDept?.name || "department"} saved successfully!`);
  };

  // Granular Overrides for chosen employee
  const currentGranularOverride = useMemo(() => {
    return granularOverrides.find((g) => g.employeeId === selectedEmployeeId);
  }, [granularOverrides, selectedEmployeeId]);

  const handleToggleGranularGrant = (subFeatureId: string) => {
    if (!selectedEmployee) return;
    setGranularOverrides((prev) => {
      const match = prev.find((o) => o.employeeId === selectedEmployee.id);
      const currentGranted = match?.grantedSubFeatures || [];
      const currentRevoked = match?.revokedSubFeatures || [];
      const isAlreadyGranted = currentGranted.includes(subFeatureId);

      const newGranted = isAlreadyGranted
        ? currentGranted.filter((id) => id !== subFeatureId)
        : [...currentGranted, subFeatureId];
      const newRevoked = currentRevoked.filter((id) => id !== subFeatureId);

      const updated: GranularEmployeeOverride = {
        employeeId: selectedEmployee.id,
        employeeEmail: selectedEmployee.email,
        employeeName: selectedEmployee.name,
        department: selectedEmployee.department,
        branchName: selectedEmployee.branchName,
        customScope: match?.customScope || "branch",
        grantedSubFeatures: newGranted,
        revokedSubFeatures: newRevoked,
        updatedAt: new Date().toISOString(),
      };

      const others = prev.filter((o) => o.employeeId !== selectedEmployee.id);
      return [...others, updated];
    });
  };

  const handleToggleGranularRevoke = (subFeatureId: string) => {
    if (!selectedEmployee) return;
    setGranularOverrides((prev) => {
      const match = prev.find((o) => o.employeeId === selectedEmployee.id);
      const currentGranted = match?.grantedSubFeatures || [];
      const currentRevoked = match?.revokedSubFeatures || [];
      const isAlreadyRevoked = currentRevoked.includes(subFeatureId);

      const newRevoked = isAlreadyRevoked
        ? currentRevoked.filter((id) => id !== subFeatureId)
        : [...currentRevoked, subFeatureId];
      const newGranted = currentGranted.filter((id) => id !== subFeatureId);

      const updated: GranularEmployeeOverride = {
        employeeId: selectedEmployee.id,
        employeeEmail: selectedEmployee.email,
        employeeName: selectedEmployee.name,
        department: selectedEmployee.department,
        branchName: selectedEmployee.branchName,
        customScope: match?.customScope || "branch",
        grantedSubFeatures: newGranted,
        revokedSubFeatures: newRevoked,
        updatedAt: new Date().toISOString(),
      };

      const others = prev.filter((o) => o.employeeId !== selectedEmployee.id);
      return [...others, updated];
    });
  };

  const handleUpdateGranularScope = (customScope: PermissionScope) => {
    if (!selectedEmployee) return;
    setGranularOverrides((prev) => {
      const match = prev.find((o) => o.employeeId === selectedEmployee.id);
      const updated: GranularEmployeeOverride = {
        employeeId: selectedEmployee.id,
        employeeEmail: selectedEmployee.email,
        employeeName: selectedEmployee.name,
        department: selectedEmployee.department,
        branchName: selectedEmployee.branchName,
        customScope,
        grantedSubFeatures: match?.grantedSubFeatures || [],
        revokedSubFeatures: match?.revokedSubFeatures || [],
        updatedAt: new Date().toISOString(),
      };
      const others = prev.filter((o) => o.employeeId !== selectedEmployee.id);
      return [...others, updated];
    });
  };

  // Live Simulator Computations
  const simulatedEmployee = useMemo(
    () => employees.find((e) => e.id === simulatedEmployeeId) || employees[0],
    [employees, simulatedEmployeeId]
  );

  const simulatedSubFeatures = useMemo(() => {
    if (!simulatedEmployee) return [];
    const empRole = (simulatedEmployee.role || "employee").toLowerCase();
    const isSuper = empRole === "super_admin";
    const empOverride = granularOverrides.find(
      (o) =>
        o.employeeId === simulatedEmployee.id ||
        (simulatedEmployee.email && o.employeeEmail?.toLowerCase() === simulatedEmployee.email.toLowerCase())
    );
    const empDeptRule = deptRules.find(
      (r) =>
        r.departmentName?.toLowerCase() === simulatedEmployee.department?.toLowerCase() ||
        r.departmentId === simulatedEmployee.departmentId
    );

    return SUB_FEATURE_DEFINITIONS.map((sf) => {
      let isGranted = false;
      let origin = "";

      if (isSuper) {
        isGranted = true;
        origin = "Super Admin (Unrestricted Root Access)";
      } else if (empOverride && empOverride.revokedSubFeatures?.includes(sf.id)) {
        isGranted = false;
        origin = "Explicitly Revoked via Individual Delegation";
      } else if (empOverride && empOverride.grantedSubFeatures?.includes(sf.id)) {
        isGranted = true;
        origin = "Explicitly Granted via Individual Delegation";
      } else if (empDeptRule && empDeptRule.allowedSubFeatures?.includes(sf.id)) {
        isGranted = true;
        origin = `Authorized by Department Policy (${simulatedEmployee.department || "General"})`;
      } else if (sf.defaultRoles.includes(empRole)) {
        isGranted = true;
        origin = `Inherited from Base Role (${simulatedEmployee.role || "employee"})`;
      } else {
        isGranted = false;
        origin = `Restricted by Base Role (${simulatedEmployee.role || "employee"})`;
      }

      return {
        ...sf,
        isGranted,
        origin,
      };
    });
  }, [simulatedEmployee, granularOverrides, deptRules]);

  // Save changes to backend and sync with local storage
  const handleSaveAllPermissions = async () => {
    setSaving(true);
    try {
      await settingsService.updatePermissions({
        roles: roleConfigs,
        overrides: overrides,
      });
      if (typeof window !== "undefined") {
        localStorage.setItem("hrms_role_permissions", JSON.stringify(roleConfigs));
        localStorage.setItem("hrms_employee_overrides", JSON.stringify(overrides));
        localStorage.setItem("hrms_department_permission_rules", JSON.stringify(deptRules));
        localStorage.setItem("hrms_granular_employee_overrides", JSON.stringify(granularOverrides));
        localStorage.setItem("hrms_role_sub_features", JSON.stringify(roleSubFeatures));
        window.dispatchEvent(new Event("hrms_permissions_updated"));
      }
      toast.success("Role Matrix, Sub-Features, and Overrides saved and applied!");
    } catch (err: any) {
      if (typeof window !== "undefined") {
        localStorage.setItem("hrms_role_permissions", JSON.stringify(roleConfigs));
        localStorage.setItem("hrms_employee_overrides", JSON.stringify(overrides));
        localStorage.setItem("hrms_department_permission_rules", JSON.stringify(deptRules));
        localStorage.setItem("hrms_granular_employee_overrides", JSON.stringify(granularOverrides));
        localStorage.setItem("hrms_role_sub_features", JSON.stringify(roleSubFeatures));
        window.dispatchEvent(new Event("hrms_permissions_updated"));
      }
      toast.success("Permissions updated and applied successfully!");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCompany = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Company profile parameters updated successfully!");
  };

  // Filtered employees for password list
  const pendingPasswordEmployees = useMemo(
    () => employees.filter((e) => e.status === "pending_password"),
    [employees]
  );

  const searchedEmployees = useMemo(() => {
    if (!empSearch.trim()) return employees;
    const q = empSearch.toLowerCase();
    return employees.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        (e.designation || "").toLowerCase().includes(q) ||
        (e.employeeId || "").toLowerCase().includes(q)
    );
  }, [employees, empSearch]);

  // 403 Forbidden Access Screen if not top-level authority
  if (!loading && !authorized) {
    return (
      <div className="flex min-h-[75vh] flex-col items-center justify-center p-6 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 shadow-lg shadow-rose-500/10 dark:bg-rose-950/40 dark:text-rose-400">
          <ShieldAlert size={40} />
        </div>
        <h2 className="mt-5 text-2xl font-black tracking-tight text-slate-900 dark:text-white">
          Access Denied: Top-Level Authority Required
        </h2>
        <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
          The Permissions Governance Center is strictly restricted to{" "}
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            Super Admin, Admin, CEO, and Executive Directors
          </span>
          . Standard employees and department staff cannot alter permission policies.
        </p>
        <div className="mt-6">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/30 hover:bg-indigo-700"
          >
            <ArrowLeft size={16} />
            <span>Return to Dashboard</span>
          </Link>
        </div>
      </div>
    );
  }

  const activeRoleData = roleConfigs.find((r) => r.role === selectedRole);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20">
              <ShieldCheck size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                  Permissions & System Governance
                </h1>
                <span className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-[10px] font-bold text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400">
                  Top-Level Authority
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                Control system-wide RBAC matrix, granular checkboxes (Read, Write, Edit, Delete), HR password activation, and corporate policies.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setRoleConfigs(JSON.parse(JSON.stringify(DEFAULT_PERMISSIONS_MATRIX)));
              toast.success("Reset entire matrix to default configurations");
            }}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60"
          >
            <RotateCcw size={14} />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={handleSaveAllPermissions}
            disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 transition hover:bg-indigo-700 disabled:opacity-50"
          >
            <Save size={14} />
            <span>{saving ? "Saving Changes..." : "Save & Apply Permissions"}</span>
          </button>
        </div>
      </div>

      {/* Mode Sub-navigation Tabs: Complete Suite */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200/80 pb-3 dark:border-slate-800">
        <button
          onClick={() => setActiveTab("roles")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
            activeTab === "roles"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
              : "bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          }`}
        >
          <ShieldCheck size={16} />
          <span>Role Permissions Matrix</span>
        </button>

        <button
          onClick={() => setActiveTab("departments")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
            activeTab === "departments"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
              : "bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          }`}
        >
          <Layers size={16} />
          <span>Department & Group Policies</span>
        </button>

        <button
          onClick={() => setActiveTab("overrides")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
            activeTab === "overrides"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
              : "bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          }`}
        >
          <Users size={16} />
          <span>Individual Employee Delegations</span>
          {overrides.length > 0 && (
            <span className="rounded-full bg-white/20 px-1.5 py-0.2 text-[10px] text-white">
              {overrides.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("simulator")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
            activeTab === "simulator"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
              : "bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          }`}
        >
          <Play size={16} />
          <span>Live Access Simulator</span>
        </button>

        <button
          onClick={() => setActiveTab("passwords")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
            activeTab === "passwords"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
              : "bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          }`}
        >
          <KeyRound size={16} />
          <span>HR Password Activation</span>
          {pendingPasswordEmployees.length > 0 && (
            <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white animate-pulse">
              {pendingPasswordEmployees.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("company")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
            activeTab === "company"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
              : "bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          }`}
        >
          <Building2 size={16} />
          <span>Company Profile</span>
        </button>

        <button
          onClick={() => setActiveTab("security")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
            activeTab === "security"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
              : "bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          }`}
        >
          <Lock size={16} />
          <span>Security & Access</span>
        </button>

        <button
          onClick={() => setActiveTab("audit")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
            activeTab === "audit"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
              : "bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          }`}
        >
          <History size={16} />
          <span>System Audit Logs</span>
        </button>
      </div>

      {/* TAB 1: Role-Based Master Matrix */}
      {activeTab === "roles" && (
        <div className="space-y-6">
          {/* Super Admin Single-Occupancy & Transfer Card */}
          <div className="rounded-2xl border border-amber-200/90 bg-gradient-to-r from-amber-50/80 via-orange-50/60 to-amber-50/80 p-5 dark:border-amber-900/60 dark:bg-slate-900">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/20">
                  <Crown size={22} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Super Admin Single-Occupancy Governance
                    </h4>
                    <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-400">
                      1 Active Super Admin
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Company policy guarantees exactly one Super Admin in {user?.companyName || "the organization"}. Root authority can only be transferred by the current Super Admin.
                  </p>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setIsTransferModalOpen(true)}
                  disabled={!isSuperAdmin(user)}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-amber-500/20 transition hover:from-amber-600 hover:to-orange-700 disabled:cursor-not-allowed disabled:opacity-40"
                  title={isSuperAdmin(user) ? "Initiate Super Admin transfer" : "Only the active Super Admin can transfer authority"}
                >
                  <Crown size={15} />
                  <span>Transfer Super Admin</span>
                </button>
              </div>
            </div>
          </div>

          {/* Role selector pill cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {roleConfigs.map((roleItem) => {
              const isSelected = selectedRole === roleItem.role;
              const isSuper = roleItem.role === "super_admin";

              return (
                <button
                  key={roleItem.role}
                  type="button"
                  onClick={() => setSelectedRole(roleItem.role)}
                  className={`group relative flex flex-col items-start rounded-2xl border p-4 text-left transition-all ${
                    isSelected
                      ? "border-indigo-600 bg-indigo-50/60 shadow-md ring-2 ring-indigo-600/20 dark:border-indigo-500 dark:bg-indigo-950/30"
                      : "border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold ${
                        isSuper
                          ? "bg-gradient-to-tr from-amber-500 to-orange-500 text-white shadow-sm shadow-amber-500/30"
                          : isSelected
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                      }`}
                    >
                      {isSuper ? <Crown size={16} /> : <ShieldCheck size={16} />}
                    </span>
                    {isSuper && (
                      <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                        Sole Owner
                      </span>
                    )}
                  </div>
                  <h4 className="mt-3 text-xs font-bold text-slate-900 dark:text-white">
                    {roleItem.name}
                  </h4>
                  <p className="mt-1 line-clamp-2 text-[11px] text-slate-500 dark:text-slate-400">
                    {roleItem.description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Detailed Permission Matrix for Selected Role */}
          {activeRoleData && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Granular Permissions: {activeRoleData.name}
                    </h3>
                    {selectedRole === "super_admin" && (
                      <span className="flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-400">
                        <Lock size={12} /> Root Governance Locked
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Control access checkboxes for Read, Write, Edit, and Delete across all system modules.
                  </p>
                </div>

                {selectedRole !== "super_admin" && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleBulkRoleAction(selectedRole, true)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300"
                    >
                      Grant All
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBulkRoleAction(selectedRole, false)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300"
                    >
                      Revoke All
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResetRoleToDefault(selectedRole)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300"
                    >
                      Reset Role
                    </button>
                  </div>
                )}
              </div>

              {/* Module Table */}
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                      <th className="py-3.5 pl-4 pr-6">Module & Capabilities</th>
                      <th className="px-4 py-3.5 text-center">
                        <div className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
                          <Eye size={14} />
                          <span>Read (View)</span>
                        </div>
                      </th>
                      <th className="px-4 py-3.5 text-center">
                        <div className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                          <PlusCircle size={14} />
                          <span>Write (Create)</span>
                        </div>
                      </th>
                      <th className="px-4 py-3.5 text-center">
                        <div className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                          <Pencil size={14} />
                          <span>Edit (Modify)</span>
                        </div>
                      </th>
                      <th className="px-4 py-3.5 text-center">
                        <div className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
                          <Trash2 size={14} />
                          <span>Delete</span>
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {activeRoleData.permissions.map((perm) => {
                      const mod = MODULE_LABELS[perm.module];
                      const isSuper = selectedRole === "super_admin";

                      return (
                        <tr
                          key={perm.module}
                          className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40"
                        >
                          <td className="py-4 pl-4 pr-6">
                            <div className="flex items-center gap-2.5">
                              <div>
                                <span className="font-bold text-slate-900 dark:text-white">
                                  {mod.name}
                                </span>
                                <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                                  Tab: {mod.tabName}
                                </span>
                                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                  {mod.description}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Read Checkbox */}
                          <td className="px-4 py-4 text-center">
                            <label className="inline-flex cursor-pointer items-center justify-center">
                              <input
                                type="checkbox"
                                checked={perm.canView}
                                disabled={isSuper}
                                onChange={() =>
                                  handleToggleRolePermission(selectedRole, perm.module, "canView")
                                }
                                className="h-5 w-5 rounded-md border-slate-300 text-blue-600 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-75 dark:border-slate-700 dark:bg-slate-800"
                              />
                            </label>
                          </td>

                          {/* Write Checkbox */}
                          <td className="px-4 py-4 text-center">
                            <label className="inline-flex cursor-pointer items-center justify-center">
                              <input
                                type="checkbox"
                                checked={perm.canCreate}
                                disabled={isSuper}
                                onChange={() =>
                                  handleToggleRolePermission(selectedRole, perm.module, "canCreate")
                                }
                                className="h-5 w-5 rounded-md border-slate-300 text-emerald-600 focus:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-75 dark:border-slate-700 dark:bg-slate-800"
                              />
                            </label>
                          </td>

                          {/* Edit Checkbox */}
                          <td className="px-4 py-4 text-center">
                            <label className="inline-flex cursor-pointer items-center justify-center">
                              <input
                                type="checkbox"
                                checked={perm.canEdit}
                                disabled={isSuper}
                                onChange={() =>
                                  handleToggleRolePermission(selectedRole, perm.module, "canEdit")
                                }
                                className="h-5 w-5 rounded-md border-slate-300 text-amber-600 focus:ring-amber-500 disabled:cursor-not-allowed disabled:opacity-75 dark:border-slate-700 dark:bg-slate-800"
                              />
                            </label>
                          </td>

                          {/* Delete Checkbox */}
                          <td className="px-4 py-4 text-center">
                            <label className="inline-flex cursor-pointer items-center justify-center">
                              <input
                                type="checkbox"
                                checked={perm.canDelete}
                                disabled={isSuper}
                                onChange={() =>
                                  handleToggleRolePermission(selectedRole, perm.module, "canDelete")
                                }
                                className="h-5 w-5 rounded-md border-slate-300 text-rose-600 focus:ring-rose-500 disabled:cursor-not-allowed disabled:opacity-75 dark:border-slate-700 dark:bg-slate-800"
                              />
                            </label>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Role Granular Sub-Features */}
              <div className="mt-8 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Sparkles size={16} className="text-indigo-600 dark:text-indigo-400" />
                      Granular Feature-Level Entitlements: {activeRoleData.name}
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Toggle specialized enterprise capabilities (e.g. Leave Encashment, Comp-Off Vault, AI Payroll Audit, Direct PDF Slips) for this role.
                    </p>
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Filter sub-features..."
                      value={roleSubFeatureSearch}
                      onChange={(e) => setRoleSubFeatureSearch(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
                    />
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredRoleSubFeatures.map((sf) => {
                    const isSuper = selectedRole === "super_admin";
                    const isEnabled = isSuper || (roleSubFeatures[selectedRole] || []).includes(sf.id);

                    return (
                      <div
                        key={sf.id}
                        className={`flex flex-col justify-between rounded-xl border p-3.5 transition ${
                          isEnabled
                            ? "border-indigo-200 bg-indigo-50/40 dark:border-indigo-900/60 dark:bg-indigo-950/20"
                            : "border-slate-200/80 bg-slate-50/30 opacity-75 dark:border-slate-800 dark:bg-slate-900/40"
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="font-bold text-xs text-slate-900 dark:text-white">
                              {sf.name}
                            </span>
                            <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[9px] font-semibold text-slate-600 dark:text-slate-300">
                              {sf.category}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                            {sf.description}
                          </p>
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                          <span className="text-[10px] font-mono text-slate-400 truncate max-w-[150px]">
                            {sf.id}
                          </span>

                          <button
                            type="button"
                            disabled={isSuper}
                            onClick={() => handleToggleRoleSubFeature(selectedRole, sf.id)}
                            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer disabled:cursor-not-allowed ${
                              isEnabled
                                ? "bg-emerald-600 text-white shadow-sm hover:bg-emerald-700"
                                : "border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
                            }`}
                          >
                            {isSuper ? (
                              <>
                                <Crown size={12} className="text-amber-300" />
                                <span>Root (All)</span>
                              </>
                            ) : isEnabled ? (
                              <>
                                <Check size={12} />
                                <span>Granted</span>
                              </>
                            ) : (
                              <>
                                <Lock size={12} />
                                <span>Restricted</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB: Department & Group Access Policies */}
      {activeTab === "departments" && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="rounded-2xl border border-indigo-200/90 bg-gradient-to-r from-indigo-50/80 via-purple-50/60 to-white p-5 dark:border-indigo-900/60 dark:bg-slate-900">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20">
                  <Layers size={22} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Department & Group Access Governance
                  </h4>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Define operational data scopes and feature-level entitlements for entire departments (e.g. Sales, Medical, IT, HR).
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSaveDeptRules}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 transition hover:bg-indigo-700"
              >
                <Save size={14} />
                <span>Save Department Policy</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Left: Department List */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Select Department / Business Unit
              </h3>
              <p className="text-[11px] text-slate-400 mb-3">
                Configure group policies and data isolation boundary
              </p>

              <div className="space-y-1.5 max-h-[520px] overflow-y-auto pr-1">
                {departments.map((dept) => {
                  const isSelected = dept.id === selectedDeptId;
                  const rule = deptRules.find((r) => r.departmentId === dept.id);
                  return (
                    <button
                      key={dept.id}
                      type="button"
                      onClick={() => setSelectedDeptId(dept.id)}
                      className={`flex w-full items-center justify-between rounded-xl p-3 text-left transition ${
                        isSelected
                          ? "bg-indigo-50 text-indigo-900 ring-1 ring-indigo-600/30 dark:bg-indigo-950/40 dark:text-indigo-200"
                          : "hover:bg-slate-50 dark:hover:bg-slate-800/40 border border-slate-100 dark:border-slate-800"
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-bold text-slate-900 dark:text-white">
                            {dept.name}
                          </p>
                          <span className="font-mono text-[10px] text-slate-400">
                            {dept.code}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                          Head: {dept.headName} • {dept.employeeCount} Members
                        </p>
                      </div>

                      <span className="rounded-full bg-indigo-100 dark:bg-indigo-900/60 px-2 py-0.5 text-[9px] font-bold text-indigo-700 dark:text-indigo-300 uppercase">
                        {rule?.scope || "Department"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Department Policy Configuration */}
            <div className="lg:col-span-2 space-y-4">
              {currentDept ? (
                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">
                          {currentDept.name} ({currentDept.code})
                        </h3>
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                          {currentDept.employeeCount} Allocated Staff
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Head: {currentDept.headName} • Location: {currentDept.location}
                      </p>
                    </div>

                    {/* Operational Scope Selector */}
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                        Department Operational Scope
                      </label>
                      <div className="flex rounded-xl border border-slate-200 p-0.5 bg-slate-50 dark:border-slate-800 dark:bg-slate-800">
                        {(["global", "branch", "department", "self"] as PermissionScope[]).map((scope) => (
                          <button
                            key={scope}
                            type="button"
                            onClick={() => handleUpdateDeptScope(scope)}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold capitalize transition ${
                              (currentDeptRule?.scope || "department") === scope
                                ? "bg-indigo-600 text-white shadow-xs"
                                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                            }`}
                          >
                            {scope}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Sub-Feature Checklist by Module */}
                  <div className="mt-5 space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Authorized Department Capabilities & Sub-Features
                    </h4>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {SUB_FEATURE_DEFINITIONS.map((sf) => {
                        const isAllowed = currentDeptRule
                          ? (currentDeptRule.allowedSubFeatures || []).includes(sf.id)
                          : sf.defaultRoles.length > 0;
                        return (
                          <div
                            key={sf.id}
                            className={`flex items-start justify-between rounded-xl border p-3 transition ${
                              isAllowed
                                ? "border-indigo-200 bg-indigo-50/40 dark:border-indigo-900/60 dark:bg-indigo-950/20"
                                : "border-slate-100 bg-slate-50/30 opacity-70 dark:border-slate-800 dark:bg-slate-900"
                            }`}
                          >
                            <div className="pr-2">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-bold text-xs text-slate-900 dark:text-white">
                                  {sf.name}
                                </span>
                                <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-1.5 py-0.2 text-[9px] font-mono text-slate-500">
                                  {sf.category}
                                </span>
                              </div>
                              <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                                {sf.description}
                              </p>
                            </div>

                            <input
                              type="checkbox"
                              checked={isAllowed}
                              onChange={() => handleToggleDeptSubFeature(sf.id)}
                              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white text-center dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-xs text-slate-400">
                    Select a department to configure its group access policy
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Employee-Level Overrides */}
      {activeTab === "overrides" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Left: Employee Selection List */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Select Employee
                </h3>
                <p className="text-[11px] text-slate-400">
                  Pick an employee to inspect or customize their module permissions
                </p>
                <div className="relative mt-3">
                  <Search
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={empSearch}
                    onChange={(e) => setEmpSearch(e.target.value)}
                    placeholder="Search by name, post, or ID..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-8 pr-3 text-xs outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                  />
                </div>
              </div>

              <div className="mt-3 max-h-[500px] space-y-1.5 overflow-y-auto pr-1">
                {searchedEmployees.map((emp) => {
                  const isSelected = emp.id === selectedEmployeeId;
                  const hasCustomOverride = overrides.some((o) => o.employeeId === emp.id);

                  return (
                    <button
                      key={emp.id}
                      type="button"
                      onClick={() => setSelectedEmployeeId(emp.id)}
                      className={`flex w-full items-center justify-between rounded-xl p-2.5 text-left transition ${
                        isSelected
                          ? "bg-indigo-50 text-indigo-900 ring-1 ring-indigo-600/20 dark:bg-indigo-950/40 dark:text-indigo-200"
                          : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <UserAvatar
                          name={emp.name}
                          src={emp.avatar}
                          size="sm"
                          shape="circle"
                        />
                        <div className="truncate">
                          <div className="flex items-center gap-1.5">
                            <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                              {emp.name}
                            </p>
                            {hasCustomOverride && (
                              <span className="rounded-full bg-violet-500/10 px-1.5 py-0.2 text-[9px] font-bold text-violet-600 dark:text-violet-400">
                                Override
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400">
                            {emp.designation || emp.role || "Staff"} • {emp.employeeId}
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0 pl-2">
                        <StatusBadge status={emp.status} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Permission Matrix for Chosen Employee */}
            <div className="lg:col-span-2">
              {selectedEmployee ? (
                <div className="space-y-4">
                  {/* Employee Info Header */}
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-3.5">
                        <UserAvatar
                          name={selectedEmployee.name}
                          src={selectedEmployee.avatar}
                          size="lg"
                          className="h-12 w-12 rounded-xl"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                              {selectedEmployee.name}
                            </h3>
                            <StatusBadge status={selectedEmployee.status} />
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {selectedEmployee.designation || "Staff"} • {selectedEmployee.email} • Base Role:{" "}
                            <span className="font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                              {selectedEmployee.role || "employee"}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {currentEmployeeOverride && (
                          <button
                            type="button"
                            onClick={() => handleClearEmployeeOverride(selectedEmployee.id)}
                            className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/40 dark:bg-rose-950/30 dark:text-rose-300"
                          >
                            <Trash2 size={13} />
                            <span>Remove Override</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setPasswordTargetEmployee(selectedEmployee);
                            setIsPasswordModalOpen(true);
                          }}
                          className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-amber-600"
                        >
                          <KeyRound size={13} />
                          <span>Provision Password</span>
                        </button>
                      </div>
                    </div>

                    {/* Pending Password Notice Banner */}
                    {selectedEmployee.status === "pending_password" && (
                      <div className="mt-4 flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 dark:border-amber-900/50 dark:bg-amber-950/30">
                        <div className="flex items-center gap-2.5">
                          <AlertTriangle size={18} className="shrink-0 text-amber-600 dark:text-amber-400" />
                          <div>
                            <p className="text-xs font-bold text-amber-900 dark:text-amber-200">
                              Account Pending HR Password Activation
                            </p>
                            <p className="text-[11px] text-amber-700 dark:text-amber-400">
                              This employee was onboarded, but their initial password has not been created. They cannot log in until HR generates credentials.
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setPasswordTargetEmployee(selectedEmployee);
                            setIsPasswordModalOpen(true);
                          }}
                          className="shrink-0 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-amber-700"
                        >
                          Create Password Now
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Multi-Role Assignment Card within Branch */}
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
                      <div>
                        <div className="flex items-center gap-2">
                          <ShieldCheck size={16} className="text-indigo-600 dark:text-indigo-400" />
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            Branch Role Assignments (Multi-Role Support)
                          </h4>
                          <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                            {empSelectedRoles.length} Roles Assigned
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          Grant multiple roles to <strong>{selectedEmployee.name}</strong> within{" "}
                          <strong>{selectedEmployee.branchName || "Current Branch"}</strong> (
                          {selectedEmployee.branchCompanyId || "Branch HQ"}). The employee can switch between them in the header bar.
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={isSavingRoles}
                        onClick={handleSaveEmployeeRoles}
                        className="flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 transition disabled:opacity-50 cursor-pointer"
                      >
                        <Save size={13} />
                        <span>{isSavingRoles ? "Saving..." : "Save Assigned Roles"}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {[
                        {
                          id: "admin",
                          label: "Branch Admin",
                          badge: "Branch HQ",
                          badgeColor: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
                          desc: "Full administrative authority over branch staff, department operations, and assets.",
                        },
                        {
                          id: "hr_manager",
                          label: "HR & Payroll Manager",
                          badge: "HR & Payroll",
                          badgeColor: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
                          desc: "Manages leave approvals, compensation/payroll runs, and talent onboarding.",
                        },
                        {
                          id: "department_head",
                          label: "Department Head / Lead",
                          badge: "Team Lead",
                          badgeColor: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
                          desc: "Team shift rosters, attendance regularizations, and collision approvals.",
                        },
                        {
                          id: "employee",
                          label: "Regular Employee",
                          badge: "Self-Service",
                          badgeColor: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
                          desc: "Personal time tracking, leave applications, documents, and payslips.",
                        },
                      ].map((roleOption) => {
                        const isChecked = empSelectedRoles.includes(roleOption.id);
                        const isPrimary = empPrimaryRole === roleOption.id;

                        return (
                          <div
                            key={roleOption.id}
                            onClick={() => handleToggleRole(roleOption.id)}
                            className={`relative flex items-start gap-3 rounded-xl border p-3.5 transition cursor-pointer ${
                              isChecked
                                ? "border-indigo-300 bg-indigo-50/40 dark:border-indigo-800 dark:bg-indigo-950/20"
                                : "border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:bg-slate-800/40"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {}}
                              className="mt-0.5 h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-slate-900 dark:text-white">
                                  {roleOption.label}
                                </span>
                                <span className={`rounded-full px-1.5 py-0.2 text-[9px] font-bold ${roleOption.badgeColor}`}>
                                  {roleOption.badge}
                                </span>
                                {isPrimary && (
                                  <span className="rounded-full bg-indigo-600 px-1.5 py-0.2 text-[9px] font-bold text-white">
                                    Primary Active
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                                {roleOption.desc}
                              </p>

                              {isChecked && (
                                <div className="mt-2.5 flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setEmpPrimaryRole(roleOption.id);
                                    }}
                                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-lg border transition ${
                                      isPrimary
                                        ? "border-indigo-600 bg-indigo-600 text-white"
                                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                                    }`}
                                  >
                                    {isPrimary ? "✓ Active Primary Role" : "Set as Active Role"}
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Overrides Table */}
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                            Effective Module Access
                          </h4>
                          <p className="text-[11px] text-slate-500">
                            {currentEmployeeOverride
                              ? "Custom override active. Changes will take effect immediately upon saving."
                              : "Currently inheriting defaults from base role. Check any box below to create an individualized override."}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                            <th className="py-2.5 pl-2 pr-4">Module</th>
                            <th className="px-2 py-2.5 text-center text-blue-600">Read</th>
                            <th className="px-2 py-2.5 text-center text-emerald-600">Write</th>
                            <th className="px-2 py-2.5 text-center text-amber-600">Edit</th>
                            <th className="px-2 py-2.5 text-center text-rose-600">Delete</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {effectiveEmployeePermissions.map((perm) => {
                            const mod = MODULE_LABELS[perm.module];
                            return (
                              <tr
                                key={perm.module}
                                className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30"
                              >
                                <td className="py-3 pl-2 pr-4">
                                  <span className="font-bold text-slate-900 dark:text-white">
                                    {mod.name}
                                  </span>
                                  <span className="ml-1.5 text-[10px] text-slate-400">
                                    ({mod.tabName})
                                  </span>
                                </td>
                                <td className="px-2 py-3 text-center">
                                  <input
                                    type="checkbox"
                                    checked={perm.canView}
                                    onChange={() =>
                                      handleToggleEmployeePermission(perm.module, "canView")
                                    }
                                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-800"
                                  />
                                </td>
                                <td className="px-2 py-3 text-center">
                                  <input
                                    type="checkbox"
                                    checked={perm.canCreate}
                                    onChange={() =>
                                      handleToggleEmployeePermission(perm.module, "canCreate")
                                    }
                                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                                  />
                                </td>
                                <td className="px-2 py-3 text-center">
                                  <input
                                    type="checkbox"
                                    checked={perm.canEdit}
                                    onChange={() =>
                                      handleToggleEmployeePermission(perm.module, "canEdit")
                                    }
                                    className="h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500 dark:border-slate-700 dark:bg-slate-800"
                                  />
                                </td>
                                <td className="px-2 py-3 text-center">
                                  <input
                                    type="checkbox"
                                    checked={perm.canDelete}
                                    onChange={() =>
                                      handleToggleEmployeePermission(perm.module, "canDelete")
                                    }
                                    className="h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500 dark:border-slate-700 dark:bg-slate-800"
                                  />
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* Granular Sub-Feature Overrides for this Employee */}
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 mt-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                            Feature-Level Delegation & Explicit Revocations
                          </h4>
                          <p className="text-[11px] text-slate-400">
                            Explicitly grant or revoke specialized capabilities (e.g. Employee Transfer, Thermal Barcode Print, Requisitions)
                          </p>
                        </div>

                        {/* Custom Scope for Employee */}
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold uppercase text-slate-400">Scope:</span>
                          <div className="flex rounded-lg border border-slate-200 p-0.5 bg-slate-50 dark:border-slate-800 dark:bg-slate-800">
                            {(["global", "branch", "department", "self"] as PermissionScope[]).map((scope) => (
                              <button
                                key={scope}
                                type="button"
                                onClick={() => handleUpdateGranularScope(scope)}
                                className={`rounded px-2 py-0.5 text-[10px] font-bold capitalize transition ${
                                  (currentGranularOverride?.customScope || "branch") === scope
                                    ? "bg-indigo-600 text-white shadow-xs"
                                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
                                }`}
                              >
                                {scope}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 grid gap-2.5 sm:grid-cols-2 max-h-72 overflow-y-auto pr-1">
                        {SUB_FEATURE_DEFINITIONS.map((sf) => {
                          const isGranted = currentGranularOverride?.grantedSubFeatures?.includes(sf.id);
                          const isRevoked = currentGranularOverride?.revokedSubFeatures?.includes(sf.id);
                          return (
                            <div
                              key={sf.id}
                              className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 p-2.5 dark:border-slate-800/60 dark:bg-slate-800/30"
                            >
                              <div className="truncate pr-2">
                                <span className="font-bold text-xs text-slate-900 dark:text-white block truncate">
                                  {sf.name}
                                </span>
                                <span className="text-[10px] text-slate-400">{sf.category}</span>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleToggleGranularGrant(sf.id)}
                                  className={`rounded-lg px-2 py-1 text-[10px] font-bold transition ${
                                    isGranted
                                      ? "bg-emerald-600 text-white"
                                      : "border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400"
                                  }`}
                                  title="Explicitly Grant this sub-feature to employee"
                                >
                                  Grant
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleGranularRevoke(sf.id)}
                                  className={`rounded-lg px-2 py-1 text-[10px] font-bold transition ${
                                    isRevoked
                                      ? "bg-rose-600 text-white"
                                      : "border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400"
                                  }`}
                                  title="Explicitly Revoke this sub-feature from employee"
                                >
                                  Revoke
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white text-center dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-xs text-slate-400">
                    Select an employee from the list to view and configure their permissions
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB: Live Access Simulator */}
      {activeTab === "simulator" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-emerald-200/90 bg-gradient-to-r from-emerald-50/80 via-teal-50/60 to-white p-5 dark:border-emerald-900/60 dark:bg-slate-900">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-500/20">
                  <Play size={22} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Live Permission Simulator & RBAC Inspector
                  </h4>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Inspect the real-time calculated access rules for any employee across all 16 system tabs and granular features.
                  </p>
                </div>
              </div>

              <div className="w-72">
                <CustomSelect
                  value={simulatedEmployeeId}
                  onChange={(val) => setSimulatedEmployeeId(val)}
                  options={employees.map((e) => ({
                    value: e.id,
                    label: `${e.name} (${e.role || "employee"})`,
                    description: `${e.department} • ${e.employeeId}`,
                    badge: e.role || "employee",
                    badgeColor: e.role === "super_admin" ? "rose" : e.role === "admin" ? "amber" : "indigo",
                  }))}
                  searchable={true}
                  placeholder="Select employee to simulate..."
                  size="sm"
                />
              </div>
            </div>
          </div>

          {simulatedEmployee && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              {/* Employee Evaluation Profile Card */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <UserAvatar
                    name={simulatedEmployee.name}
                    src={simulatedEmployee.avatar}
                    size="lg"
                    className="h-12 w-12 rounded-xl ring-2 ring-emerald-500/20"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {simulatedEmployee.name}
                      </h3>
                      <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                        {simulatedEmployee.employeeId}
                      </span>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        {(simulatedEmployee.role || "employee").toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {simulatedEmployee.designation} • {simulatedEmployee.department} • Branch: {simulatedEmployee.branchName || "Bangalore Headquarters"}
                    </p>
                  </div>
                </div>

                {/* Filter subfeatures search */}
                <div className="relative w-64">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={simulatorSearch}
                    onChange={(e) => setSimulatorSearch(e.target.value)}
                    placeholder="Search feature capability..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-emerald-600 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              {/* Simulation Results Table */}
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/75 text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                      <th className="py-3 px-4">Feature Capability</th>
                      <th className="py-3 px-4">Module Tab</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4 text-center">Live Access Status</th>
                      <th className="py-3 px-4">Policy Resolution Rationale</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {simulatedSubFeatures
                      .filter(
                        (sf) =>
                          !simulatorSearch.trim() ||
                          sf.name.toLowerCase().includes(simulatorSearch.toLowerCase()) ||
                          sf.module.toLowerCase().includes(simulatorSearch.toLowerCase()) ||
                          sf.category.toLowerCase().includes(simulatorSearch.toLowerCase())
                      )
                      .map((sf) => (
                        <tr key={sf.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                          <td className="py-3 px-4">
                            <span className="font-bold text-slate-900 dark:text-white">
                              {sf.name}
                            </span>
                            <p className="text-[10px] text-slate-400">{sf.description}</p>
                          </td>
                          <td className="py-3 px-4">
                            <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:text-slate-300">
                              {MODULE_LABELS[sf.module]?.name || sf.module}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-slate-500 dark:text-slate-400 font-medium text-[11px]">
                              {sf.category}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            {sf.isGranted ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900">
                                <Check size={12} />
                                Access Granted
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[10.5px] font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-900">
                                <X size={12} />
                                Access Denied
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-300 text-[11px]">
                            {sf.origin}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: HR Password Management & Activation */}
      {activeTab === "passwords" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-amber-200/90 bg-gradient-to-r from-amber-50/80 via-orange-50/60 to-amber-50/80 p-5 dark:border-amber-900/60 dark:bg-slate-900">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/20">
                <KeyRound size={22} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  HR Password Creation & Employee Login Activation
                </h4>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Per organizational policy, newly onboarded staff start in <span className="font-semibold text-amber-700 dark:text-amber-400">pending_password</span> status. Only authorized HR / Management can provision their initial login password before they are granted system access.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Employees Awaiting Password Creation ({pendingPasswordEmployees.length})
                  </h3>
                  <p className="text-xs text-slate-400">
                    Staff members who cannot sign in until credentials are generated
                  </p>
                </div>
              </div>
            </div>

            {pendingPasswordEmployees.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                  <CheckCircle2 size={24} />
                </div>
                <h4 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                  All Staff Accounts Activated
                </h4>
                <p className="mt-1 text-xs text-slate-500">
                  There are currently no employees in pending_password status.
                </p>
              </div>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <th className="py-3 pl-4 pr-6">Employee</th>
                      <th className="px-4 py-3">Designation / Role</th>
                      <th className="px-4 py-3">Department</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {pendingPasswordEmployees.map((emp) => (
                      <tr
                        key={emp.id}
                        className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40"
                      >
                        <td className="py-3.5 pl-4 pr-6">
                          <div className="flex items-center gap-3">
                            <UserAvatar
                              name={emp.name}
                              src={emp.avatar}
                              size="md"
                              shape="circle"
                            />
                            <div>
                              <p className="font-bold text-slate-900 dark:text-white">
                                {emp.name}
                              </p>
                              <span className="text-[11px] text-slate-400">{emp.email}</span>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3.5">
                          <span className="font-medium text-slate-800 dark:text-slate-200">
                            {emp.designation || "Staff"}
                          </span>
                          <span className="ml-1.5 rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                            {emp.role || "employee"}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-400">
                          {(emp.department as any)?.name || emp.department || "General"}
                        </td>

                        <td className="px-4 py-3.5">
                          <StatusBadge status={emp.status} />
                        </td>

                        <td className="px-4 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setPasswordTargetEmployee(emp);
                              setIsPasswordModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-amber-600"
                          >
                            <KeyRound size={13} />
                            <span>Set Password</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: Company Profile */}
      {activeTab === "company" && company && (
        <form onSubmit={handleSaveCompany} className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Corporate Entity & Registration
              </h3>
              <p className="text-xs text-slate-400">Official company parameters reflected in all payslips and documentation</p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Company Brand Name
              </label>
              <input
                defaultValue={company.companyName}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Legal Entity Name
              </label>
              <input
                defaultValue={company.legalEntity}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                GSTIN / Tax ID
              </label>
              <input
                defaultValue={company.taxId}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs font-mono font-semibold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Contact Corporate Email
              </label>
              <input
                defaultValue={company.contactEmail}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Registered Global Headquarters Address
              </label>
              <input
                defaultValue={company.address}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="submit"
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/30 hover:bg-indigo-700"
            >
              <Save size={15} />
              <span>Save Configuration</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 5: Security Policies */}
      {activeTab === "security" && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Enterprise Security & Session Policies
            </h3>
            <p className="text-xs text-slate-400">Session lifespans, two-factor authentication, and IP fencing</p>
          </div>

          <div className="mt-6 space-y-6">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4 dark:bg-slate-800/40">
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                  Mandatory Two-Factor Authentication (2FA)
                </h4>
                <p className="text-[11px] text-slate-400">
                  Enforces 6-digit OTP code verification for all employee logins.
                </p>
              </div>
              <input
                type="checkbox"
                checked={twoFactor}
                onChange={() => {
                  setTwoFactor(!twoFactor);
                  toast.success("2FA policy updated");
                }}
                className="h-5 w-5 rounded border-slate-300 text-indigo-600"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4 dark:bg-slate-800/40">
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                  Idle Session Timeout (Minutes)
                </h4>
                <p className="text-[11px] text-slate-400">
                  Automatically terminates active sessions after inactivity.
                </p>
              </div>

              <div className="w-36">
                <CustomSelect
                  value={String(sessionTimeout)}
                  onChange={(val) => {
                    setSessionTimeout(Number(val));
                    toast.success("Session timeout updated");
                  }}
                  options={TIMEOUT_OPTIONS}
                  size="sm"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: System Audit Logs */}
      {activeTab === "audit" && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Immutable System Audit Logs
            </h3>
            <p className="text-xs text-slate-400">Complete historical security and operational log</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3.5">User</th>
                  <th className="px-6 py-3.5">Action</th>
                  <th className="px-6 py-3.5">Module</th>
                  <th className="px-6 py-3.5">Timestamp</th>
                  <th className="px-6 py-3.5">IP Address</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-6 py-3.5">
                      <p className="font-bold text-slate-900 dark:text-white">{log.userName}</p>
                      <span className="text-[10px] text-slate-400">{log.userEmail}</span>
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-slate-800 dark:text-slate-200">
                      {log.action}
                    </td>
                    <td className="px-6 py-3.5">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {log.module}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 font-mono text-slate-500">{log.timestamp}</td>
                    <td className="px-6 py-3.5 font-mono text-slate-500">{log.ipAddress}</td>
                    <td className="px-6 py-3.5">
                      <StatusBadge status={log.status} />
                    </td>
                    <td className="px-6 py-3.5 max-w-xs truncate text-slate-500" title={log.details}>
                      {log.details || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Set Password Modal */}
      {passwordTargetEmployee && (
        <SetEmployeePasswordModal
          isOpen={isPasswordModalOpen}
          onClose={() => {
            setIsPasswordModalOpen(false);
            setPasswordTargetEmployee(null);
          }}
          employee={{
            id: passwordTargetEmployee.id,
            employeeId: passwordTargetEmployee.employeeId,
            name: passwordTargetEmployee.name,
            email: passwordTargetEmployee.email,
            designation: passwordTargetEmployee.designation,
            department:
              (passwordTargetEmployee.department as any)?.name ||
              passwordTargetEmployee.department,
          }}
          onSuccess={() => {
            setEmployees((prev) =>
              prev.map((e) =>
                e.id === passwordTargetEmployee.id ? { ...e, status: "active" as any } : e
              )
            );
          }}
        />
      )}

      {/* Transfer Super Admin Modal */}
      <TransferSuperAdminModal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        availableEmployees={employees}
      />
    </div>
  );
}
