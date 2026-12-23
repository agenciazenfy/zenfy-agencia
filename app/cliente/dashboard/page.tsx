import type { Metadata } from "next";
import { Dashboard } from "@/components/portal/Dashboard";
import { loadPortalData } from "@/lib/portal/load";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

export default async function ClientDashboardPage() {
  const data = await loadPortalData();
  return <Dashboard data={data} base="/cliente" />;
}
