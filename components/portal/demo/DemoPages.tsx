"use client";

import { Dashboard } from "@/components/portal/Dashboard";
import { ReportsFeed } from "@/components/portal/ReportsFeed";
import { SitesGrid } from "@/components/portal/SitesGrid";
import { AiChat } from "@/components/portal/AiChat";
import { DEMO_BASE, demoWhatsapp, useDemo } from "./DemoProvider";

export function DemoDashboard() {
  const data = useDemo();
  return data ? <Dashboard data={data} base={DEMO_BASE} /> : null;
}
export function DemoReports() {
  const data = useDemo();
  return data ? <ReportsFeed reports={data.reports} /> : null;
}
export function DemoSites() {
  const data = useDemo();
  return data ? <SitesGrid sites={data.sites} whatsappHref={demoWhatsapp} /> : null;
}
export function DemoAi() {
  const data = useDemo();
  return data ? <AiChat data={data} whatsappHref={demoWhatsapp} /> : null;
}
