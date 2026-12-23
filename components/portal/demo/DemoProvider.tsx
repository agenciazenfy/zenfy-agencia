"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { PortalShell, type NavLink } from "@/components/portal/PortalShell";
import { demoData } from "@/lib/portal/demo";
import type { PortalData } from "@/lib/portal/types";
import { whatsappHref, BUSINESS_CONTACT } from "@/lib/contact";

export const DEMO_BASE = "/area-do-cliente/demo";
const DemoCtx = createContext<PortalData | null>(null);
export const useDemo = () => useContext(DemoCtx);
export const demoWhatsapp = whatsappHref("Olá! Vi a demonstração da Área do cliente no site da Zenfy e quero saber mais.", BUSINESS_CONTACT);

const links: NavLink[] = [
  { href: DEMO_BASE, label: "Dashboard", icon: "dashboard", hint: "Início", exact: true },
  { href: `${DEMO_BASE}/relatorios`, label: "Relatórios", icon: "reports" },
  { href: `${DEMO_BASE}/ia`, label: "Pergunte à IA", icon: "ai", hint: "IA" },
  { href: `${DEMO_BASE}/sites`, label: "Meus sites", icon: "sites", hint: "Sites" },
];

/** Demonstração pública: os dados fictícios são gerados no navegador com a data de hoje. */
export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PortalData | null>(null);
  useEffect(() => setData(demoData()), []);
  return (
    <DemoCtx.Provider value={data}>
      <PortalShell links={links} companyName="Empresa Exemplo" userName="Visitante" whatsappHref={demoWhatsapp} demo onLogout={false}>
        {data ? children : <DemoSkeleton />}
      </PortalShell>
    </DemoCtx.Provider>
  );
}

function DemoSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Carregando demonstração">
      <div className="h-16 w-64 animate-pulse rounded-2xl bg-white/[0.05]" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-36 animate-pulse rounded-[20px] bg-white/[0.04]" />
        ))}
      </div>
      <div className="h-80 animate-pulse rounded-[20px] bg-white/[0.04]" />
    </div>
  );
}
