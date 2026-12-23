import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { services } from "@/content/services";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = [
    { path: "", priority: 1 },
    { path: "/sobre", priority: 0.8 },
    { path: "/solucoes", priority: 0.9 },
    { path: "/metodologia", priority: 0.7 },
    { path: "/planos", priority: 0.8 },
    { path: "/portfolio", priority: 0.6 },
    { path: "/area-do-cliente", priority: 0.7 },
    { path: "/contato", priority: 0.9 },
    { path: "/politica-de-privacidade", priority: 0.2 },
  ];
  return [
    ...pages.map((p) => ({ url: `${siteConfig.url}${p.path}`, lastModified: now, changeFrequency: "monthly" as const, priority: p.priority })),
    ...services.map((s) => ({ url: `${siteConfig.url}/solucoes/${s.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
