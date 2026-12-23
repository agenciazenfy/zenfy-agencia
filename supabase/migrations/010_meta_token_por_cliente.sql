-- ═══════════════════════════════════════════════════════════════════════════
-- 010 · Token do Meta Ads por cliente (uma BM por cliente)
--
-- Cada cliente pode ter o próprio token de acesso (gerado na BM dele).
-- O token fica CRIPTOGRAFADO nesta tabela, separada de analytics_integrations,
-- e ninguém consegue ler pelo navegador: nem clientes, nem admins logados.
-- Só o servidor do site (chave secreta do Supabase) acessa, para sincronizar.
-- ═══════════════════════════════════════════════════════════════════════════

create table if not exists public.integration_secrets (
  integration_id uuid primary key references public.analytics_integrations(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  provider text not null default 'meta_ads',
  token_ciphertext text not null,
  token_hint text,
  updated_at timestamptz not null default now()
);

create index if not exists integration_secrets_client_idx on public.integration_secrets (client_id);

alter table public.integration_secrets enable row level security;
-- Sem nenhuma policy: somente a service role (servidor) acessa.
revoke all on public.integration_secrets from anon, authenticated;
