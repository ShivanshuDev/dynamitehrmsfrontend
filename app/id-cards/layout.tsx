import { DashboardShell } from "@/components/layout/DashboardShell";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Employee ID Cards | Dynamite HRMS",
  description: "Enterprise Employee ID Cards & Badge Management System",
};

export default function IdCardsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell>{children}</DashboardShell>;
}
