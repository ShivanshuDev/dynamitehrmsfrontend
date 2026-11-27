"use client";

import React from "react";
import { ConfirmModal } from "@/components/common/ConfirmModal";
import { Employee } from "@/types/employee";

interface DeleteEmployeeModalProps {
  isOpen: boolean;
  employee: Employee | null;
  isLoading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteEmployeeModal({
  isOpen,
  employee,
  isLoading,
  onConfirm,
  onCancel,
}: DeleteEmployeeModalProps) {
  if (!employee) return null;

  return (
    <ConfirmModal
      isOpen={isOpen}
      title="Terminate & Archive Employee"
      message={`Are you certain you wish to delete ${employee.name} (${employee.employeeId})? This will deactivate their SSO credentials, archive their payroll history, and revoke platform access.`}
      confirmText="Yes, Terminate Record"
      cancelText="Keep Employee"
      isDestructive
      isLoading={isLoading}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
