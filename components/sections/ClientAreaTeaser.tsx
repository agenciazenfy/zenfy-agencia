import { Check } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { ClientAreaMock } from "./ClientAreaMock";

const points = [
  "Dashboard de tráfego: investimento, leads, visualizações e custo por lead",
  "Filtros por período: hoje, ontem, 7, 30, 90 dias ou todo o histórico",
  "Relatórios da equipe explicando o que foi feito e o que mudou",
  "Seus sites em um só lugar e a IA que responde dúvidas sobre os seus resultados",
];

/** Chamada da Área do cliente na página inicial. */
export function ClientAreaTeaser() {
  return (
    <section id="area-do-cliente" className="relative isolate overflow-hidden bg-ink py-24 text-white sm:py-28">
      <div className="pointer-events-none absolute left-[-10%] top-[-20%] -z-10 h-[60%] w-[60%] rounded-full bg-electric/20 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-[-20%] right-[-10%] -z-10 h-[60%] w-[50%] rounded-full bg-purple/20 blur-[120px]" />
      <div className="grid-overlay pointer-events-none absolute inset-0 -z-10 opacity-50" />
      <div className="container-x grid items-center gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        <div>
          <SectionHeading
            tone="dark"
            eyebrow="Área do cliente"
            title="Depois da reunião, você acompanha tudo pelo seu painel."
            highlight={["seu", "painel"]}
            subtitle="Cada cliente da Zenfy recebe um acesso exclusivo para ver os resultados com clareza, sem planilhas e sem termos difíceis."
          />
          <Reveal kind="up" delay={0.1}>
            <ul className="mt-8 space-y-3">
              {points.map((p) => (
                <li key={p} className="flex items-start gap-3 text-[15.5px] leading-relaxed text-white/75">
                  <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-cyan/15 text-cyan">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal kind="up" delay={0.2} className="mt-9 flex flex-wrap gap-3">
            <Button href="/area-do-cliente/demo" size="lg" magnetic event="cta_click" eventLabel="client_area_demo">
              Ver demonstração do painel
            </Button>
            <Button href="/area-do-cliente" size="lg" variant="ghost-light" arrow={false} event="cta_click" eventLabel="client_area_more">
              Como funciona
            </Button>
          </Reveal>
        </div>
        <Reveal kind="scale" duration={1}>
          <ClientAreaMock />
        </Reveal>
      </div>
    </section>
  );
}
