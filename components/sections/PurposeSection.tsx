import { ArrowUpRight } from "lucide-react";
import { about } from "@/content/about";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";

export function PurposeSection() {
  return (
    <section className="relative bg-white py-24 sm:py-32" aria-labelledby="proposito-title">
      <div className="container-x grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <SectionHeading
          eyebrow="Nosso propósito"
          title="Ajudar empresas a crescer com mais inteligência."
          highlight={["inteligência"]}
          subtitle="Nosso principal diferencial é a personalização. Cada negócio possui uma realidade, desafios, objetivos, público-alvo e momento de crescimento diferentes."
        />
        <RevealGroup as="ul" className="grid gap-3 sm:grid-cols-2" stagger={0.05}>
          {about.purpose.map((p) => (
            <RevealItem as="li" key={p} kind="up">
              <div className="group flex h-full items-center justify-between gap-4 rounded-2xl bg-ice px-5 py-4 ring-1 ring-navy/[0.05] transition-all duration-300 hover:bg-white hover:shadow-[0_16px_40px_-24px_rgb(20_84_237/0.5)] hover:ring-electric/20">
                <span className="font-display text-[15.5px] font-semibold text-navy">{p}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-navy/30 transition-all group-hover:rotate-45 group-hover:text-electric" />
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
