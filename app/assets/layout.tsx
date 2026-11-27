import { DashboardShell } from "@/components/layout/DashboardShell";

export default function AssetsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell>{children}</DashboardShell>;
}
