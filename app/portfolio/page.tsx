import { PageHero } from "@/components/layout/PageHero";
import { DemoShowcase } from "@/components/sections/DemoShowcase";
import { PortfolioSection } from "@/components/sections/PortfolioSection";
import { Testimonials } from "@/components/sections/Testimonials";
import { CTABand } from "@/components/sections/CTABand";
import { JsonLd } from "@/components/ui/JsonLd";
import { pageMetadata, breadcrumbJsonLd } from "@/lib/site-seo";
import { getPublishedProjects, getPublishedTestimonials } from "@/lib/portfolio";

/** Projetos e depoimentos vêm do painel admin; a página é atualizada a cada 5 minutos. */
export const revalidate = 300;

export const metadata = pageMetadata({
  title: "Portfólio de projetos",
  description: "Demonstrações e projetos de sites, landing pages, sistemas, vídeos e criativos desenvolvidos pela Zenfy Soluções Digitais.",
  path: "/portfolio",
});

export default async function PortfolioPage() {
  const [projects, testimonials] = await Promise.all([getPublishedProjects(), getPublishedTestimonials()]);
  return (
    <>
      <PageHero
        eyebrow="Portfólio"
        title="Projetos que unem estratégia e tecnologia."
        highlight={["estratégia", "tecnologia"]}
        description="Explore nossas demonstrações e os projetos publicados. Cada trabalho parte de um desafio real e de uma solução construída especificamente para ele."
        breadcrumb={[{ label: "Portfólio" }]}
      />
      <DemoShowcase />
      {projects.length > 0 && <PortfolioSection projects={projects} />}
      <Testimonials testimonials={testimonials} />
      <CTABand />
      <JsonLd data={breadcrumbJsonLd([{ name: "Portfólio", path: "/portfolio" }])} />
    </>
  );
}
