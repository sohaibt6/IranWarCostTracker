import { DashboardClient } from "@/components/DashboardClient";
import { refreshMetrics } from "@/lib/scheduler/refresh";

export default async function HomePage() {
  const metrics = await refreshMetrics(false);
  return <DashboardClient initialData={metrics} />;
}
