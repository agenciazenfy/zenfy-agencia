import { Check, X, Search, Compass, LineChart } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";

const steps = [
  {
    icon: Search,
    title: "Diagnóstico da sua empresa",
    text: "Entendemos o seu momento, os seus clientes, a sua concorrência e onde está o maior potencial de crescimento.",
  },
  {
    icon: Compass,
    title: "Estratégia sob medida",
    text: "Escolhemos só as soluções que fazem sentido para o seu objetivo. Nada de serviço desnecessário.",
  },
  {
    icon: LineChart,
    title: "Execução e acompanhamento",
    text: "Colocamos o plano em prática, acompanhamos os números e ajustamos conforme a sua empresa evolui.",
  },
];

const generic = ["O mesmo pacote para qualquer empresa", "Ações soltas, sem um plano por trás", "Relatórios sem contexto e sem próximos passos"];
const zenfy = ["Plano construído a partir do seu negócio", "Marketing, tecnologia e vendas trabalhando juntos", "Acompanhamento próximo e ajustes contínuos"];

/** Por que a Zenfy é diferente: personalização em 3 passos + contraste com o "pacote pronto". */
export function WhyPersonalized() {
  return (
    <section id="como-funciona" className="relative overflow-hidden bg-white py-24 sm:py-28">
      <div className="container-x grid gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <div>
          <SectionHeading
            eyebrow="Por que a Zenfy"
            title="Nada de pacote pronto. Tudo começa pela sua empresa."
            highlight={["sua", "empresa"]}
            subtitle="Soluções genéricas trazem resultados genéricos. Por isso, antes de propor qualquer ação, estudamos o seu negócio, o seu público e os seus objetivos. Só então desenhamos a estratégia."
          />

          <Reveal kind="up" delay={0.15} className="mt-10 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-ice p-5 ring-1 ring-navy/[0.05]">
              <p className="font-display text-[12px] font-semibold uppercase tracking-[0.16em] text-navy/40">Pacote pronto</p>
              <ul className="mt-3 space-y-2.5">
                {generic.map((g) => (
                  <li key={g} className="flex items-start gap-2.5 text-[14.5px] leading-snug text-slate">
                    <X className="mt-0.5 h-4 w-4 shrink-0 text-navy/30" strokeWidth={2.5} aria-hidden="true" />
                    {g}
                  </li>
                ))}
              </ul>
            </div>
            <div className="gradient-border rounded-2xl bg-white p-5 shadow-[0_24px_60px_-36px_rgb(20_84_237/0.55)]">
              <p className="font-display text-[12px] font-semibold uppercase tracking-[0.16em] text-electric">Com a Zenfy</p>
              <ul className="mt-3 space-y-2.5">
                {zenfy.map((z) => (
                  <li key={z} className="flex items-start gap-2.5 text-[14.5px] font-medium leading-snug text-navy">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-electric" strokeWidth={2.5} aria-hidden="true" />
                    {z}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        <div className="flex flex-col justify-center">
          <RevealGroup className="relative space-y-4" stagger={0.14}>
            <span className="absolute bottom-8 left-[31px] top-8 w-px bg-gradient-to-b from-cyan/0 via-electric/30 to-violet/0" aria-hidden="true" />
            {steps.map((s, i) => (
              <RevealItem key={s.title} kind="left">
                <div className="relative flex gap-5 rounded-2xl bg-white p-5 ring-1 ring-navy/[0.06] transition-shadow duration-500 hover:shadow-[0_24px_50px_-34px_rgb(16_20_47/0.4)] sm:p-6">
                  <span className="relative grid h-[52px] w-[52px] shrink-0 place-items-center rounded-2xl bg-[linear-gradient(135deg,#16c8f4,#1454ed_50%,#7028ee)] shadow-[0_14px_30px_-12px_rgb(20_84_237/0.9)]">
                    <s.icon className="h-6 w-6 text-white" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-[12px] font-semibold uppercase tracking-[0.16em] text-electric/80">Passo 0{i + 1}</p>
                    <h3 className="mt-1 text-[19px] font-bold text-navy">{s.title}</h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-slate">{s.text}</p>
                  </div>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
          <Reveal kind="up" delay={0.3} className="mt-8">
            <Button href="/contato" size="lg" magnetic event="meeting_request_click" eventLabel="why_personalized">
              Quero o diagnóstico da minha empresa
            </Button>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
