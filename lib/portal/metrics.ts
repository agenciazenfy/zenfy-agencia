import type { CampaignRow, DailyRow } from "./types";

/* ───────────── Períodos ───────────── */

export type PeriodKey = "hoje" | "ontem" | "7d" | "30d" | "90d" | "max";

export const PERIODS: { key: PeriodKey; label: string; short: string }[] = [
  { key: "hoje", label: "Hoje", short: "Hoje" },
  { key: "ontem", label: "Ontem", short: "Ontem" },
  { key: "7d", label: "Últimos 7 dias", short: "7 dias" },
  { key: "30d", label: "Últimos 30 dias", short: "30 dias" },
  { key: "90d", label: "Últimos 90 dias", short: "90 dias" },
  { key: "max", label: "Todo o período", short: "Máximo" },
];

export const isPeriod = (v: unknown): v is PeriodKey => PERIODS.some((p) => p.key === v);

/** Data de hoje no fuso de Brasília (AAAA-MM-DD). */
export function todayISO(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function addDays(iso: string, days: number) {
  const d = new Date(iso + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function daysBetween(a: string, b: string) {
  return Math.round((new Date(b + "T12:00:00Z").getTime() - new Date(a + "T12:00:00Z").getTime()) / 86400000);
}

export type Range = { start: string; end: string; days: number };

/** Intervalo do período escolhido e o intervalo anterior, de mesmo tamanho, para comparação. */
export function periodRange(key: PeriodKey, daily: DailyRow[], today = todayISO()): { current: Range; previous: Range | null } {
  const mk = (start: string, end: string): Range => ({ start, end, days: daysBetween(start, end) + 1 });
  switch (key) {
    case "hoje":
      return { current: mk(today, today), previous: mk(addDays(today, -1), addDays(today, -1)) };
    case "ontem": {
      const y = addDays(today, -1);
      return { current: mk(y, y), previous: mk(addDays(y, -1), addDays(y, -1)) };
    }
    case "7d":
    case "30d":
    case "90d": {
      const n = key === "7d" ? 7 : key === "30d" ? 30 : 90;
      const start = addDays(today, -(n - 1));
      return { current: mk(start, today), previous: mk(addDays(start, -n), addDays(start, -1)) };
    }
    case "max": {
      const first = daily.length ? daily.reduce((m, r) => (r.date < m ? r.date : m), daily[0].date) : today;
      return { current: mk(first, today), previous: null };
    }
  }
}

export const inRange = (date: string, r: Range) => date >= r.start && date <= r.end;

/* ───────────── Totais ───────────── */

export type Totals = DailyRow & {
  ctr: number; // %
  cpc: number;
  cpm: number;
  cpl: number;
  convRate: number; // leads / cliques (%)
  roas: number;
  days: number;
};

export function totals(rows: DailyRow[], days = rows.length): Totals {
  const s = rows.reduce(
    (a, r) => ({
      spend: a.spend + r.spend,
      impressions: a.impressions + r.impressions,
      reach: a.reach + r.reach,
      clicks: a.clicks + r.clicks,
      leads: a.leads + r.leads,
      conversions: a.conversions + r.conversions,
      revenue: a.revenue + r.revenue,
    }),
    { spend: 0, impressions: 0, reach: 0, clicks: 0, leads: 0, conversions: 0, revenue: 0 },
  );
  return {
    date: "",
    ...s,
    ctr: s.impressions ? (s.clicks / s.impressions) * 100 : 0,
    cpc: s.clicks ? s.spend / s.clicks : 0,
    cpm: s.impressions ? (s.spend / s.impressions) * 1000 : 0,
    cpl: s.leads ? s.spend / s.leads : 0,
    convRate: s.clicks ? (s.leads / s.clicks) * 100 : 0,
    roas: s.spend ? s.revenue / s.spend : 0,
    days,
  };
}

/** Variação percentual (null quando não há base de comparação). */
export function change(current: number, previous: number | undefined | null): number | null {
  if (previous === undefined || previous === null) return null;
  if (!previous) return current ? null : 0;
  return ((current - previous) / previous) * 100;
}

/** Série diária contínua (dias sem dados = zero), para o gráfico. */
export function series(rows: DailyRow[], r: Range): DailyRow[] {
  const map = new Map(rows.map((x) => [x.date, x]));
  const out: DailyRow[] = [];
  const maxDays = Math.min(r.days, 400);
  const start = r.days > maxDays ? addDays(r.end, -(maxDays - 1)) : r.start;
  for (let d = start; d <= r.end; d = addDays(d, 1)) {
    out.push(map.get(d) ?? { date: d, spend: 0, impressions: 0, reach: 0, clicks: 0, leads: 0, conversions: 0, revenue: 0 });
  }
  return out;
}

/** Agrupa por semana quando o período é longo (gráfico mais legível). */
export function bucketize(rows: DailyRow[]): { label: string; row: DailyRow }[] {
  if (rows.length <= 45) return rows.map((r) => ({ label: shortDate(r.date), row: r }));
  const size = rows.length <= 120 ? 7 : 30;
  const out: { label: string; row: DailyRow }[] = [];
  for (let i = 0; i < rows.length; i += size) {
    const chunk = rows.slice(i, i + size);
    const t = totals(chunk);
    out.push({ label: size === 7 ? shortDate(chunk[0].date) : monthLabel(chunk[0].date), row: { ...t, date: chunk[0].date } });
  }
  return out;
}

export function bestDay(rows: DailyRow[], key: keyof Omit<DailyRow, "date"> = "leads") {
  return rows.reduce<DailyRow | null>((best, r) => (r[key] > (best?.[key] ?? 0) ? r : best), null);
}

export type CampaignTotal = { name: string; spend: number; impressions: number; clicks: number; leads: number; cpl: number; ctr: number };

export function campaignTotals(rows: CampaignRow[], r: Range): CampaignTotal[] {
  const map = new Map<string, CampaignTotal>();
  for (const x of rows) {
    if (!inRange(x.date, r)) continue;
    const c = map.get(x.name) ?? { name: x.name, spend: 0, impressions: 0, clicks: 0, leads: 0, cpl: 0, ctr: 0 };
    c.spend += x.spend;
    c.impressions += x.impressions;
    c.clicks += x.clicks;
    c.leads += x.leads;
    map.set(x.name, c);
  }
  return [...map.values()]
    .map((c) => ({ ...c, cpl: c.leads ? c.spend / c.leads : 0, ctr: c.impressions ? (c.clicks / c.impressions) * 100 : 0 }))
    .sort((a, b) => b.leads - a.leads || b.spend - a.spend);
}

/* ───────────── Formatação (pt-BR) ───────────── */

export const brl = (v: number, digits = 2) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v || 0);
export const int = (v: number) => new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 }).format(Math.round(v || 0));
export const compact = (v: number) =>
  Math.abs(v) >= 10000 ? new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 }).format(v) : int(v);
export const pct = (v: number, digits = 1) => `${(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: digits, maximumFractionDigits: digits })}%`;

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
export function shortDate(iso: string) {
  const [, m, d] = iso.split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1]}`;
}
export function monthLabel(iso: string) {
  const [y, m] = iso.split("-");
  return `${MONTHS[Number(m) - 1]}/${y.slice(2)}`;
}
export function longDate(iso: string) {
  return new Date(iso + "T12:00:00").toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
}
export function dateBr(iso: string) {
  return new Date(iso + "T12:00:00").toLocaleDateString("pt-BR");
}
