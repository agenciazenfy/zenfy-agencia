"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { faq } from "@/content/faq";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function FAQ({ items = faq }: { items?: readonly { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="relative bg-white py-24 sm:py-32" aria-labelledby="faq-title">
      <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeading eyebrow="Perguntas frequentes" title="Respostas para as dúvidas mais comuns." highlight={["dúvidas"]} />
          <p className="mt-5 text-[16px] leading-relaxed text-slate">Não encontrou o que procurava? Converse com a nossa equipe.</p>
          <div className="mt-8">
            <Button href="/contato" variant="ghost-dark" event="meeting_request_click" eventLabel="faq">
              Falar com a Zenfy
            </Button>
          </div>
        </div>
        <RevealGroup as="div" className="space-y-3" stagger={0.06}>
          {items.map((item, i) => {
            const isOpen = open === i;
            const id = `faq-${i}`;
            return (
              <RevealItem key={item.q} kind="up">
                <div
                  className={cn(
                    "rounded-2xl ring-1 transition-all duration-500",
                    isOpen ? "bg-white shadow-[0_20px_50px_-30px_rgb(20_84_237/0.45)] ring-electric/20" : "bg-ice/70 ring-navy/[0.05] hover:ring-navy/15",
                  )}
                >
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`${id}-panel`}
                      id={`${id}-button`}
                      onClick={() => setOpen(isOpen ? null : i)}
                      className="flex w-full items-center justify-between gap-6 rounded-2xl px-6 py-5 text-left font-display text-[16.5px] font-bold text-navy sm:px-7"
                    >
                      {item.q}
                      <span
                        className={cn(
                          "grid h-9 w-9 shrink-0 place-items-center rounded-full transition-all duration-500",
                          isOpen ? "rotate-45 bg-[linear-gradient(135deg,#16c8f4,#1454ed_50%,#7028ee)] text-white" : "bg-white text-navy/60",
                        )}
                      >
                        <Plus className="h-4 w-4" />
                      </span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`${id}-panel`}
                        role="region"
                        aria-labelledby={`${id}-button`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="px-6 pb-6 text-[15.5px] leading-relaxed text-slate sm:px-7">{item.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </RevealItem>
            );
          })}
        </RevealGroup>
      </div>
    </section>
  );
}
