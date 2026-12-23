"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Wallet,
  Users,
  Target,
  Eye,
  MousePointerClick,
  Percent,
  Sparkles,
  FileText,
  Globe,
  ArrowRight,
  Receipt,
  Radio,
  TrendingUp,
  Info,
} from "lucide-react";
import type { PortalData } from "@/lib/portal/types";
import {
  brl,
  bucketize,
  campaignTotals,
  change,
  compact,
  dateBr,
  int,
  inRange,
  isPeriod,
  periodRange,
  PERIODS,
  pct,
  series,
  addDays,
  todayISO,
  totals,
  type PeriodKey,
} from "@/lib/portal/metrics";
import { Card, CountUp, Delta, EmptyState, PButton, SectionTitle } from "./ui";
import { PeriodTabs } from "./PeriodTabs";
import { TrendChart, type ChartPoint } from "./TrendChart";
import { SUGGESTED_QUESTIONS } from "@/lib/portal/ai";
import { cn } from "@/lib/utils";

type MetricKey = "leads" | "spend" | "clicks" | "impressions";
const CHART_METRICS: { key: MetricKey; label: string; fmt: (n: number) => string }[] = [
  { key: "leads", label: "Leads", fmt: (n) => int(n) },
  { key: "spend", label: "Investimento", fmt: (n) => brl(n) },
  { key: "clicks", label: "Cliques", fmt: (n) => int(n) },
  { key: "impressions", label: "Visualizações", fmt: (n) => int(n) },
];

