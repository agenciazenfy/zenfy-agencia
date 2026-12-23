"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { methodology } from "@/content/methodology";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Icon } from "@/components/ui/icons";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const steps = methodology.steps;

function StepVisual({ index }: { index: number }) {
  const s = steps[index];
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[440px]">
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(closest-side,rgb(20_84_237/0.16),transparent)]" />
      <div className="absolute inset-[6%] rounded-full border border-navy/[0.07]" />
      <div className="absolute inset-[18%] rounded-full border border-dashed border-navy/10" style={{ animation: "spin-slow 50s linear infinite" }} />
      {/* progresso circular */}
      <svg viewBox="0 0 100 100" className="absolute inset-[6%] h-[88%] w-[88%] -rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id="met-ring" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#16C8F4" />
            <stop offset="0.5" stopColor="#1454ED" />
            <stop offset="1" stopColor="#A63CEF" />
          </linearGradient>
        </defs>
        <motion.circle
          cx="50"
          cy="50"
          r="49"
          fill="none"
          stroke="url(#met-ring)"
          strokeWidth="0.8"
          strokeLinecap="round"
          initial={false}
          animate={{ pathLength: (index + 1) / steps.length }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      {steps.map((_, i) => {
        const a = (i / steps.length) * Math.PI * 2 - Math.PI / 2;
        return (
          <span
            key={i}
            className={cn(
              "absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500",
              i <= index ? "bg-electric shadow-[0_0_0_5px_rgb(20_84_237/0.12)]" : "bg-navy/15",
            )}
            style={{ left: `${50 + 44 * Math.cos(a)}%`, top: `${50 + 44 * Math.sin(a)}%` }}
          />
        );
      })}
      <div className="absolute inset-[24%] grid place-items-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={s.number}
            initial={{ opacity: 0, scale: 0.85, filter: "blur(8px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 1.08, filter: "blur(8px)" }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="grid h-full w-full place-items-center rounded-[2rem] bg-white text-center shadow-[0_30px_70px_-30px_rgb(20_84_237/0.45)] ring-1 ring-navy/[0.06]"
          >
            <div>
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-[linear-gradient(135deg,#16c8f4,#1454ed_50%,#7028ee)] text-white shadow-[0_14px_30px_-12px_rgb(20_84_237/0.8)]">
                <Icon name={s.icon} className="h-8 w-8" strokeWidth={1.6} />
              </span>
              <p className="mt-4 font-display text-[13px] font-bold uppercase tracking-[0.18em] text-electric">Etapa {s.number}</p>
              <p className="mt-1 px-4 font-display text-[17px] font-bold text-navy">{s.title}</p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function Methodology({ showCta = true }: { showCta?: boolean }) {
  const listRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 65%", "end 55%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const items = Array.from(list.querySelectorAll<HTMLElement>("[data-step]"));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
        });
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    items.forEach((i) => io.observe(i));
    return () => io.disconnect();
  }, []);

  return (
    <section id="metodologia" className="relative bg-white py-24 sm:py-32" aria-labelledby="metodologia-title">
      <div className="container-x">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading eyebrow="Metodologia" title={methodology.title} highlight={["negócio"]} />
          <Reveal kind="right" delay={0.2}>
            <div className="flex max-w-sm items-start gap-3 rounded-2xl bg-white p-5 ring-1 ring-electric/15 shadow-[0_20px_40px_-30px_rgb(20_84_237/0.5)]">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-electric" />
              <p className="font-display text-[15px] font-semibold leading-snug text-navy">{methodology.note}</p>
            </div>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="hidden lg:block">
            <div className="sticky top-[18vh]">
              <StepVisual index={active} />
            </div>
          </div>

          <ol ref={listRef} className="relative">
            <span className="absolute bottom-6 left-[19px] top-6 w-px bg-navy/10" aria-hidden="true" />
            <motion.span
              className="absolute bottom-6 left-[19px] top-6 w-px origin-top bg-gradient-to-b from-cyan via-electric to-violet"
              style={{ scaleY: fill }}
              aria-hidden="true"
            />
            {steps.map((s, i) => {
              const on = i === active;
              const done = i < active;
              return (
                <li key={s.number} data-step={i} className="relative flex gap-6 py-6 lg:min-h-[42vh] lg:items-center lg:py-0">
                  <span
                    className={cn(
                      "relative z-[1] grid h-10 w-10 shrink-0 place-items-center rounded-full font-display text-[13px] font-bold transition-all duration-500",
                      on
                        ? "bg-[linear-gradient(135deg,#16c8f4,#1454ed_50%,#7028ee)] text-white shadow-[0_0_0_6px_rgb(20_84_237/0.12)]"
                        : done
                          ? "bg-navy text-white"
                          : "bg-white text-navy/40 ring-1 ring-navy/10",
                    )}
                  >
                    {s.number}
                  </span>
                  <div className={cn("transition-all duration-500", on ? "opacity-100" : "opacity-60 lg:translate-x-1 lg:opacity-45")}>
                    <div className="flex items-center gap-2.5 lg:hidden">
                      <Icon name={s.icon} className="h-5 w-5 text-electric" />
                    </div>
                    <h3 className="mt-1 text-[24px] font-bold text-navy sm:text-[28px]">{s.title}</h3>
                    <p className="mt-3 max-w-md text-[16px] leading-relaxed text-slate">{s.text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {showCta && (
          <Reveal kind="up" className="mt-12 flex justify-center">
            <Button href="/contato" size="lg" magnetic event="meeting_request_click" eventLabel="methodology">
              Começar pela reunião estratégica
            </Button>
          </Reveal>
        )}
      </div>
    </section>
  );
}
