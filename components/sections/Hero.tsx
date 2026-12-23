import { Check, MapPin } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ParticleWave } from "@/components/effects/ParticleWave";
import { Aurora } from "@/components/effects/Aurora";
import { VslPlayer } from "./VslPlayer";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const TITLE = "Cada empresa é única. A sua estratégia também precisa ser.";
const HIGHLIGHT = ["única", "estratégia"];
const PROMISES = ["Reunião sem compromisso", "Diagnóstico do seu negócio", "Proposta feita sob medida"];

const delay = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

/**
 * Topo da página inicial, centrado na VSL: promessa → vídeo de 2 minutos → convite para a reunião.
 * As animações de entrada são CSS (classes hero-*): aparecem no primeiro paint, sem esperar o
 * JavaScript, e ficam em pausa enquanto a abertura (logo) está na tela.
 */
export function Hero() {
  const words = TITLE.split(" ");

  return (
    <section className="relative isolate overflow-hidden bg-ink text-white" aria-labelledby="hero-title">
      {/* fundo com profundidade: inicia ampliado e "assenta" ao fim da abertura */}
      <div aria-hidden="true" className="hero-bg absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_0%,#131a4a_0%,#0b0f26_45%,#070a1c_100%)]" />
        <Aurora />
        <div className="grid-overlay absolute inset-0 opacity-70" />
        <div className="absolute inset-x-0 top-[28%] hidden h-[45%] opacity-80 md:block">
          <ParticleWave />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
      </div>
      <div className="pointer-events-none absolute left-1/2 top-[62%] -z-10 h-[50%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-electric/15 blur-[120px]" />

      <div className="container-x relative pb-20 pt-28 sm:pb-28 sm:pt-36">
        <div className="mx-auto max-w-[920px] text-center">
          <div className="hero-in mb-6 flex justify-center" style={delay(0.15)}>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-3.5 py-1.5 text-[13px] text-white/70 ring-1 ring-white/10 backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-cyan opacity-60" style={{ animation: "pulse-ring 2.2s ease-out infinite" }} />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan" />
              </span>
              Estratégia 100% personalizada para o seu negócio
            </span>
          </div>

          <h1 id="hero-title" className="text-[clamp(34px,4.6vw,62px)] font-extrabold leading-[1.04] tracking-[-0.035em]" aria-label={TITLE}>
            {words.map((w, i) => {
              const hl = HIGHLIGHT.includes(w.replace(/[.,]/g, ""));
              return (
                <span key={i} aria-hidden="true" className="inline-block overflow-hidden pb-[0.2em] -mb-[0.2em] align-bottom">
                  <span className={cn("hero-word", hl && "text-gradient")} style={{ "--i": i } as React.CSSProperties}>
                    {w}
                  </span>
                  {i < words.length - 1 && "\u00A0"}
                </span>
              );
            })}
          </h1>

          <p className="hero-in mx-auto mt-6 max-w-[660px] text-[16.5px] leading-relaxed text-white/65 sm:text-[19px]" style={delay(0.45)}>
            Em <strong className="font-semibold text-white">2 minutos</strong>, veja como a Zenfy estuda a sua empresa e monta um plano sob medida de
            marketing, tecnologia e vendas para conquistar mais clientes.
          </p>
        </div>

        <div id="video" className="hero-rise mx-auto mt-10 max-w-[1000px] scroll-mt-28 sm:mt-12">
          <VslPlayer priority />
        </div>

        <div className="hero-in mt-10 flex flex-col items-center gap-5 text-center" style={delay(0.75)}>
          <Button href="/contato" size="lg" magnetic event="meeting_request_click" eventLabel="hero_primary">
            Quero uma estratégia para minha empresa
          </Button>
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-[14px] text-white/60">
            {PROMISES.map((p) => (
              <li key={p} className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 text-cyan" strokeWidth={2.5} aria-hidden="true" />
                {p}
              </li>
            ))}
          </ul>
          <p className="inline-flex items-center gap-2 text-[13px] text-white/40">
            <MapPin className="h-3.5 w-3.5 text-cyan/80" aria-hidden="true" />
            {siteConfig.location.label}
          </p>
        </div>
      </div>
    </section>
  );
}
