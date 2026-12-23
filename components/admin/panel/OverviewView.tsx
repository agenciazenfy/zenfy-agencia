import Link from "next/link";

export type OverviewData = {
  firstName: string;
  leadsTotal: number;
  leads7: number;
  leadsNew: number;
  activeClients: number;
  accounts: number;
  latestLeads: { id: string; contact_name: string; company: string | null; service: string | null; source: string | null; status: string; created_at: string }[];
  attention: { id: string; name: string; noReport: boolean; noNumbers: boolean }[];
  reportedToday: number;
  latestAccounts: { id: string; name: string; email: string; created_at: string; clientId: string | null }[];
  /** Endereços (a demonstração usa outros). */
  links?: { leads: string; lead: (id: string) => string; clients: string; client: (id: string, tab?: string) => string; accounts: string };
};

const STATUS: Record<string, string> = {
  new: "Novo",
  contacted: "Contatado",
  waiting_response: "Aguardando",
  responded: "Respondeu",
  interested: "Interessado",
  meeting_scheduled: "Reunião marcada",
  proposal_sent: "Proposta enviada",
  negotiation: "Negociação",
  client: "Cliente",
  future_contact: "Contato futuro",
  not_interested: "Sem interesse",
};

const ago = (iso: string) => {
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (d <= 0) return "hoje";
  if (d === 1) return "ontem";
  return `há ${d} dias`;
};

const DEFAULT_LINKS = {
  leads: "/admin/leads",
  lead: (id: string) => `/admin/leads/${id}`,
  clients: "/admin/clientes",
  client: (id: string, tab?: string) => `/admin/clientes/${id}${tab ? `?aba=${tab}` : ""}`,
  accounts: "/admin/usuarios",
};

/** Visão geral do admin (somente apresentação). */
export function OverviewView({ d }: { d: OverviewData }) {
  const L = d.links ?? DEFAULT_LINKS;
  const cards = [
    { label: "Leads nos últimos 7 dias", value: d.leads7, href: L.leads, tone: "from-cyan-500 to-blue-600" },
    { label: "Leads novos sem contato", value: d.leadsNew, href: L.leads, tone: "from-amber-500 to-orange-600" },
    { label: "Clientes ativos", value: d.activeClients, href: L.clients, tone: "from-blue-600 to-violet-600" },
    { label: "Contas na Área do cliente", value: d.accounts, href: L.accounts, tone: "from-violet-600 to-fuchsia-600" },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <p className="eyebrow">Admin Zenfy</p>
        <h1 className="mt-2 text-3xl font-black tracking-[-0.04em] text-[#09113f]">Olá, {d.firstName} 👋</h1>
        <p className="mt-1 text-zinc-600">O que está acontecendo hoje. Total de leads desde o início: <b>{d.leadsTotal}</b>.</p>
      </div>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="surface group relative overflow-hidden p-5 transition hover:-translate-y-0.5">
            <span className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${c.tone}`} />
            <p className="text-sm font-semibold text-zinc-500">{c.label}</p>
            <p className="mt-2 text-3xl font-black text-[#09113f]">{c.value}</p>
            <p className="mt-2 text-xs font-bold text-blue-700 opacity-0 transition group-hover:opacity-100">Abrir →</p>
          </Link>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_1fr] [&>*]:min-w-0">
        <section className="surface p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-black text-[#09113f]">Últimos leads</h2>
              <p className="text-sm text-zinc-500">Inclui quem agendou a reunião estratégica pelo site.</p>
            </div>
            <Link href={L.leads} className="btn btn-ghost">Ver todos</Link>
          </div>
          {d.latestLeads.length ? (
            <ul className="mt-4 divide-y divide-zinc-100">
              {d.latestLeads.map((l) => (
                <li key={l.id}>
                  <Link href={L.lead(l.id)} className="flex items-center justify-between gap-3 py-3 transition hover:bg-blue-50/50 sm:px-2">
                    <span className="min-w-0">
                      <span className="block truncate font-bold text-[#09113f]">{l.contact_name} <span className="font-medium text-zinc-500">· {l.company || "—"}</span></span>
                      <span className="block truncate text-sm text-zinc-500">{l.service || "—"} · {l.source || "—"} · {ago(l.created_at)}</span>
                    </span>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${l.status === "new" ? "bg-amber-100 text-amber-800" : "bg-blue-50 text-blue-700"}`}>{STATUS[l.status] ?? l.status}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-zinc-500">Nenhum lead ainda. Os formulários do site aparecem aqui.</p>
          )}
        </section>

        <div className="space-y-6">
          <section className="surface p-5 sm:p-6">
            <h2 className="text-xl font-black text-[#09113f]">Precisam de atenção</h2>
            <p className="text-sm text-zinc-500">Clientes ativos sem relatório ou sem números nos últimos 7 dias.</p>
            {d.attention.length ? (
              <ul className="mt-4 space-y-2">
                {d.attention.map((c) => (
                  <li key={c.id}>
                    <Link href={L.client(c.id, c.noNumbers ? "numeros" : "relatorios")} className="flex items-center justify-between gap-3 rounded-xl bg-zinc-50 px-3 py-2.5 transition hover:bg-blue-50">
                      <span className="truncate font-bold text-[#09113f]">{c.name}</span>
                      <span className="flex shrink-0 gap-1">
                        {c.noNumbers && <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-bold text-red-600">sem números</span>}
                        {c.noReport && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700">sem relatório</span>}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-emerald-700">Tudo em dia. 🎉 {d.reportedToday ? `${d.reportedToday} relatório(s) publicados hoje.` : ""}</p>
            )}
          </section>

          <section className="surface p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-black text-[#09113f]">Novos cadastros</h2>
              <Link href={L.accounts} className="text-sm font-bold text-blue-700">Ver contas →</Link>
            </div>
            {d.latestAccounts.length ? (
              <ul className="mt-4 divide-y divide-zinc-100">
                {d.latestAccounts.map((a) => {
                  const cid = a.clientId;
                  return (
                    <li key={a.id} className="flex items-center justify-between gap-3 py-2.5">
                      <span className="min-w-0">
                        <span className="block truncate font-bold text-[#09113f]">{a.name}</span>
                        <span className="block truncate text-sm text-zinc-500">{a.email} · {ago(a.created_at)}</span>
                      </span>
                      {cid && <Link href={L.client(cid)} className="shrink-0 text-sm font-bold text-blue-700">Gerenciar</Link>}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-zinc-500">Ninguém se cadastrou ainda.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
