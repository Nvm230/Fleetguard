import { DashboardLayout } from '@/components/layout/DashboardLayout';

export default function TelemetryLayoutPage({ children }: { children: React.ReactNode }) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
