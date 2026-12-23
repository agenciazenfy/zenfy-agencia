/**
 * Configuração central da Zenfy Soluções Digitais.
 * Todos os dados oficiais vêm de variáveis de ambiente (.env.local / Vercel).
 * Qualquer campo não configurado é ocultado automaticamente na interface.
 */

const clean = (value?: string) => {
  const v = value?.trim();
  return v ? v : undefined;
};

const digitsOnly = (value?: string) => {
  const v = value?.replace(/\D/g, "");
  return v ? v : undefined;
};

const vercelProductionUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/** Aceita "meusite.com", "https://meusite.com/" etc. Endereço inválido → undefined. */
export const normalizeSiteUrl = (value?: string) => {
  let v = clean(value);
  if (!v) return undefined;
  if (!/^https?:\/\//i.test(v)) v = `https://${v.replace(/^\/+/, "")}`;
  try {
    return new URL(v).origin;
  } catch {
    return undefined;
  }
};

export const siteConfig = {
  name: "Zenfy Soluções Digitais",
  shortName: "Zenfy",
  legalName: "Zenfy Soluções Digitais",
  /** Grupo ao qual a Zenfy pertence. */
  company: "Companhia A & P",
  tagline: "Estratégia personalizada. Crescimento inteligente.",
  centralMessage:
    "Cada empresa é única. Por isso, construímos a estratégia certa para cada negócio.",
  description:
    "A Zenfy Soluções Digitais, de Cascavel (PR), une marketing estratégico, tecnologia, desenvolvimento de sites e sistemas, inteligência artificial e automação em estratégias personalizadas para o crescimento da sua empresa.",
  /** Usado apenas no servidor (metadados, sitemap, dados estruturados). */
  url:
    normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL) ??
    (vercelProductionUrl ? `https://${vercelProductionUrl}` : "http://localhost:3000"),
  locale: "pt_BR",
  location: {
    city: "Cascavel",
    state: "Paraná",
    stateCode: "PR",
    country: "Brasil",
    countryCode: "BR",
    label: "Cascavel, Paraná",
    full: "Cascavel, Paraná, Brasil",
  },
  contact: {
    /** Somente números, com DDI e DDD. Ex.: 5545999999999 */
    whatsapp: digitsOnly(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER) ?? "554598122270",
    email: clean(process.env.NEXT_PUBLIC_CONTACT_EMAIL) ?? "agenciazenfy@gmail.com",
  },
  social: {
    instagram: clean(process.env.NEXT_PUBLIC_INSTAGRAM_URL),
    linkedin: clean(process.env.NEXT_PUBLIC_LINKEDIN_URL),
    facebook: clean(process.env.NEXT_PUBLIC_FACEBOOK_URL),
    youtube: clean(process.env.NEXT_PUBLIC_YOUTUBE_URL),
    tiktok: clean(process.env.NEXT_PUBLIC_TIKTOK_URL),
  },
  tracking: {
    gtmId: clean(process.env.NEXT_PUBLIC_GTM_ID),
    gaId: clean(process.env.NEXT_PUBLIC_GA_ID),
    metaPixelId: clean(process.env.NEXT_PUBLIC_META_PIXEL_ID),
    googleAdsId: clean(process.env.NEXT_PUBLIC_GOOGLE_ADS_ID),
    googleAdsLeadLabel: clean(process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL),
  },
  brand: {
    symbol: "/brand/symbol.png",
    symbolSize: { width: 584, height: 590 },
    wordmark: "/brand/wordmark.png",
    wordmarkLight: "/brand/wordmark-light.png",
    wordmarkSize: { width: 890, height: 332 },
  },
} as const;

export type SocialKey = keyof typeof siteConfig.social;

export const socialLabels: Record<SocialKey, string> = {
  instagram: "Instagram",
  linkedin: "LinkedIn",
  facebook: "Facebook",
  youtube: "YouTube",
  tiktok: "TikTok",
};

export const activeSocials = (Object.keys(siteConfig.social) as SocialKey[])
  .filter((k) => Boolean(siteConfig.social[k]))
  .map((k) => ({ key: k, label: socialLabels[k], href: siteConfig.social[k] as string }));

export const hasTracking = Boolean(
  siteConfig.tracking.gtmId ||
    siteConfig.tracking.gaId ||
    siteConfig.tracking.metaPixelId ||
    siteConfig.tracking.googleAdsId,
);

export function formatWhatsapp(digits?: string) {
  if (!digits) return undefined;
  const m = digits.match(/^(\d{2})(\d{2})(\d{4,5})(\d{4})$/);
  if (!m) return `+${digits}`;
  return `+${m[1]} (${m[2]}) ${m[3]}-${m[4]}`;
}

export function whatsappLink(message?: string) {
  const number = siteConfig.contact.whatsapp;
  if (!number) return undefined;
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${number}${text}`;
}
