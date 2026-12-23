-- ═══════════════════════════════════════════════════════════════════════════
-- ZENFY · INSTALAÇÃO COMPLETA DO BANCO (projeto Supabase NOVO)
--
-- Como usar: Supabase → SQL Editor → New query → cole TODO este arquivo → Run.
-- Rode UMA vez, em um projeto vazio. Ele junta, na ordem certa:
--   schema.sql + migrations 002 → 009 + harden_internal_notification_functions + 010 + 011
--
-- Cria: perfis e permissões (admin / cliente), CRM de leads, empresas, clientes,
-- projetos, propostas, tarefas, mensagens, arquivos (bucket), portal do cliente,
-- faturas, relatórios de tráfego, portfólio, depoimentos, notificações,
-- integração Meta Ads e relatórios diários — tudo com RLS (segurança por linha).
--
-- Para um banco que JÁ tinha o schema antigo, não use este arquivo:
-- rode apenas as migrations que faltarem, em ordem.
-- ═══════════════════════════════════════════════════════════════════════════


-- ───────────────────────────── schema.sql ─────────────────────────────

-- Zenfy · Companhia A & P — schema base + RLS. Execute no SQL Editor do Supabase.
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null, email text, avatar_url text, phone text,
  role text not null default 'client' check (role in ('super_admin','admin','client')),
  created_at timestamptz default now(), updated_at timestamptz default now());
create table companies (id uuid primary key default gen_random_uuid(), name text not null, document text, phone text, whatsapp text, email text, instagram text, facebook text, website text, city text, state text, industry text, notes text, created_at timestamptz default now(), updated_at timestamptz default now());
create table leads (id uuid primary key default gen_random_uuid(), company_id uuid references companies, contact_name text not null, phone text, whatsapp text, email text, service text, source text, status text not null default 'new' check (status in ('new','contacted','waiting_response','responded','interested','meeting_scheduled','proposal_sent','negotiation','client','future_contact','not_interested')), notes text, assigned_to uuid references profiles, last_contact timestamptz, next_contact timestamptz, created_at timestamptz default now(), updated_at timestamptz default now());
create table clients (id uuid primary key default gen_random_uuid(), profile_id uuid references profiles, company_id uuid references companies, lead_id uuid references leads on delete set null, plan text, status text default 'ativo', value numeric, notes text, created_at timestamptz default now());
create table projects (id uuid primary key default gen_random_uuid(), client_id uuid references clients, company_id uuid references companies, name text not null, description text, type text, status text default 'planejamento', progress int default 0 check (progress between 0 and 100 and progress % 10 = 0), start_date date, deadline date, price numeric, assigned_to uuid references profiles, created_at timestamptz default now(), updated_at timestamptz default now());
create table project_members (project_id uuid references projects on delete cascade, user_id uuid references profiles on delete cascade, primary key (project_id, user_id));
create table proposals (id uuid primary key default gen_random_uuid(), client_id uuid references clients, service text, description text, price numeric, payment_terms text, deadline text, valid_until date, status text default 'rascunho', created_at timestamptz default now());
create table tasks (id uuid primary key default gen_random_uuid(), title text not null, description text, project_id uuid references projects, assigned_to uuid references profiles, priority text default 'normal', due_date date, status text default 'pendente', created_at timestamptz default now());
create table messages (id uuid primary key default gen_random_uuid(), sender_id uuid references profiles not null, receiver_id uuid references profiles, project_id uuid references projects, content text not null, read boolean default false, created_at timestamptz default now());
create table files (id uuid primary key default gen_random_uuid(), owner_id uuid references profiles, project_id uuid references projects, path text not null, name text, created_at timestamptz default now());
create table contact_requests (id uuid primary key default gen_random_uuid(), lead_id uuid references leads, payload jsonb, created_at timestamptz default now());
create table service_requests (id uuid primary key default gen_random_uuid(), client_id uuid references profiles, project_id uuid references projects, subject text, kind text, description text, priority text default 'normal', status text default 'aberta', created_at timestamptz default now());
create table activities (id uuid primary key default gen_random_uuid(), user_id uuid references profiles, lead_id uuid references leads, client_id uuid references clients, project_id uuid references projects, action text, description text, created_at timestamptz default now());
create table notifications (id uuid primary key default gen_random_uuid(), user_id uuid references profiles, type text, title text, body text, read boolean default false, created_at timestamptz default now());
create table message_templates (id uuid primary key default gen_random_uuid(), name text, industry text, message text, created_by uuid references profiles, created_at timestamptz default now());
create table portfolio_projects (id uuid primary key default gen_random_uuid(), name text, client_name text, image_url text, description text, service text, technologies text[], url text, date date, results text, published boolean default false);

