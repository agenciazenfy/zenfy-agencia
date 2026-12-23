import type { Metadata } from "next";
import { AiChat } from "@/components/portal/AiChat";
import { loadPortalData } from "@/lib/portal/load";
import { supportHref } from "@/lib/portal/contact";

export const metadata: Metadata = { title: "Pergunte para a IA", robots: { index: false } };

export default async function ClientAiPage() {
  const data = await loadPortalData();
  return <AiChat data={data} whatsappHref={supportHref(data.companyName)} />;
}
