/**
 * Rotas da área logada (painel admin, portal do cliente e telas de acesso).
 * Nelas valem o tema claro/escuro do usuário e o widget de suporte interno.
 * Todas as outras rotas usam o design do site institucional.
 */
export const APP_ROUTE_PREFIXES = ["/admin", "/cliente", "/auth", "/login", "/cadastro", "/recuperar-senha", "/redefinir-senha"] as const;

/** Painel e portal: sem cabeçalho/rodapé do site. */
export const PORTAL_ROUTE_PREFIXES = ["/admin", "/cliente", "/area-do-cliente/demo"] as const;

const matches = (path: string, prefixes: readonly string[]) =>
  prefixes.some((p) => path === p || path.startsWith(p + "/"));

export const isAppRoute = (path: string | null | undefined) => !!path && matches(path, APP_ROUTE_PREFIXES);
export const isPortalRoute = (path: string | null | undefined) => !!path && matches(path, PORTAL_ROUTE_PREFIXES);
