"use client";

import { useState, useTransition } from "react";
import { deleteReportAction, deleteSiteAction, saveClientInfoAction, saveReportAction, saveSiteAction } from "@/app/admin/clientes/painel-actions";

type Feedback = { ok: boolean; text: string } | null;

function Msg({ f }: { f: Feedback }) {
  if (!f) return null;
  return (
    <p role="status" className={`mt-3 rounded-xl p-3 text-sm ${f.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>
      {f.text}
    </p>
  );
}

function Field({ label, children, hint, wide }: { label: string; children: React.ReactNode; hint?: string; wide?: boolean }) {
  return (
    <label className={`block text-sm ${wide ? "md:col-span-2" : ""}`}>
      <span className="mb-1.5 block font-bold text-zinc-700">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-zinc-500">{hint}</span>}
    </label>
  );
}

const dateBr = (iso: string) => new Date(iso + "T12:00:00").toLocaleDateString("pt-BR");

/* ═════════════════════════ Relatórios ═════════════════════════ */

export type ReportRow = { id: string; update_date: string; title: string; work_done: string; results: string | null; next_steps: string | null };

export function ReportsEditor({ clientId, reports, today }: { clientId: string; reports: ReportRow[]; today: string }) {
  const [editing, setEditing] = useState<ReportRow | "new" | null>(reports.length ? null : "new");
  const [pending, start] = useTransition();
  const [f, setF] = useState<Feedback>(null);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const raw = {
      id: editing && editing !== "new" ? editing.id : undefined,
      client_id: clientId,
      update_date: String(fd.get("update_date")),
      title: String(fd.get("title") || ""),
      work_done: String(fd.get("work_done") || ""),
      results: String(fd.get("results") || ""),
      next_steps: String(fd.get("next_steps") || ""),
    };
    start(async () => {
      const r = await saveReportAction(raw);
      setF({ ok: r.ok, text: r.ok ? r.message : r.error });
      if (r.ok) setEditing(null);
    });
  };

  const remove = (r: ReportRow) => {
    if (!window.confirm(`Excluir o relatório de ${dateBr(r.update_date)}? O cliente deixa de ver.`)) return;
    start(async () => {
      const res = await deleteReportAction({ id: r.id, client_id: clientId });
      setF({ ok: res.ok, text: res.ok ? res.message : res.error });
    });
  };

  const current = editing && editing !== "new" ? editing : null;

  return (
    <div className="space-y-6">
      <section className="surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-[#09113f]">{editing === "new" ? "Novo relatório" : current ? `Editando relatório de ${dateBr(current.update_date)}` : "Relatórios do cliente"}</h2>
            <p className="mt-1 text-sm text-zinc-500">Aparecem na aba Relatórios do cliente e no Dashboard. Escreva de forma simples, como se estivesse explicando pessoalmente.</p>
          </div>
          {!editing && (
            <button type="button" onClick={() => setEditing("new")} className="btn btn-primary">
              + Novo relatório
            </button>
          )}
        </div>

        {editing && (
          <form key={current?.id ?? "new"} onSubmit={submit} className="mt-5 grid gap-4 md:grid-cols-2">
            <Field label="Data">
              <input name="update_date" type="date" required defaultValue={current?.update_date ?? today} className="input" />
            </Field>
            <Field label="Título">
              <input name="title" required maxLength={160} defaultValue={current?.title ?? ""} placeholder="Ex.: Novo criativo superou o anterior" className="input" />
            </Field>
            <Field label="Resultado (destaque em verde para o cliente)" wide hint="Ex.: Hoje os cliques aumentaram 30 vezes em relação ao criativo passado.">
              <textarea name="results" rows={2} maxLength={4000} defaultValue={current?.results ?? ""} className="input" />
            </Field>
            <Field label="O que foi feito" wide>
              <textarea name="work_done" required rows={4} maxLength={4000} defaultValue={current?.work_done ?? ""} placeholder="Ex.: Publicamos o novo vídeo e mantivemos o mesmo público para comparar." className="input" />
            </Field>
            <Field label="Próximos passos" wide>
              <textarea name="next_steps" rows={2} maxLength={4000} defaultValue={current?.next_steps ?? ""} className="input" />
            </Field>
            <div className="flex flex-wrap gap-2 md:col-span-2">
              <button disabled={pending} className="btn btn-primary">{pending ? "Salvando..." : current ? "Salvar alterações" : "Publicar para o cliente"}</button>
              {(reports.length > 0 || current) && (
                <button type="button" onClick={() => setEditing(null)} className="btn btn-ghost">Cancelar</button>
              )}
            </div>
          </form>
        )}
        <Msg f={f} />
      </section>

      <section className="surface p-5 sm:p-6">
        <h3 className="text-lg font-black text-[#09113f]">Publicados ({reports.length})</h3>
        {reports.length ? (
          <ul className="mt-4 divide-y divide-zinc-100">
            {reports.map((r) => (
              <li key={r.id} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">{dateBr(r.update_date)}</p>
                  <p className="mt-0.5 font-black text-[#09113f]">{r.title}</p>
                  {r.results && <p className="mt-1 text-sm text-emerald-700">↗ {r.results}</p>}
                  <p className="mt-1 line-clamp-2 text-sm text-zinc-600">{r.work_done}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => { setEditing(r); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="btn btn-ghost">Editar</button>
                  <button type="button" onClick={() => remove(r)} disabled={pending} className="rounded-2xl border border-red-100 bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-100">Excluir</button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-zinc-500">Nenhum relatório publicado ainda.</p>
        )}
      </section>
    </div>
  );
}

/* ═════════════════════════ Sites ═════════════════════════ */

export type SiteRow = { id: string; name: string; url: string | null; domain: string | null; platform: string | null; status: string; notes: string | null };

const STATUS = [
  ["ativo", "No ar"],
  ["desenvolvimento", "Em desenvolvimento"],
  ["planejamento", "Em planejamento"],
  ["pausado", "Pausado"],
  ["arquivado", "Arquivado (oculto para o cliente)"],
] as const;

export function SitesEditor({ clientId, sites }: { clientId: string; sites: SiteRow[] }) {
  const [editing, setEditing] = useState<SiteRow | "new" | null>(sites.length ? null : "new");
  const [pending, start] = useTransition();
  const [f, setF] = useState<Feedback>(null);
  const current = editing && editing !== "new" ? editing : null;

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const raw = {
      id: current?.id,
      client_id: clientId,
      name: String(fd.get("name") || ""),
      url: String(fd.get("url") || ""),
      domain: String(fd.get("domain") || ""),
      platform: String(fd.get("platform") || ""),
      status: String(fd.get("status") || "ativo"),
      notes: String(fd.get("notes") || ""),
    };
    start(async () => {
      const r = await saveSiteAction(raw);
      setF({ ok: r.ok, text: r.ok ? r.message : r.error });
      if (r.ok) setEditing(null);
    });
  };

  const remove = (s: SiteRow) => {
    if (!window.confirm(`Remover "${s.name}" do painel do cliente?`)) return;
    start(async () => {
      const r = await deleteSiteAction({ id: s.id, client_id: clientId });
      setF({ ok: r.ok, text: r.ok ? r.message : r.error });
    });
  };

  return (
    <div className="space-y-6">
      <section className="surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-[#09113f]">{editing === "new" ? "Novo site" : current ? `Editando ${current.name}` : "Sites do cliente"}</h2>
            <p className="mt-1 text-sm text-zinc-500">Aparecem na aba Meus sites do cliente, com botão para abrir e copiar o link.</p>
          </div>
          {!editing && <button type="button" onClick={() => setEditing("new")} className="btn btn-primary">+ Adicionar site</button>}
        </div>
        {editing && (
          <form key={current?.id ?? "new"} onSubmit={submit} className="mt-5 grid gap-4 md:grid-cols-2">
            <Field label="Nome">
              <input name="name" required maxLength={160} defaultValue={current?.name ?? ""} placeholder="Ex.: Site institucional" className="input" />
            </Field>
            <Field label="Status">
              <select name="status" defaultValue={current?.status ?? "ativo"} className="input">
                {STATUS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </Field>
            <Field label="Endereço (link)" hint="Ex.: https://www.empresa.com.br">
              <input name="url" maxLength={500} defaultValue={current?.url ?? ""} placeholder="https://" className="input" />
            </Field>
            <Field label="Domínio (opcional)" hint="Se ficar vazio, usamos o domínio do link.">
              <input name="domain" maxLength={200} defaultValue={current?.domain ?? ""} className="input" />
            </Field>
            <Field label="Plataforma (opcional)">
              <input name="platform" maxLength={80} defaultValue={current?.platform ?? ""} placeholder="Ex.: Next.js, WordPress" className="input" />
            </Field>
            <Field label="Descrição para o cliente (opcional)">
              <input name="notes" maxLength={1000} defaultValue={current?.notes ?? ""} placeholder="Ex.: Página usada nos anúncios" className="input" />
            </Field>
            <div className="flex flex-wrap gap-2 md:col-span-2">
              <button disabled={pending} className="btn btn-primary">{pending ? "Salvando..." : current ? "Salvar alterações" : "Adicionar ao painel"}</button>
              {(sites.length > 0 || current) && <button type="button" onClick={() => setEditing(null)} className="btn btn-ghost">Cancelar</button>}
            </div>
          </form>
        )}
        <Msg f={f} />
      </section>

      <section className="surface p-5 sm:p-6">
        <h3 className="text-lg font-black text-[#09113f]">Cadastrados ({sites.length})</h3>
        {sites.length ? (
          <ul className="mt-4 divide-y divide-zinc-100">
            {sites.map((s) => (
              <li key={s.id} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-black text-[#09113f]">{s.name} <span className="ml-1 rounded-full bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-700">{STATUS.find(([v]) => v === s.status)?.[1] ?? s.status}</span></p>
                  <p className="mt-0.5 truncate text-sm text-zinc-500">{s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">{s.domain || s.url}</a> : "Sem link ainda"}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => { setEditing(s); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="btn btn-ghost">Editar</button>
                  <button type="button" onClick={() => remove(s)} disabled={pending} className="rounded-2xl border border-red-100 bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-100">Remover</button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-zinc-500">Nenhum site cadastrado.</p>
        )}
      </section>
    </div>
  );
}

/* ═════════════════════════ Dados da empresa e da conta ═════════════════════════ */

export type ClientInfo = {
  clientId: string;
  companyId: string | null;
  profileId: string | null;
  companyName: string;
  whatsapp: string;
  email: string;
  website: string;
  instagram: string;
  city: string;
  state: string;
  industry: string;
  status: string;
  plan: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
};

export function ClientInfoEditor({ info }: { info: ClientInfo }) {
  const [pending, start] = useTransition();
  const [f, setF] = useState<Feedback>(null);
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const g = (k: string) => String(fd.get(k) || "");
    start(async () => {
      const r = await saveClientInfoAction({
        client_id: info.clientId,
        company_id: info.companyId,
        profile_id: info.profileId,
        company_name: g("company_name"),
        whatsapp: g("whatsapp"),
        email: g("email"),
        website: g("website"),
        instagram: g("instagram"),
        city: g("city"),
        state: g("state"),
        industry: g("industry"),
        status: g("status"),
        plan: g("plan"),
        contact_name: info.profileId ? g("contact_name") : undefined,
        contact_phone: g("contact_phone"),
      });
      setF({ ok: r.ok, text: r.ok ? r.message : r.error });
    });
  };
  return (
    <form onSubmit={submit} className="space-y-6">
      <section className="surface p-5 sm:p-6">
        <h2 className="text-xl font-black text-[#09113f]">Empresa</h2>
        <p className="mt-1 text-sm text-zinc-500">O nome da empresa aparece no topo do painel do cliente.</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <Field label="Nome da empresa"><input name="company_name" required defaultValue={info.companyName} className="input" /></Field>
          <Field label="Segmento"><input name="industry" defaultValue={info.industry} className="input" /></Field>
          <Field label="WhatsApp da empresa"><input name="whatsapp" defaultValue={info.whatsapp} className="input" /></Field>
          <Field label="E-mail da empresa"><input name="email" type="email" defaultValue={info.email} className="input" /></Field>
          <Field label="Site"><input name="website" defaultValue={info.website} className="input" /></Field>
          <Field label="Instagram"><input name="instagram" defaultValue={info.instagram} className="input" /></Field>
          <Field label="Cidade"><input name="city" defaultValue={info.city} className="input" /></Field>
          <Field label="Estado"><input name="state" defaultValue={info.state} className="input" /></Field>
        </div>
      </section>
      <section className="surface p-5 sm:p-6">
        <h2 className="text-xl font-black text-[#09113f]">Contrato e conta de acesso</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <Field label="Status do cliente">
            <select name="status" defaultValue={info.status || "ativo"} className="input">
              {["ativo", "onboarding", "pausado", "cancelado"].map((s) => <option key={s} value={s}>{s}</option>)}
              {info.status && !["ativo", "onboarding", "pausado", "cancelado"].includes(info.status) && <option value={info.status}>{info.status}</option>}
            </select>
          </Field>
          <Field label="Plano"><input name="plan" defaultValue={info.plan} placeholder="Essencial, Premium, Fatura Ouro…" className="input" /></Field>
          {info.profileId ? (
            <>
              <Field label="Nome do responsável (login)"><input name="contact_name" required defaultValue={info.contactName} className="input" /></Field>
              <Field label="Telefone do responsável"><input name="contact_phone" defaultValue={info.contactPhone} className="input" /></Field>
              <Field label="E-mail de acesso" hint="O e-mail de login é alterado pelo próprio cliente em Minha conta ou no Supabase (Authentication).">
                <input value={info.contactEmail} readOnly className="input bg-zinc-50" />
              </Field>
            </>
          ) : (
            <p className="text-sm text-amber-700 md:col-span-2">Este cliente ainda não tem uma conta de acesso vinculada. Ela é criada quando o cliente se cadastra em /cadastro.</p>
          )}
        </div>
      </section>
      <div className="flex items-center gap-3">
        <button disabled={pending} className="btn btn-primary">{pending ? "Salvando..." : "Salvar dados"}</button>
      </div>
      <Msg f={f} />
    </form>
  );
}
