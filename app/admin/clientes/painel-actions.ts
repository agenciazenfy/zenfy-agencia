"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireProfile } from "@/lib/auth";
import { ADMIN_ROLES } from "@/lib/permissions";

/**
 * Edição de tudo o que aparece na Área do cliente:
 * relatórios, sites e dados da empresa/conta. (Os números do Dashboard usam as ações de
 * traffic_reports já existentes e a integração com o Meta Ads.)
 */

type Result = { ok: true; message: string } | { ok: false; error: string };

const opt = (max: number) => z.string().trim().max(max).optional().transform((v) => (v ? v : null));

function refresh(clientId: string) {
  revalidatePath(`/admin/clientes/${clientId}`);
  revalidatePath("/admin/clientes");
  revalidatePath("/admin/visao-geral");
  revalidatePath("/cliente", "layout");
}

const fail = (e: unknown, fallback: string): Result => ({ ok: false, error: e instanceof Error ? e.message : fallback });

/* ───────────── Relatórios ───────────── */

const reportSchema = z.object({
  id: z.string().uuid().optional(),
  client_id: z.string().uuid(),
  update_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  title: z.string().trim().min(2).max(160),
  work_done: z.string().trim().min(3).max(4000),
  results: opt(4000),
  next_steps: opt(4000),
});

export async function saveReportAction(raw: unknown): Promise<Result> {
  try {
    const p = reportSchema.safeParse(raw);
    if (!p.success) return { ok: false, error: "Preencha a data, o título e o que foi feito." };
    const { supabase, profile } = await requireProfile(ADMIN_ROLES);
    const d = p.data;

    // Só pode existir um relatório por dia para cada cliente.
    const { data: sameDay } = await supabase.from("client_daily_updates").select("id").eq("client_id", d.client_id).eq("update_date", d.update_date).maybeSingle();
    if (sameDay && sameDay.id !== d.id) return { ok: false, error: "Já existe um relatório nesta data. Edite o relatório desse dia ou escolha outra data." };

    const payload = {
      client_id: d.client_id,
      author_id: profile.id,
      update_date: d.update_date,
      title: d.title,
      work_done: d.work_done,
      results: d.results,
      next_steps: d.next_steps,
      updated_at: new Date().toISOString(),
    };
    const res = d.id
      ? await supabase.from("client_daily_updates").update(payload).eq("id", d.id).eq("client_id", d.client_id)
      : await supabase.from("client_daily_updates").insert(payload);
    if (res.error) throw new Error(res.error.message);
    refresh(d.client_id);
    return { ok: true, message: d.id ? "Relatório atualizado. O cliente já vê a nova versão." : "Relatório publicado. O cliente recebe uma notificação." };
  } catch (e) {
    return fail(e, "Não foi possível salvar o relatório.");
  }
}

export async function deleteReportAction(raw: unknown): Promise<Result> {
  try {
    const { id, client_id } = z.object({ id: z.string().uuid(), client_id: z.string().uuid() }).parse(raw);
    const { supabase } = await requireProfile(ADMIN_ROLES);
    const { error } = await supabase.from("client_daily_updates").delete().eq("id", id).eq("client_id", client_id);
    if (error) throw new Error(error.message);
    refresh(client_id);
    return { ok: true, message: "Relatório excluído." };
  } catch (e) {
    return fail(e, "Não foi possível excluir.");
  }
}

/* ───────────── Sites ───────────── */

const siteSchema = z.object({
  id: z.string().uuid().optional(),
  client_id: z.string().uuid(),
  name: z.string().trim().min(2).max(160),
  url: opt(500),
  domain: opt(200),
  platform: opt(80),
  status: z.enum(["planejamento", "desenvolvimento", "ativo", "pausado", "arquivado"]),
  notes: opt(1000),
});

