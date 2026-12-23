"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { useIntro } from "./IntroProvider";
import { siteConfig } from "@/config/site";

/** Contorno vetorial traçado a partir do símbolo original da Zenfy (viewBox 584×590). */
const SYMBOL_PATH =
  "M36.5 61.5C32.9 64.9 32.4 66.0 30.3 69.0C28.2 72.0 25.9 74.9 23.9 79.5C21.8 84.1 19.2 91.6 17.9 96.5C16.7 101.4 16.7 105.9 16.5 109.0C16.3 112.1 16.1 111.1 16.9 115.0C17.6 118.9 19.5 127.8 21.0 132.5C22.5 137.2 24.0 139.6 25.9 143.0C27.8 146.4 28.5 148.5 32.3 153.0C36.1 157.5 42.6 165.2 48.5 170.3C54.4 175.4 61.1 179.8 67.5 183.6C73.9 187.4 79.8 190.3 87.0 193.1C94.2 195.9 103.4 198.8 111.0 200.6C118.6 202.5 126.4 203.3 132.5 204.2C138.6 205.0 141.2 205.3 147.5 205.5C153.8 205.7 163.5 205.7 170.0 205.5C176.5 205.3 179.2 205.1 186.5 204.2C193.8 203.3 204.8 201.8 213.5 200.0C222.2 198.2 229.8 196.4 239.0 193.7C248.2 191.1 257.4 188.1 268.5 183.9C279.6 179.8 336.3 142.3 305.5 169.0C274.7 195.7 124.6 311.2 83.5 344.1C42.4 377.0 64.6 360.9 58.7 366.5C52.8 372.1 51.5 374.1 48.2 378.0C44.9 381.9 42.0 385.3 39.0 390.0C36.0 394.7 32.6 400.7 30.3 406.0C27.9 411.3 26.2 416.8 24.9 422.0C23.6 427.2 22.7 431.8 22.5 437.5C22.3 443.2 22.8 450.2 23.7 456.0C24.5 461.8 25.6 466.6 27.7 472.5C29.7 478.4 33.4 486.6 35.8 491.5C38.2 496.4 39.8 498.7 42.0 502.0C44.2 505.3 45.6 507.6 49.0 511.5C52.5 515.4 57.3 521.1 62.5 525.7C67.7 530.2 73.3 534.8 80.0 538.9C86.7 543.1 94.5 547.3 102.5 550.5C110.5 553.6 119.1 556.2 128.0 557.9C136.9 559.7 97.8 560.5 156.0 561.0C214.2 561.5 420.0 561.5 477.5 561.0C535.0 560.5 493.9 559.4 501.0 557.9C508.1 556.4 514.2 554.5 520.0 552.1C525.8 549.7 531.2 546.8 536.0 543.5C540.8 540.2 545.0 536.8 548.8 532.5C552.6 528.2 556.6 521.5 558.9 517.5C561.1 513.5 561.4 511.6 562.3 508.5C563.2 505.4 564.0 503.5 564.3 499.0C564.5 494.5 564.8 487.4 563.8 481.5C562.9 475.6 561.2 469.3 558.8 463.5C556.3 457.7 551.9 450.7 549.2 446.5C546.6 442.3 545.5 441.5 542.8 438.5C540.1 435.5 536.6 431.9 533.0 428.7C529.4 425.5 524.9 422.2 521.0 419.5C517.1 416.9 514.7 415.3 509.5 412.8C504.3 410.3 496.9 406.8 490.0 404.5C483.1 402.3 476.1 400.5 468.0 399.2C459.9 397.9 450.0 396.9 441.5 396.5C433.0 396.1 425.7 396.4 417.0 397.0C408.3 397.6 399.4 398.4 389.5 400.1C379.6 401.8 366.3 405.0 357.5 407.3C348.7 409.6 345.0 410.9 336.5 414.1C328.0 417.3 316.3 421.9 306.5 426.6C296.7 431.3 281.1 441.1 277.5 442.4C273.9 443.7 244.0 466.9 285.0 434.5C326.0 402.0 481.2 281.0 523.5 247.5C565.8 214.0 534.0 238.3 538.5 233.5C543.0 228.7 546.9 223.8 550.5 218.5C554.0 213.2 557.2 207.6 559.7 201.5C562.2 195.4 564.2 188.3 565.4 182.0C566.6 175.7 567.2 170.3 567.0 163.5C566.8 156.7 565.6 148.2 564.0 141.0C562.4 133.8 560.2 126.6 557.7 120.0C555.1 113.4 552.6 108.1 548.7 101.5C544.7 94.9 539.1 86.8 533.9 80.5C528.7 74.2 523.7 69.1 517.5 63.9C511.3 58.7 504.1 53.4 497.0 49.3C489.9 45.2 482.5 41.9 475.0 39.1C467.5 36.3 460.5 34.3 452.0 32.6C443.5 30.9 481.0 29.5 424.0 29.0C367.0 28.5 165.9 28.8 110.0 29.4C54.1 30.1 95.2 31.3 88.5 32.9C81.8 34.5 75.6 36.6 69.5 39.2C63.4 41.9 57.5 44.9 52.0 48.6C46.5 52.3 40.1 58.1 36.5 61.5Z";

