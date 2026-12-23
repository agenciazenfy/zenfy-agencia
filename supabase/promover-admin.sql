-- Zenfy · tornar um usuário ADMINISTRADOR (acesso ao /admin)
--
-- 1) Supabase → Authentication → Users → "Add user" → "Create new user"
--    (e-mail + senha, marque "Auto Confirm User").
-- 2) Troque o e-mail abaixo (pode colocar mais de um, separados por vírgula) e rode no SQL Editor.

update public.profiles
set role = 'super_admin'
where email in ('ph2379677@gmail.com');

-- Conferir:
select email, role from public.profiles order by created_at;
