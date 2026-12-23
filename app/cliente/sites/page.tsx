import type { Metadata } from "next";
import { SitesGrid } from "@/components/portal/SitesGrid";
import { loadPortalData } from "@/lib/portal/load";
import { supportHref } from "@/lib/portal/contact";

export const metadata: Metadata = { title: "Meus sites", robots: { index: false } };

export default async function ClientSitesPage() {
  const data = await loadPortalData({ metrics: false });
  return <SitesGrid sites={data.sites} whatsappHref={supportHref(data.companyName)} />;
}
