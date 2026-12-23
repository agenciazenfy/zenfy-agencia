-- ═══════════════════════════════════════════════════════════════════════════
-- Zenfy · 011 · Permissões do site nas tabelas (Data API)
--
-- Projetos do Supabase criados a partir de 30/05/2026 NÃO liberam mais as
-- tabelas do schema public para o site automaticamente. Sem isto, o login
-- entra mas o sistema não consegue ler o perfil e volta para a tela de login,
-- e o painel não consegue ler nem gravar nada.
--
-- A segurança continua nas regras de linha (RLS), que todas as tabelas têm:
-- cada pessoa só vê o que as regras permitem.
-- Pode rodar mais de uma vez sem problema.
-- ═══════════════════════════════════════════════════════════════════════════

grant usage on schema public to anon, authenticated, service_role;

-- Visitante (sem login): só leitura, e o RLS decide o que aparece (ex.: portfólio publicado).
grant select on all tables in schema public to anon;

-- Pessoas logadas (clientes e admins): o RLS decide o que cada uma pode ler e alterar.
grant select, insert, update, delete on all tables in schema public to authenticated;

-- Servidor da Zenfy (chave secreta): acesso completo.
grant select, insert, update, delete on all tables in schema public to service_role;

grant usage, select on all sequences in schema public to anon, authenticated, service_role;

-- Função usada pelas regras de acesso (RLS) para reconhecer administradores.
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- Tokens das BMs dos clientes: somente o servidor, nunca o navegador.
revoke all on public.integration_secrets from anon, authenticated;
grant select, insert, update, delete on public.integration_secrets to service_role;

-- Tabelas criadas no futuro por migrations da Zenfy recebem as mesmas permissões.
alter default privileges for role postgres in schema public grant select on tables to anon;
alter default privileges for role postgres in schema public grant select, insert, update, delete on tables to authenticated, service_role;
alter default privileges for role postgres in schema public grant usage, select on sequences to anon, authenticated, service_role;
