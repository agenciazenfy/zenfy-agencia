"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  FileText,
  Globe,
  Sparkles,
  FolderKanban,
  Receipt,
  UserRound,
  BarChart3,
  Lightbulb,
  MessagesSquare,
  MoreHorizontal,
  LogOut,
  X,
  ExternalLink,
  CircleHelp,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { WhatsappIcon } from "@/components/ui/SocialIcon";
import { cn } from "@/lib/utils";

const ICONS = {
  dashboard: LayoutDashboard,
  reports: FileText,
  sites: Globe,
  ai: Sparkles,
  projects: FolderKanban,
  billing: Receipt,
  account: UserRound,
  campaigns: BarChart3,
  ideas: Lightbulb,
  messages: MessagesSquare,
} as const;

export type NavLink = { href: string; label: string; icon: keyof typeof ICONS; exact?: boolean; hint?: string };

type Props = {
  links: NavLink[];
  secondary?: NavLink[];
  companyName: string;
  userName: string;
  whatsappHref: string;
  demo?: boolean;
  topRight?: React.ReactNode;
  onLogout?: boolean;
  children: React.ReactNode;
};

const initials = (name: string) =>
  name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase() || "Z";

/** Onda ao clicar em qualquer elemento com data-ripple. */
function useRipple() {
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-ripple]");
      if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const r = el.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 2.2;
      const s = document.createElement("span");
      s.className = "portal-ripple";
      s.style.width = s.style.height = `${size}px`;
      s.style.left = `${e.clientX - r.left - size / 2}px`;
      s.style.top = `${e.clientY - r.top - size / 2}px`;
      el.appendChild(s);
      s.addEventListener("animationend", () => s.remove());
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);
}

async function logout() {
  try {
    await fetch("/auth/logout", { method: "POST", cache: "no-store", credentials: "include" });
  } catch {}
  window.location.replace("/?logout=1");
}