create unique index clients_lead_id_unique on clients(lead_id) where lead_id is not null;
create unique index clients_profile_id_unique on clients(profile_id) where profile_id is not null;
create index leads_status_idx on leads(status);
create index leads_assigned_to_idx on leads(assigned_to);
create index leads_next_contact_idx on leads(next_contact);
create index leads_company_id_idx on leads(company_id);
create index activities_lead_id_created_at_idx on activities(lead_id, created_at desc);

create function is_admin() returns boolean language sql stable security definer as $$
  select exists (select 1 from profiles where id = auth.uid() and role in ('admin','super_admin')) $$;

create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_company_name text;
  v_whatsapp text;
  v_company_id uuid;
begin
  insert into public.profiles (id, name, email, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'name'), ''), split_part(new.email,'@',1), 'Usuário'),
    new.email,
    'client'
  );

  v_company_name := nullif(trim(coalesce(new.raw_user_meta_data->>'company_name', '')), '');
  v_whatsapp := nullif(trim(coalesce(new.raw_user_meta_data->>'whatsapp', '')), '');

  if v_company_name is not null then
    insert into public.companies (name, email, whatsapp)
    values (v_company_name, new.email, v_whatsapp)
    returning id into v_company_id;

    insert into public.clients (profile_id, company_id, status)
    values (new.id, v_company_id, 'ativo');
  end if;

  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

do $$ declare t text; begin
  foreach t in array array['profiles','companies','leads','clients','projects','project_members','proposals','tasks','messages','files','contact_requests','service_requests','activities','notifications','message_templates','portfolio_projects']
  loop execute format('alter table %I enable row level security', t);
       if t <> 'profiles' then execute format('create policy "admin all" on %I for all using (is_admin()) with check (is_admin())', t); end if;
  end loop; end $$;

create policy "admin all" on profiles for all using (is_admin()) with check (is_admin());
create policy "own profile read" on profiles for select using (id = auth.uid());
create policy "own profile update" on profiles for update using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from profiles where id = auth.uid()));

create policy "client own record" on clients for select using (profile_id = auth.uid());
create policy "client own projects" on projects for select using (client_id in (select id from clients where profile_id = auth.uid()));
create policy "client own messages read" on messages for select using (sender_id = auth.uid() or receiver_id = auth.uid());
create policy "client send message" on messages for insert with check (sender_id = auth.uid());
create policy "client own requests" on service_requests for all using (client_id = auth.uid()) with check (client_id = auth.uid());
create policy "client own files" on files for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "portfolio public" on portfolio_projects for select using (published);

-- Promover fundadores após criarem conta:
-- update profiles set role='super_admin' where email in ('EMAIL_ANDREY','EMAIL_PEDRO');


-- ───────────────────────────── migrations/002_crm.sql ─────────────────────────────

-- Zenfy · Companhia A & P — CRM de leads
-- Pode ser executada após supabase/schema.sql.

update leads set status = 'new' where status = 'novo_lead';
update leads set source = 'Site Zenfy' where source = 'site';
update leads set service = 'Site Institucional' where service = 'Site completo';
update leads set service = 'Consultoria Digital' where service = 'Consultoria';

alter table leads alter column status set default 'new';
alter table leads drop constraint if exists leads_status_check;
alter table leads add constraint leads_status_check check (status in (
  'new','contacted','waiting_response','responded','interested',
  'meeting_scheduled','proposal_sent','negotiation','client',
  'future_contact','not_interested'
));

alter table clients add column if not exists lead_id uuid references leads(id) on delete set null;
create unique index if not exists clients_lead_id_unique on clients(lead_id) where lead_id is not null;

