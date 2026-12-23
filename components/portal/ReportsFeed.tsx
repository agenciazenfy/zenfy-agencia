"use client";

import { useMemo, useState } from "react";
import { FileText, TrendingUp, ListChecks, Wrench, Search } from "lucide-react";
import type { PortalReport } from "@/lib/portal/types";
import { addDays, longDate, todayISO } from "@/lib/portal/metrics";
import { Card, EmptyState } from "./ui";
import { cn } from "@/lib/utils";

const FILTERS = [
  { key: "all", label: "Todos" },
  { key: "7", label: "7 dias" },
  { key: "30", label: "30 dias" },
] as const;

const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

/** Relatórios publicados pela equipe Zenfy, do mais recente para o mais antigo. */
export function ReportsFeed({ reports }: { reports: PortalReport[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");
  const [query, setQuery] = useState("");

  const list = useMemo(() => {
    const t = todayISO();
    const q = query.trim().toLowerCase();
    return reports.filter((r) => {
      if (filter !== "all" && r.date < addDays(t, -(Number(filter) - 1))) return false;
      if (q && ![r.title, r.workDone, r.results, r.nextSteps].join(" ").toLowerCase().includes(q)) return false;
      return true;
    });
  }, [reports, filter, query]);

  const groups = useMemo(() => {
    const g: { key: string; label: string; items: PortalReport[] }[] = [];
    for (const r of list) {
      const [y, m] = r.date.split("-");
      const key = `${y}-${m}`;
      let grp = g.find((x) => x.key === key);
      if (!grp) g.push((grp = { key, label: `${MONTHS[Number(m) - 1]} de ${y}`, items: [] }));
      grp.items.push(r);
    }
    return g;
  }, [list]);

  return (
    <div className="space-y-6">
      <div className="portal-in">
        <h1 className="font-display text-[26px] font-extrabold tracking-[-0.02em] sm:text-[32px]">Relatórios</h1>
        <p className="mt-1 max-w-2xl text-[14.5px] text-white/60">
          Tudo o que a equipe Zenfy fez nas suas campanhas, o que mudou nos resultados e os próximos passos, explicado de forma simples.
        </p>
      </div>

      {!reports.length ? (
        <EmptyState icon={<FileText className="h-6 w-6" />} title="Nenhum relatório ainda" text="Quando a equipe publicar o primeiro relatório, você recebe uma notificação e ele aparece aqui." />
      ) : (
        <>
          <div className="portal-in flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div role="tablist" aria-label="Filtrar relatórios" className="inline-flex gap-1 self-start rounded-2xl bg-white/[0.04] p-1 ring-1 ring-white/[0.08]">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  role="tab"
                  aria-selected={filter === f.key}
                  data-ripple
                  onClick={() => setFilter(f.key)}
                  className={cn(
                    "relative overflow-hidden rounded-xl px-3.5 py-2 font-display text-[13.5px] font-semibold transition",
                    filter === f.key ? "bg-[linear-gradient(135deg,#1e6bff,#7028ee)] text-white" : "text-white/55 hover:text-white",
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <label className="relative block sm:w-72">
              <span className="sr-only">Buscar nos relatórios</span>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" aria-hidden="true" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar (ex.: criativo, cliques)"
                className="h-11 w-full rounded-xl bg-white/[0.05] pl-10 pr-3 text-[14px] text-white placeholder:text-white/35 outline-none ring-1 ring-white/[0.08] transition focus:ring-2 focus:ring-cyan/60"
              />
            </label>
          </div>

          {!list.length && <p className="text-[14px] text-white/55">Nenhum relatório encontrado com esse filtro.</p>}

          {groups.map((g) => (
            <section key={g.key} aria-label={g.label}>
              <h2 className="mb-3 text-[12px] font-semibold uppercase tracking-[0.16em] text-white/40">{g.label}</h2>
              <ol className="relative space-y-4 border-l border-white/[0.08] pl-5 sm:pl-7">
                {g.items.map((r, i) => (
                  <li key={r.id} className="relative">
                    <span className="absolute -left-[27px] top-6 grid h-3.5 w-3.5 place-items-center rounded-full bg-[#070a1c] ring-2 ring-cyan sm:-left-[35px]" aria-hidden="true" />
                    <Card className="portal-in p-5 sm:p-6" style={{ "--i": i } as React.CSSProperties}>
                      <p className="text-[12.5px] font-medium text-white/45">{longDate(r.date).replace(/^./, (c) => c.toUpperCase())}</p>
                      <h3 className="mt-1 font-display text-[18px] font-bold">{r.title}</h3>

                      {r.results && (
                        <div className="mt-4 rounded-xl bg-[linear-gradient(135deg,rgb(16_185_129/0.14),rgb(22_200_244/0.08))] p-4 ring-1 ring-emerald-400/20">
                          <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-emerald-300">
                            <TrendingUp className="h-4 w-4" aria-hidden="true" /> Resultado
                          </p>
                          <p className="mt-1.5 text-[15px] leading-relaxed text-white/90">{r.results}</p>
                        </div>
                      )}

                      <div className="mt-4 grid gap-4 md:grid-cols-2">
                        <div>
                          <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-white/45">
                            <Wrench className="h-4 w-4 text-cyan" aria-hidden="true" /> O que foi feito
                          </p>
                          <p className="mt-1.5 whitespace-pre-line text-[14.5px] leading-relaxed text-white/75">{r.workDone}</p>
                        </div>
                        {r.nextSteps && (
                          <div>
                            <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-white/45">
                              <ListChecks className="h-4 w-4 text-violet" aria-hidden="true" /> Próximos passos
                            </p>
                            <p className="mt-1.5 whitespace-pre-line text-[14.5px] leading-relaxed text-white/75">{r.nextSteps}</p>
                          </div>
                        )}
                      </div>
                    </Card>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </>
      )}
    </div>
  );
}
