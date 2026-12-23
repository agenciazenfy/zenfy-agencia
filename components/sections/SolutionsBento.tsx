import Link from "next/link";
import { ArrowUpRight, Users, MapPin, Target } from "lucide-react";
import { services } from "@/content/services";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RevealGroup, RevealItem, Reveal } from "@/components/ui/Reveal";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { Icon } from "@/components/ui/icons";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

/** Layout do bento: 4 colunas × 4 linhas no desktop. */
const layout: Record<string, string> = {
  "gestao-de-trafego-pago": "lg:col-span-2 lg:row-span-2",
  "estrategia-de-marketing": "lg:col-span-2",
  "funil-de-vendas": "",
  "desenvolvimento-de-sites": "",
  "automacao-com-inteligencia-artificial": "lg:col-span-2",
  "landing-pages": "",
  "desenvolvimento-de-sistemas": "",
  "desenvolvimento-de-aplicativos": "",
  "crm-e-inteligencia-comercial": "",
  "identidade-visual-para-instagram": "",
  "producao-audiovisual": "",
};

function TrafficArt() {
  const chips = [
    { Icon: Users, label: "Público certo", pos: "left-[2%] top-[14%]", d: 0 },
    { Icon: MapPin, label: "Cascavel e região", pos: "right-[2%] top-[30%]", d: 1.2 },
    { Icon: Target, label: "Objetivo comercial", pos: "left-[10%] bottom-[8%]", d: 2.1 },
  ];
  return (
    <div className="pointer-events-none relative mt-8 hidden h-full min-h-[200px] flex-1 lg:block" aria-hidden="true">
      <div className="absolute inset-0 grid place-items-center">
        {[1, 0.74, 0.5, 0.27].map((s, i) => (
          <span
            key={i}
            className="absolute rounded-full border"
            style={{
              width: `${s * 230}px`,
              height: `${s * 230}px`,
              borderColor: `rgb(20 84 237 / ${0.1 + i * 0.07})`,
              background: i === 3 ? "radial-gradient(circle, rgb(20 84 237 / 0.35), rgb(112 40 238 / 0.15))" : undefined,
            }}
          />
        ))}
        <span className="absolute h-3.5 w-3.5 rounded-full bg-electric shadow-[0_0_0_7px_rgb(20_84_237/0.15)]" />
        <span className="absolute h-[230px] w-[230px] rounded-full border border-cyan/40" style={{ animation: "pulse-ring 3.2s ease-out infinite" }} />
      </div>
      {chips.map(({ Icon: I, label, pos, d }) => (
        <span
          key={label}
          className={cn("absolute flex items-center gap-2 rounded-full bg-white py-1.5 pl-1.5 pr-3.5 shadow-[0_12px_30px_-12px_rgb(20_84_237/0.45)] ring-1 ring-navy/[0.06]", pos)}
          style={{ animation: `float-y 6s ease-in-out ${d}s infinite` }}
        >
          <span className="grid h-7 w-7 place-items-center rounded-full bg-[linear-gradient(135deg,#16c8f4,#1454ed_55%,#7028ee)] text-white">
            <I className="h-3.5 w-3.5" />
          </span>
          <span className="font-display text-[12.5px] font-semibold text-navy/80">{label}</span>
        </span>
      ))}
    </div>
  );
}

function AiArt() {
  return (
    <div className="pointer-events-none mt-6 hidden items-center gap-2 lg:flex" aria-hidden="true">
      {["Mensagem", "IA analisa", "CRM", "Equipe"].map((s, i) => (
        <div key={s} className="flex items-center gap-2">
          <span
            className="rounded-lg border bg-white px-3 py-1.5 font-display text-[12px] font-semibold text-navy/70"
            style={{ animation: `demo-node 4s ease-in-out ${i * 1}s infinite`, borderColor: "rgb(16 20 47 / 0.08)" }}
          >
            {s}
          </span>
          {i < 3 && <span className="h-px w-6 bg-gradient-to-r from-cyan to-violet" />}
        </div>
      ))}
    </div>
  );
}