create index if not exists leads_status_idx on leads(status);
create index if not exists leads_assigned_to_idx on leads(assigned_to);
create index if not exists leads_next_contact_idx on leads(next_contact);
create index if not exists leads_company_id_idx on leads(company_id);
create index if not exists activities_lead_id_created_at_idx on activities(lead_id, created_at desc);


-- ───────────────────────────── migrations/003_auth_accounts.sql ─────────────────────────────

-- Zenfy · autenticação de clientes/empresas
-- Rode esta migration no SQL Editor do Supabase já existente.

create unique index if not exists clients_profile_id_unique
  on public.clients(profile_id)
  where profile_id is not null;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_company_name text;
  v_whatsapp text;
  v_company_id uuid;
begin
  insert into public.profiles (id, name, email, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'name'), ''), split_part(new.email, '@', 1), 'Usuário'),
    new.email,
    'client'
  )
  on conflict (id) do update
    set name = excluded.name,
        email = excluded.email,
        updated_at = now();

  v_company_name := nullif(trim(coalesce(new.raw_user_meta_data->>'company_name', '')), '');
  v_whatsapp := nullif(trim(coalesce(new.raw_user_meta_data->>'whatsapp', '')), '');

  if v_company_name is not null then
    select c.id into v_company_id
    from public.companies c
    where lower(c.name) = lower(v_company_name)
      and lower(coalesce(c.email, '')) = lower(coalesce(new.email, ''))
    limit 1;

    if v_company_id is null then
      insert into public.companies (name, email, whatsapp)
      values (v_company_name, new.email, v_whatsapp)
      returning id into v_company_id;
    end if;

    if not exists (select 1 from public.clients c where c.profile_id = new.id) then
      insert into public.clients (profile_id, company_id, status)
      values (new.id, v_company_id, 'ativo');
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();


-- ───────────────────────────── migrations/004_client_portal.sql ─────────────────────────────

-- Zenfy · Portal do cliente, gestão de tráfego e faturamento
-- Rode este arquivo no SQL Editor do Supabase depois do 003_auth_accounts.sql.

