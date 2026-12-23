import type { Metadata } from "next";
import { ReportsFeed } from "@/components/portal/ReportsFeed";
import { loadPortalData } from "@/lib/portal/load";

export const metadata: Metadata = { title: "Relatórios", robots: { index: false } };

export default async function ClientReportsPage() {
  const data = await loadPortalData({ metrics: false });
  return <ReportsFeed reports={data.reports} />;
}
