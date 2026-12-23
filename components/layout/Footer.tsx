import Link from "next/link";
import { MapPin, Mail, ArrowUpRight } from "lucide-react";
import { footerNav } from "@/content/navigation";
import { services } from "@/content/services";
import { siteConfig, activeSocials, whatsappLink, formatWhatsapp } from "@/config/site";
import { Logo } from "@/components/ui/Logo";
import { SocialIcon, WhatsappIcon } from "@/components/ui/SocialIcon";
import { TrackedLink } from "@/components/ui/TrackedLink";

export function Footer() {
  const year = new Date().getFullYear();
  const wa = whatsappLink("Olá! Vim pelo site da Zenfy e gostaria de conversar sobre minha empresa.");
  const { email } = siteConfig.contact;

  return (
    <footer className="relative overflow-hidden bg-ink text-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-electric/60 to-transparent" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[70rem] -translate-x-1/2 rounded-full bg-electric/10 blur-[100px]" />

      <div className="container-x relative grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-4">
          <Logo variant="light" />
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-white/55">
            Soluções digitais personalizadas para o crescimento empresarial. Marketing estratégico, tecnologia, inteligência artificial e
            inteligência comercial conectados aos objetivos de cada negócio.
          </p>
          <p className="mt-6 font-display text-[15px] font-semibold text-white/85">{siteConfig.tagline}</p>
        </div>

        <nav aria-label="Rodapé — navegação" className="md:col-span-2">
          <h2 className="font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-white/60">Navegação</h2>
          <ul className="mt-5 space-y-3 text-[14px]">
            {footerNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-white/65 transition-colors hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/login"
                prefetch={false}
                className="text-white/65 transition-colors hover:text-white"
              >
                Entrar na Área do cliente
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Rodapé — soluções" className="md:col-span-3">
          <h2 className="font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-white/60">Soluções digitais</h2>
          <ul className="mt-5 grid gap-3 text-[14px]">
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/solucoes/${s.slug}`} className="text-white/65 transition-colors hover:text-white">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3">
          <h2 className="font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-white/60">Contato</h2>
          <ul className="mt-5 space-y-4 text-[14px] text-white/70">
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cyan" aria-hidden="true" />
              <span>{siteConfig.location.full}</span>
            </li>
            {wa && (
              <li>
                <TrackedLink href={wa} external event="whatsapp_click" label="footer" className="flex items-center gap-3 hover:text-white">
                  <WhatsappIcon className="h-4 w-4 shrink-0 text-cyan" />
                  {formatWhatsapp(siteConfig.contact.whatsapp)}
                </TrackedLink>
              </li>
            )}
            {email && (
              <li>
                <a href={`mailto:${email}`} className="flex items-center gap-3 hover:text-white">
                  <Mail className="h-4 w-4 shrink-0 text-cyan" aria-hidden="true" />
                  {email}
                </a>
              </li>
            )}
            <li>
              <TrackedLink href="/contato" event="meeting_request_click" label="footer" className="group inline-flex items-center gap-1.5 font-display font-semibold text-white">
                Agendar reunião estratégica
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </TrackedLink>
            </li>
          </ul>
          {activeSocials.length > 0 && (
            <div className="mt-7 flex gap-2.5">
              {activeSocials.map((s) => (
                <a
                  key={s.key}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${s.label} da Zenfy`}
                  className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.05] text-white/65 ring-1 ring-white/10 transition hover:bg-white/10 hover:text-white"
                >
                  <SocialIcon name={s.key} className="h-[18px] w-[18px]" />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="container-x relative flex flex-col gap-4 border-t border-white/[0.07] py-7 text-[13px] text-white/55 sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {year} {siteConfig.name}. Todos os direitos reservados. Uma empresa da {siteConfig.company}.
        </p>
        <div className="flex items-center gap-6">
          <Link href="/politica-de-privacidade" className="hover:text-white">
            Política de privacidade
          </Link>
          <span>{siteConfig.location.label}</span>
        </div>
      </div>
    </footer>
  );
}
