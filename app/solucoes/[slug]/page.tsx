import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { services, getService } from "@/content/services";
import { PageHero } from "@/components/layout/PageHero";
import { ServiceDetail } from "@/components/sections/ServiceDetail";
import { ServiceHeroVisual } from "@/components/sections/ServiceHeroVisual";
import { CTABand } from "@/components/sections/CTABand";
import { Button } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { pageMetadata, breadcrumbJsonLd, serviceJsonLd } from "@/lib/site-seo";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) return {};
  return pageMetadata({ title: `${s.title} em Cascavel (PR)`, description: s.seoDescription, path: `/solucoes/${s.slug}` });
}

export default async function ServicePage({ params }: Params) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  return (
    <>
      <PageHero
        eyebrow={service.title}
        title={service.headline}
        description={service.intro}
        breadcrumb={[{ label: "Soluções", href: "/solucoes" }, { label: service.title }]}
        visual={<ServiceHeroVisual icon={service.icon} label={service.title} />}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href="/contato" size="lg" magnetic event="meeting_request_click" eventLabel={`servico_${service.slug}`}>
            Agendar reunião estratégica
          </Button>
          <Button href="/solucoes" size="lg" variant="ghost-light" arrow={false}>
            Ver todas as soluções
          </Button>
        </div>
      </PageHero>
      <ServiceDetail slug={service.slug} />
      <CTABand
        title="Vamos entender se esta solução faz sentido para sua empresa?"
        text="Na reunião estratégica, avaliamos o momento do seu negócio e indicamos quais soluções realmente contribuem para seus objetivos."
      />
      <JsonLd
        data={[
          serviceJsonLd(service),
          breadcrumbJsonLd([
            { name: "Soluções", path: "/solucoes" },
            { name: service.title, path: `/solucoes/${service.slug}` },
          ]),
        ]}
      />
    </>
  );
}
