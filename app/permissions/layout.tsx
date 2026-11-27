import { DashboardShell } from "@/components/layout/DashboardShell";

export default function PermissionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell>{children}</DashboardShell>;
}
