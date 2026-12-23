-- Zenfy · conferir quais migrations já estão no banco (só lê, não altera nada)
select * from (values
  ('002_crm',                     exists(select 1 from information_schema.columns where table_schema='public' and table_name='clients' and column_name='lead_id')),
  ('003_auth_accounts',           exists(select 1 from pg_indexes where schemaname='public' and indexname='clients_profile_id_unique')),
  ('004_client_portal',           to_regclass('public.traffic_reports') is not null and to_regclass('public.client_sites') is not null),
  ('005_portfolio_cases_social',  exists(select 1 from information_schema.columns where table_schema='public' and table_name='portfolio_projects' and column_name='video_url')),
  ('006_notifications',           exists(select 1 from information_schema.columns where table_schema='public' and table_name='notifications' and column_name='link')),
  ('007_notification_preferences',to_regclass('public.notification_preferences') is not null),
  ('008_meta_ads_analytics',      to_regclass('public.ad_daily_metrics') is not null and to_regclass('public.analytics_integrations') is not null),
  ('009_daily_updates',           to_regclass('public.client_daily_updates') is not null and exists(select 1 from information_schema.columns where table_schema='public' and table_name='notification_preferences' and column_name='sound_enabled')),
  ('harden_notification_functions', exists(select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='is_admin' and array_to_string(p.proconfig, ',') ilike '%search_path%')),
  ('010_meta_token_por_cliente',  to_regclass('public.integration_secrets') is not null),
  ('011_permissoes_data_api',     has_table_privilege('authenticated', 'public.profiles', 'select') and has_table_privilege('service_role', 'public.leads', 'insert'))
) as t(migration, ja_instalada);
