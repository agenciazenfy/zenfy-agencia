"use client";

/**
 * Camada de eventos de conversão.
 * Os eventos são enviados ao dataLayer (GTM), ao gtag (GA4 / Google Ads)
 * e ao Meta Pixel somente quando essas ferramentas estiverem carregadas
 * (IDs configurados + consentimento do visitante). Nenhum ID fictício é usado.
 */

export type ConversionEvent =
  | "cta_click"
  | "meeting_request_click"
  | "whatsapp_click"
  | "plan_interest"
  | "form_step_complete"
  | "form_submit"
  | "lead_submitted"
  | "vsl_play"
  | "vsl_progress"
  | "vsl_complete";

type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

const metaEventMap: Partial<Record<ConversionEvent, string>> = {
  lead_submitted: "Lead",
  whatsapp_click: "Contact",
  meeting_request_click: "Schedule",
};

export function track(event: ConversionEvent, params: Params = {}) {
  if (typeof window === "undefined") return;
  const payload = { ...params, page_path: window.location.pathname };

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...payload });

  window.gtag?.("event", event, payload);

  const adsId = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;
  const adsLabel = process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL;
  if (event === "lead_submitted" && adsId && adsLabel) {
    window.gtag?.("event", "conversion", { send_to: `${adsId}/${adsLabel}` });
  }

  const metaEvent = metaEventMap[event];
  if (metaEvent) window.fbq?.("track", metaEvent, payload);
  else window.fbq?.("trackCustom", event, payload);
}