export function PortalShell({ links, secondary = [], companyName, userName, whatsappHref, demo, topRight, onLogout = true, children }: Props) {
  const pathname = usePathname() ?? "";
  const [more, setMore] = useState(false);
  useRipple();
  useEffect(() => setMore(false), [pathname]);

  const isActive = (l: NavLink) => (l.exact ? pathname === l.href : pathname === l.href || pathname.startsWith(l.href + "/"));
  const all = [...links, ...secondary];
  const current = all.find(isActive);

  const NavItem = ({ l, compact = false }: { l: NavLink; compact?: boolean }) => {
    const Icon = ICONS[l.icon];
    const active = isActive(l);
    return (
      <Link
        href={l.href}
        data-ripple
        aria-current={active ? "page" : undefined}
        className={cn(
          "group relative flex items-center gap-3 overflow-hidden rounded-xl font-display text-[14.5px] font-semibold transition-colors duration-300",
          compact ? "h-11 w-11 justify-center" : "h-11 px-3",
          active ? "bg-white/[0.08] text-white" : "text-white/55 hover:bg-white/[0.05] hover:text-white",
        )}
      >
        {active && <span className="absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-[linear-gradient(180deg,#16c8f4,#7028ee)]" aria-hidden="true" />}
        <Icon className={cn("h-[19px] w-[19px] shrink-0 transition-colors", active ? "text-cyan" : "text-white/50 group-hover:text-white/80")} aria-hidden="true" />
        {compact ? (
          <span className="portal-tooltip">{l.label}</span>
        ) : (
          <span className="truncate">{l.label}</span>
        )}
        {l.icon === "ai" && !compact && <span className="ml-auto rounded-full bg-cyan/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan">Novo</span>}
      </Link>
    );
  };

  return (
    <div className="portal min-h-dvh text-white">
      <div className="portal-bg" aria-hidden="true" />

      {/* ───── Barra lateral (computador) ───── */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[84px] flex-col border-r border-white/[0.06] bg-[#080c22]/80 px-4 py-5 backdrop-blur-xl md:flex xl:w-[260px]">
        <Link href={links[0].href} className="flex items-center gap-2.5 px-1" aria-label="Zenfy — início do painel">
          <Image src={siteConfig.brand.symbol} alt="" width={584} height={590} className="h-9 w-auto shrink-0" sizes="40px" priority />
          <span className="hidden xl:block">
            <Image src={siteConfig.brand.wordmarkLight} alt="Zenfy" width={890} height={332} className="h-[22px] w-auto" sizes="80px" />
            <span className="mt-0.5 block text-[11px] font-medium text-white/45">Área do cliente</span>
          </span>
        </Link>

        <div className="mt-6 hidden rounded-2xl bg-white/[0.04] p-3 ring-1 ring-white/[0.06] xl:block">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/40">Empresa</p>
          <p className="mt-1 truncate font-display text-[15px] font-bold" title={companyName}>{companyName}</p>
        </div>

        <nav aria-label="Menu do painel" className="mt-6 flex flex-col items-center gap-1 xl:items-stretch">
          <p className="mb-1 hidden px-3 text-[11px] font-medium uppercase tracking-[0.14em] text-white/35 xl:block">Principal</p>
          {links.map((l) => (
            <div key={l.href} className="xl:hidden"><NavItem l={l} compact /></div>
          ))}
          {links.map((l) => (
            <div key={l.href + "x"} className="hidden xl:block"><NavItem l={l} /></div>
          ))}
          {secondary.length > 0 && (
            <>
              <div className="my-3 h-px w-full bg-white/[0.06]" />
              <p className="mb-1 hidden px-3 text-[11px] font-medium uppercase tracking-[0.14em] text-white/35 xl:block">Conta e projetos</p>
              {secondary.map((l) => (
                <div key={l.href} className="xl:hidden"><NavItem l={l} compact /></div>
              ))}
              {secondary.map((l) => (
                <div key={l.href + "x"} className="hidden xl:block"><NavItem l={l} /></div>
              ))}
            </>
          )}
        </nav>

        <div className="mt-auto flex flex-col items-center gap-2 xl:items-stretch">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            data-ripple
            className="relative hidden overflow-hidden rounded-2xl bg-[linear-gradient(135deg,rgb(20_84_237/0.25),rgb(112_40_238/0.25))] p-4 ring-1 ring-white/10 transition hover:ring-white/20 xl:block"
          >
            <CircleHelp className="h-5 w-5 text-cyan" aria-hidden="true" />
            <p className="mt-2 font-display text-[14px] font-bold">Ficou com dúvida?</p>
            <p className="mt-0.5 text-[12.5px] leading-snug text-white/60">A equipe Zenfy responde pelo WhatsApp.</p>
          </a>
          {onLogout && !demo && (
            <button
              type="button"
              onClick={logout}
              data-ripple
              className="relative flex h-11 w-11 items-center justify-center gap-3 overflow-hidden rounded-xl font-display text-[14px] font-semibold text-white/50 transition hover:bg-white/[0.05] hover:text-white xl:w-full xl:justify-start xl:px-3"
              aria-label="Sair da conta"
            >
              <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
              <span className="hidden xl:inline">Sair</span>
            </button>
          )}
        </div>
      </aside>

      {/* ───── Conteúdo ───── */}
      <div className="relative md:pl-[84px] xl:pl-[260px]">
        {demo && (
          <div className="relative z-30 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 bg-[linear-gradient(90deg,#1454ed,#7028ee)] px-4 py-2.5 text-center text-[13px] font-medium">
            <span>👀 Demonstração com dados fictícios: é assim que o seu painel vai funcionar.</span>
            <span className="flex gap-2">
              <Link href="/contato" className="rounded-full bg-white px-3 py-1 font-display text-[12.5px] font-bold text-[#10142f]">Agendar reunião</Link>
              <Link href="/area-do-cliente" className="rounded-full px-3 py-1 font-display text-[12.5px] font-bold ring-1 ring-white/50">Voltar</Link>
            </span>
          </div>
        )}

        <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#070a1c]/75 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-3 px-4 sm:px-6 lg:px-8">
            <Link href={links[0].href} className="md:hidden" aria-label="Início do painel">
              <Image src={siteConfig.brand.symbol} alt="" width={584} height={590} className="h-8 w-auto" sizes="36px" />
            </Link>
            <div className="min-w-0 flex-1">
              <nav aria-label="Você está em" className="hidden items-center gap-1.5 text-[13px] text-white/45 sm:flex">
                <span className="truncate">{companyName}</span>
                <span aria-hidden="true">›</span>
                <span className="truncate font-medium text-white/85">{current?.label ?? "Painel"}</span>
              </nav>
              <p className="truncate font-display text-[15px] font-bold sm:hidden">{current?.label ?? "Painel"}</p>
            </div>
            <span className="hidden items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-1 text-[12px] font-semibold text-emerald-300 ring-1 ring-emerald-400/20 sm:inline-flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              Ao vivo
            </span>
            {topRight}
            <div
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#16c8f4,#1454ed_50%,#7028ee)] font-display text-[12.5px] font-bold"
              title={userName}
              aria-label={`Conectado como ${userName}`}
            >
              {initials(userName)}
            </div>
          </div>
        </header>

        <main id="painel" className="mx-auto max-w-[1320px] px-4 pb-32 pt-6 sm:px-6 sm:pt-8 md:pb-16 lg:px-8">{children}</main>
      </div>

      {/* ───── Barra inferior (celular) ───── */}
      <nav aria-label="Menu do painel" className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-[#080c22]/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5">
          {links.slice(0, 4).map((l) => {
            const Icon = ICONS[l.icon];
            const active = isActive(l);
            return (
              <Link
                key={l.href}
                href={l.href}
                data-ripple
                aria-current={active ? "page" : undefined}
                className={cn("relative flex h-16 flex-col items-center justify-center gap-1 overflow-hidden text-[11px] font-semibold", active ? "text-white" : "text-white/50")}
              >
                {active && <span className="absolute top-0 h-[3px] w-8 rounded-b-full bg-[linear-gradient(90deg,#16c8f4,#7028ee)]" aria-hidden="true" />}
                <Icon className={cn("h-[21px] w-[21px]", active && "text-cyan")} aria-hidden="true" />
                {l.hint ?? l.label}
              </Link>
            );
          })}
          <button
            type="button"
            data-ripple
            onClick={() => setMore(true)}
            aria-expanded={more}
            className="relative flex h-16 flex-col items-center justify-center gap-1 overflow-hidden text-[11px] font-semibold text-white/50"
          >
            <MoreHorizontal className="h-[21px] w-[21px]" aria-hidden="true" />
            Mais
          </button>
        </div>
      </nav>

      {/* Menu "Mais" (celular) */}
      {more && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Mais opções">
          <button type="button" className="portal-fade absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMore(false)} aria-label="Fechar" />
          <div className="portal-sheet absolute inset-x-0 bottom-0 rounded-t-[28px] border-t border-white/10 bg-[#0b1030] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-white/20" />
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <p className="truncate font-display text-[16px] font-bold">{companyName}</p>
                <p className="truncate text-[13px] text-white/50">{userName}</p>
              </div>
              <button type="button" onClick={() => setMore(false)} className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.06]" aria-label="Fechar">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {[...links.slice(4), ...secondary].map((l) => {
                const Icon = ICONS[l.icon];
                return (
                  <Link key={l.href} href={l.href} data-ripple className="relative flex items-center gap-3 overflow-hidden rounded-2xl bg-white/[0.05] p-4 font-display text-[14px] font-semibold ring-1 ring-white/[0.06]">
                    <Icon className="h-5 w-5 text-cyan" aria-hidden="true" />
                    {l.label}
                  </Link>
                );
              })}
              <Link href="/" className="relative flex items-center gap-3 overflow-hidden rounded-2xl bg-white/[0.05] p-4 font-display text-[14px] font-semibold ring-1 ring-white/[0.06]">
                <ExternalLink className="h-5 w-5 text-cyan" aria-hidden="true" />
                Site da Zenfy
              </Link>
              {onLogout && !demo && (
                <button type="button" onClick={logout} className="flex items-center gap-3 rounded-2xl bg-white/[0.05] p-4 font-display text-[14px] font-semibold text-rose-200 ring-1 ring-white/[0.06]">
                  <LogOut className="h-5 w-5" aria-hidden="true" />
                  Sair
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ───── Suporte (WhatsApp) — sempre visível ───── */}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        data-ripple
        className="portal-support fixed bottom-[calc(84px+env(safe-area-inset-bottom))] right-4 z-40 flex h-14 items-center gap-2 overflow-hidden rounded-full bg-[#25d366] pl-4 pr-4 text-[#06210f] shadow-[0_14px_40px_-10px_rgb(37_211_102/0.7)] transition hover:brightness-105 md:bottom-6 md:right-6 md:pr-5"
        aria-label="Falar com o suporte da Zenfy no WhatsApp"
      >
        <span className="portal-support__ring" aria-hidden="true" />
        <WhatsappIcon className="h-6 w-6 shrink-0" />
        <span className="hidden font-display text-[14px] font-bold sm:inline">Suporte</span>
      </a>
    </div>
  );
}
