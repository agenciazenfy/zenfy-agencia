"use client";

import { Check } from "lucide-react";
import { about } from "@/content/about";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { Icon } from "@/components/ui/icons";
import { Button } from "@/components/ui/Button";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { useInViewPause } from "@/hooks/useInViewPause";
import { cn } from "@/lib/utils";

/** Ilustração da reunião estratégica: agenda que se completa progressivamente. */
function MeetingVisual() {
  const { ref, inView } = useInViewPause<HTMLDivElement>();
  const agenda = ["Entender o negócio", "Mapear desafios", "Identificar oportunidades", "Desenhar a estratégia"];
  return (
    <div ref={ref} className={cn("relative", !inView && "is-paused")} aria-hidden="true">
      <div className="absolute -inset-6 rounded-[2rem] bg-[radial-gradient(60%_60%_at_60%_40%,rgb(20_84_237/0.12),transparent)]" />
      <div className="grid-overlay-light absolute -inset-10" />
      <div className="relative overflow-hidden rounded-[1.75rem] bg-navy p-6 text-white shadow-[0_40px_80px_-40px_rgb(16_20_47/0.6)] sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-electric/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-10 h-64 w-64 rounded-full bg-purple/25 blur-3xl" />
        <div className="relative flex items-center justify-between">
          <div>
            <p className="font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan">Primeiro passo</p>
            <p className="mt-1.5 font-display text-xl font-bold">Reunião estratégica</p>
          </div>
          <div className="flex -space-x-2">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-cyan to-electric font-display text-[13px] font-bold ring-2 ring-navy">Z</span>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-white/10 font-display text-[11px] font-semibold ring-2 ring-navy backdrop-blur">
              Você
            </span>
          </div>
        </div>
        <ul className="relative mt-7 space-y-3">
          {agenda.map((a, i) => (
            <li
              key={a}
              className="flex items-center gap-3 rounded-xl bg-white/[0.05] px-4 py-3 ring-1 ring-white/[0.06]"
              style={{ animation: `demo-fade-seq 9s ease ${i * 0.6}s infinite both` }}
            >
              <span className="grid h-6 w-6 place-items-center rounded-full bg-gradient-to-br from-cyan to-purple">
                <Check className="h-3.5 w-3.5" strokeWidth={3} />
              </span>
              <span className="text-[14px] text-white/85">{a}</span>
            </li>
          ))}
        </ul>
        <div className="relative mt-7 flex items-center gap-3 rounded-xl border border-dashed border-white/15 px-4 py-3">
          <span className="h-2 w-2 rounded-full bg-cyan" style={{ animation: "demo-pulse-dot 1.6s ease-in-out infinite" }} />
          <span className="text-[13px] text-white/60">Estratégia personalizada em construção</span>
        </div>
      </div>
    </div>
  );
}

export function AboutSection({ showCta = true }: { showCta?: boolean }) {
  return (
    <section id="sobre" className="relative overflow-hidden bg-ice py-24 sm:py-32" aria-labelledby="sobre-title">
      <div className="container-x">
        <div className="grid items-center gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          <div>
            <SectionHeading eyebrow="Sobre a Zenfy" title={about.title} highlight={["única", "estratégia"]} />
            <div className="mt-7 space-y-5 text-[17px] leading-relaxed text-slate">
              {about.paragraphs.map((p, i) => (
                <Reveal key={i} kind="up" delay={0.1 + i * 0.08}>
                  <p>{p}</p>
                </Reveal>
              ))}
            </div>
            {showCta && (
              <Reveal kind="up" delay={0.3} className="mt-9">
                <Button href="/sobre" variant="ghost-dark" event="cta_click" eventLabel="about_more">
                  Conhecer a Zenfy
                </Button>
              </Reveal>
            )}
          </div>
          <Reveal kind="right" duration={1}>
            <MeetingVisual />
          </Reveal>
        </div>

        <RevealGroup className="mt-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" stagger={0.09}>
          {about.pillars.map((p) => (
            <RevealItem key={p.title} kind="up">
              <SpotlightCard className="h-full rounded-2xl bg-white p-6 ring-1 ring-navy/[0.06] transition-shadow duration-500 hover:shadow-[0_24px_50px_-28px_rgb(20_84_237/0.45)]">
                <div className="relative z-[1]">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-electric/10 to-violet/10 text-electric ring-1 ring-electric/10 transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-[-4deg]">
                    <Icon name={p.icon} className="h-[22px] w-[22px]" />
                  </span>
                  <h3 className="mt-5 text-[18px] font-bold text-navy">{p.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-slate">{p.text}</p>
                </div>
              </SpotlightCard>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
