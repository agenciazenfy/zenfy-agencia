import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Aurora } from "@/components/effects/Aurora";
import { ParticleWave } from "@/components/effects/ParticleWave";
import { cn } from "@/lib/utils";

const delay = (d: number) => ({ "--d": `${d}s` }) as React.CSSProperties;

type Props = {
  eyebrow: string;
  title: string;
  description?: string;
  highlight?: string[];
  breadcrumb?: { label: string; href?: string }[];
  children?: React.ReactNode;
  visual?: React.ReactNode;
};

/** Cabeçalho escuro das páginas internas, com a mesma linguagem visual da página inicial. */
export function PageHero({ eyebrow, title, description, highlight = [], breadcrumb = [], children, visual }: Props) {
  const words = title.split(" ");
  return (
    <section className="relative isolate overflow-hidden bg-ink pb-20 pt-36 text-white sm:pb-24 sm:pt-44">
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(100%_80%_at_80%_0%,#131a4a_0%,#0b0f26_50%,#070a1c_100%)]" />
        <Aurora />
        <div className="grid-overlay absolute inset-0 opacity-60" />
        <div className="absolute inset-x-0 bottom-0 h-[70%] opacity-70">
          <ParticleWave density={0.8} intensity={0.8} />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink to-transparent" />
      </div>
      <div className={cn("container-x relative", !!visual && "grid items-center gap-12 lg:grid-cols-[1.4fr_1fr]")}>
      <div className="relative">
        <nav
          aria-label="Você está em"
          style={delay(0.1)}
          className="hero-in mb-8 flex flex-wrap items-center gap-1.5 text-[13px] text-white/45"
        >
          <Link href="/" className="hover:text-white">
            Início
          </Link>
          {breadcrumb.map((b) => (
            <span key={b.label} className="flex items-center gap-1.5">
              <ChevronRight className="h-3.5 w-3.5" />
              {b.href ? (
                <Link href={b.href} className="hover:text-white">
                  {b.label}
                </Link>
              ) : (
                <span className="text-white/75" aria-current="page">
                  {b.label}
                </span>
              )}
            </span>
          ))}
        </nav>
        <p
          style={delay(0.15)}
          className="hero-in font-display text-[12px] font-semibold uppercase tracking-[0.2em] text-cyan"
        >
          {eyebrow}
        </p>
        <h1 className="mt-4 max-w-4xl text-[clamp(36px,5.6vw,66px)] font-extrabold leading-[1.04] tracking-[-0.035em]" aria-label={title}>
          {words.map((w, i) => (
            <span key={i} aria-hidden="true" className="inline-block overflow-hidden pb-[0.2em] -mb-[0.2em] align-bottom">
              <span
                className={cn("hero-word", highlight.includes(w.replace(/[.,?!]/g, "")) && "text-gradient")}
                style={{ "--i": i } as React.CSSProperties}
              >
                {w}
              </span>
              {i < words.length - 1 && "\u00A0"}
            </span>
          ))}
        </h1>
        {description && (
          <p
            style={delay(0.45)}
            className="hero-in mt-6 max-w-2xl text-[17px] leading-relaxed text-white/65 sm:text-[19px]"
          >
            {description}
          </p>
        )}
        {children && (
          <div style={delay(0.6)} className="hero-in mt-10">
            {children}
          </div>
        )}
      </div>
      {visual && <div className="hidden lg:block">{visual}</div>}
      </div>
    </section>
  );
}
