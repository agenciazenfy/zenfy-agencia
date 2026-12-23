"use client";

import { motion } from "framer-motion";
import { PERIODS, type PeriodKey } from "@/lib/portal/metrics";
import { cn } from "@/lib/utils";

/** Seletor de período: Hoje, Ontem, 7, 30, 90 dias e Máximo. */
export function PeriodTabs({ value, onChange }: { value: PeriodKey; onChange: (p: PeriodKey) => void }) {
  return (
    <div className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 sm:pb-0 [scrollbar-width:none]">
      <div role="tablist" aria-label="Período dos resultados" className="inline-flex gap-1 rounded-2xl bg-white/[0.04] p-1 ring-1 ring-white/[0.08]">
        {PERIODS.map((p) => {
          const active = p.key === value;
          return (
            <button
              key={p.key}
              type="button"
              role="tab"
              aria-selected={active}
              data-ripple
              onClick={() => onChange(p.key)}
              title={p.label}
              className={cn(
                "relative overflow-hidden whitespace-nowrap rounded-xl px-3.5 py-2 font-display text-[13.5px] font-semibold transition-colors",
                active ? "text-white" : "text-white/55 hover:text-white",
              )}
            >
              {active && (
                <motion.span
                  layoutId="period-pill"
                  className="absolute inset-0 rounded-xl bg-[linear-gradient(135deg,#1e6bff,#1454ed_50%,#7028ee)] shadow-[0_8px_22px_-8px_rgb(20_84_237/0.9)]"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">{p.short}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
