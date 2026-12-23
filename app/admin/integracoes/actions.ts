"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireProfile } from "@/lib/auth";
import { ADMIN_ROLES } from "@/lib/permissions";
import { normalizeMetaAccountId, resolveMetaToken, syncMetaClient, testMetaConnection } from "@/lib/meta-ads";
import { createServiceClient } from "@/lib/supabase/server";
import { hint, seal } from "@/lib/secret-box";

type Result = { ok: true; message: string } | { ok: false; error: string };

const schema = z.object({
  client_id: z.string().uuid(),
  account_id: z.string().trim().min(5).max(80),
  account_name: z.string().trim().max(160).optional(),
  /** Token da BM do cliente (opcional: sem ele, usa o token geral META_ACCESS_TOKEN). */
  access_token: z.string().trim().max(1000).optional(),
});

function refresh(clientId:string) {
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/clientes");
  revalidatePath(`/admin/clientes/${clientId}`);
  revalidatePath("/cliente/dashboard");
  revalidatePath("/cliente/resultados");
  revalidatePath("/cliente/trafego");
}

export async function saveMetaIntegrationAction(raw: unknown): Promise<Result> {
  try {
    const parsed = schema.safeParse(raw);
    if (!parsed.success) return { ok:false, error:"Confira o ID da conta de anúncios." };

    const { supabase } = await requireProfile(ADMIN_ROLES);
    const data = parsed.data;
    const accountId = normalizeMetaAccountId(data.account_id);
    const newToken = data.access_token?.replace(/\s+/g, "") || "";
    if (newToken && newToken.length < 30) return { ok:false, error:"Esse token parece incompleto. Copie o token inteiro gerado na BM do cliente." };

    const service = createServiceClient();
    const { data: current } = await service.from("analytics_integrations").select("id").eq("client_id", data.client_id).eq("provider", "meta_ads").maybeSingle();

    // 1) Testa a conexão antes de salvar (token novo, token já salvo ou token geral).
    let token = newToken;
    if (!token) {
      if (current?.id) token = await resolveMetaToken(current.id);
      else if (process.env.META_ACCESS_TOKEN?.trim()) token = process.env.META_ACCESS_TOKEN.trim();
      else return { ok:false, error:"Cole o token de acesso da BM deste cliente para conectar." };
    }
    const account = await testMetaConnection(accountId, token);

    // 2) Salva a conta do cliente.
    const { data: saved, error } = await supabase.from("analytics_integrations").upsert({
      client_id: data.client_id,
      provider: "meta_ads",
      external_account_id: accountId,
      account_name: data.account_name || account.name || null,
      status: "active",
      sync_mode: "auto",
      last_error: null,
      updated_at: new Date().toISOString(),
    }, { onConflict: "client_id,provider" }).select("id").single();
    if (error) throw new Error(error.message);

    // 3) Guarda o token da BM do cliente, criptografado e fora do alcance do navegador.
    if (newToken) {
      const { error: secretError } = await service.from("integration_secrets").upsert({
        integration_id: saved.id,
        client_id: data.client_id,
        provider: "meta_ads",
        token_ciphertext: seal(newToken),
        token_hint: hint(newToken),
        updated_at: new Date().toISOString(),
      });
      if (secretError) {
        if (secretError.message.includes("integration_secrets")) return { ok:false, error:"Rode a migration 010_meta_token_por_cliente.sql no Supabase (SQL Editor) e tente de novo." };
        throw new Error(secretError.message);
      }
    }

    // 4) Primeira sincronização (últimos 90 dias) para o Dashboard do cliente já aparecer preenchido.
    let synced = "";
    try {
      const result = await syncMetaClient(data.client_id, { days: 90 });
      if (result.ok) synced = ` Primeira sincronização feita: ${result.rows} linhas dos últimos 90 dias.`;
    } catch (e) {
      synced = ` A conexão foi salva, mas a primeira sincronização falhou: ${e instanceof Error ? e.message : "erro"}`;
    }

    refresh(data.client_id);
    return { ok:true, message:`Conta "${account.name || accountId}" conectada.${synced}` };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Não foi possível salvar.";
    if (message.includes("analytics_integrations")) return { ok:false, error:"Rode a migration 008_meta_ads_analytics.sql no Supabase." };
    return { ok:false, error:message };
  }
}

/** Apaga o token próprio do cliente (a conexão passa a usar o token geral, se houver). */
export async function removeMetaTokenAction(raw: unknown): Promise<Result> {
  try {
    const clientId = z.string().uuid().parse((raw as any)?.client_id);
    await requireProfile(ADMIN_ROLES);
    const service = createServiceClient();
    const { error } = await service.from("integration_secrets").delete().eq("client_id", clientId).eq("provider", "meta_ads");
    if (error) throw new Error(error.message);
    refresh(clientId);
    return { ok:true, message:"Token deste cliente removido." };
  } catch (error) {
    return { ok:false, error:error instanceof Error ? error.message : "Não foi possível remover o token." };
  }
}

export async function syncMetaIntegrationAction(raw: unknown): Promise<Result> {
  try {
    const clientId = z.string().uuid().parse((raw as any)?.client_id);
    await requireProfile(ADMIN_ROLES);
    const result = await syncMetaClient(clientId);
    if (!result.ok) return { ok:false, error:result.message };
    refresh(clientId);
    return { ok:true, message:`Meta Ads sincronizado: ${result.rows} linhas atualizadas.` };
  } catch (error) {
    return { ok:false, error:error instanceof Error ? error.message : "Falha ao sincronizar Meta Ads." };
  }
}

export async function disconnectMetaIntegrationAction(raw: unknown): Promise<Result> {
  try {
    const clientId = z.string().uuid().parse((raw as any)?.client_id);
    const { supabase } = await requireProfile(ADMIN_ROLES);
    const { error } = await supabase.from("analytics_integrations").update({
      status:"disconnected",
      updated_at:new Date().toISOString(),
    }).eq("client_id",clientId).eq("provider","meta_ads");
    if(error)throw new Error(error.message);
    // Por segurança, o token da BM do cliente é apagado ao desconectar.
    await createServiceClient().from("integration_secrets").delete().eq("client_id",clientId).eq("provider","meta_ads");
    refresh(clientId);
    return {ok:true,message:"Meta Ads desconectado deste cliente. O token salvo foi apagado."};
  } catch(error) {
    return {ok:false,error:error instanceof Error?error.message:"Não foi possível desconectar."};
  }
}
