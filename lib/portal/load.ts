import "server-only";
import { requireClientPortal } from "@/lib/client-portal";
import { syncMetaIfStale } from "@/lib/meta-ads";
import { addDays, daysBetween, todayISO } from "./metrics";
import type { CampaignRow, DailyRow, PortalData, PortalReport, PortalSite } from "./types";

const num = (v: unknown) => {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
};
const empty = (date: string): DailyRow => ({ date, spend: 0, impressions: 0, reach: 0, clicks: 0, leads: 0, conversions: 0, revenue: 0 });
const platformKey = (p: string | null | undefined) => {
  const s = (p ?? "").toLowerCase();
  if (s.includes("google")) return "google_ads";
  if (s.includes("meta") || s.includes("facebook") || s.includes("instagram")) return "meta_ads";
  return s || "outro";
};

/**
 * Carrega tudo o que o painel do cliente mostra, já normalizado:
 * - métricas automáticas (Meta/Google, tabela ad_daily_metrics, nível conta) e
 * - números lançados pela equipe no admin (tabela traffic_reports; períodos maiores que 1 dia
 *   são distribuídos igualmente entre os dias, para os filtros de período funcionarem).
 * Quando há número automático e manual da mesma plataforma no mesmo dia, vale o automático.
 */
export async function loadPortalData({ metrics = true }: { metrics?: boolean } = {}): Promise<PortalData> {
  const { supabase, profile, client, company } = await requireClientPortal();
  return loadPortalDataFor(supabase, client?.id ?? null, company?.name ?? "Sua empresa", profile.name, { metrics });
}

type Db = Awaited<ReturnType<typeof requireClientPortal>>["supabase"];

