import { requireProfile } from "@/lib/auth";
import { ADMIN_ROLES } from "@/lib/permissions";
import { AccountsTable, type AccountRow } from "@/components/admin/panel/AccountsTable";

export const metadata = { title: "Contas da Área do cliente", robots: { index: false } };

const one = <T,>(v: T | T[] | null | undefined) => (Array.isArray(v) ? v[0] : v) ?? null;

/** Todas as pessoas com login: clientes (Área do cliente) e equipe (admin). */
export default async function AccountsPage() {
  const { supabase } = await requireProfile(ADMIN_ROLES);
  const [profilesRes, clientsRes] = await Promise.all([
    supabase.from("profiles").select("id,name,email,phone,role,created_at").order("created_at", { ascending: false }).limit(2000),
    supabase.from("clients").select("id,profile_id,status,plan,companies(name)").limit(2000),
  ]);
  const byProfile = new Map(((clientsRes.data ?? []) as any[]).filter((c) => c.profile_id).map((c) => [c.profile_id, c]));

  const rows: AccountRow[] = ((profilesRes.data ?? []) as any[]).map((p) => {
    const c = byProfile.get(p.id);
    return {
      id: p.id,
      name: p.name,
      email: p.email ?? "",
      phone: p.phone ?? "",
      role: p.role,
      createdAt: p.created_at,
      clientId: c?.id ?? null,
      company: one<any>(c?.companies)?.name ?? null,
      status: c?.status ?? null,
      plan: c?.plan ?? null,
    };
  });

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-6">
        <p className="eyebrow">Cadastros</p>
        <h1 className="mt-2 text-3xl font-black tracking-[-0.04em] text-[#09113f]">Contas da Área do cliente</h1>
        <p className="mt-1 max-w-2xl text-zinc-600">Todas as pessoas que têm login no sistema. Clique em um cliente para editar o painel dele.</p>
      </div>
      <AccountsTable rows={rows} />
    </div>
  );
}
