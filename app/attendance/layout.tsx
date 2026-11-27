import { DashboardShell } from "@/components/layout/DashboardShell";

export default function AttendanceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell>{children}</DashboardShell>;
}
