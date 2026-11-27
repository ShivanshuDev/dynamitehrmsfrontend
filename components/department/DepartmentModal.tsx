"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, Building2, Loader2, Sparkles, UserCheck, Shield } from "lucide-react";
import { Department, CreateDepartmentDTO } from "@/types/department";
import { companyService } from "@/services/company.service";
import { employeeService } from "@/services/employee.service";
import { getSectorDepartmentPresets } from "@/data/businessSectors";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import { Employee } from "@/types/employee";

const DepartmentSchema = z.object({
  name: z.string().min(2, "Department name is required"),
  code: z.string().min(2, "Code must be at least 2 characters (e.g. ENG)"),
  headName: z.string().min(2, "Department head name is required"),
  headId: z.string().optional(),
  headDesignation: z.string().optional(),
  hrPartnerId: z.string().optional(),
  hrPartnerName: z.string().optional(),
  hrPartnerEmail: z.string().optional(),
  annualBudget: z.number().min(100000, "Annual budget must be at least ₹100,000"),
  location: z.string().min(2, "Location is required"),
  description: z.string().min(5, "Brief description is required"),
});

type DepartmentFormData = z.infer<typeof DepartmentSchema>;

interface DepartmentModalProps {
  isOpen: boolean;
  department: Department | null;
  isLoading: boolean;
  onSave: (data: CreateDepartmentDTO) => Promise<void>;
  onClose: () => void;
}