const INTRO_DURATION = 1350; // ms até o início da transição de saída
const EXIT_DURATION = 600;

/**
 * Abertura cinematográfica exibida apenas no primeiro acesso da sessão.
 * A sequência visual é 100% CSS (começa no primeiro paint, antes da hidratação);
 * o JavaScript apenas controla a saída e libera a entrada da página.
 */
export function Preloader() {
  const { complete } = useIntro();
  const [mounted, setMounted] = useState(true);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (root.classList.contains("intro-seen")) {
      setMounted(false);
      return;
    }
    // Tempo decorrido medido pela própria animação CSS (começa no primeiro paint, antes da hidratação)
    const bar = ref.current?.querySelector<HTMLElement>(".intro__bar > span");
    const t = bar?.getAnimations?.()[0]?.currentTime;
    const elapsed = typeof t === "number" ? t + 100 : performance.now();
    const wait = Math.max(0, INTRO_DURATION - elapsed);
    let exitTimer: number | undefined;
    let resetTimer: number | undefined;
    let done = false;
    const finish = (ev?: Event) => {
      if (done) return;
      done = true;
      window.clearTimeout(startTimer);
      events.forEach((e) => window.removeEventListener(e, finish));
      ref.current?.classList.add("intro--exit");
      // As entradas do topo (CSS) esperam a abertura pelo atraso --intro.
      // Se a pessoa pulou, o atraso passa a ser "agora", sem saltos na animação.
      const nowMs = bar?.getAnimations?.()[0]?.currentTime;
      const now = typeof nowMs === "number" ? nowMs / 1000 : INTRO_DURATION / 1000;
      root.style.setProperty("--intro", `${(ev ? Math.min(now, INTRO_DURATION / 1000) : INTRO_DURATION / 1000).toFixed(3)}s`);
      root.classList.remove("intro-active");
      // Depois que tudo entrou, zera o atraso para as próximas páginas.
      resetTimer = window.setTimeout(() => root.style.setProperty("--intro", "0s"), 3200);
      try {
        sessionStorage.setItem("zenfy-intro", "1");
      } catch {}
      complete();
      exitTimer = window.setTimeout(() => setMounted(false), EXIT_DURATION);
    };
    // Toque, clique, rolagem ou tecla: pula a abertura na hora.
    const events = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    const startTimer = window.setTimeout(() => finish(), wait);
    events.forEach((e) => window.addEventListener(e, finish, { passive: true }));
    return () => {
      events.forEach((e) => window.removeEventListener(e, finish));
      window.clearTimeout(startTimer);
      if (exitTimer) window.clearTimeout(exitTimer);
      if (resetTimer) window.clearTimeout(resetTimer);
    };
  }, [complete]);

  if (!mounted) return null;

  return (
    <div ref={ref} className="intro" aria-hidden="true" role="presentation">
      <div className="intro__ambient" />
      <div className="intro__flash" />
      <div className="intro__stage">
        <div className="intro__mark">
          <div className="intro__glow" />
          <img src="/brand/symbol-intro.webp" alt="" className="intro__fill" width={584} height={590} decoding="sync" fetchPriority="high" />
          <svg className="intro__svg" viewBox="0 0 584 590" fill="none">
            <defs>
              <linearGradient id="intro-stroke" x1="0" y1="0" x2="584" y2="590" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#16C8F4" />
                <stop offset="0.5" stopColor="#1454ED" />
                <stop offset="1" stopColor="#A63CEF" />
              </linearGradient>
            </defs>
            <path d={SYMBOL_PATH} className="intro__outline" stroke="url(#intro-stroke)" pathLength={1000} />
            <path d={SYMBOL_PATH} className="intro__comet" pathLength={1000} />
          </svg>
          <div className="intro__shine" />
        </div>
        <img src="/brand/wordmark-light-intro.webp" alt="" className="intro__word" width={890} height={332} />
        <p className="intro__sub">Soluções Digitais</p>
        <p className="intro__tagline">{siteConfig.tagline}</p>
        <div className="intro__bar">
          <span />
        </div>
      </div>
    </div>
  );
}
