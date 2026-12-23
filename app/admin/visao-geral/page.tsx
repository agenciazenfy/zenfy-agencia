import { OverviewView } from "@/components/admin/panel/OverviewView";
import { requireProfile } from "@/lib/auth";
import { ADMIN_ROLES } from "@/lib/permissions";

export const metadata = { title: "Visão geral", robots: { index: false } };

const one = <T,>(v: T | T[] | null | undefined) => (Array.isArray(v) ? v[0] : v) ?? null;

/** Página inicial do admin: o que precisa de atenção hoje. */
export default async function AdminOverview() {
  const { supabase, profile } = await requireProfile(ADMIN_ROLES);
  const since7 = new Date(Date.now() - 7 * 86400000).toISOString();
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const since7d = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);

  const [leadsTotal, leads7, leadsNew, latestLeads, clientsRes, accountsCount, latestAccounts, updatesRes, metricsRes, manualRes] = await Promise.all([
    supabase.from("leads").select("id", { count: "exact", head: true }),
    supabase.from("leads").select("id", { count: "exact", head: true }).gte("created_at", since7),
    supabase.from("leads").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("leads").select("id,contact_name,service,source,status,created_at,whatsapp,companies(name)").order("created_at", { ascending: false }).limit(8),
    supabase.from("clients").select("id,status,profile_id,companies(name),profiles(name)").order("created_at", { ascending: false }),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "client"),
    supabase.from("profiles").select("id,name,email,created_at").eq("role", "client").order("created_at", { ascending: false }).limit(6),
    supabase.from("client_daily_updates").select("client_id,update_date").gte("update_date", since7d),
    supabase.from("ad_daily_metrics").select("client_id").eq("level", "account").gte("date", since7d).limit(5000),
    supabase.from("traffic_reports").select("client_id").gte("period_end", since7d).limit(5000),
  ]);

  const clients = (clientsRes.data ?? []) as any[];
  const active = clients.filter((c) => !["cancelado", "pausado"].includes(String(c.status)));
  const withReport = new Set((updatesRes.data ?? []).map((u: any) => u.client_id));
  const withNumbers = new Set([...(metricsRes.data ?? []), ...(manualRes.data ?? [])].map((m: any) => m.client_id));
  const reportedToday = new Set((updatesRes.data ?? []).filter((u: any) => u.update_date === today).map((u: any) => u.client_id));
  const attention = active
    .map((c) => ({
      id: c.id,
      name: one<any>(c.companies)?.name || one<any>(c.profiles)?.name || "Cliente",
      noReport: !withReport.has(c.id),
      noNumbers: !withNumbers.has(c.id),
    }))
    .filter((c) => c.noReport || c.noNumbers)
    .slice(0, 8);
  const clientByProfile = new Map(clients.filter((c) => c.profile_id).map((c) => [c.profile_id, c.id]));

  return (
    <OverviewView
      d={{
        firstName: profile.name.split(" ")[0],
        leadsTotal: leadsTotal.count ?? 0,
        leads7: leads7.count ?? 0,
        leadsNew: leadsNew.count ?? 0,
        activeClients: active.length,
        accounts: accountsCount.count ?? 0,
        latestLeads: ((latestLeads.data ?? []) as any[]).map((l) => ({ id: l.id, contact_name: l.contact_name, company: one<any>(l.companies)?.name ?? null, service: l.service, source: l.source, status: l.status, created_at: l.created_at })),
        attention,
        reportedToday: reportedToday.size,
        latestAccounts: ((latestAccounts.data ?? []) as any[]).map((a) => ({ id: a.id, name: a.name, email: a.email ?? "", created_at: a.created_at, clientId: clientByProfile.get(a.id) ?? null })),
      }}
    />
  );
}