create table if not exists public.client_sites (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  name text not null,
  url text,
  domain text,
  platform text,
  status text not null default 'ativo' check (status in ('planejamento','desenvolvimento','ativo','pausado','arquivado')),
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.traffic_reports (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  period_start date not null,
  period_end date not null,
  platform text not null default 'Meta Ads',
  spend numeric not null default 0 check (spend >= 0),
  impressions bigint not null default 0 check (impressions >= 0),
  clicks bigint not null default 0 check (clicks >= 0),
  leads integer not null default 0 check (leads >= 0),
  conversions integer not null default 0 check (conversions >= 0),
  revenue numeric not null default 0 check (revenue >= 0),
  notes text,
  created_at timestamptz default now()
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  description text not null,
  amount numeric not null default 0 check (amount >= 0),
  due_date date,
  status text not null default 'pendente' check (status in ('pendente','pago','atrasado','cancelado')),
  payment_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.files add column if not exists client_id uuid references public.clients(id) on delete cascade;

create index if not exists client_sites_client_id_idx on public.client_sites(client_id);
create index if not exists traffic_reports_client_period_idx on public.traffic_reports(client_id, period_end desc);
create index if not exists invoices_client_status_idx on public.invoices(client_id, status);
create index if not exists files_client_id_idx on public.files(client_id);

alter table public.client_sites enable row level security;
alter table public.traffic_reports enable row level security;
alter table public.invoices enable row level security;

drop policy if exists "admin all" on public.client_sites;
drop policy if exists "admin all" on public.traffic_reports;
drop policy if exists "admin all" on public.invoices;

create policy "admin all" on public.client_sites for all
  using (public.is_admin()) with check (public.is_admin());
create policy "admin all" on public.traffic_reports for all
  using (public.is_admin()) with check (public.is_admin());
create policy "admin all" on public.invoices for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "client own sites" on public.client_sites;
create policy "client own sites" on public.client_sites for select
  using (client_id in (select id from public.clients where profile_id = auth.uid()));

drop policy if exists "client own traffic" on public.traffic_reports;
create policy "client own traffic" on public.traffic_reports for select
  using (client_id in (select id from public.clients where profile_id = auth.uid()));

drop policy if exists "client own invoices" on public.invoices;
create policy "client own invoices" on public.invoices for select
  using (client_id in (select id from public.clients where profile_id = auth.uid()));

drop policy if exists "client mark own messages" on public.messages;
create policy "client mark own messages" on public.messages for update
  using (receiver_id = auth.uid())
  with check (receiver_id = auth.uid());

drop policy if exists "client files by account" on public.files;
create policy "client files by account" on public.files for select
  using (
    owner_id = auth.uid()
    or client_id in (select id from public.clients where profile_id = auth.uid())
  );

insert into storage.buckets (id, name, public, file_size_limit)
values ('client-files', 'client-files', false, 10485760)
on conflict (id) do update set public = false, file_size_limit = 10485760;

drop policy if exists "client upload own files" on storage.objects;
create policy "client upload own files" on storage.objects for insert to authenticated
with check (
  bucket_id = 'client-files'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "client read own uploads" on storage.objects;
create policy "client read own uploads" on storage.objects for select to authenticated
using (
  bucket_id = 'client-files'
  and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.is_admin()
  )
);

drop policy if exists "admin manage client files storage" on storage.objects;
create policy "admin manage client files storage" on storage.objects for all to authenticated
using (bucket_id = 'client-files' and public.is_admin())
with check (bucket_id = 'client-files' and public.is_admin());


-- ───────────────────────────── migrations/005_portfolio_cases_social.sql ─────────────────────────────

-- Zenfy · Portfólio, cases, provas sociais e timestamps de relatórios
-- Rode depois das migrations anteriores. É seguro rodar uma vez.

alter table public.portfolio_projects
  add column if not exists category text default 'site',
  add column if not exists media_type text default 'image',
  add column if not exists video_url text,
  add column if not exists objective text,
  add column if not exists work_done text,
  add column if not exists featured boolean default false,
  add column if not exists created_at timestamptz default now();

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'portfolio_projects_category_check'
  ) then
    alter table public.portfolio_projects
      add constraint portfolio_projects_category_check
      check (category in ('site','landing_page','sistema','video','criativo','case'));
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'portfolio_projects_media_type_check'
  ) then
    alter table public.portfolio_projects
      add constraint portfolio_projects_media_type_check
      check (media_type in ('image','video'));
  end if;
end $$;

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company text,
  role text,
  quote text not null,
  avatar_url text,
  rating integer check (rating between 1 and 5),
  published boolean not null default false,
  featured boolean not null default false,
  created_at timestamptz default now()
);

alter table public.testimonials enable row level security;

drop policy if exists "testimonials public" on public.testimonials;
create policy "testimonials public" on public.testimonials
  for select using (published = true);

drop policy if exists "admin all testimonials" on public.testimonials;
create policy "admin all testimonials" on public.testimonials
  for all using (public.is_admin()) with check (public.is_admin());

alter table if exists public.traffic_reports
  add column if not exists updated_at timestamptz default now();

create index if not exists portfolio_published_category_idx
  on public.portfolio_projects(published, category);

create index if not exists testimonials_published_idx
  on public.testimonials(published, featured);


-- ───────────────────────────── migrations/006_notifications.sql ─────────────────────────────

-- Zenfy · Central de notificações
-- Rode depois da 004_client_portal.sql.

alter table public.notifications
  add column if not exists link text,
  add column if not exists metadata jsonb not null default '{}'::jsonb;

create index if not exists notifications_user_read_created_idx
  on public.notifications(user_id, read, created_at desc);

alter table public.notifications enable row level security;

drop policy if exists "own notifications read" on public.notifications;
create policy "own notifications read" on public.notifications
  for select using (user_id = auth.uid());

drop policy if exists "own notifications update" on public.notifications;
create policy "own notifications update" on public.notifications
  for update using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "admin all" on public.notifications;
create policy "admin all" on public.notifications
  for all using (public.is_admin())
  with check (public.is_admin());

