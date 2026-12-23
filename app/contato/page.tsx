import { PageHero } from "@/components/layout/PageHero";
import { ContactSection } from "@/components/sections/ContactSection";
import { FAQ } from "@/components/sections/FAQ";
import { JsonLd } from "@/components/ui/JsonLd";
import { faq } from "@/content/faq";
import { pageMetadata, breadcrumbJsonLd, faqJsonLd } from "@/lib/site-seo";

export const metadata = pageMetadata({
  title: "Contato e reunião estratégica",
  description:
    "Agende uma reunião estratégica com a Zenfy Soluções Digitais, em Cascavel (PR). Conte-nos sobre o seu negócio e descubra quais soluções fazem sentido para a sua empresa.",
  path: "/contato",
});

export default function ContatoPage() {
  return (
    <>
      <PageHero
        eyebrow="Contato e reunião estratégica"
        title="Vamos construir a próxima etapa do crescimento da sua empresa?"
        highlight={["crescimento"]}
        description="Conte-nos um pouco sobre o seu negócio. Vamos entender seus desafios e identificar como nossas soluções podem contribuir para seus objetivos."
        breadcrumb={[{ label: "Contato" }]}
      />
      <ContactSection heading={false} />
      <FAQ />
      <JsonLd data={[breadcrumbJsonLd([{ name: "Contato", path: "/contato" }]), faqJsonLd(faq)]} />
    </>
  );
}
