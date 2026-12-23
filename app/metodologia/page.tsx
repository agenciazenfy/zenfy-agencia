import { PageHero } from "@/components/layout/PageHero";
import { Methodology } from "@/components/sections/Methodology";
import { Personalization } from "@/components/sections/Personalization";
import { CTABand } from "@/components/sections/CTABand";
import { JsonLd } from "@/components/ui/JsonLd";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/site-seo";

export const metadata = pageMetadata({
  title: "Metodologia de trabalho",
  description:
    "Reunião estratégica, diagnóstico, planejamento personalizado, proposta, implementação e acompanhamento: conheça a metodologia da Zenfy Soluções Digitais.",
  path: "/metodologia",
});

export default function MetodologiaPage() {
  return (
    <>
      <PageHero
        eyebrow="Metodologia"
        title="Nenhuma estratégia é definida antes de compreender a empresa."
        highlight={["compreender"]}
        description="Nosso trabalho segue um processo claro, que começa sempre por uma conversa com o empresário e evolui com acompanhamento constante dos indicadores."
        breadcrumb={[{ label: "Metodologia" }]}
      />
      <Methodology showCta={false} />
      <Personalization />
      <CTABand />
      <JsonLd data={breadcrumbJsonLd([{ name: "Metodologia", path: "/metodologia" }])} />
    </>
  );
}
