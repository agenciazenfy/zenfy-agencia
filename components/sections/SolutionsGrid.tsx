import Link from "next/link";
import { ArrowUpRight, CalendarCheck } from "lucide-react";
import { services } from "@/content/services";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { Icon } from "@/components/ui/icons";

/** Visão compacta das soluções: cada empresa recebe só a combinação que faz sentido para ela. */
export function SolutionsGrid() {
  return (
    <section id="solucoes" className="relative overflow-hidden bg-ice py-24 sm:py-28">
      <div className="grid-overlay-light pointer-events-none absolute inset-x-0 top-0 h-[420px]" aria-hidden="true" />
      <div className="container-x relative">
        <SectionHeading
          align="center"
          eyebrow="Soluções"
          title="Combinamos as soluções certas para o seu objetivo."
          highlight={["soluções", "certas"]}
          subtitle="Você não precisa saber o que contratar. Na reunião estratégica, indicamos quais destas soluções fazem sentido para a sua empresa agora."
        />

        <RevealGroup className="mt-14 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" stagger={0.04}>
          {services.map((s) => (
            <RevealItem key={s.slug} kind="up" className="h-full">
              <Link
                href={`/solucoes/${s.slug}`}
                className="group relative flex h-full flex-col rounded-2xl bg-white p-4 ring-1 ring-navy/[0.06] transition duration-500 hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgb(20_84_237/0.45)] hover:ring-electric/20 sm:p-5"
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-electric/[0.08] text-electric transition-colors duration-500 group-hover:bg-[linear-gradient(135deg,#16c8f4,#1454ed_50%,#7028ee)] group-hover:text-white">
                  <Icon name={s.icon} className="h-5 w-5" />
                </span>
                <h3 className="mt-4 pr-5 text-[15.5px] font-bold leading-snug text-navy sm:text-[16.5px]">{s.shortTitle}</h3>
                <p className="mt-1.5 hidden text-[14px] leading-relaxed text-slate sm:line-clamp-2 sm:block">{s.headline}</p>
                <ArrowUpRight className="absolute right-4 top-4 h-4 w-4 text-navy/25 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-electric" />
              </Link>
            </RevealItem>
          ))}
          <RevealItem kind="up" className="h-full">
            <Link
              href="/contato"
              className="btn-gradient group flex h-full flex-col justify-between rounded-2xl p-4 text-white sm:p-5"
            >
              <CalendarCheck className="h-6 w-6" aria-hidden="true" />
              <span className="mt-4">
                <span className="block font-display text-[15.5px] font-bold leading-snug sm:text-[16.5px]">Não sabe por onde começar?</span>
                <span className="mt-1.5 block text-[14px] text-white/80">Agende a reunião e montamos o plano com você →</span>
              </span>
            </Link>
          </RevealItem>
        </RevealGroup>
      </div>
    </section>
  );
}
