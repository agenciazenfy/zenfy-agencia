"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export type AccountRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  createdAt: string;
  clientId: string | null;
  company: string | null;
  status: string | null;
  plan: string | null;
};

const ROLE: Record<string, { label: string; cls: string }> = {
  client: { label: "Cliente", cls: "bg-blue-50 text-blue-700" },
  admin: { label: "Admin", cls: "bg-violet-50 text-violet-700" },
  super_admin: { label: "Super admin", cls: "bg-fuchsia-50 text-fuchsia-700" },
};

const FILTERS = [
  { key: "all", label: "Todos" },
  { key: "client", label: "Clientes" },
  { key: "team", label: "Equipe" },
  { key: "unlinked", label: "Sem empresa" },
] as const;

export function AccountsTable({ rows }: { rows: AccountRow[] }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter === "client" && r.role !== "client") return false;
      if (filter === "team" && r.role === "client") return false;
      if (filter === "unlinked" && (r.role !== "client" || r.clientId)) return false;
      if (s && ![r.name, r.email, r.phone, r.company].join(" ").toLowerCase().includes(s)) return false;
      return true;
    });
  }, [rows, q, filter]);

  const count = (k: (typeof FILTERS)[number]["key"]) =>
    k === "all" ? rows.length : k === "client" ? rows.filter((r) => r.role === "client").length : k === "team" ? rows.filter((r) => r.role !== "client").length : rows.filter((r) => r.role === "client" && !r.clientId).length;

  return (
    <section className="surface p-4 sm:p-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`rounded-xl px-3.5 py-2 text-sm font-bold transition ${filter === f.key ? "bg-[linear-gradient(135deg,#1e6bff,#7028ee)] text-white" : "bg-zinc-100 text-zinc-600 hover:bg-blue-50"}`}
            >
              {f.label} <span className="opacity-70">({count(f.key)})</span>
            </button>
          ))}
        </div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nome, e-mail, telefone ou empresa" className="input lg:max-w-sm" aria-label="Buscar contas" />
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 text-xs uppercase tracking-wider text-zinc-400">
              <th className="py-3 pr-3 font-bold">Pessoa</th>
              <th className="py-3 pr-3 font-bold">Empresa</th>
              <th className="py-3 pr-3 font-bold">Tipo</th>
              <th className="py-3 pr-3 font-bold">Cadastro</th>
              <th className="py-3 font-bold"><span className="sr-only">Ações</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {list.map((r) => (
              <tr key={r.id} className="align-middle">
                <td className="py-3 pr-3">
                  <p className="font-bold text-[#09113f]">{r.name}</p>
                  <p className="text-zinc-500">{r.email}{r.phone ? ` · ${r.phone}` : ""}</p>
                </td>
                <td className="py-3 pr-3">
                  {r.company ? (
                    <>
                      <p className="font-semibold text-[#09113f]">{r.company}</p>
                      <p className="text-xs text-zinc-500">{[r.status, r.plan].filter(Boolean).join(" · ")}</p>
                    </>
                  ) : r.role === "client" ? (
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700">Sem empresa vinculada</span>
                  ) : (
                    <span className="text-zinc-400">—</span>
                  )}
                </td>
                <td className="py-3 pr-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${ROLE[r.role]?.cls ?? "bg-zinc-100 text-zinc-600"}`}>{ROLE[r.role]?.label ?? r.role}</span>
                </td>
                <td className="py-3 pr-3 text-zinc-500">{new Date(r.createdAt).toLocaleDateString("pt-BR")}</td>
                <td className="py-3 text-right">
                  {r.clientId ? (
                    <Link href={`/admin/clientes/${r.clientId}`} className="btn btn-primary whitespace-nowrap">Gerenciar painel</Link>
                  ) : r.email ? (
                    <a href={`mailto:${r.email}`} className="btn btn-ghost whitespace-nowrap">E-mail</a>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <p className="py-8 text-center text-sm text-zinc-500">Nenhuma conta encontrada.</p>}
      </div>
    </section>
  );
}
