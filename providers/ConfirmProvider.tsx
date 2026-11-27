"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { ConfirmModal } from "@/components/common/ConfirmModal";
import toast from "react-hot-toast";

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
}

interface ConfirmContextType {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  alertCustom: (title: string, message: string) => Promise<void>;
}

const ConfirmContext = createContext<ConfirmContextType | undefined>(undefined);

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText: string;
    cancelText: string;
    isDestructive: boolean;
    isAlertOnly?: boolean;
    resolve: (value: boolean) => void;
  } | null>(null);

  const confirm = useCallback((options: ConfirmOptions): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      setModalState({
        isOpen: true,
        title: options.title,
        message: options.message,
        confirmText: options.confirmText || "Confirm",
        cancelText: options.cancelText || "Cancel",
        isDestructive: options.isDestructive ?? true,
        isAlertOnly: false,
        resolve,
      });
    });
  }, []);

  const alertCustom = useCallback((title: string, message: string): Promise<void> => {
    return new Promise<void>((resolve) => {
      setModalState({
        isOpen: true,
        title,
        message,
        confirmText: "OK",
        cancelText: "",
        isDestructive: false,
        isAlertOnly: true,
        resolve: () => resolve(),
      });
    });
  }, []);

  const handleConfirm = () => {
    if (modalState) {
      modalState.resolve(true);
      setModalState(null);
    }
  };

  const handleCancel = () => {
    if (modalState) {
      modalState.resolve(false);
      setModalState(null);
    }
  };

  // Safe global interceptor for any legacy window.alert or window.confirm in third-party or browser contexts
  useEffect(() => {
    if (typeof window === "undefined") return;

    const originalAlert = window.alert;
    // Intercept window.alert to show rich toast rather than blocking native dialog
    window.alert = (msg?: any) => {
      toast(String(msg || ""), {
        icon: "⚠️",
        style: {
          borderRadius: "14px",
          background: "#1e293b",
          color: "#fff",
        },
      });
    };

    return () => {
      window.alert = originalAlert;
    };
  }, []);

  return (
    <ConfirmContext.Provider value={{ confirm, alertCustom }}>
      {children}
      {modalState && (
        <ConfirmModal
          isOpen={modalState.isOpen}
          title={modalState.title}
          message={modalState.message}
          confirmText={modalState.confirmText}
          cancelText={modalState.isAlertOnly ? undefined : modalState.cancelText}
          isDestructive={modalState.isDestructive}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
        />
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const context = useContext(ConfirmContext);
  if (!context) {
    throw new Error("useConfirm must be used within a ConfirmProvider");
  }
  return context;
}
