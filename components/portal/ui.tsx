"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { pct } from "@/lib/portal/metrics";

/** Cartão de vidro escuro com brilho que segue o cursor. */
export function Card({
  children,
  className,
  glow = true,
  as: Cmp = "div",
  style,
}: {
  children: React.ReactNode;
  className?: string;
  glow?: boolean;
  as?: "div" | "section" | "article" | "li";
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLElement>(null);
  return (
    <Cmp
      ref={ref as never}
      style={style}
      onPointerMove={
        glow
          ? (e: React.PointerEvent<HTMLElement>) => {
              const r = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
              e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
            }
          : undefined
      }
      className={cn("portal-card relative rounded-[20px]", glow && "portal-card--glow", className)}
    >
      {children}
    </Cmp>
  );
}

/** Número que "conta" até o valor (e anima entre valores quando o período muda). */
export function CountUp({ value, format, duration = 900 }: { value: number; format: (n: number) => string; duration?: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(0);
  const first = useRef(true);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = first.current ? 0 : from.current;
    first.current = false;
    if (reduce || start === value) {
      setShown(value);
      from.current = value;
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      const e = 1 - Math.pow(2, -10 * p);
      const v = start + (value - start) * (p >= 1 ? 1 : e);
      setShown(v);
      from.current = v;
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return <span className="tabular-nums">{format(shown)}</span>;
}

/** Variação em relação ao período anterior. `invert`: quando cair é bom (ex.: custo por lead). */
export function Delta({ value, invert = false, className }: { value: number | null; invert?: boolean; className?: string }) {
  if (value === null) return null;
  const flat = Math.abs(value) < 1;
  const up = value > 0;
  const good = flat ? null : up !== invert;
  const Icon = flat ? Minus : up ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[12px] font-semibold tabular-nums",
        good === null ? "bg-white/[0.06] text-white/60" : good ? "bg-emerald-400/10 text-emerald-300" : "bg-rose-400/10 text-rose-300",
        className,
      )}
      title="Comparado ao período anterior de mesmo tamanho"
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {flat ? "0%" : pct(Math.abs(value), Math.abs(value) >= 100 ? 0 : 1)}
      <span className="sr-only">{flat ? "estável" : up ? "de aumento" : "de queda"} em relação ao período anterior</span>
    </span>
  );
}

export function SectionTitle({ title, subtitle, right }: { title: string; subtitle?: string; right?: React.ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="font-display text-[17px] font-bold text-white sm:text-[18px]">{title}</h2>
        {subtitle && <p className="mt-0.5 text-[13px] text-white/50">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

export function EmptyState({ icon, title, text, children }: { icon: React.ReactNode; title: string; text: string; children?: React.ReactNode }) {
  return (
    <Card className="p-8 text-center sm:p-12" glow={false}>
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[linear-gradient(135deg,#16c8f4,#1454ed_50%,#7028ee)] text-white shadow-[0_18px_40px_-14px_rgb(20_84_237/0.9)]">
        {icon}
      </div>
      <h2 className="mt-5 font-display text-[20px] font-bold text-white">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-white/60">{text}</p>
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </Card>
  );
}

/** Botão do painel (com efeito de onda ao clicar). */
export function PButton({
  children,
  href,
  onClick,
  variant = "primary",
  className,
  external,
  type = "button",
  disabled,
  ariaLabel,
}: {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "soft" | "whatsapp";
  className?: string;
  external?: boolean;
  type?: "button" | "submit";
  disabled?: boolean;
  ariaLabel?: string;
}) {
  const cls = cn(
    "portal-btn relative inline-flex min-h-11 items-center justify-center gap-2 overflow-hidden rounded-xl px-4 font-display text-[14px] font-semibold transition duration-300 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50",
    variant === "primary" && "bg-[linear-gradient(135deg,#1e6bff,#1454ed_45%,#7028ee)] text-white shadow-[0_12px_30px_-12px_rgb(20_84_237/0.9)] hover:shadow-[0_16px_40px_-12px_rgb(20_84_237/1)] hover:brightness-110",
    variant === "ghost" && "text-white/80 ring-1 ring-white/15 hover:bg-white/[0.06] hover:text-white",
    variant === "soft" && "bg-white/[0.06] text-white ring-1 ring-white/10 hover:bg-white/[0.1]",
    variant === "whatsapp" && "bg-[#25d366] text-[#06210f] hover:brightness-105",
    className,
  );
  if (href) {
    return (
      <a href={href} data-ripple className={cls} aria-label={ariaLabel} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  }
  return (
    <button type={type} data-ripple onClick={onClick} className={cls} disabled={disabled} aria-label={ariaLabel}>
      {children}
    </button>
  );
}

/** Texto simples com **negrito**, _itálico_ e quebras de linha (respostas da IA e relatórios). */
export function RichText({ text, className }: { text: string; className?: string }) {
  const lines = text.split("\n");
  const inline = (s: string, k: number) =>
    s.split(/(\*\*[^*]+\*\*|_[^_]+_)/g).map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) return <strong key={`${k}-${i}`} className="font-semibold text-white">{part.slice(2, -2)}</strong>;
      if (part.startsWith("_") && part.endsWith("_") && part.length > 2) return <em key={`${k}-${i}`}>{part.slice(1, -1)}</em>;
      return <span key={`${k}-${i}`}>{part}</span>;
    });
  return (
    <div className={cn("space-y-1.5", className)}>
      {lines.map((l, i) => (l.trim() === "" ? <div key={i} className="h-1.5" /> : <p key={i}>{inline(l, i)}</p>))}
    </div>
  );
}
