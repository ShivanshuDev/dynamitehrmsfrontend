import { DashboardShell } from "@/components/layout/DashboardShell";

export default function PerformanceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell>{children}</DashboardShell>;
}
