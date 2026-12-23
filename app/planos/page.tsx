import { PageHero } from "@/components/layout/PageHero";
import { Plans } from "@/components/sections/Plans";
import { FAQ } from "@/components/sections/FAQ";
import { CTABand } from "@/components/sections/CTABand";
import { JsonLd } from "@/components/ui/JsonLd";
import { faq } from "@/content/faq";
import { pageMetadata, breadcrumbJsonLd, faqJsonLd } from "@/lib/site-seo";

export const metadata = pageMetadata({
  title: "Planos Essencial, Premium e Fatura Ouro",
  description:
    "Conheça os níveis de atuação da Zenfy: Essencial, Premium e Fatura Ouro. Cada proposta é personalizada após uma reunião estratégica com o empresário.",
  path: "/planos",
});

const planFaq = faq.slice(0, 4);

export default function PlanosPage() {
  return (
    <>
      <PageHero
        eyebrow="Planos"
        title="Níveis de atuação para cada momento da sua empresa."
        highlight={["momento"]}
        description="Os planos representam diferentes níveis de atuação e capacidade de atendimento. A recomendação do plano e dos serviços mais adequados acontece após a reunião estratégica."
        breadcrumb={[{ label: "Planos" }]}
      />
      <Plans />
      <FAQ items={planFaq} />
      <CTABand />
      <JsonLd data={[breadcrumbJsonLd([{ name: "Planos", path: "/planos" }]), faqJsonLd(planFaq)]} />
    </>
  );
}
