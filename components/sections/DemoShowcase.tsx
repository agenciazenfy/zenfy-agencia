"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, MonitorSmartphone } from "lucide-react";
import { demos, type Demo } from "@/content/demos";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { WhatsappIcon } from "@/components/ui/SocialIcon";
import { ANDREY_CONTACT, whatsappHref } from "@/lib/contact";
import { track } from "@/lib/track";

/** Prévia ao vivo: só carrega em telas médias/grandes e quando o card chega perto da tela. */
function LivePreview({ demo }: { demo: Demo }) {
  const ref = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(min-width: 768px)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLoad(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="relative h-[230px] overflow-hidden bg-gradient-to-br from-navy via-deep to-ink">
      <div className="grid-overlay absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <MonitorSmartphone className="mx-auto h-7 w-7 text-cyan" aria-hidden="true" />
          <p className="mt-3 font-display text-[18px] font-bold text-white">{demo.title}</p>
          <p className="mt-1 text-[13px] text-white/50">{demo.tag}</p>
        </div>
      </div>
      {load && (
        <iframe
          src={demo.url}
          title={`Demonstração ${demo.title} — ${demo.tag}`}
          loading="lazy"
          tabIndex={-1}
          aria-hidden="true"
          sandbox="allow-scripts allow-same-origin"
          className="pointer-events-none absolute left-0 top-0 h-[900px] w-[1440px] origin-top-left scale-[.43] border-0 bg-white lg:scale-[.46]"
        />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/15 via-transparent to-transparent" />
    </div>
  );
}

export function DemoShowcase() {
  return (
    <section className="relative overflow-hidden bg-ice py-24 sm:py-32">
      <div className="grid-overlay-light absolute inset-0" aria-hidden="true" />
      <div className="container-x relative">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Demonstrações da Zenfy"
            title="Veja na prática alguns estilos que podemos construir."
            highlight={["na", "prática"]}
            subtitle="Modelos demonstrativos de sites e landing pages. Abra uma demonstração, navegue e use como referência para explicar o que você gostaria de ter na sua empresa."
          />
          <div className="max-w-xs rounded-2xl bg-white px-5 py-4 text-[14px] leading-relaxed text-slate ring-1 ring-navy/[0.06]">
            <strong className="font-display text-navy">Landing page ou site?</strong>
            <br />
            Se você ainda não sabe a diferença, a Zenfy orienta de acordo com o seu objetivo.
          </div>
        </div>

        <RevealGroup className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3" stagger={0.06}>
          {demos.map((demo, i) => {
            const message = `Olá ${ANDREY_CONTACT.name}! Vi no site da Zenfy a demonstração "${demo.title} - ${demo.tag}". Gostei desse estilo e quero entender como ficaria algo parecido para minha empresa.`;
            return (
              <RevealItem key={demo.url} className="h-full">
                <article className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] bg-white ring-1 ring-navy/[0.07] transition duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(16,20,47,0.35)]">
                  <div className="flex items-center gap-2 border-b border-navy/[0.06] bg-ice px-4 py-3">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ff6b6b]/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ffc24b]/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#3ddc97]/80" />
                    <span className="ml-2 truncate rounded-full bg-white px-3 py-1 font-display text-[11px] font-semibold text-navy/40 ring-1 ring-navy/[0.05]">
                      Demonstração · {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <LivePreview demo={demo} />
                  <div className="flex flex-1 flex-col p-6">
                    <p className="font-display text-[12px] font-semibold uppercase tracking-[0.16em] text-electric">{demo.tag}</p>
                    <h3 className="mt-1.5 text-[21px] font-bold text-navy">{demo.title}</h3>
                    <p className="mt-2 flex-1 text-[15px] leading-relaxed text-slate">{demo.text}</p>
                    <div className="mt-6 grid gap-2 sm:grid-cols-2">
                      <a
                        href={demo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full font-display text-[14px] font-semibold text-navy ring-1 ring-navy/10 transition-colors hover:bg-ice"
                      >
                        Ver demonstração <ArrowUpRight className="h-4 w-4" />
                      </a>
                      <a
                        href={whatsappHref(message, ANDREY_CONTACT)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => track("whatsapp_click", { label: `demo_${i + 1}` })}
                        className="btn-gradient inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full font-display text-[14px] font-semibold text-white"
                      >
                        <WhatsappIcon className="h-4 w-4" /> Quero algo assim
                      </a>
                    </div>
                  </div>
                </article>
              </RevealItem>
            );
          })}
        </RevealGroup>
      </div>
    </section>
  );
}
