import Link from "next/link";
import { Check, ArrowUpRight, Info } from "lucide-react";
import { getService } from "@/content/services";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { Icon } from "@/components/ui/icons";

export function ServiceDetail({ slug }: { slug: string }) {
  const s = getService(slug)!;
  const related = s.related.map(getService).filter(Boolean) as NonNullable<ReturnType<typeof getService>>[];

  return (
    <>
      <section className="relative bg-ice py-24 sm:py-28">
        <div className="container-x">
          <SectionHeading eyebrow="Como pode ajudar" title="De que forma esta solução contribui para o seu negócio." highlight={["contribui"]} />
          <RevealGroup className="mt-12 grid gap-4 md:grid-cols-3" stagger={0.1}>
            {s.howItHelps.map((h, i) => (
              <RevealItem key={h.title} kind="up">
                <SpotlightCard className="h-full rounded-2xl bg-white p-7 ring-1 ring-navy/[0.06]">
                  <div className="relative z-[1]">
                    <span className="font-display text-[13px] font-bold text-electric">0{i + 1}</span>
                    <h3 className="mt-3 text-[20px] font-bold text-navy">{h.title}</h3>
                    <p className="mt-2.5 text-[15.5px] leading-relaxed text-slate">{h.text}</p>
                  </div>
                </SpotlightCard>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section className="relative bg-white py-24 sm:py-28">
        <div className="container-x grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading eyebrow="Possibilidades de atuação" title="O que o trabalho pode envolver." />
            <RevealGroup as="ul" className="mt-10 space-y-3" stagger={0.06}>
              {s.scope.map((item) => (
                <RevealItem as="li" key={item} kind="left">
                  <div className="flex items-center gap-4 rounded-2xl bg-ice px-5 py-4 ring-1 ring-navy/[0.05]">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#16c8f4,#1454ed_50%,#7028ee)] text-white">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                    <span className="text-[15.5px] font-medium text-navy">{item}</span>
                  </div>
                </RevealItem>
              ))}
            </RevealGroup>
            <Reveal kind="fade" className="mt-6 flex items-start gap-3 text-[14px] leading-relaxed text-slate">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-electric" />O escopo é definido após a reunião estratégica e o diagnóstico da sua
              empresa.
            </Reveal>
          </div>
          <div>
            <Reveal kind="right">
              <div className="relative overflow-hidden rounded-[1.75rem] bg-navy p-8 text-white sm:p-10">
                <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-electric/30 blur-3xl" />
                <span className="relative grid h-14 w-14 place-items-center rounded-2xl bg-[linear-gradient(135deg,#16c8f4,#1454ed_50%,#7028ee)]">
                  <Icon name={s.icon} className="h-7 w-7 text-white" />
                </span>
                <h2 className="relative mt-6 text-[26px] font-bold">Para quem faz sentido</h2>
                <ul className="relative mt-6 space-y-4">
                  {s.forWho.map((f) => (
                    <li key={f} className="flex gap-3 text-[16px] leading-relaxed text-white/75">
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="relative bg-ice py-24 sm:py-28">
        <div className="container-x">
          <SectionHeading eyebrow="Soluções relacionadas" title="Soluções que se conectam a esta." highlight={["conectam"]} />
          <RevealGroup className="mt-12 grid gap-4 md:grid-cols-3" stagger={0.1}>
            {related.map((r) => (
              <RevealItem key={r.slug} kind="up">
                <SpotlightCard className="h-full rounded-2xl bg-white ring-1 ring-navy/[0.06]">
                  <Link href={`/solucoes/${r.slug}`} className="relative z-[1] flex h-full flex-col p-7">
                    <div className="flex items-center justify-between">
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-ice text-electric ring-1 ring-navy/[0.06]">
                        <Icon name={r.icon} className="h-5 w-5" />
                      </span>
                      <ArrowUpRight className="h-5 w-5 text-navy/30 transition-all group-hover:rotate-45 group-hover:text-electric" />
                    </div>
                    <h3 className="mt-5 text-[19px] font-bold text-navy">{r.title}</h3>
                    <p className="mt-2 text-[14.5px] leading-relaxed text-slate">{r.summary}</p>
                  </Link>
                </SpotlightCard>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>
    </>
  );
}
