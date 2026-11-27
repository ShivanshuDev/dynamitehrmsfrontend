import { DashboardShell } from "@/components/layout/DashboardShell";

export default function BroadcastLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell>{children}</DashboardShell>;
}
