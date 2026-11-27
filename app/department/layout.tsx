import { DashboardShell } from "@/components/layout/DashboardShell";

export default function DepartmentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell>{children}</DashboardShell>;
}
