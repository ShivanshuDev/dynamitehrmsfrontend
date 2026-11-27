import { DashboardShell } from "@/components/layout/DashboardShell";

export default function HelpdeskLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell>{children}</DashboardShell>;
}
