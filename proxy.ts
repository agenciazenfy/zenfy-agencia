import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

/**
 * Sessão do Supabase (renovação do login + proteção de /admin e /cliente).
 * Roda somente na área logada, nas telas de acesso e nas APIs que dependem do usuário —
 * as páginas do site institucional ficam estáticas e não esperam pelo Supabase.
 */
export const proxy = (req: NextRequest) => updateSession(req);

export const config = {
  matcher: [
    "/admin/:path*",
    "/cliente/:path*",
    "/auth/:path*",
    "/login",
    "/cadastro",
    "/recuperar-senha",
    "/redefinir-senha",
    "/api/theme",
    "/api/notifications/:path*",
    "/api/notification-preferences/:path*",
  ],
};
