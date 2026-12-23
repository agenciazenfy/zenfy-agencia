"use client";

import { usePathname } from "next/navigation";
import { isAppRoute, isPortalRoute } from "@/lib/routes";

/** Renderiza apenas no site institucional (fora da área logada e das telas de acesso). */
export function PublicOnly({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (isAppRoute(pathname) || isPortalRoute(pathname)) return null;
  return <>{children}</>;
}

/**
 * Área de conteúdo. No site institucional é o <main> da página;
 * na área logada as próprias páginas já declaram o seu <main>.
 */
export function ContentShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (isAppRoute(pathname) || isPortalRoute(pathname)) return <div id="conteudo">{children}</div>;
  return <main id="conteudo">{children}</main>;
}
