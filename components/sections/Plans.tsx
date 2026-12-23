import Link from "next/link";
import { Check, Info } from "lucide-react";
import { plans, plansIntro, type Plan } from "@/content/plans";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RevealGroup, RevealItem, Reveal } from "@/components/ui/Reveal";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

function PlanCard({ plan, index, compact = false }: { plan: Plan; index: number; compact?: boolean }) {
  const shown = compact ? plan.solutions.slice(0, 5) : plan.solutions;
  const more = plan.solutions.length - shown.length;
  const gold = plan.tone === "gold";
  const premium = plan.tone === "premium";
  return (
    <SpotlightCard
      tilt={3}
      spotColor={gold ? "rgb(216 176 106 / 0.14)" : "rgb(20 84 237 / 0.07)"}
      className={cn(
        "relative flex h-full flex-col rounded-[1.6rem] p-7 transition-shadow duration-500 sm:p-8",
        gold
          ? "gold-border bg-[linear-gradient(165deg,#161a3c,#0b0f26_60%)] text-white shadow-[0_40px_80px_-40px_rgb(216_176_106/0.35)]"
          : premium
            ? "gradient-border bg-white shadow-[0_30px_70px_-40px_rgb(20_84_237/0.45)]"
            : "bg-white ring-1 ring-navy/[0.07] hover:shadow-[0_30px_60px_-40px_rgb(16_20_47/0.35)]",
      )}
    >
      {gold && (
        <>
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold/20 blur-3xl" />
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
            <div className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-gold-soft/10 to-transparent" style={{ animation: "shine-sweep 7s ease-in-out infinite" }} />
          </div>
        </>
      )}
      <div className="relative z-[1] flex h-full flex-col">
        <p className={cn("font-display text-[12px] font-semibold uppercase tracking-[0.18em]", gold ? "text-gold" : "text-electric")}>
          Nível de atuação 0{index + 1}
        </p>
        <h3 className={cn("mt-3 text-[30px] font-extrabold", gold ? "text-white" : "text-navy")}>
          {gold ? <span className="bg-gradient-to-r from-gold-soft via-gold to-[#b8913f] bg-clip-text text-transparent">{plan.name}</span> : plan.name}
        </h3>
        <p className={cn("mt-2 font-display text-[17px] font-semibold leading-snug", gold ? "text-white/90" : "text-navy")}>{plan.headline}</p>
        <p className={cn("mt-4 text-[15px] leading-relaxed", gold ? "text-white/60" : "text-slate", compact && "hidden sm:block")}>{plan.description}</p>

        <div className={cn("my-7 h-px", gold ? "bg-gradient-to-r from-gold/40 via-white/10 to-transparent" : "bg-navy/[0.07]")} />

        <p className={cn("font-display text-[13px] font-semibold uppercase tracking-[0.14em]", gold ? "text-white/45" : "text-navy/45")}>
          Possíveis soluções
        </p>
        <ul className="mt-4 space-y-3">
          {shown.map((s) => (
            <li key={s} className="flex items-start gap-3 text-[15px]">
              <span
                className={cn(
                  "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full",
                  gold ? "bg-gold/15 text-gold" : "bg-electric/10 text-electric",
                )}
              >
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
              <span className={gold ? "text-white/80" : "text-navy/80"}>{s}</span>
            </li>
          ))}
          {more > 0 && (
            <li className={cn("pl-8 text-[14px] font-medium", gold ? "text-gold-soft/80" : "text-electric")}>+ {more} outras possibilidades</li>
          )}
        </ul>

        <div className="mt-auto pt-9">
          <Button
            href={`/contato?plano=${plan.id}`}
            variant={gold ? "white" : premium ? "primary" : "ghost-dark"}
            className="w-full"
            event="plan_interest"
            eventLabel={plan.id}
          >
            {plan.cta}
          </Button>
        </div>
      </div>
    </SpotlightCard>
  );
}

/** `compact`: versão resumida para a página inicial (lista menor e link para /planos). */
export function Plans({ compact = false }: { compact?: boolean }) {
  return (
    <section id="planos" className="relative overflow-hidden bg-ice py-24 sm:py-32" aria-labelledby="planos-title">
      <div className="grid-overlay-light pointer-events-none absolute inset-x-0 top-0 h-[500px]" aria-hidden="true" />
      <div className="container-x relative">
        <SectionHeading
          align="center"
          eyebrow="Planos Zenfy"
          title={compact ? "Um ponto de partida. O plano final é sempre seu." : plansIntro.title}
          subtitle={
            compact
              ? "Os planos mostram níveis de atuação. Na reunião, ajustamos cada um ao momento, ao orçamento e às metas da sua empresa."
              : plansIntro.subtitle
          }
          highlight={compact ? ["sempre", "seu"] : ["crescimento"]}
        />

        <RevealGroup className="mt-16 grid gap-5 lg:grid-cols-3 lg:items-stretch" stagger={0.14}>
          {plans.map((p, i) => (
            <RevealItem key={p.id} kind="up" duration={0.9}>
              <PlanCard plan={p} index={i} compact={compact} />
            </RevealItem>
          ))}
        </RevealGroup>

        {compact ? (
          <Reveal kind="fade" className="mt-10 text-center">
            <Link href="/planos" className="font-display font-semibold text-electric">
              Ver os planos em detalhes →
            </Link>
          </Reveal>
        ) : (
        <Reveal kind="fade" className="mx-auto mt-10 flex max-w-3xl items-start gap-3 rounded-2xl bg-white/70 p-5 text-[14px] leading-relaxed text-slate ring-1 ring-navy/[0.06]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-electric" />
          <p>{plansIntro.disclaimer}</p>
        </Reveal>
        )}
      </div>
    </section>
  );
}
