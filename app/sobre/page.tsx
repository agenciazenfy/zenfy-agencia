import { PageHero } from "@/components/layout/PageHero";
import { AboutSection } from "@/components/sections/AboutSection";
import { PurposeSection } from "@/components/sections/PurposeSection";
import { Differentials } from "@/components/sections/Differentials";
import { CTABand } from "@/components/sections/CTABand";
import { Button } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/site-seo";

export const metadata = pageMetadata({
  title: "Sobre a Zenfy",
  description:
    "Conheça a Zenfy Soluções Digitais, de Cascavel (PR): uma parceira estratégica que une marketing, tecnologia e inteligência comercial em soluções personalizadas para cada empresa.",
  path: "/sobre",
});

export default function SobrePage() {
  return (
    <>
      <PageHero
        eyebrow="Sobre nós"
        title="Uma parceira estratégica para o crescimento da sua empresa."
        highlight={["parceira", "estratégica"]}
        description="A Zenfy é uma empresa de soluções digitais especializada em crescimento empresarial, unindo marketing estratégico, tecnologia, desenvolvimento de software, inteligência artificial, automação e inteligência comercial."
        breadcrumb={[{ label: "Sobre nós" }]}
      >
        <Button href="/contato" size="lg" magnetic event="meeting_request_click" eventLabel="sobre_hero">
          Agendar reunião estratégica
        </Button>
      </PageHero>
      <AboutSection showCta={false} />
      <PurposeSection />
      <Differentials />
      <CTABand />
      <JsonLd data={breadcrumbJsonLd([{ name: "Sobre nós", path: "/sobre" }])} />
    </>
  );
}