export function DepartmentModal({
  isOpen,
  department,
  isLoading,
  onSave,
  onClose,
}: DepartmentModalProps) {
  const isEditing = !!department;
  const [activeSector, setActiveSector] = useState(() => companyService.getActiveBusinessSector());
  const suggestedPresets = useMemo(() => getSectorDepartmentPresets(activeSector.sector), [activeSector]);
  const [employees, setEmployees] = useState<Employee[]>([]);

  useEffect(() => {
    const handleSectorChange = () => {
      setActiveSector(companyService.getActiveBusinessSector());
    };
    window.addEventListener("sectorChange", handleSectorChange);
    return () => window.removeEventListener("sectorChange", handleSectorChange);
  }, []);

  useEffect(() => {
    if (isOpen) {
      const emps = employeeService.getStoredEmployees();
      setEmployees(emps);
    }
  }, [isOpen]);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<DepartmentFormData>({
    resolver: zodResolver(DepartmentSchema),
    defaultValues: {
      name: "",
      code: "",
      headName: "",
      headId: "",
      headDesignation: "",
      hrPartnerId: "",
      hrPartnerName: "",
      hrPartnerEmail: "",
      annualBudget: 5000000,
      location: "",
      description: "",
    },
  });

  const selectedHeadName = watch("headName");
  const selectedHrName = watch("hrPartnerName");

  // Options for Department Manager
  const headOptions: SelectOption[] = useMemo(() => {
    return employees.map((emp) => ({
      value: emp.name,
      label: `${emp.name} (${emp.employeeId})`,
      description: `${emp.designation} • ${emp.department}`,
      badge: emp.role === "manager" ? "Manager" : emp.role === "super_admin" ? "Executive" : "Lead",
      badgeColor: (emp.role === "super_admin" ? "rose" : emp.role === "manager" ? "purple" : "indigo") as any,
    }));
  }, [employees]);

  // Options for Assigned HR Partner
  const hrOptions: SelectOption[] = useMemo(() => {
    const hrEmployees = employees.filter(
      (e) =>
        e.department.toLowerCase().includes("hr") ||
        e.department.toLowerCase().includes("human") ||
        e.role === "hr_manager" ||
        e.designation.toLowerCase().includes("hr")
    );
    const sourceList = hrEmployees.length > 0 ? hrEmployees : employees;
    return sourceList.map((emp) => ({
      value: emp.name,
      label: `${emp.name} (${emp.employeeId})`,
      description: `${emp.designation} • ${emp.email}`,
      badge: "HR Partner",
      badgeColor: "rose" as const,
    }));
  }, [employees]);

  useEffect(() => {
    if (department) {
      reset({
        name: department.name,
        code: department.code,
        headName: department.headName,
        headId: department.headId || "",
        headDesignation: department.headDesignation || "",
        hrPartnerId: department.hrPartnerId || "",
        hrPartnerName: department.hrPartnerName || "",
        hrPartnerEmail: department.hrPartnerEmail || "",
        annualBudget: department.annualBudget,
        location: department.location,
        description: department.description,
      });
    } else {
      reset({
        name: "",
        code: "",
        headName: "",
        headId: "",
        headDesignation: "",
        hrPartnerId: "",
        hrPartnerName: "",
        hrPartnerEmail: "",
        annualBudget: 5000000,
        location: "Bangalore HQ",
        description: "",
      });
    }
  }, [department, reset]);


  if (!isOpen) return null;

  const handleApplyPreset = (presetName: string) => {
    const words = presetName.split(/[\s&/-]+/).filter(Boolean);
    let generatedCode = "";
    if (words.length >= 2) {
      generatedCode = words.map((w) => w[0]).join("").toUpperCase().slice(0, 4);
    } else {
      generatedCode = presetName.replace(/[^A-Za-z]/g, "").toUpperCase().slice(0, 4);
    }
    setValue("name", presetName, { shouldValidate: true });
    setValue("code", generatedCode, { shouldValidate: true });
  };

  const onSubmit = async (data: DepartmentFormData) => {
    await onSave(data);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" />

      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Building2 size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {isEditing ? "Edit Department" : "Create New Department"}
              </h3>
              <p className="text-xs text-slate-400">
                Organize company workforce units and budget allocations
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        {!isEditing && suggestedPresets.length > 0 && (
          <div className="mt-4 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-3 dark:border-indigo-950/50 dark:bg-indigo-950/20">
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
              <Sparkles size={13} className="text-amber-500" />
              <span>Suggested for {activeSector.category || activeSector.sector}:</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {suggestedPresets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className="rounded-lg border border-indigo-200/60 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 shadow-xs transition-colors hover:border-indigo-500 hover:bg-indigo-50 hover:text-indigo-700 dark:border-indigo-800/60 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-400 dark:hover:bg-indigo-950/40 dark:hover:text-indigo-300"
                >
                  + {preset}
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Department Name *
              </label>
              <input
                {...register("name")}
                placeholder="e.g. Engineering & Tech"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
              {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Code *
              </label>
              <input
                {...register("code")}
                placeholder="e.g. ENG"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs uppercase text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
              {errors.code && <p className="mt-1 text-xs text-rose-500">{errors.code.message}</p>}
            </div>
          </div>

          {/* Department Head (Manager) */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Department Manager / Head *
            </label>
            {headOptions.length > 0 ? (
              <CustomSelect
                options={headOptions}
                value={selectedHeadName}
                onChange={(val) => {
                  setValue("headName", val, { shouldValidate: true });
                  const selected = employees.find((e) => e.name === val);
                  if (selected) {
                    setValue("headId", selected.id);
                    setValue("headDesignation", selected.designation);
                  }
                }}
                searchable
                placeholder="Select Department Head / Manager..."
              />
            ) : (
              <input
                {...register("headName")}
                placeholder="e.g. Vikram Malhotra"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
            )}
            {errors.headName && <p className="mt-1 text-xs text-rose-500">{errors.headName.message}</p>}
          </div>

          {/* Assigned HR Partner */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Assigned HR Business Partner
            </label>
            {hrOptions.length > 0 ? (
              <CustomSelect
                options={hrOptions}
                value={selectedHrName || ""}
                onChange={(val) => {
                  setValue("hrPartnerName", val);
                  const selected = employees.find((e) => e.name === val);
                  if (selected) {
                    setValue("hrPartnerId", selected.id);
                    setValue("hrPartnerEmail", selected.email);
                  }
                }}
                searchable
                placeholder="Assign HR Partner to Department..."
              />
            ) : (
              <input
                {...register("hrPartnerName")}
                placeholder="e.g. Pooja Singhania"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
            )}
            <p className="mt-1 text-[11px] text-slate-400">Designated HR partner for department grievance, onboarding, and appraisals.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Annual Budget (INR) *
              </label>
              <input
                {...register("annualBudget", { valueAsNumber: true })}
                type="number"
                step="500000"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
              {errors.annualBudget && <p className="mt-1 text-xs text-rose-500">{errors.annualBudget.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Office Location *
              </label>
              <input
                {...register("location")}
                placeholder="e.g. Bangalore HQ - Floor 4"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
              {errors.location && <p className="mt-1 text-xs text-rose-500">{errors.location.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Department Description *
            </label>
            <textarea
              {...register("description")}
              rows={3}
              placeholder="Scope of work and responsibilities..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
            />
            {errors.description && <p className="mt-1 text-xs text-rose-500">{errors.description.message}</p>}
          </div>

          <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/30 hover:bg-indigo-700 disabled:opacity-60"
            >
              {isLoading && <Loader2 size={14} className="animate-spin" />}
              <span>{isEditing ? "Save Department" : "Create Department"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
