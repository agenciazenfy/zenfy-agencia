import type { Metadata } from "next";
import { siteConfig, activeSocials } from "@/config/site";

type PageMetaInput = {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
};

export function pageMetadata({ title, description, path, absoluteTitle }: PageMetaInput): Metadata {
  const url = `${siteConfig.url}${path === "/" ? "" : path}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: siteConfig.locale,
      url,
      siteName: siteConfig.name,
      title: absoluteTitle ? title : `${title} | ${siteConfig.name}`,
      description,
      images: [{ url: "/og.png", width: 1200, height: 630, alt: siteConfig.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: absoluteTitle ? title : `${title} | ${siteConfig.name}`,
      description,
      images: ["/og.png"],
    },
  };
}

export function organizationJsonLd() {
  const { contact } = siteConfig;
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${siteConfig.url}/#organization`,
    name: siteConfig.name,
    alternateName: siteConfig.shortName,
    slogan: siteConfig.tagline,
    description: siteConfig.description,
    url: siteConfig.url,
    logo: `${siteConfig.url}${siteConfig.brand.symbol}`,
    image: `${siteConfig.url}/og.png`,
    address: {
      "@type": "PostalAddress",
      addressLocality: siteConfig.location.city,
      addressRegion: siteConfig.location.stateCode,
      addressCountry: siteConfig.location.countryCode,
    },
    areaServed: [
      { "@type": "City", name: "Cascavel" },
      { "@type": "State", name: "Paraná" },
      { "@type": "Country", name: "Brasil" },
    ],
    knowsAbout: [
      "Marketing estratégico",
      "Gestão de tráfego pago",
      "Desenvolvimento de sites",
      "Desenvolvimento de sistemas",
      "Desenvolvimento de aplicativos",
      "Inteligência artificial",
      "Automação de processos",
      "CRM e inteligência comercial",
    ],
    ...(contact.whatsapp ? { telephone: `+${contact.whatsapp}` } : {}),
    ...(contact.email ? { email: contact.email } : {}),
    ...(activeSocials.length ? { sameAs: activeSocials.map((s) => s.href) } : {}),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Início", path: "/" }, ...items].map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${siteConfig.url}${item.path === "/" ? "" : item.path}`,
    })),
  };
}

export function faqJsonLd(items: readonly { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };
}

export function serviceJsonLd(service: { title: string; summary: string; slug: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.summary,
    url: `${siteConfig.url}/solucoes/${service.slug}`,
    provider: { "@id": `${siteConfig.url}/#organization` },
    areaServed: { "@type": "City", name: "Cascavel" },
  };
}
