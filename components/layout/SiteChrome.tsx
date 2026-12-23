"use client";

import { usePathname } from "next/navigation";
import { isPortalRoute } from "@/lib/routes";

/** Oculta cabeçalho, rodapé e elementos de marketing no painel admin e no portal do cliente. */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (isPortalRoute(pathname)) return null;
  return <>{children}</>;
}
