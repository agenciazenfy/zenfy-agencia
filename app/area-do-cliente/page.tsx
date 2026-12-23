import { LayoutDashboard, CalendarRange, FileText, Globe, Sparkles, Smartphone, MessageCircle, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { ClientAreaMock } from "@/components/sections/ClientAreaMock";
import { CTABand } from "@/components/sections/CTABand";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/site-seo";

export const metadata = pageMetadata({
  title: "Área do cliente",
  description:
    "O painel da Zenfy para acompanhar seus resultados: dashboard de tráfego com filtros por período, relatórios da equipe, seus sites e uma IA que responde dúvidas sobre o seu negócio.",
  path: "/area-do-cliente",
});

const features = [
  { icon: LayoutDashboard, title: "Dashboard de tráfego", text: "Investimento, leads, visualizações, cliques, custo por lead e o funil completo, com gráficos fáceis de ler." },
  { icon: CalendarRange, title: "Filtros por período", text: "Veja hoje, ontem, os últimos 7, 30 ou 90 dias, ou todo o histórico, com comparação automática com o período anterior." },
  { icon: FileText, title: "Relatórios da equipe", text: "A Zenfy publica o que foi feito, o que mudou nos resultados e os próximos passos, em linguagem simples." },
  { icon: Globe, title: "Seus sites", text: "Os sites e landing pages criados pela Zenfy em um só lugar, com link para abrir e compartilhar." },
  { icon: Sparkles, title: "Pergunte para a IA", text: "Tire dúvidas como \"qual é o meu custo por lead?\" e receba a resposta com os seus próprios números." },
  { icon: MessageCircle, title: "Suporte no WhatsApp", text: "Um botão sempre visível para falar com a equipe, em qualquer tela do painel." },
  { icon: Smartphone, title: "Funciona no celular", text: "Feito para ser simples no celular, no tablet e no computador." },
  { icon: ShieldCheck, title: "Acesso seguro", text: "Cada empresa vê somente os próprios dados, com login e senha individuais." },
];

const steps = [
  { n: "01", title: "Reunião estratégica", text: "Entendemos o seu negócio e montamos o plano sob medida." },
  { n: "02", title: "Seu acesso é liberado", text: "Você cria a sua conta em poucos minutos e a equipe conecta as suas campanhas." },
  { n: "03", title: "Acompanhe tudo", text: "Resultados, relatórios e sites atualizados no seu painel, de onde estiver." },
];

export default function ClientAreaPage() {
  return (
    <>
      <PageHero
        eyebrow="Área do cliente"
        title="Seus resultados, claros e na palma da mão."
        highlight={["claros"]}
        description="Depois da reunião estratégica, cada cliente da Zenfy ganha um painel exclusivo para acompanhar o tráfego, ler os relatórios da equipe, acessar seus sites e tirar dúvidas com a IA."
        breadcrumb={[{ label: "Área do cliente" }]}
      >
        <div className="flex flex-wrap gap-3">
          <Button href="/area-do-cliente/demo" size="lg" magnetic event="cta_click" eventLabel="client_area_hero_demo">
            Ver demonstração
          </Button>
          <Button href="/login" size="lg" variant="ghost-light" arrow={false} event="cta_click" eventLabel="client_area_login">
            Já sou cliente: entrar
          </Button>
        </div>
      </PageHero>

      <section className="relative overflow-hidden bg-ink pb-24 text-white sm:pb-28">
        <div className="container-x grid items-center gap-14 lg:grid-cols-[1.05fr_1fr]">
          <Reveal kind="scale" duration={1}>
            <ClientAreaMock />
          </Reveal>
          <div>
            <SectionHeading
              tone="dark"
              eyebrow="Simples de usar"
              title="Tudo o que importa em uma tela."
              highlight={["uma", "tela"]}
              subtitle="Sem planilhas e sem termos difíceis. Os números mais importantes aparecem primeiro, com explicações curtas em cada indicador."
            />
            <Reveal kind="up" delay={0.15} className="mt-8">
              <Button href="/area-do-cliente/demo" variant="ghost-light" event="cta_click" eventLabel="client_area_demo_2">
                Explorar a demonstração
              </Button>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="relative bg-white py-24 sm:py-28">
        <div className="container-x">
          <SectionHeading align="center" eyebrow="Recursos" title="Um painel completo para acompanhar o crescimento." highlight={["crescimento"]} />
          <RevealGroup className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" stagger={0.05}>
            {features.map((f) => (
              <RevealItem key={f.title} className="h-full">
                <div className="h-full rounded-2xl bg-ice p-6 ring-1 ring-navy/[0.06] transition duration-500 hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgb(20_84_237/0.45)]">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-[linear-gradient(135deg,#16c8f4,#1454ed_50%,#7028ee)] text-white shadow-[0_12px_26px_-12px_rgb(20_84_237/0.9)]">
                    <f.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-[17px] font-bold text-navy">{f.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-slate">{f.text}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section className="relative bg-ice py-24 sm:py-28">
        <div className="container-x">
          <SectionHeading align="center" eyebrow="Como funciona" title="Da reunião ao seu painel em três passos." highlight={["três", "passos"]} />
          <RevealGroup className="mt-14 grid gap-4 md:grid-cols-3" stagger={0.1}>
            {steps.map((s) => (
              <RevealItem key={s.n} className="h-full">
                <div className="h-full rounded-2xl bg-white p-7 ring-1 ring-navy/[0.06]">
                  <p className="font-display text-[34px] font-extrabold text-gradient">{s.n}</p>
                  <h3 className="mt-2 text-[19px] font-bold text-navy">{s.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-slate">{s.text}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
          <Reveal kind="up" className="mt-10 text-center text-[14.5px] text-slate">
            Já é cliente e ainda não tem acesso?{" "}
            <a href="/cadastro" className="font-semibold text-electric">Crie sua conta</a> ou <a href="/login" className="font-semibold text-electric">entre aqui</a>.
          </Reveal>
        </div>
      </section>

      <CTABand />
      <JsonLd data={breadcrumbJsonLd([{ name: "Área do cliente", path: "/area-do-cliente" }])} />
    </>
  );
}