export async function saveSiteAction(raw: unknown): Promise<Result> {
  try {
    const p = siteSchema.safeParse(raw);
    if (!p.success) return { ok: false, error: "Confira o nome e o status do site." };
    const { supabase } = await requireProfile(ADMIN_ROLES);
    const d = p.data;
    let url = d.url;
    if (url && !/^https?:\/\//i.test(url)) url = `https://${url}`;
    let domain = d.domain;
    if (!domain && url) {
      try {
        domain = new URL(url).hostname.replace(/^www\./, "");
      } catch {
        return { ok: false, error: "Endereço do site inválido." };
      }
    }
    const payload = { client_id: d.client_id, name: d.name, url, domain, platform: d.platform, status: d.status, notes: d.notes, updated_at: new Date().toISOString() };
    const res = d.id
      ? await supabase.from("client_sites").update(payload).eq("id", d.id).eq("client_id", d.client_id)
      : await supabase.from("client_sites").insert(payload);
    if (res.error) throw new Error(res.error.message);
    refresh(d.client_id);
    return { ok: true, message: d.id ? "Site atualizado." : "Site adicionado ao painel do cliente." };
  } catch (e) {
    return fail(e, "Não foi possível salvar o site.");
  }
}

export async function deleteSiteAction(raw: unknown): Promise<Result> {
  try {
    const { id, client_id } = z.object({ id: z.string().uuid(), client_id: z.string().uuid() }).parse(raw);
    const { supabase } = await requireProfile(ADMIN_ROLES);
    const { error } = await supabase.from("client_sites").delete().eq("id", id).eq("client_id", client_id);
    if (error) throw new Error(error.message);
    refresh(client_id);
    return { ok: true, message: "Site removido do painel do cliente." };
  } catch (e) {
    return fail(e, "Não foi possível remover.");
  }
}

/* ───────────── Dados da empresa e da conta ───────────── */

const infoSchema = z.object({
  client_id: z.string().uuid(),
  company_id: z.string().uuid().nullable().optional(),
  profile_id: z.string().uuid().nullable().optional(),
  company_name: z.string().trim().min(2).max(160),
  whatsapp: opt(30),
  email: opt(160),
  website: opt(300),
  instagram: opt(200),
  city: opt(120),
  state: opt(40),
  industry: opt(120),
  status: z.string().trim().min(2).max(40),
  plan: opt(80),
  contact_name: z.string().trim().min(2).max(120).optional(),
  contact_phone: opt(30),
});

export async function saveClientInfoAction(raw: unknown): Promise<Result> {
  try {
    const p = infoSchema.safeParse(raw);
    if (!p.success) return { ok: false, error: "Confira o nome da empresa e o status." };
    const { supabase } = await requireProfile(ADMIN_ROLES);
    const d = p.data;
    const now = new Date().toISOString();

    let companyId = d.company_id ?? null;
    const company = { name: d.company_name, whatsapp: d.whatsapp, email: d.email, website: d.website, instagram: d.instagram, city: d.city, state: d.state, industry: d.industry, updated_at: now };
    if (companyId) {
      const { error } = await supabase.from("companies").update(company).eq("id", companyId);
      if (error) throw new Error(error.message);
    } else {
      const { data, error } = await supabase.from("companies").insert(company).select("id").single();
      if (error) throw new Error(error.message);
      companyId = data.id;
    }

    const { error: clientError } = await supabase.from("clients").update({ status: d.status, plan: d.plan, company_id: companyId }).eq("id", d.client_id);
    if (clientError) throw new Error(clientError.message);

    if (d.profile_id && d.contact_name) {
      const { error } = await supabase.from("profiles").update({ name: d.contact_name, phone: d.contact_phone, updated_at: now }).eq("id", d.profile_id);
      if (error) throw new Error(error.message);
    }

    refresh(d.client_id);
    return { ok: true, message: "Dados atualizados." };
  } catch (e) {
    return fail(e, "Não foi possível salvar os dados.");
  }
}
