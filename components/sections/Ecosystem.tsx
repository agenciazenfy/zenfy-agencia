"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Building2 } from "lucide-react";
import { ecosystem } from "@/content/ecosystem";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Icon } from "@/components/ui/icons";
import { useInViewPause } from "@/hooks/useInViewPause";
import { cn } from "@/lib/utils";

const SIZE = 600;
const C = SIZE / 2;
const R = 228;

const nodes = ecosystem.nodes.map((n, i) => {
  const a = (i / ecosystem.nodes.length) * Math.PI * 2 - Math.PI / 2;
  return { ...n, x: C + R * Math.cos(a), y: C + R * Math.sin(a) };
});

export function Ecosystem() {
  const [active, setActive] = useState(0);
  const [hold, setHold] = useState(false);
  const { ref, inView } = useInViewPause<HTMLDivElement>("0px");
  const holdTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!inView || hold) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setActive((a) => (a + 1) % nodes.length), 2800);
    return () => window.clearInterval(t);
  }, [inView, hold]);

  const select = (i: number) => {
    setActive(i);
    setHold(true);
    window.clearTimeout(holdTimer.current);
    holdTimer.current = window.setTimeout(() => setHold(false), 9000);
  };

  const current = nodes[active];

  return (
    <section className="relative isolate overflow-hidden bg-[#080b20] py-24 text-white sm:py-32" aria-labelledby="ecossistema-title">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_30%_50%,rgb(20_84_237/0.18),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      <div className="container-x relative grid items-center gap-14 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
        <div ref={ref} className={cn("relative order-2 lg:order-1", !inView && "is-paused")}>
          <Reveal kind="scale" duration={1.1}>
            <div className="relative mx-auto aspect-square w-full max-w-[560px]">
              <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
                <defs>
                  <radialGradient id="eco-core" cx="50%" cy="50%" r="50%">
                    <stop offset="0" stopColor="#1454ED" stopOpacity="0.55" />
                    <stop offset="1" stopColor="#1454ED" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="eco-line" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#16C8F4" />
                    <stop offset="1" stopColor="#A63CEF" />
                  </linearGradient>
                </defs>
                <circle cx={C} cy={C} r={160} fill="url(#eco-core)" />
                {/* órbitas */}
                {[R, R - 70, R + 40, 120].map((r, i) => (
                  <g key={r} style={{ transformOrigin: `${C}px ${C}px`, animation: `spin-slow ${70 + i * 25}s linear infinite ${i % 2 ? "reverse" : ""}` }}>
                    <circle cx={C} cy={C} r={r} fill="none" stroke="white" strokeOpacity={i === 0 ? 0.16 : 0.1} strokeDasharray={i === 0 ? "0" : "2 8"} />
                    <circle cx={C + r} cy={C} r={2.5} fill={i % 2 ? "#A63CEF" : "#16C8F4"} />
                  </g>
                ))}
                {/* conexões */}
                {nodes.map((n, i) => {
                  const on = i === active;
                  return (
                    <g key={n.id}>
                      <line x1={C} y1={C} x2={n.x} y2={n.y} stroke="white" strokeOpacity={on ? 0.0 : 0.14} />
                      <line
                        x1={C}
                        y1={C}
                        x2={n.x}
                        y2={n.y}
                        stroke="url(#eco-line)"
                        strokeWidth={on ? 2.5 : 1.2}
                        strokeOpacity={on ? 1 : 0.6}
                        strokeDasharray="4 10"
                        style={{ animation: `dash-flow ${on ? 3 : 8}s linear infinite`, transition: "stroke-opacity .4s" }}
                      />
                      <circle r={on ? 4 : 2.5} fill={on ? "#fff" : "#16C8F4"} opacity={on ? 1 : 0.7}>
                        <animateMotion dur={`${2.4 + (i % 3) * 0.6}s`} repeatCount="indefinite" path={`M${C},${C} L${n.x},${n.y}`} />
                      </circle>
                    </g>
                  );
                })}
                {/* conexões entre vizinhos */}
                <polygon
                  points={nodes.map((n) => `${n.x},${n.y}`).join(" ")}
                  fill="none"
                  stroke="white"
                  strokeOpacity="0.1"
                />
              </svg>

              {/* centro */}
              <div className="absolute left-1/2 top-1/2 grid h-[26%] w-[26%] -translate-x-1/2 -translate-y-1/2 place-items-center">
                <span className="absolute inset-0 rounded-full border border-cyan/30" style={{ animation: "pulse-ring 3.2s ease-out infinite" }} />
                <span className="absolute inset-0 rounded-full border border-violet/30" style={{ animation: "pulse-ring 3.2s ease-out 1.6s infinite" }} />
                <div className="relative grid h-full w-full place-items-center rounded-full bg-[radial-gradient(circle_at_30%_25%,#2a3a9a,#10142f_70%)] text-center shadow-[0_0_60px_-10px_rgb(20_84_237/0.8)] ring-1 ring-white/15">
                  <div>
                    <Building2 className="mx-auto h-6 w-6 text-cyan sm:h-7 sm:w-7" strokeWidth={1.6} />
                    <p className="mt-1 font-display text-[10px] font-bold leading-tight sm:text-[13px]">{ecosystem.center}</p>
                  </div>
                </div>
              </div>

              {/* nós */}
              {nodes.map((n, i) => {
                const on = i === active;
                return (
                  <button
                    key={n.id}
                    type="button"
                    onMouseEnter={() => select(i)}
                    onFocus={() => select(i)}
                    onClick={() => select(i)}
                    aria-pressed={on}
                    aria-label={n.label}
                    className="group absolute -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${(n.x / SIZE) * 100}%`, top: `${(n.y / SIZE) * 100}%` }}
                  >
                    <span
                      className={cn(
                        "relative grid h-11 w-11 place-items-center rounded-2xl ring-1 backdrop-blur-md transition-all duration-500 sm:h-14 sm:w-14",
                        on
                          ? "scale-110 bg-[linear-gradient(135deg,#16c8f4,#1454ed_50%,#7028ee)] text-white shadow-[0_0_40px_-4px_rgb(22_200_244/0.7)] ring-white/30"
                          : "bg-white/[0.06] text-white/75 ring-white/10 group-hover:bg-white/[0.12]",
                      )}
                    >
                      <Icon name={n.icon} className="h-5 w-5 sm:h-6 sm:w-6" />
                    </span>
                    <span
                      className={cn(
                        "pointer-events-none absolute left-1/2 top-full mt-2 hidden -translate-x-1/2 whitespace-nowrap font-display text-[12px] font-semibold transition-colors sm:block",
                        on ? "text-white" : "text-white/50",
                      )}
                    >
                      {n.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </Reveal>
        </div>

        <div className="order-1 lg:order-2">
          <SectionHeading tone="dark" eyebrow="Ecossistema Zenfy" title={ecosystem.title} highlight={["juntos"]} subtitle={ecosystem.text} />
          <div className="mt-10 min-h-[150px]" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
                transition={{ duration: 0.45 }}
                className="gradient-border rounded-2xl bg-white/[0.04] p-6"
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/[0.07] text-cyan ring-1 ring-white/10">
                    <Icon name={current.icon} className="h-5 w-5" />
                  </span>
                  <p className="font-display text-[17px] font-bold">{current.label}</p>
                </div>
                <p className="mt-3 text-[15px] leading-relaxed text-white/65">{current.text}</p>
              </motion.div>
            </AnimatePresence>
            <p className="mt-4 text-[13px] text-white/40">Passe o mouse ou toque em uma solução para ver como ela se conecta.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
