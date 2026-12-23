import { personalization } from "@/content/plans";
import { Aurora } from "@/components/effects/Aurora";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { Icon } from "@/components/ui/icons";
import { Button } from "@/components/ui/Button";

export function Personalization() {
  return (
    <section className="relative isolate overflow-hidden bg-navy py-24 text-white sm:py-32" aria-labelledby="personalizacao-title">
      <Aurora />
      <div className="grid-overlay absolute inset-0" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ice/[0.04] to-transparent" />
      <div className="container-x relative">
        <div className="grid gap-14 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
          <div>
            <SectionHeading tone="dark" eyebrow="Nosso diferencial" title={personalization.title} highlight={["conhecer", "empresa"]} />
            <div className="mt-8 space-y-5 text-[17px] leading-relaxed text-white/65">
              {personalization.paragraphs.map((p, i) => (
                <Reveal key={i} kind="up" delay={0.08 * i}>
                  <p className={i === personalization.paragraphs.length - 1 ? "font-display text-[19px] font-semibold text-white" : undefined}>{p}</p>
                </Reveal>
              ))}
            </div>
            <Reveal kind="up" delay={0.3} className="mt-10">
              <Button href="/contato" size="lg" magnetic event="meeting_request_click" eventLabel="personalization">
                {personalization.cta}
              </Button>
            </Reveal>
          </div>

          <RevealGroup className="relative flex flex-col justify-center gap-4" stagger={0.15} delay={0.2}>
            <span className="absolute bottom-10 left-[31px] top-10 w-px bg-gradient-to-b from-cyan/0 via-cyan/40 to-violet/0" aria-hidden="true" />
            {personalization.highlights.map((h, i) => (
              <RevealItem key={h.text} kind="left">
                <div className="gradient-border relative flex items-center gap-5 rounded-2xl bg-white/[0.04] p-5 backdrop-blur-sm sm:p-6">
                  <span className="relative grid h-[52px] w-[52px] shrink-0 place-items-center rounded-2xl bg-[linear-gradient(135deg,#16c8f4,#1454ed_50%,#7028ee)] shadow-[0_14px_30px_-12px_rgb(20_84_237/0.9)]">
                    <Icon name={h.icon} className="h-6 w-6 text-white" />
                  </span>
                  <div>
                    <p className="font-display text-[12px] font-semibold uppercase tracking-[0.16em] text-cyan/80">0{i + 1}</p>
                    <p className="mt-1 font-display text-[18px] font-bold leading-snug">{h.text}</p>
                  </div>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </div>
    </section>
  );
}
