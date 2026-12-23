"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, FolderOpen } from "lucide-react";
import type { PortfolioCategory, PortfolioProject } from "@/types/portfolio";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const CATEGORY_LABELS: Record<PortfolioCategory, string> = {
  site: "Sites",
  landing_page: "Landing pages",
  sistema: "Sistemas",
  video: "Vídeos",
  criativo: "Criativos",
  case: "Cases de sucesso",
};

const labelOf = (p: PortfolioProject) => (p.category ? CATEGORY_LABELS[p.category] : null) ?? p.service ?? "Projeto";

/**
 * Portfólio da Zenfy — os projetos vêm do painel admin (tabela `portfolio_projects`, somente publicados).
 * - Categorias sem projetos são ocultadas.
 * - Na página inicial (`compact`), a seção inteira só aparece quando houver projetos em destaque.
 */
export function PortfolioSection({ projects, compact = false }: { projects: PortfolioProject[]; compact?: boolean }) {
  const [filter, setFilter] = useState<PortfolioCategory | "all">("all");

  const categories = useMemo(
    () => (Object.keys(CATEGORY_LABELS) as PortfolioCategory[]).filter((c) => projects.some((p) => p.category === c)),
    [projects],
  );

  if (compact && projects.length === 0) return null;

  const list = (filter === "all" ? projects : projects.filter((p) => p.category === filter)).slice(0, compact ? 4 : undefined);

  return (
    <section className="relative bg-white py-24 sm:py-32">
      <div className="container-x">
        <SectionHeading
          eyebrow={compact ? "Portfólio" : "Projetos publicados"}
          title={compact ? "Projetos desenvolvidos pela Zenfy." : "Trabalhos reais, com o desafio e a solução de cada um."}
          highlight={compact ? ["Zenfy"] : ["desafio", "solução"]}
        />

        {projects.length === 0 ? (
          <Reveal kind="up" className="mt-12">
            <div className="relative mx-auto max-w-3xl overflow-hidden rounded-[1.75rem] bg-ice p-10 text-center ring-1 ring-navy/[0.06] sm:p-14">
              <div className="grid-overlay-light absolute inset-0" aria-hidden="true" />
              <div className="relative">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white text-electric shadow-sm ring-1 ring-navy/[0.06]">
                  <FolderOpen className="h-6 w-6" />
                </span>
                <h3 id="portfolio-title" className="mt-6 text-[26px] font-bold text-navy sm:text-[30px]">
                  Nossos cases estão sendo organizados.
                </h3>
                <p className="mx-auto mt-4 max-w-xl text-[16px] leading-relaxed text-slate">
                  Em breve, você encontrará aqui projetos reais desenvolvidos pela Zenfy, com o desafio identificado, a solução construída e os
                  resultados comprovados, quando disponíveis. Enquanto isso, podemos apresentar nosso trabalho em uma reunião estratégica.
                </p>
                <div className="mt-8 flex justify-center">
                  <Button href="/contato" event="meeting_request_click" eventLabel="portfolio_empty">
                    Agendar reunião estratégica
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        ) : (
          <>
            {!compact && categories.length > 1 && (
              <div className="mt-10 flex flex-wrap gap-2" role="tablist" aria-label="Filtrar projetos por categoria">
                {[{ id: "all" as const, label: "Todos" }, ...categories.map((c) => ({ id: c, label: CATEGORY_LABELS[c] }))].map((c) => (
                  <button
                    key={c.id}
                    role="tab"
                    aria-selected={filter === c.id}
                    onClick={() => setFilter(c.id)}
                    className={cn(
                      "relative rounded-full px-4 py-2 font-display text-[14px] font-semibold transition-colors",
                      filter === c.id ? "text-white" : "text-navy/60 ring-1 ring-navy/10 hover:text-navy",
                    )}
                  >
                    {filter === c.id && <motion.span layoutId="pf-pill" className="absolute inset-0 rounded-full bg-navy" />}
                    <span className="relative">{c.label}</span>
                  </button>
                ))}
              </div>
            )}
            <motion.div layout className="mt-10 grid gap-6 md:grid-cols-2">
              <AnimatePresence mode="popLayout">
                {list.map((p) => {
                  const isVideo = p.media_type === "video" && p.video_url;
                  return (
                    <motion.article
                      key={p.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      className="group overflow-hidden rounded-[1.5rem] bg-ice ring-1 ring-navy/[0.06]"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-electric/10 to-violet/10">
                        {isVideo ? (
                          <video controls preload="none" playsInline poster={p.image_url || undefined} className="h-full w-full bg-ink object-cover">
                            <source src={p.video_url || ""} />
                          </video>
                        ) : p.image_url ? (
                          <img
                            src={p.image_url}
                            alt={p.name}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="grid h-full place-items-center font-display text-[14px] font-semibold text-navy/40">Projeto Zenfy</div>
                        )}
                      </div>
                      <div className="p-7">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-display text-[12px] font-semibold uppercase tracking-[0.16em] text-electric">{labelOf(p)}</p>
                          {p.category === "case" && (
                            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-display text-[11px] font-semibold text-emerald-700">Resultado real</span>
                          )}
                        </div>
                        <h3 className="mt-2 text-[22px] font-bold text-navy">{p.name}</h3>
                        {p.client_name && <p className="mt-1 text-[14px] font-medium text-slate">{p.client_name}</p>}
                        {p.description && <p className="mt-3 text-[15px] leading-relaxed text-slate">{p.description}</p>}
                        {(p.objective || p.work_done || p.results) && (
                          <dl className="mt-4 space-y-3 text-[15px] leading-relaxed">
                            {p.objective && (
                              <div>
                                <dt className="font-semibold text-navy">Desafio identificado</dt>
                                <dd className="text-slate">{p.objective}</dd>
                              </div>
                            )}
                            {p.work_done && (
                              <div>
                                <dt className="font-semibold text-navy">Solução desenvolvida</dt>
                                <dd className="text-slate">{p.work_done}</dd>
                              </div>
                            )}
                            {p.results && (
                              <div>
                                <dt className="font-semibold text-navy">Resultados</dt>
                                <dd className="text-slate">{p.results}</dd>
                              </div>
                            )}
                          </dl>
                        )}
                        {p.technologies && p.technologies.length > 0 && (
                          <ul className="mt-4 flex flex-wrap gap-1.5">
                            {p.technologies.map((t) => (
                              <li key={t} className="rounded-full bg-white px-2.5 py-1 text-[12px] font-medium text-navy/70 ring-1 ring-navy/[0.07]">
                                {t}
                              </li>
                            ))}
                          </ul>
                        )}
                        {p.url && (
                          <a href={p.url} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-1.5 font-display text-[14px] font-semibold text-electric">
                            Ver projeto <ArrowUpRight className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </motion.div>
            {compact && (
              <div className="mt-10">
                <Link href="/portfolio" className="font-display font-semibold text-electric">
                  Ver portfólio completo →
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
