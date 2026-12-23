"use client";

import Script from "next/script";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { siteConfig, hasTracking } from "@/config/site";

type Consent = "granted" | "denied" | null;
const KEY = "zenfy-consent";

/**
 * Carrega GTM, GA4, Google Ads e Meta Pixel somente quando:
 * 1) o respectivo ID estiver configurado nas variáveis de ambiente; e
 * 2) o visitante consentir com cookies de medição (LGPD).
 */
export function Tracking() {
  const [consent, setConsent] = useState<Consent>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      setConsent((localStorage.getItem(KEY) as Consent) ?? null);
    } catch {}
    setLoaded(true);
  }, []);

  if (!hasTracking) return null;

  const decide = (value: Exclude<Consent, null>) => {
    try {
      localStorage.setItem(KEY, value);
    } catch {}
    setConsent(value);
  };

  const { gtmId, gaId, metaPixelId, googleAdsId } = siteConfig.tracking;
  const gtagId = gaId ?? googleAdsId;

  return (
    <>
      {consent === "granted" && (
        <>
          {gtmId && (
            <Script id="gtm" strategy="afterInteractive">
              {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}
            </Script>
          )}
          {gtagId && (
            <>
              <Script src={`https://www.googletagmanager.com/gtag/js?id=${gtagId}`} strategy="afterInteractive" />
              <Script id="gtag" strategy="afterInteractive">
                {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());${gaId ? `gtag('config','${gaId}');` : ""}${googleAdsId ? `gtag('config','${googleAdsId}');` : ""}`}
              </Script>
            </>
          )}
          {metaPixelId && (
            <Script id="meta-pixel" strategy="afterInteractive">
              {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixelId}');fbq('track','PageView');`}
            </Script>
          )}
        </>
      )}

      <AnimatePresence>
        {loaded && consent === null && (
          <motion.div
            role="region"
            aria-label="Preferências de cookies"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ delay: 2.5, duration: 0.5 }}
            className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-xl rounded-2xl bg-white p-5 text-[14px] text-navy shadow-[0_20px_60px_-20px_rgb(16_20_47/0.45)] ring-1 ring-navy/10 sm:bottom-5"
          >
            <p className="leading-relaxed text-slate">
              Utilizamos cookies de medição para entender como o site é utilizado e melhorar sua experiência. Você pode aceitar ou recusar.
              Saiba mais na nossa{" "}
              <Link href="/politica-de-privacidade" className="font-semibold text-electric underline-offset-2 hover:underline">
                Política de privacidade
              </Link>
              .
            </p>
            <div className="mt-4 flex gap-2">
              <button onClick={() => decide("granted")} className="btn-gradient h-10 rounded-full px-5 font-display text-[13px] font-semibold text-white">
                Aceitar
              </button>
              <button onClick={() => decide("denied")} className="h-10 rounded-full px-5 font-display text-[13px] font-semibold text-navy ring-1 ring-navy/15 hover:bg-navy/[0.03]">
                Recusar
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
