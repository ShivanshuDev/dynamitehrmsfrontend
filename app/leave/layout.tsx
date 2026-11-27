import { DashboardShell } from "@/components/layout/DashboardShell";

export default function LeaveLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell>{children}</DashboardShell>;
}
