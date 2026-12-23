import Link from "next/link";

const STATUS_LABELS: Record<string, string> = { ativo: "Ativo", pausado: "Pausado", arquivado: "Arquivado", planejamento: "Planejamento", desenvolvimento: "Em desenvolvimento", cancelado: "Cancelado" };
const statusLabel = (v: string) => STATUS_LABELS[v] ?? v;

export const CLIENT_TABS = [
  { key: "previa", label: "O que o cliente vê" },
  { key: "numeros", label: "Números do Dashboard" },
  { key: "relatorios", label: "Relatórios" },
  { key: "sites", label: "Sites" },
  { key: "projetos", label: "Projetos e faturas" },
  { key: "dados", label: "Dados e acesso" },
] as const;
export type ClientTab = (typeof CLIENT_TABS)[number]["key"];

/** Cabeçalho e abas da gestão de um cliente (somente apresentação). */
export function ClientManagerFrame({
  tab,
  hrefFor,
  backHref = "/admin/clientes",
  companyName,
  contactName,
  contactEmail,
  status,
  plan,
  whatsapp,
  children,
}: {
  tab: ClientTab;
  hrefFor: (tab: ClientTab) => string;
  backHref?: string;
  companyName: string;
  contactName?: string | null;
  contactEmail?: string | null;
  status?: string | null;
  plan?: string | null;
  whatsapp?: string | null;
  children: React.ReactNode;
}) {
  return <div className="mx-auto max-w-7xl">
    <Link href={backHref} className="text-sm font-bold text-blue-700">← Todos os clientes</Link>
    <section className="surface mt-3 p-5 sm:p-7">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="eyebrow">Gestão do cliente</p>
          <h1 className="mt-1 truncate text-3xl font-black text-[#09113f]">{companyName}</h1>
          <p className="mt-1 text-zinc-500">{contactName||"Sem conta de acesso"}{contactEmail?` · ${contactEmail}`:""}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge label="Status" value={status?statusLabel(status):"—"}/>
          <Badge label="Plano" value={plan||"—"}/>
          {whatsapp && <a href={`https://wa.me/${String(whatsapp).replace(/\D/g,"")}`} target="_blank" rel="noopener noreferrer" className="btn btn-primary">WhatsApp ↗</a>}
        </div>
      </div>
    </section>

    <nav aria-label="Seções do cliente" className="-mx-4 mt-5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <div className="inline-flex gap-1 rounded-2xl bg-white p-1 shadow-sm ring-1 ring-blue-100">
        {CLIENT_TABS.map(t=><Link key={t.key} href={hrefFor(t.key)} scroll={false} aria-current={tab===t.key?"page":undefined}
          className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-bold transition ${tab===t.key?"bg-[linear-gradient(135deg,#1e6bff,#7028ee)] text-white shadow":"text-zinc-600 hover:bg-blue-50 hover:text-[#09113f]"}`}>{t.label}</Link>)}
      </div>
    </nav>

    <div className="mt-6">{children}</div>
  </div>;
}

function Badge({label,value}:{label:string;value:string}) {
  return <div className="rounded-xl bg-blue-50 px-3 py-2"><p className="text-[10px] font-black uppercase tracking-[.11em] text-zinc-400">{label}</p><p className="mt-1 text-sm font-black text-[#09113f]">{value}</p></div>;
}

/** Prévia escura do Dashboard do cliente dentro do admin. */
export function PortalPreviewBox({ children }: { children: React.ReactNode }) {
  return <div className="space-y-3">
    <p className="text-sm text-zinc-600">É exatamente assim que o cliente vê o Dashboard dele agora. Para alterar algo, use as abas acima.</p>
    <div className="portal overflow-hidden rounded-[28px] p-4 text-white shadow-2xl shadow-blue-950/20 ring-1 ring-black/5 sm:p-6 lg:p-8" style={{background:"radial-gradient(60% 50% at 85% 0%, rgb(112 40 238 / 0.18), transparent 70%), radial-gradient(50% 40% at 10% 10%, rgb(20 84 237 / 0.22), transparent 70%), #070a1c"}}>
      {children}
    </div>
  </div>;
}
