"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, MapPin, LogIn } from "lucide-react";
import { mainNav, primaryCta } from "@/content/navigation";
import { siteConfig, activeSocials, whatsappLink, formatWhatsapp } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { SocialIcon, WhatsappIcon } from "@/components/ui/SocialIcon";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";
import { isAppRoute } from "@/lib/routes";

const ease = [0.16, 1, 0.3, 1] as const;

function isActive(pathname: string, href: string, spy?: string | null) {
  if (pathname === "/" && spy) return href === spy;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Na página inicial, destaca no menu a seção visível no momento. */
const homeSections: { id: string; href: string }[] = [
  { id: "video", href: "/#video" },
  { id: "como-funciona", href: "/#video" },
  { id: "solucoes", href: "/solucoes" },
  { id: "planos", href: "/planos" },
  { id: "agendar", href: "/contato" },
];

function useHomeScrollSpy(enabled: boolean) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) {
      setActive(null);
      return;
    }
    const els = homeSections.map((s) => ({ ...s, el: document.getElementById(s.id) })).filter((s) => s.el);
    const onScroll = () => {
      const line = window.innerHeight * 0.4;
      let current: string | null = null;
      for (const s of els) {
        const r = s.el!.getBoundingClientRect();
        if (r.top <= line && r.bottom > line) current = s.href;
      }
      setActive(current ?? "/");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [enabled]);
  return active;
}

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const spy = useHomeScrollSpy(pathname === "/");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  /** Nas telas de acesso (login, cadastro…) o cabeçalho já começa sólido. */
  const solid = isAppRoute(pathname);
  const light = (scrolled || solid) && !open;
  const wa = whatsappLink("Olá! Vim pelo site da Zenfy e gostaria de agendar uma reunião estratégica.");

  return (
    <>
      <header
        className={cn("site-header-in fixed inset-x-0 top-0 z-50 transition-[padding] duration-500", scrolled || solid ? "pt-2.5 sm:pt-3" : "pt-0")}
        data-reveal
      >
        <div className="container-x">
          <div
            className={cn(
              "relative flex h-[68px] items-center justify-between gap-4 rounded-2xl px-2 transition-all duration-500 sm:px-3",
              light
                ? "bg-white/75 shadow-[0_10px_40px_-18px_rgb(16_20_47/0.35)] ring-1 ring-navy/[0.06] backdrop-blur-xl backdrop-saturate-150 lg:px-4"
                : "bg-transparent",
            )}
          >
            <Link href="/" aria-label={`${siteConfig.name} — página inicial`} className="relative flex shrink-0 items-center gap-2.5 rounded-lg">
              <Image src={siteConfig.brand.symbol} alt="" width={584} height={590} priority className="h-8 w-auto" sizes="40px" />
              <span className="relative h-[22px] w-[59px]">
                <Image
                  src={siteConfig.brand.wordmarkLight}
                  alt={siteConfig.name}
                  width={890}
                  height={332}
                  priority
                  sizes="80px"
                  className={cn("absolute inset-0 h-[22px] w-auto transition-opacity duration-500", light ? "opacity-0" : "opacity-100")}
                />
                <Image
                  src={siteConfig.brand.wordmark}
                  alt=""
                  width={890}
                  height={332}
                  priority
                  sizes="80px"
                  className={cn("absolute inset-0 h-[22px] w-auto transition-opacity duration-500", light ? "opacity-100" : "opacity-0")}
                />
              </span>
            </Link>

            <nav aria-label="Navegação principal" className="hidden lg:block">
              <ul className="flex items-center gap-0.5 xl:gap-1">
                {mainNav.map((item) => {
                  const active = isActive(pathname, item.href, spy);
                  return (
                    <li key={item.href} className="relative">
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "relative z-[1] block rounded-full px-3 py-2 font-display text-[14px] font-semibold transition-colors duration-300 xl:px-3.5",
                          light
                            ? active
                              ? "text-navy"
                              : "text-navy/60 hover:text-navy"
                            : active
                              ? "text-white"
                              : "text-white/65 hover:text-white",
                        )}
                      >
                        {item.label}
                      </Link>
                      {active && (
                        <motion.span
                          layoutId="nav-active"
                          className={cn(
                            "absolute inset-0 rounded-full",
                            light ? "bg-navy/[0.06]" : "bg-white/[0.09] ring-1 ring-white/10",
                          )}
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      )}
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex items-center gap-2">
              <Link
                href="/login"
                prefetch={false}
                aria-label="Área do cliente — entrar"
                title="Área do cliente"
                className={cn(
                  "hidden h-11 w-11 shrink-0 items-center justify-center gap-2 rounded-full font-display text-[14px] font-semibold transition-colors sm:inline-flex xl:w-auto xl:px-4",
                  light ? "bg-navy/[0.05] text-navy hover:bg-navy/[0.09]" : "bg-white/[0.08] text-white ring-1 ring-white/10 hover:bg-white/[0.14]",
                )}
              >
                <LogIn className="h-[18px] w-[18px] shrink-0" />
                <span className="hidden xl:inline">Área do cliente</span>
              </Link>
              <div className="hidden sm:block">
                <Button href={primaryCta.href} event="meeting_request_click" eventLabel="header" magnetic>
                  {primaryCta.label}
                </Button>
              </div>
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? "Fechar menu" : "Abrir menu"}
                className={cn(
                  "relative grid h-11 w-11 place-items-center rounded-full transition-colors lg:hidden",
                  light ? "bg-navy/[0.05] text-navy" : "bg-white/[0.08] text-white ring-1 ring-white/10",
                )}
              >
                <AnimatePresence initial={false} mode="wait">
                  {open ? (
                    <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                      <X className="h-5 w-5" />
                    </motion.span>
                  ) : (
                    <motion.span key="m" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
                      <Menu className="h-5 w-5" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-40 overflow-y-auto bg-ink lg:hidden"
            initial={{ clipPath: "circle(0% at calc(100% - 44px) 34px)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 44px) 34px)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 44px) 34px)" }}
            transition={{ duration: 0.65, ease }}
          >
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="aurora-blob aurora-a left-[-20%] top-[10%] h-[60vw] w-[60vw] bg-electric/30" />
              <div className="aurora-blob aurora-b bottom-[-10%] right-[-20%] h-[70vw] w-[70vw] bg-purple/25" />
              <div className="grid-overlay absolute inset-0" />
            </div>
            <div className="container-x relative flex min-h-full flex-col pb-10 pt-28">
              <nav aria-label="Navegação móvel">
                <motion.ul
                  initial="hidden"
                  animate="show"
                  variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.18 } } }}
                  className="space-y-1"
                >
                  {mainNav.map((item, i) => {
                    const active = isActive(pathname, item.href);
                    return (
                      <motion.li
                        key={item.href}
                        variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease } } }}
                      >
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className="group flex items-baseline gap-4 border-b border-white/[0.07] py-3.5"
                        >
                          <span className="w-6 font-display text-[12px] font-semibold text-white/30">0{i + 1}</span>
                          <span
                            className={cn(
                              "font-display text-[30px] font-bold tracking-tight transition-colors",
                              active ? "text-gradient-static" : "text-white group-hover:text-cyan",
                            )}
                          >
                            {item.label}
                          </span>
                        </Link>
                      </motion.li>
                    );
                  })}
                </motion.ul>
              </nav>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55, duration: 0.6, ease }}
                className="mt-10 space-y-6"
              >
                <Button href={primaryCta.href} size="lg" className="w-full" event="meeting_request_click" eventLabel="mobile_menu">
                  Agendar reunião estratégica
                </Button>
                <Link
                  href="/login"
                prefetch={false}
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full font-display text-[15px] font-semibold text-white ring-1 ring-white/15 transition-colors hover:bg-white/[0.06]"
                >
                  <LogIn className="h-4 w-4" /> Área do cliente
                </Link>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[14px] text-white/55">
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-cyan" /> {siteConfig.location.label}
                  </span>
                  {wa && (
                    <a href={wa} target="_blank" rel="noopener noreferrer" onClick={() => track("whatsapp_click", { label: "mobile_menu" })} className="inline-flex items-center gap-2 hover:text-white">
                      <WhatsappIcon className="h-4 w-4" /> {formatWhatsapp(siteConfig.contact.whatsapp)}
                    </a>
                  )}
                </div>
                {activeSocials.length > 0 && (
                  <div className="flex gap-3">
                    {activeSocials.map((s) => (
                      <a key={s.key} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.06] text-white/70 ring-1 ring-white/10 hover:text-white">
                        <SocialIcon name={s.key} className="h-[18px] w-[18px]" />
                      </a>
                    ))}
                  </div>
                )}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
