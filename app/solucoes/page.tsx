import { PageHero } from "@/components/layout/PageHero";
import { SolutionsBento } from "@/components/sections/SolutionsBento";
import { Ecosystem } from "@/components/sections/Ecosystem";
import { CTABand } from "@/components/sections/CTABand";
import { Button } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/site-seo";

export const metadata = pageMetadata({
  title: "Soluções digitais para empresas",
  description:
    "Tráfego pago, estratégia de marketing, funil de vendas, sites, landing pages, sistemas, aplicativos, automação com IA, CRM, identidade visual e produção audiovisual em Cascavel (PR).",
  path: "/solucoes",
});

export default function SolucoesPage() {
  return (
    <>
      <PageHero
        eyebrow="Nossas soluções"
        title="Soluções conectadas para impulsionar seu negócio."
        highlight={["conectadas"]}
        description="Reunimos diferentes especialidades para construir estratégias completas de crescimento, selecionando as soluções certas para cada realidade empresarial."
        breadcrumb={[{ label: "Soluções" }]}
      >
        <Button href="/contato" size="lg" magnetic event="meeting_request_click" eventLabel="solucoes_hero">
          Descobrir quais soluções minha empresa precisa
        </Button>
      </PageHero>
      <SolutionsBento showHeading={false} />
      <Ecosystem />
      <CTABand />
      <JsonLd data={breadcrumbJsonLd([{ name: "Soluções", path: "/solucoes" }])} />
    </>
  );
}
