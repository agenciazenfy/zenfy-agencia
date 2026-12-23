import { cn } from "@/lib/utils";
import { Reveal, WordsReveal } from "./Reveal";

type Props = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
  highlight?: string[];
  className?: string;
  as?: "h1" | "h2";
};

export function Eyebrow({ children, tone = "light" }: { children: React.ReactNode; tone?: "light" | "dark" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1 font-display text-[12px] font-semibold uppercase tracking-[0.16em]",
        tone === "dark" ? "bg-white/[0.06] text-cyan ring-1 ring-white/10" : "bg-electric/[0.06] text-electric ring-1 ring-electric/15",
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-cyan to-violet" aria-hidden="true" />
      {children}
    </span>
  );
}

export function SectionHeading({ eyebrow, title, subtitle, align = "left", tone = "light", highlight, className, as = "h2" }: Props) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && (
        <Reveal kind="fade" className="mb-5">
          <Eyebrow tone={tone}>{eyebrow}</Eyebrow>
        </Reveal>
      )}
      <WordsReveal
        as={as}
        text={title}
        highlight={highlight}
        className={cn(
          "text-[clamp(30px,4.4vw,52px)] font-bold leading-[1.06]",
          tone === "dark" ? "text-white" : "text-navy",
        )}
      />
      {subtitle && (
        <Reveal kind="blur" delay={0.15}>
          <p className={cn("mt-5 text-[17px] leading-relaxed sm:text-lg", tone === "dark" ? "text-white/65" : "text-slate")}>
            {subtitle}
          </p>
        </Reveal>
      )}
    </div>
  );
}