/** Mesmo carregamento, para qualquer cliente (usado também na prévia do admin). */
export async function loadPortalDataFor(supabase: Db, clientId: string | null, companyName: string, userName: string, { metrics = true }: { metrics?: boolean } = {}): Promise<PortalData> {
  const client = clientId ? { id: clientId } : null;
  const base: PortalData = {
    companyName,
    userName,
    daily: [],
    campaigns: [],
    reports: [],
    sites: [],
    updatedAt: null,
    source: "none",
    pendingInvoice: null,
  };
  if (!client) return base;

  if (metrics) await syncMetaIfStale(client.id, 20).catch(() => null);

  const since = addDays(todayISO(), -365);
  const none = Promise.resolve({ data: [] as Record<string, unknown>[] });
  const [autoRes, campRes, manualRes, reportsRes, sitesRes, integrationRes, invoiceRes] = await Promise.all([
    !metrics ? none : supabase
      .from("ad_daily_metrics")
      .select("date,provider,spend,impressions,reach,clicks,link_clicks,leads,conversions,revenue,updated_at")
      .eq("client_id", client.id)
      .eq("level", "account")
      .gte("date", since)
      .order("date", { ascending: true })
      .limit(2000),
    !metrics ? none : supabase
      .from("ad_daily_metrics")
      .select("date,campaign_name,spend,impressions,clicks,link_clicks,leads")
      .eq("client_id", client.id)
      .eq("level", "campaign")
      .gte("date", since)
      .limit(5000),
    !metrics ? none : supabase.from("traffic_reports").select("*").eq("client_id", client.id).order("period_end", { ascending: false }).limit(800),
    supabase.from("client_daily_updates").select("*").eq("client_id", client.id).order("update_date", { ascending: false }).limit(90),
    supabase.from("client_sites").select("*").eq("client_id", client.id).order("created_at", { ascending: false }),
    supabase.from("analytics_integrations").select("last_synced_at").eq("client_id", client.id).order("last_synced_at", { ascending: false }).limit(1),
    supabase.from("invoices").select("description,amount,due_date,payment_url,status").eq("client_id", client.id).in("status", ["pendente", "atrasado"]).order("due_date", { ascending: true }).limit(1),
  ]);

  const byDate = new Map<string, DailyRow>();
  const autoKeys = new Set<string>();
  let lastUpdate: string | null = null;

  for (const r of (autoRes.data ?? []) as Record<string, unknown>[]) {
    const date = String(r.date);
    autoKeys.add(`${date}|${r.provider}`);
    const row = byDate.get(date) ?? empty(date);
    const linkClicks = num(r.link_clicks);
    row.spend += num(r.spend);
    row.impressions += num(r.impressions);
    row.reach += num(r.reach);
    row.clicks += linkClicks > 0 ? linkClicks : num(r.clicks);
    row.leads += num(r.leads);
    row.conversions += num(r.conversions);
    row.revenue += num(r.revenue);
    byDate.set(date, row);
    if (typeof r.updated_at === "string" && (!lastUpdate || r.updated_at > lastUpdate)) lastUpdate = r.updated_at;
  }

  let usedManual = false;
  for (const r of (manualRes.data ?? []) as Record<string, unknown>[]) {
    const start = String(r.period_start);
    const end = String(r.period_end);
    const span = Math.max(1, Math.min(366, daysBetween(start, end) + 1));
    const key = platformKey(r.platform as string);
    for (let i = 0; i < span; i++) {
      const date = addDays(start, i);
      if (date < since) continue;
      if (autoKeys.has(`${date}|${key}`)) continue;
      const row = byDate.get(date) ?? empty(date);
      row.spend += num(r.spend) / span;
      row.impressions += num(r.impressions) / span;
      row.clicks += num(r.clicks) / span;
      row.leads += num(r.leads) / span;
      row.conversions += num(r.conversions) / span;
      row.revenue += num(r.revenue) / span;
      byDate.set(date, row);
      usedManual = true;
    }
    const created = (r.updated_at ?? r.created_at) as string | undefined;
    if (created && (!lastUpdate || created > lastUpdate)) lastUpdate = created;
  }

  const campaigns: CampaignRow[] = ((campRes.data ?? []) as Record<string, unknown>[]).map((r) => {
    const linkClicks = num(r.link_clicks);
    return {
      date: String(r.date),
      name: String(r.campaign_name || "Campanha"),
      spend: num(r.spend),
      impressions: num(r.impressions),
      clicks: linkClicks > 0 ? linkClicks : num(r.clicks),
      leads: num(r.leads),
    };
  });

  const reports: PortalReport[] = ((reportsRes.data ?? []) as Record<string, unknown>[]).map((r) => ({
    id: String(r.id),
    date: String(r.update_date),
    title: String(r.title || "Atualização do dia"),
    workDone: String(r.work_done || ""),
    results: (r.results as string) || null,
    nextSteps: (r.next_steps as string) || null,
  }));

  const sites: PortalSite[] = ((sitesRes.data ?? []) as Record<string, unknown>[])
    .filter((s) => s.status !== "arquivado")
    .map((s) => ({
      id: String(s.id),
      name: String(s.name),
      url: (s.url as string) || null,
      domain: (s.domain as string) || null,
      platform: (s.platform as string) || null,
      status: String(s.status || "ativo"),
      notes: (s.notes as string) || null,
    }));

  const sync = (integrationRes.data?.[0]?.last_synced_at as string | undefined) ?? null;
  const inv = invoiceRes.data?.[0];
  const hasAuto = autoKeys.size > 0;

  return {
    ...base,
    daily: [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date)),
    campaigns,
    reports,
    sites,
    updatedAt: sync && (!lastUpdate || sync > lastUpdate) ? sync : lastUpdate,
    source: hasAuto && usedManual ? "mixed" : hasAuto ? "meta" : usedManual ? "manual" : "none",
    pendingInvoice: inv ? { description: String(inv.description), amount: num(inv.amount), dueDate: (inv.due_date as string) || null, url: (inv.payment_url as string) || null } : null,
  };
}
