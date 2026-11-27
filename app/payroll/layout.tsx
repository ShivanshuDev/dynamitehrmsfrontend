import { DashboardShell } from "@/components/layout/DashboardShell";

export default function PayrollLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell>{children}</DashboardShell>;
}