function ago(iso: string | null) {
  if (!iso) return null;
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 2) return "agora mesmo";
  if (m < 60) return `há ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `há ${h} h`;
  return `em ${new Date(iso).toLocaleDateString("pt-BR")}`;
}

export function Dashboard({
  data,
  base,
  initialPeriod = "30d",
  paths,
}: {
  data: PortalData;
  base: string;
  initialPeriod?: PeriodKey;
  /** Endereços dos atalhos (a prévia do admin aponta para as abas de edição). */
  paths?: { reports: string; sites: string; ai: string };
}) {
  const P = paths ?? { reports: `${base}/relatorios`, sites: `${base}/sites`, ai: `${base}/ia` };
  const [period, setPeriod] = useState<PeriodKey>(initialPeriod);
  const [metric, setMetric] = useState<MetricKey>("leads");
  const today = todayISO();

  // Lembra o período escolhido no endereço (?periodo=) para recarregar/compartilhar.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("periodo");
    if (isPeriod(p)) setPeriod(p);
  }, []);
  const choose = (p: PeriodKey) => {
    setPeriod(p);
    const url = new URL(window.location.href);
    url.searchParams.set("periodo", p);
    window.history.replaceState(null, "", url);
  };

  const { current, previous } = useMemo(() => periodRange(period, data.daily, today), [period, data.daily, today]);
  const cur = useMemo(() => totals(data.daily.filter((r) => inRange(r.date, current)), current.days), [data.daily, current]);
  const prev = useMemo(() => (previous ? totals(data.daily.filter((r) => inRange(r.date, previous)), previous.days) : null), [data.daily, previous]);

  // Hoje/Ontem: o gráfico mostra os últimos 14 dias com o dia escolhido em destaque.
  const chartRange = current.days < 7 ? { start: addDays(current.end, -13), end: current.end, days: 14 } : current;
  const points: ChartPoint[] = useMemo(() => {
    const s = series(data.daily, chartRange);
    return bucketize(s).map((b) => ({ ...b, highlight: current.days < 7 && inRange(b.row.date, current) }));
  }, [data.daily, chartRange.start, chartRange.end, current]); // eslint-disable-line react-hooks/exhaustive-deps

  const camps = useMemo(() => campaignTotals(data.campaigns, current).slice(0, 5), [data.campaigns, current]);
  const hasData = data.daily.some((r) => r.spend || r.impressions || r.leads);
  const periodLabel = PERIODS.find((p) => p.key === period)!.label;
  const firstName = data.userName.split(" ")[0];
  const chartMetric = CHART_METRICS.find((m) => m.key === metric)!;

  const kpis = [
    { label: "Investimento", icon: Wallet, value: cur.spend, fmt: (n: number) => brl(n), delta: change(cur.spend, prev?.spend), invert: false, neutral: true, hint: "Quanto foi investido em anúncios" },
    { label: "Leads", icon: Users, value: cur.leads, fmt: (n: number) => int(n), delta: change(cur.leads, prev?.leads), hint: "Contatos interessados que chegaram" },
    { label: "Custo por lead", icon: Target, value: cur.cpl, fmt: (n: number) => (cur.leads ? brl(n) : "—"), delta: cur.leads && prev?.leads ? change(cur.cpl, prev.cpl) : null, invert: true, hint: "Investimento ÷ leads (quanto menor, melhor)" },
    { label: "Visualizações", icon: Eye, value: cur.impressions, fmt: (n: number) => compact(n), delta: change(cur.impressions, prev?.impressions), hint: cur.reach ? `${int(cur.reach)} pessoas alcançadas` : "Vezes que os anúncios apareceram" },
    { label: "Cliques", icon: MousePointerClick, value: cur.clicks, fmt: (n: number) => int(n), delta: change(cur.clicks, prev?.clicks), hint: `Custo por clique: ${cur.clicks ? brl(cur.cpc) : "—"}` },
    { label: "Taxa de cliques (CTR)", icon: Percent, value: cur.ctr, fmt: (n: number) => pct(n, 2), delta: change(cur.ctr, prev?.ctr), hint: "De cada 100 que viram, quantos clicaram" },
  ];

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="portal-in flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[13px] font-medium text-cyan">{data.companyName}</p>
          <h1 className="mt-1 font-display text-[26px] font-extrabold tracking-[-0.02em] sm:text-[32px]">Olá, {firstName} 👋</h1>
          <p className="mt-1 text-[14.5px] text-white/60">
            Seus resultados de tráfego: <span className="font-semibold text-white/85">{periodLabel.toLowerCase()}</span>
            {data.updatedAt && <span className="text-white/40"> · atualizado {ago(data.updatedAt)}</span>}
          </p>
        </div>
        <PeriodTabs value={period} onChange={choose} />
      </div>

      {data.pendingInvoice && (
        <Card glow={false} className="portal-in flex flex-col gap-3 border-l-4 border-amber-400/70 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Receipt className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden="true" />
            <p className="text-[14px] text-white/80">
              <strong className="text-white">Pagamento pendente:</strong> {data.pendingInvoice.description} · {brl(data.pendingInvoice.amount)}
              {data.pendingInvoice.dueDate && ` · vence em ${dateBr(data.pendingInvoice.dueDate)}`}
            </p>
          </div>
          {data.pendingInvoice.url && (
            <PButton href={data.pendingInvoice.url} external variant="soft">Pagar agora</PButton>
          )}
        </Card>
      )}

      {!hasData ? (
        <EmptyState
          icon={<Radio className="h-6 w-6" />}
          title="Seu painel está pronto!"
          text="Assim que a sua primeira campanha for conectada, os resultados aparecem aqui automaticamente: investimento, leads, visualizações e muito mais. Enquanto isso, você já pode ver seus sites e relatórios."
        >
          <PButton href={P.reports} variant="soft"><FileText className="h-4 w-4" /> Relatórios</PButton>
          <PButton href={P.sites} variant="soft"><Globe className="h-4 w-4" /> Meus sites</PButton>
        </EmptyState>
      ) : (
        <>
          {/* Números principais */}
          <section aria-label="Números principais" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 2xl:grid-cols-6">
            {kpis.map((k, i) => (
              <Card key={k.label} className="portal-in p-4 sm:p-5" style={{ "--i": i } as React.CSSProperties}>
                <div className="flex items-start justify-between gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/[0.06] text-cyan ring-1 ring-white/[0.08]">
                    <k.icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  {!k.neutral && <Delta value={k.delta} invert={k.invert} />}
                  {k.neutral && k.delta !== null && <Delta value={k.delta} className="!bg-white/[0.06] !text-white/60" />}
                </div>
                <p className="mt-4 text-[13px] font-medium text-white/55">{k.label}</p>
                <p className="mt-0.5 font-display text-[22px] font-extrabold tracking-[-0.02em] sm:text-[26px]">
                  <CountUp value={k.value} format={k.fmt} />
                </p>
                <p className="mt-1 line-clamp-2 text-[12px] leading-snug text-white/40">{k.hint}</p>
              </Card>
            ))}
          </section>

          {/* Gráfico + Funil */}
          <div className="grid gap-4 xl:grid-cols-[1.65fr_1fr]">
            <Card className="portal-in p-4 sm:p-6" style={{ "--i": 2 } as React.CSSProperties}>
              <SectionTitle
                title="Evolução"
                subtitle={current.days < 7 ? "Últimos 14 dias (dia escolhido em destaque)" : points.length < current.days ? "Agrupado por semana/mês para facilitar a leitura" : "Dia a dia no período escolhido"}
                right={
                  <div className="flex flex-wrap gap-1" role="tablist" aria-label="Métrica do gráfico">
                    {CHART_METRICS.map((m) => (
                      <button
                        key={m.key}
                        type="button"
                        role="tab"
                        aria-selected={metric === m.key}
                        data-ripple
                        onClick={() => setMetric(m.key)}
                        className={cn(
                          "relative overflow-hidden rounded-lg px-2.5 py-1.5 text-[12.5px] font-semibold transition",
                          metric === m.key ? "bg-white/[0.1] text-white ring-1 ring-white/15" : "text-white/50 hover:text-white",
                        )}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                }
              />
              <TrendChart
                points={points}
                barKey={metric}
                barLabel={chartMetric.label}
                formatBar={chartMetric.fmt}
                lineKey={metric === "spend" ? "leads" : "spend"}
                lineLabel={metric === "spend" ? "Leads" : "Investimento"}
                formatLine={metric === "spend" ? (n) => int(n) : (n) => brl(n)}
              />
              <div className="mt-2 flex flex-wrap gap-4 text-[12px] text-white/50">
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-cyan" /> {chartMetric.label} (barras)</span>
                <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 rounded bg-violet" /> {metric === "spend" ? "Leads" : "Investimento"} (linha)</span>
              </div>
            </Card>

            <Funnel cur={cur} />
          </div>

          {/* Campanhas + Atalhos */}
          <div className="grid gap-4 xl:grid-cols-[1.65fr_1fr]">
            <Card className="portal-in p-4 sm:p-6" style={{ "--i": 4 } as React.CSSProperties}>
              <SectionTitle title="Campanhas que mais trouxeram leads" subtitle={periodLabel} />
              {camps.length ? (
                <ul className="space-y-3">
                  {camps.map((c, i) => {
                    const max = camps[0].leads || 1;
                    return (
                      <li key={c.name} className="rounded-xl bg-white/[0.03] p-3 ring-1 ring-white/[0.05]">
                        <div className="flex items-center justify-between gap-3">
                          <p className="min-w-0 truncate text-[14px] font-semibold"><span className="mr-2 text-white/35">{i + 1}</span>{c.name}</p>
                          <p className="shrink-0 font-display text-[15px] font-bold tabular-nums">{int(c.leads)} <span className="text-[12px] font-medium text-white/45">leads</span></p>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                          <div className="portal-grow h-full rounded-full bg-[linear-gradient(90deg,#16c8f4,#1454ed,#7028ee)]" style={{ width: `${Math.max(4, (c.leads / max) * 100)}%` }} />
                        </div>
                        <p className="mt-2 text-[12px] text-white/45">
                          {brl(c.spend)} investidos · custo por lead {c.leads ? brl(c.cpl) : "—"} · CTR {pct(c.ctr, 2)}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="flex items-start gap-3 rounded-xl bg-white/[0.03] p-4 text-[14px] text-white/60 ring-1 ring-white/[0.05]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan" aria-hidden="true" />
                  O detalhamento por campanha aparece quando a conta de anúncios está conectada ao painel. A equipe publica os destaques na aba Relatórios.
                </div>
              )}
            </Card>

            <div className="grid gap-4">
              <Card className="portal-in overflow-hidden p-5 sm:p-6" style={{ "--i": 5 } as React.CSSProperties}>
                <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-violet/25 blur-3xl" />
                <div className="relative">
                  <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-cyan">
                    <Sparkles className="h-4 w-4" aria-hidden="true" /> Pergunte para a IA
                  </p>
                  <p className="mt-2 font-display text-[17px] font-bold">Tire dúvidas sobre os seus resultados em segundos.</p>
                  <div className="mt-4 flex flex-col gap-2">
                    {[SUGGESTED_QUESTIONS[0], SUGGESTED_QUESTIONS[3], SUGGESTED_QUESTIONS[7]].map((q) => (
                      <Link
                        key={q}
                        href={`${P.ai}${P.ai.includes("?") ? "&" : "?"}q=${encodeURIComponent(q)}`}
                        data-ripple
                        className="relative flex items-center justify-between gap-2 overflow-hidden rounded-xl bg-white/[0.05] px-3.5 py-2.5 text-[13.5px] text-white/85 ring-1 ring-white/[0.07] transition hover:bg-white/[0.09]"
                      >
                        {q}
                        <ArrowRight className="h-4 w-4 shrink-0 text-white/40" aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </div>
              </Card>
              <Link href={P.sites} data-ripple className="portal-card portal-in relative flex items-center gap-4 overflow-hidden rounded-[20px] p-5 transition hover:-translate-y-0.5" style={{ "--i": 6 } as React.CSSProperties}>
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/[0.06] text-cyan ring-1 ring-white/[0.08]"><Globe className="h-5 w-5" aria-hidden="true" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[15px] font-bold">Meus sites</span>
                  <span className="block text-[13px] text-white/50">{data.sites.length ? `${data.sites.length} ${data.sites.length === 1 ? "site criado" : "sites criados"} pela Zenfy` : "Seus sites aparecerão aqui"}</span>
                </span>
                <ArrowRight className="h-5 w-5 text-white/40" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </>
      )}

      {/* Últimos relatórios */}
      <Card className="portal-in p-4 sm:p-6" style={{ "--i": 7 } as React.CSSProperties}>
        <SectionTitle
          title="Últimos relatórios da equipe"
          subtitle="O que a Zenfy fez e o que mudou nos resultados"
          right={<PButton href={P.reports} variant="ghost" className="min-h-9 px-3 text-[13px]">Ver todos <ArrowRight className="h-4 w-4" /></PButton>}
        />
        {data.reports.length ? (
          <ul className="grid gap-3 md:grid-cols-2">
            {data.reports.slice(0, 2).map((r) => (
              <li key={r.id} className="rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/[0.05]">
                <p className="text-[12px] font-medium text-white/45">{dateBr(r.date)}</p>
                <p className="mt-1 font-display text-[15.5px] font-bold">{r.title}</p>
                {r.results ? (
                  <p className="mt-2 flex gap-2 text-[14px] leading-relaxed text-white/75">
                    <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
                    <span className="line-clamp-3">{r.results}</span>
                  </p>
                ) : (
                  <p className="mt-2 line-clamp-3 text-[14px] leading-relaxed text-white/65">{r.workDone}</p>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[14px] text-white/55">A equipe ainda não publicou relatórios. Eles aparecem aqui assim que forem publicados.</p>
        )}
      </Card>
    </div>
  );
}

/** Funil: visualizações → cliques → leads → vendas (estilo do painel de referência). */
function Funnel({ cur }: { cur: ReturnType<typeof totals> }) {
  const steps = [
    { label: "Visualizações", value: cur.impressions, fmt: compact },
    { label: "Cliques", value: cur.clicks, fmt: int },
    { label: "Leads", value: cur.leads, fmt: int },
    ...(cur.conversions ? [{ label: "Vendas", value: cur.conversions, fmt: int }] : []),
  ];
  const first = steps[0].value || 1;
  return (
    <Card className="portal-in p-4 sm:p-6" style={{ "--i": 3 } as React.CSSProperties}>
      <SectionTitle title="Funil de resultados" subtitle="Quantas pessoas passam de uma etapa para a outra" />
      <div className={cn("grid gap-2", steps.length === 4 ? "grid-cols-4" : "grid-cols-3")}>
        {steps.map((s, i) => {
          // escala suave (raiz) para as etapas menores continuarem visíveis
          const h = Math.max(6, Math.sqrt(s.value / first) * 100);
          const rate = i > 0 && steps[i - 1].value ? (s.value / steps[i - 1].value) * 100 : null;
          return (
            <div key={s.label} className="relative">
              <p className="truncate text-[11.5px] font-medium text-white/50" title={s.label}>{s.label}</p>
              <p className="font-display text-[17px] font-extrabold tabular-nums sm:text-[19px]">
                <CountUp value={s.value} format={s.fmt} />
              </p>
              <div className="portal-hatch relative mt-2 h-36 overflow-hidden rounded-xl ring-1 ring-white/[0.07] sm:h-44">
                <div
                  className="portal-rise absolute inset-x-0 bottom-0 rounded-xl bg-[linear-gradient(180deg,#5eead4,#16c8f4_40%,#1454ed)] shadow-[0_0_30px_-6px_rgb(22_200_244/0.7)]"
                  style={{ height: `${h}%`, animationDelay: `${i * 120}ms` }}
                />
              </div>
              {rate !== null && (
                <span className="absolute -left-3 top-[58%] z-10 rounded-full bg-[#0d1336] px-1.5 py-0.5 text-[10.5px] font-bold tabular-nums text-white ring-1 ring-white/15 sm:-left-4 sm:px-2 sm:text-[11px]">
                  {rate >= 10 ? Math.round(rate) : rate.toFixed(1)}%
                </span>
              )}
            </div>
          );
        })}
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-3 text-[13px]">
        <div className="rounded-xl bg-white/[0.03] p-3 ring-1 ring-white/[0.05]">
          <dt className="text-white/50">Cliques que viraram leads</dt>
          <dd className="mt-0.5 font-display text-[17px] font-bold">{pct(cur.convRate)}</dd>
        </div>
        <div className="rounded-xl bg-white/[0.03] p-3 ring-1 ring-white/[0.05]">
          <dt className="text-white/50">{cur.revenue ? "Retorno (ROAS)" : "Custo por clique"}</dt>
          <dd className="mt-0.5 font-display text-[17px] font-bold">{cur.revenue ? `${cur.roas.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}x` : cur.clicks ? brl(cur.cpc) : "—"}</dd>
        </div>
      </dl>
    </Card>
  );
}
