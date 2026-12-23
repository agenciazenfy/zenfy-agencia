import { Hero } from "@/components/sections/Hero";
import { WhyPersonalized } from "@/components/sections/WhyPersonalized";
import { SolutionsGrid } from "@/components/sections/SolutionsGrid";
import { ClientAreaTeaser } from "@/components/sections/ClientAreaTeaser";
import { Plans } from "@/components/sections/Plans";
import { PortfolioSection } from "@/components/sections/PortfolioSection";
import { Testimonials } from "@/components/sections/Testimonials";
import { FAQ } from "@/components/sections/FAQ";
import { ContactSection } from "@/components/sections/ContactSection";
import { JsonLd } from "@/components/ui/JsonLd";
import { homeFaq } from "@/content/faq";
import { faqJsonLd } from "@/lib/site-seo";
import { getFeaturedProjects, getPublishedTestimonials } from "@/lib/portfolio";

/** Projetos em destaque e depoimentos vêm do painel admin; a página é atualizada a cada 5 minutos. */
export const revalidate = 300;

/**
 * Página inicial enxuta, pensada para conversão:
 * VSL (topo) → por que é personalizado → soluções → planos → prova (se houver) → dúvidas → reunião.
 */
export default async function HomePage() {
  const [featured, testimonials] = await Promise.all([getFeaturedProjects(), getPublishedTestimonials()]);
  return (
    <>
      <Hero />
      <WhyPersonalized />
      <ClientAreaTeaser />
      <SolutionsGrid />
      <Plans compact />
      <PortfolioSection projects={featured} compact />
      <Testimonials testimonials={testimonials.slice(0, 3)} />
      <FAQ items={homeFaq} />
      <ContactSection />
      <JsonLd data={faqJsonLd(homeFaq)} />
    </>
  );
}