/** Ordem de exibição que preenche o bento sem lacunas. */
const order = [
  "gestao-de-trafego-pago",
  "estrategia-de-marketing",
  "funil-de-vendas",
  "desenvolvimento-de-sites",
  "automacao-com-inteligencia-artificial",
  "landing-pages",
  "desenvolvimento-de-sistemas",
  "desenvolvimento-de-aplicativos",
  "crm-e-inteligencia-comercial",
  "identidade-visual-para-instagram",
  "producao-audiovisual",
];
const ordered = order.map((slug) => services.find((s) => s.slug === slug)!).filter(Boolean);

export function SolutionsBento({ showHeading = true }: { showHeading?: boolean }) {
  return (
    <section id="solucoes" className="relative bg-white py-24 sm:py-32" aria-labelledby="solucoes-title">
      <div className="grid-overlay-light pointer-events-none absolute inset-x-0 top-0 h-[600px]" aria-hidden="true" />
      <div className="container-x relative">
        {showHeading && (
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              eyebrow="Nossas soluções"
              title="Soluções conectadas para impulsionar seu negócio."
              highlight={["conectadas"]}
              subtitle="Reunimos diferentes especialidades para construir estratégias completas de crescimento, selecionando as soluções certas para cada realidade empresarial."
            />
          </div>
        )}

        <RevealGroup className="mt-14 grid auto-rows-[minmax(220px,auto)] gap-4 sm:grid-cols-2 lg:grid-flow-dense lg:grid-cols-4" stagger={0.06}>
          {ordered.map((s) => {
            const big = s.slug === "gestao-de-trafego-pago";
            const wide = s.slug === "automacao-com-inteligencia-artificial" || s.slug === "estrategia-de-marketing";
            return (
              <RevealItem key={s.slug} kind="up" className={cn(layout[s.slug])}>
                <SpotlightCard
                  tilt={big ? 3 : 5}
                  className={cn(
                    "h-full rounded-[1.4rem] ring-1 transition-shadow duration-500 hover:shadow-[0_30px_60px_-30px_rgb(20_84_237/0.45)]",
                    big ? "bg-gradient-to-br from-ice via-white to-[#eef1ff] ring-electric/10" : "bg-ice/70 ring-navy/[0.06]",
                  )}
                >
                  <Link
                    href={`/solucoes/${s.slug}`}
                    className="relative z-[1] flex h-full flex-col rounded-[1.4rem] p-6 sm:p-7"
                    aria-label={`${s.title} — saiba mais`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <span
                        className={cn(
                          "grid place-items-center rounded-2xl text-white shadow-[0_10px_24px_-10px_rgb(20_84_237/0.7)] transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-[-6deg] group-hover:scale-105",
                          big ? "h-14 w-14" : "h-12 w-12",
                          "bg-[linear-gradient(135deg,#16c8f4,#1454ed_45%,#7028ee)]",
                        )}
                      >
                        <Icon name={s.icon} className={big ? "h-7 w-7" : "h-[22px] w-[22px]"} strokeWidth={1.8} />
                      </span>
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-navy/40 ring-1 ring-navy/[0.06] transition-all duration-300 group-hover:bg-navy group-hover:text-white">
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
                      </span>
                    </div>
                    <h3 className={cn("mt-6 font-bold text-navy", big ? "text-[26px] leading-tight" : "text-[19px]")}>{s.title}</h3>
                    <p className={cn("mt-2.5 leading-relaxed text-slate", big || wide ? "text-[15.5px]" : "text-[14.5px]")}>{s.summary}</p>
                    {big && <TrafficArt />}
                    {s.slug === "automacao-com-inteligencia-artificial" && <AiArt />}
                  </Link>
                </SpotlightCard>
              </RevealItem>
            );
          })}
        </RevealGroup>

        <Reveal kind="up" className="mt-14">
          <div className="relative overflow-hidden rounded-[1.75rem] bg-navy px-7 py-10 text-white sm:px-12 sm:py-12">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-electric/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-purple/25 blur-3xl" />
            <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <p className="max-w-2xl font-display text-[clamp(22px,2.6vw,30px)] font-bold leading-snug">
                Você não precisa contratar todas as soluções. <span className="text-gradient">Precisa das soluções certas</span> para o seu
                negócio.
              </p>
              <Button href="/contato" size="lg" variant="white" event="meeting_request_click" eventLabel="solutions_discover" className="shrink-0">
                Descobrir quais soluções minha empresa precisa
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
