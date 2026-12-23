import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { siteConfig } from "@/config/site";
import { organizationJsonLd } from "@/lib/site-seo";
import { APP_ROUTE_PREFIXES } from "@/lib/routes";
import { IntroProvider } from "@/components/layout/IntroProvider";
import { Preloader } from "@/components/layout/Preloader";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { WhatsappFloat } from "@/components/layout/WhatsappFloat";
import { Tracking } from "@/components/layout/Tracking";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { PublicOnly, ContentShell } from "@/components/layout/PublicOnly";
import { JsonLd } from "@/components/ui/JsonLd";
import ThemeSync from "@/components/ThemeSync";
import { revealScript } from "@/lib/reveal-script";

/**
 * Fontes servidas pelo próprio site e pré-carregadas (só o alfabeto latino, ~70 KB no total).
 * "block": o texto espera a fonte (que chega junto com a abertura), sem "pulo" de layout.
 */
const inter = localFont({
  src: "./fonts/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "block",
  adjustFontFallback: "Arial",
});
const manrope = localFont({
  src: "./fonts/manrope-latin-wght-normal.woff2",
  variable: "--font-manrope",
  weight: "200 800",
  display: "block",
  adjustFontFallback: "Arial",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} | Estratégia personalizada para empresas em Cascavel (PR)`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  formatDetection: { telephone: false, email: false, address: false },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: siteConfig.name }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    images: ["/og.png"],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  other: { "geo.region": "BR-PR", "geo.placename": "Cascavel" },
};

export const viewport: Viewport = {
  themeColor: "#070a1c",
  width: "device-width",
  initialScale: 1,
};

/**
 * Roda antes do primeiro paint:
 * - área logada (admin, portal do cliente, login…): aplica o tema salvo e não mostra a abertura;
 * - site institucional: marca a página como pública e decide se a abertura aparece nesta sessão.
 */
const bootScript = `(function(){var d=document.documentElement,p=location.pathname,a=${JSON.stringify(APP_ROUTE_PREFIXES)};var app=a.some(function(x){return p===x||p.indexOf(x+'/')===0});try{if(app){var t=null;try{t=localStorage.getItem('zenfy-theme')}catch(e){}if(!t){var m=document.cookie.match(/(?:^|;\\s*)zenfy-theme=([^;]+)/);t=m&&m[1]}if(t!=='light'&&t!=='dark'&&t!=='system')t='system';if(p.indexOf('/cliente')===0)t='dark';d.setAttribute('data-theme',t);d.classList.add('intro-seen');return}d.classList.add('site-public');if(p.indexOf('/area-do-cliente/demo')===0){d.classList.add('intro-seen');return}var r=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(sessionStorage.getItem('zenfy-intro')==='1'||r){d.classList.add('intro-seen')}else{d.classList.add('intro-active')}}catch(e){d.classList.add('intro-seen')}})();`;

const noscriptCss = `.intro{display:none!important}[data-reveal]{opacity:1!important;transform:none!important;filter:none!important;clip-path:none!important}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <noscript>
          <style dangerouslySetInnerHTML={{ __html: noscriptCss }} />
        </noscript>
      </head>
      <body>
        <a
          href="#conteudo"
          className="sr-only z-200 rounded-full bg-white px-4 py-2 font-display font-semibold text-navy focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Pular para o conteúdo
        </a>
        <ThemeSync />
        <MotionProvider>
          <IntroProvider>
            <PublicOnly>
              <Preloader />
              <ScrollProgress />
            </PublicOnly>
            <SiteChrome>
              <Header />
            </SiteChrome>
            <ContentShell>{children}</ContentShell>
            <SiteChrome>
              <Footer />
              <WhatsappFloat />
            </SiteChrome>
            <PublicOnly>
              <Tracking />
            </PublicOnly>
          </IntroProvider>
        </MotionProvider>
        <JsonLd data={organizationJsonLd()} />
        <script dangerouslySetInnerHTML={{ __html: revealScript }} />
      </body>
    </html>
  );
}