create or replace function public.zenfy_notify_user(
  p_user_id uuid,
  p_type text,
  p_title text,
  p_body text,
  p_link text default null,
  p_metadata jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_user_id is null then
    return;
  end if;

  insert into public.notifications(user_id,type,title,body,link,metadata)
  values (p_user_id,p_type,p_title,p_body,p_link,coalesce(p_metadata,'{}'::jsonb));
end;
$$;

create or replace function public.zenfy_notify_admins(
  p_type text,
  p_title text,
  p_body text,
  p_link text default null,
  p_metadata jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.notifications(user_id,type,title,body,link,metadata)
  select id,p_type,p_title,p_body,p_link,coalesce(p_metadata,'{}'::jsonb)
  from public.profiles
  where role in ('admin','super_admin');
end;
$$;

create or replace function public.zenfy_notification_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sender_name text;
  v_sender_role text;
  v_receiver_role text;
begin
  select name, role into v_sender_name, v_sender_role
  from public.profiles where id = new.sender_id;

  select role into v_receiver_role
  from public.profiles where id = new.receiver_id;

  if new.receiver_id is null then
    return new;
  end if;

  if v_sender_role in ('admin','super_admin') then
    perform public.zenfy_notify_user(
      new.receiver_id,
      'message',
      'Nova mensagem da Zenfy',
      coalesce(v_sender_name,'Equipe Zenfy') || ' enviou uma mensagem para você.',
      '/cliente/mensagens',
      jsonb_build_object('message_id',new.id)
    );
  else
    perform public.zenfy_notify_user(
      new.receiver_id,
      'message',
      'Nova mensagem de cliente',
      coalesce(v_sender_name,'Um cliente') || ' enviou uma mensagem.',
      '/admin/mensagens',
      jsonb_build_object('message_id',new.id)
    );
  end if;

  return new;
end;
$$;

drop trigger if exists zenfy_notification_message on public.messages;
create trigger zenfy_notification_message
after insert on public.messages
for each row execute function public.zenfy_notification_message();

create or replace function public.zenfy_notification_file()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner_name text;
  v_owner_role text;
  v_client_profile uuid;
begin
  select name, role into v_owner_name, v_owner_role
  from public.profiles where id = new.owner_id;

  if v_owner_role in ('admin','super_admin') then
    select profile_id into v_client_profile
    from public.clients where id = new.client_id;

    perform public.zenfy_notify_user(
      v_client_profile,
      'file',
      'Novo arquivo da Zenfy',
      coalesce(new.name,'Um arquivo') || ' foi disponibilizado na sua área.',
      '/cliente/arquivos',
      jsonb_build_object('file_id',new.id)
    );
  else
    perform public.zenfy_notify_admins(
      'file',
      'Cliente enviou um arquivo',
      coalesce(v_owner_name,'Um cliente') || ' enviou ' || coalesce(new.name,'um arquivo') || '.',
      '/admin/arquivos',
      jsonb_build_object('file_id',new.id,'client_id',new.client_id)
    );
  end if;

  return new;
end;
$$;

drop trigger if exists zenfy_notification_file on public.files;
create trigger zenfy_notification_file
after insert on public.files
for each row execute function public.zenfy_notification_file();

create or replace function public.zenfy_notification_invoice()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile uuid;
  v_title text;
begin
  select profile_id into v_profile from public.clients where id = new.client_id;
  v_title := case when tg_op = 'INSERT' then 'Nova cobrança disponível' else 'Cobrança atualizada' end;

  perform public.zenfy_notify_user(
    v_profile,
    'invoice',
    v_title,
    coalesce(new.description,'Uma cobrança') || ' · R$ ' || to_char(coalesce(new.amount,0),'FM999G999G990D00'),
    '/cliente/faturamento',
    jsonb_build_object('invoice_id',new.id,'status',new.status)
  );

  return new;
end;
$$;

drop trigger if exists zenfy_notification_invoice on public.invoices;
create trigger zenfy_notification_invoice
after insert or update on public.invoices
for each row execute function public.zenfy_notification_invoice();

create or replace function public.zenfy_notification_traffic()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile uuid;
begin
  select profile_id into v_profile from public.clients where id = new.client_id;

  perform public.zenfy_notify_user(
    v_profile,
    'traffic',
    'Resultados atualizados',
    coalesce(new.platform,'Campanha') || ': ' || coalesce(new.leads,0) || ' leads registrados no período.',
    '/cliente/trafego',
    jsonb_build_object('report_id',new.id,'leads',new.leads,'platform',new.platform)
  );

  return new;
end;
$$;

drop trigger if exists zenfy_notification_traffic on public.traffic_reports;
create trigger zenfy_notification_traffic
after insert or update on public.traffic_reports
for each row execute function public.zenfy_notification_traffic();

create or replace function public.zenfy_notification_project()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile uuid;
begin
  select profile_id into v_profile from public.clients where id = new.client_id;

  perform public.zenfy_notify_user(
    v_profile,
    'project',
    case when tg_op='INSERT' then 'Novo projeto na sua área' else 'Projeto atualizado' end,
    coalesce(new.name,'Projeto') || ' · ' || coalesce(new.status,'em andamento'),
    '/cliente/projetos',
    jsonb_build_object('project_id',new.id,'progress',new.progress)
  );

  return new;
end;
$$;

drop trigger if exists zenfy_notification_project on public.projects;
create trigger zenfy_notification_project
after insert or update of status,progress,deadline on public.projects
for each row execute function public.zenfy_notification_project();

create or replace function public.zenfy_notification_site()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile uuid;
begin
  select profile_id into v_profile from public.clients where id = new.client_id;

  perform public.zenfy_notify_user(
    v_profile,
    'site',
    case when tg_op='INSERT' then 'Novo site na sua área' else 'Site atualizado' end,
    coalesce(new.name,'Site') || ' · ' || coalesce(new.status,'em andamento'),
    '/cliente/sites',
    jsonb_build_object('site_id',new.id,'status',new.status)
  );

  return new;
end;
$$;

drop trigger if exists zenfy_notification_site on public.client_sites;
create trigger zenfy_notification_site
after insert or update of status,url,domain on public.client_sites
for each row execute function public.zenfy_notification_site();

create or replace function public.zenfy_notification_support()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
begin
  select name into v_name from public.profiles where id = new.client_id;

  perform public.zenfy_notify_admins(
    'support',
    'Nova solicitação de suporte',
    coalesce(v_name,'Um cliente') || ': ' || coalesce(new.subject,'Nova solicitação'),
    '/admin/tarefas',
    jsonb_build_object('request_id',new.id,'priority',new.priority)
  );

  return new;
end;
$$;

drop trigger if exists zenfy_notification_support on public.service_requests;
create trigger zenfy_notification_support
after insert on public.service_requests
for each row execute function public.zenfy_notification_support();

create or replace function public.zenfy_notification_client()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
begin
  select name into v_name from public.profiles where id = new.profile_id;

  perform public.zenfy_notify_admins(
    'client',
    'Novo cliente cadastrado',
    coalesce(v_name,'Novo cliente') || ' criou uma conta na Zenfy.',
    '/admin/clientes',
    jsonb_build_object('client_id',new.id)
  );

  return new;
end;
$$;

drop trigger if exists zenfy_notification_client on public.clients;
create trigger zenfy_notification_client
after insert on public.clients
for each row execute function public.zenfy_notification_client();

create or replace function public.zenfy_notification_lead()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(new.source,'') ilike '%site%' then
    perform public.zenfy_notify_admins(
      'lead',
      'Novo lead pelo site',
      coalesce(new.contact_name,'Novo contato') || coalesce(' · '||new.service,''),
      '/admin/leads/' || new.id::text,
      jsonb_build_object('lead_id',new.id)
    );
  end if;
  return new;
end;
$$;

drop trigger if exists zenfy_notification_lead on public.leads;
create trigger zenfy_notification_lead
after insert on public.leads
for each row execute function public.zenfy_notification_lead();


-- ───────────────────────────── migrations/007_notification_preferences.sql ─────────────────────────────

-- Zenfy · Preferências de notificações por usuário
-- Rode depois da 006_notifications.sql.

create table if not exists public.notification_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  in_app_enabled boolean not null default true,
  browser_enabled boolean not null default false,
  messages boolean not null default true,
  files boolean not null default true,
  billing boolean not null default true,
  traffic boolean not null default true,
  projects boolean not null default true,
  support boolean not null default true,
  leads boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.notification_preferences enable row level security;

drop policy if exists "own notification preferences read" on public.notification_preferences;
create policy "own notification preferences read" on public.notification_preferences
  for select using (user_id = auth.uid());

drop policy if exists "own notification preferences insert" on public.notification_preferences;
create policy "own notification preferences insert" on public.notification_preferences
  for insert with check (user_id = auth.uid());

drop policy if exists "own notification preferences update" on public.notification_preferences;
create policy "own notification preferences update" on public.notification_preferences
  for update using (user_id = auth.uid())
  with check (user_id = auth.uid());

insert into public.notification_preferences(user_id)
select id from public.profiles
on conflict (user_id) do nothing;

create or replace function public.zenfy_create_notification_preferences()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.notification_preferences(user_id)
  values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists zenfy_create_notification_preferences on public.profiles;
create trigger zenfy_create_notification_preferences
after insert on public.profiles
for each row execute function public.zenfy_create_notification_preferences();


-- ───────────────────────────── migrations/008_meta_ads_analytics.sql ─────────────────────────────

-- Zenfy · Integrações de marketing e métricas automáticas
-- Rode depois da 007_notification_preferences.sql.

create table if not exists public.analytics_integrations (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  provider text not null check (provider in ('meta_ads','google_analytics','google_ads')),
  external_account_id text not null,
  account_name text,
  status text not null default 'active' check (status in ('active','paused','error','disconnected')),
  sync_mode text not null default 'auto' check (sync_mode in ('auto','manual')),
  settings jsonb not null default '{}'::jsonb,
  last_synced_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (client_id, provider)
);

create table if not exists public.ad_daily_metrics (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  integration_id uuid references public.analytics_integrations(id) on delete cascade,
  provider text not null check (provider in ('meta_ads','google_ads')),
  date date not null,
  level text not null check (level in ('account','campaign','adset','ad')),
  external_id text not null,
  account_id text,
  account_name text,
  campaign_id text,
  campaign_name text,
  adset_id text,
  adset_name text,
  ad_id text,
  ad_name text,
  spend numeric not null default 0,
  impressions bigint not null default 0,
  reach bigint not null default 0,
  clicks bigint not null default 0,
  unique_clicks bigint not null default 0,
  link_clicks bigint not null default 0,
  ctr numeric not null default 0,
  cpc numeric not null default 0,
  cpm numeric not null default 0,
  frequency numeric not null default 0,
  leads integer not null default 0,
  conversions integer not null default 0,
  purchases integer not null default 0,
  revenue numeric not null default 0,
  roas numeric not null default 0,
  raw jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (client_id, provider, date, level, external_id)
);

create table if not exists public.analytics_sync_logs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  integration_id uuid references public.analytics_integrations(id) on delete cascade,
  provider text not null,
  status text not null check (status in ('success','error')),
  rows_synced integer not null default 0,
  message text,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

create index if not exists analytics_integrations_client_idx
  on public.analytics_integrations(client_id, provider);

create index if not exists ad_daily_metrics_client_date_idx
  on public.ad_daily_metrics(client_id, provider, date desc);

create index if not exists ad_daily_metrics_campaign_idx
  on public.ad_daily_metrics(client_id, provider, campaign_id, date desc);

create index if not exists analytics_sync_logs_client_idx
  on public.analytics_sync_logs(client_id, started_at desc);

alter table public.analytics_integrations enable row level security;
alter table public.ad_daily_metrics enable row level security;
alter table public.analytics_sync_logs enable row level security;

drop policy if exists "admin all analytics integrations" on public.analytics_integrations;
create policy "admin all analytics integrations" on public.analytics_integrations
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "client own analytics integrations" on public.analytics_integrations;
create policy "client own analytics integrations" on public.analytics_integrations
  for select using (
    client_id in (select id from public.clients where profile_id = auth.uid())
  );

drop policy if exists "admin all ad daily metrics" on public.ad_daily_metrics;
create policy "admin all ad daily metrics" on public.ad_daily_metrics
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "client own ad daily metrics" on public.ad_daily_metrics;
create policy "client own ad daily metrics" on public.ad_daily_metrics
  for select using (
    client_id in (select id from public.clients where profile_id = auth.uid())
  );

drop policy if exists "admin analytics sync logs" on public.analytics_sync_logs;
create policy "admin analytics sync logs" on public.analytics_sync_logs
  for all using (public.is_admin()) with check (public.is_admin());


-- ───────────────────────────── migrations/009_daily_updates_notifications.sql ─────────────────────────────

-- Zenfy · Relatórios diários + som + marcos importantes
-- Rode depois da 008_meta_ads_analytics.sql.

alter table public.notification_preferences
  add column if not exists sound_enabled boolean not null default true;

create table if not exists public.client_daily_updates (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  update_date date not null,
  title text not null default 'Atualização do dia',
  work_done text not null,
  results text,
  next_steps text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(client_id, update_date)
);

create index if not exists client_daily_updates_client_date_idx
  on public.client_daily_updates(client_id, update_date desc);

alter table public.client_daily_updates enable row level security;

drop policy if exists "admin all daily updates" on public.client_daily_updates;
create policy "admin all daily updates" on public.client_daily_updates
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "client own daily updates" on public.client_daily_updates;
create policy "client own daily updates" on public.client_daily_updates
  for select using (
    client_id in (select id from public.clients where profile_id = auth.uid())
  );

create or replace function public.zenfy_notification_daily_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile uuid;
begin
  select profile_id into v_profile from public.clients where id = new.client_id;

  perform public.zenfy_notify_user(
    v_profile,
    'daily_update',
    'Nova atualização da Zenfy',
    'O relatório do dia ' || to_char(new.update_date,'DD/MM') || ' já está disponível para sua empresa.',
    '/cliente/dashboard',
    jsonb_build_object('daily_update_id',new.id,'date',new.update_date)
  );

  return new;
end;
$$;

drop trigger if exists zenfy_notification_daily_update on public.client_daily_updates;
create trigger zenfy_notification_daily_update
after insert on public.client_daily_updates
for each row execute function public.zenfy_notification_daily_update();

create or replace function public.zenfy_notification_lead_milestone()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile uuid;
  v_new_milestone integer;
  v_old_milestone integer;
  v_today date;
begin
  if new.provider <> 'meta_ads' or new.level <> 'account' then
    return new;
  end if;

  v_today := (now() at time zone 'America/Sao_Paulo')::date;
  if new.date <> v_today then
    return new;
  end if;

  v_new_milestone := floor(coalesce(new.leads,0)::numeric / 10)::integer * 10;
  v_old_milestone := case
    when tg_op = 'UPDATE' then floor(coalesce(old.leads,0)::numeric / 10)::integer * 10
    else 0
  end;

  if v_new_milestone >= 10 and v_new_milestone > v_old_milestone then
    select profile_id into v_profile from public.clients where id = new.client_id;

    perform public.zenfy_notify_user(
      v_profile,
      'lead_milestone',
      v_new_milestone || ' leads alcançados 🎯',
      'As campanhas da sua empresa atingiram um novo marco hoje. Abra os resultados para acompanhar.',
      '/cliente/resultados?tab=meta&period=7',
      jsonb_build_object(
        'metric_id',new.id,
        'milestone',v_new_milestone,
        'date',new.date,
        'provider',new.provider
      )
    );
  end if;

  return new;
end;
$$;

drop trigger if exists zenfy_notification_lead_milestone on public.ad_daily_metrics;
create trigger zenfy_notification_lead_milestone
after insert or update of leads on public.ad_daily_metrics
for each row execute function public.zenfy_notification_lead_milestone();


-- ───────────────────────────── migrations/20261006022049_harden_internal_notification_functions.sql ─────────────────────────────

-- Internal notification helpers are called by trusted triggers/server code only.
-- Removing API EXECUTE does not disable triggers, RLS or client table access.
alter function public.is_admin() set search_path = public, pg_temp;

do $migration$
declare routine record;
begin
  for routine in
    select p.oid::regprocedure as signature
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prosecdef
      and (p.proname = 'handle_new_user' or p.proname like 'zenfy\_%' escape '\')
      and (p.prorettype = 'trigger'::regtype or p.proname in ('zenfy_notify_user', 'zenfy_notify_admins'))
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', routine.signature);
    execute format('grant execute on function %s to service_role', routine.signature);
  end loop;
end;
$migration$;

-- ───────────────────────────── migrations/010_meta_token_por_cliente.sql ─────────────────────────────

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
