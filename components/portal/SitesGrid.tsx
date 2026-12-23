"use client";

import { useEffect, useRef, useState } from "react";
import { Globe, ExternalLink, Copy, Check, Hammer, PlusCircle } from "lucide-react";
import type { PortalSite } from "@/lib/portal/types";
import { Card, EmptyState, PButton } from "./ui";
import { cn } from "@/lib/utils";

const STATUS: Record<string, { label: string; cls: string }> = {
  ativo: { label: "No ar", cls: "bg-emerald-400/10 text-emerald-300 ring-emerald-400/25" },
  desenvolvimento: { label: "Em desenvolvimento", cls: "bg-amber-400/10 text-amber-200 ring-amber-400/25" },
  planejamento: { label: "Em planejamento", cls: "bg-sky-400/10 text-sky-200 ring-sky-400/25" },
  pausado: { label: "Pausado", cls: "bg-white/[0.06] text-white/60 ring-white/15" },
};

/** Prévia ao vivo do site: só carrega em telas médias/grandes e quando o card aparece. */
function Preview({ site }: { site: PortalSite }) {
  const ref = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !site.url || !window.matchMedia("(min-width: 768px)").matches) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setLoad(true);
        io.disconnect();
      }
    }, { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, [site.url]);

  return (
    <div ref={ref} className="relative h-48 overflow-hidden bg-[linear-gradient(135deg,#10142f,#0b0f26_60%,#1b1150)] sm:h-56">
      <div className="grid-overlay absolute inset-0 opacity-50" aria-hidden="true" />
      <div className="absolute inset-0 grid place-items-center text-center">
        {site.status === "ativo" ? <Globe className="h-8 w-8 text-cyan/70" aria-hidden="true" /> : <Hammer className="h-8 w-8 text-amber-200/70" aria-hidden="true" />}
      </div>
      {load && site.url && (
        <iframe
          src={site.url}
          title={`Prévia de ${site.name}`}
          loading="lazy"
          tabIndex={-1}
          aria-hidden="true"
          sandbox="allow-scripts allow-same-origin"
          className="pointer-events-none absolute left-0 top-0 h-[900px] w-[1440px] origin-top-left scale-[0.3] border-0 bg-white lg:scale-[0.27] xl:scale-[0.29]"
        />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070a1c]/70 via-transparent to-transparent" />
    </div>
  );
}

export function SitesGrid({ sites, whatsappHref }: { sites: PortalSite[]; whatsappHref: string }) {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (s: PortalSite) => {
    if (!s.url) return;
    try {
      await navigator.clipboard.writeText(s.url);
      setCopied(s.id);
      setTimeout(() => setCopied(null), 1800);
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div className="portal-in">
        <h1 className="font-display text-[26px] font-extrabold tracking-[-0.02em] sm:text-[32px]">Meus sites</h1>
        <p className="mt-1 max-w-2xl text-[14.5px] text-white/60">Os sites e landing pages que a Zenfy criou para a sua empresa. Abra, copie o link e compartilhe com seus clientes.</p>
      </div>

      {!sites.length ? (
        <EmptyState icon={<Globe className="h-6 w-6" />} title="Nenhum site por aqui ainda" text="Quando a Zenfy publicar um site ou landing page para a sua empresa, ele aparece aqui com o link para abrir e compartilhar.">
          <PButton href={whatsappHref} external variant="whatsapp">Quero um site</PButton>
        </EmptyState>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {sites.map((s, i) => {
            const st = STATUS[s.status] ?? STATUS.pausado;
            return (
              <Card as="li" key={s.id} className="portal-in flex flex-col overflow-hidden" style={{ "--i": i } as React.CSSProperties}>
                <div className="flex items-center gap-1.5 border-b border-white/[0.06] bg-white/[0.03] px-4 py-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff6b6b]/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ffc24b]/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#3ddc97]/80" />
                  <span className="ml-2 truncate rounded-md bg-white/[0.05] px-2 py-0.5 text-[11.5px] text-white/50">{s.domain || s.url || "em breve"}</span>
                </div>
                <Preview site={s} />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-display text-[17px] font-bold">{s.name}</h2>
                    <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[11.5px] font-semibold ring-1", st.cls)}>{st.label}</span>
                  </div>
                  {s.notes && <p className="mt-1.5 text-[14px] leading-relaxed text-white/60">{s.notes}</p>}
                  {s.platform && <p className="mt-2 text-[12.5px] text-white/40">Plataforma: {s.platform}</p>}
                  <div className="mt-5 flex gap-2 pt-1">
                    {s.url ? (
                      <>
                        <PButton href={s.url} external className="flex-1">
                          Abrir site <ExternalLink className="h-4 w-4" />
                        </PButton>
                        <PButton variant="soft" onClick={() => copy(s)} ariaLabel={`Copiar link de ${s.name}`}>
                          {copied === s.id ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
                          <span className="hidden sm:inline">{copied === s.id ? "Copiado!" : "Copiar"}</span>
                        </PButton>
                      </>
                    ) : (
                      <p className="text-[13.5px] text-white/50">O link aparece aqui assim que o site for publicado.</p>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
          <li>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              data-ripple
              className="relative flex h-full min-h-[220px] flex-col items-center justify-center gap-3 overflow-hidden rounded-[20px] border-2 border-dashed border-white/10 p-6 text-center text-white/60 transition hover:border-cyan/40 hover:text-white"
            >
              <PlusCircle className="h-8 w-8 text-cyan" aria-hidden="true" />
              <span className="font-display text-[16px] font-bold text-white">Precisa de uma alteração ou de um novo site?</span>
              <span className="text-[13.5px]">Fale com a equipe pelo WhatsApp</span>
            </a>
          </li>
        </ul>
      )}
      <span className="sr-only" aria-live="polite">{copied ? "Link copiado" : ""}</span>
    </div>
  );
}
