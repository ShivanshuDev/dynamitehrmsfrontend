import { DashboardShell } from "@/components/layout/DashboardShell";

export default function OffboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell>{children}</DashboardShell>;
}
