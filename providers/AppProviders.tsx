"use client";

import React from "react";
import { QueryProvider } from "./QueryProvider";
import { ThemeProvider } from "./ThemeProvider";
import { AuthProvider } from "./AuthProvider";
import { ConfirmProvider } from "./ConfirmProvider";
import { GlobalStoreProvider } from "@/lib/store/rootStore";
import { Toaster } from "react-hot-toast";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <GlobalStoreProvider>
      <ThemeProvider>
        <QueryProvider>
          <AuthProvider>
            <ConfirmProvider>
              {children}
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 3500,
                  className: "dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700",
                  style: {
                    borderRadius: "12px",
                    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
                  },
                }}
              />
            </ConfirmProvider>
          </AuthProvider>
        </QueryProvider>
      </ThemeProvider>
    </GlobalStoreProvider>
  );
}
