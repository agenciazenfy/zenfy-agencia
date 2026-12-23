# Como colocar o site da Zenfy no ar

Ordem: **1. Supabase → 2. GitHub → 3. Vercel → 4. Ajustes finais no Supabase.**
Tempo total: uns 20 minutos.

---

## 1. Supabase (banco de dados)

### 1.1 Criar o projeto
1. Entre em **supabase.com** → **New project**.
2. Nome: `zenfy` · Região: **South America (São Paulo)** · crie uma senha forte para o banco e guarde.
3. Espere o projeto terminar de criar (1–2 min).

### 1.2 Criar todas as tabelas (um arquivo só)
1. Menu da esquerda → **SQL Editor** → **New query**.
2. Abra o arquivo **`supabase/setup-completo.sql`** deste projeto, copie **tudo** e cole.
3. Clique em **Run**. Deve aparecer **"Success. No rows returned"**.

Isso cria: perfis (admin/cliente), CRM de leads, empresas, clientes, projetos, propostas, tarefas, mensagens, arquivos, portal do cliente, faturas, portfólio, depoimentos, notificações e Meta Ads — tudo com segurança por linha (RLS).

> Rode só **uma vez**. Se rodar de novo no mesmo projeto, vai acusar que as tabelas já existem.

### 1.3 Criar o seu acesso de administrador
1. **Authentication → Users → Add user → Create new user**.
2. E-mail: `ph2379677@gmail.com` (ou outro) · senha · marque **Auto Confirm User** → **Create user**.
3. Volte no **SQL Editor**, cole o conteúdo de **`supabase/promover-admin.sql`** (troque o e-mail se for outro) e clique em **Run**.
   Na tabela que aparecer, o seu e-mail deve estar como **super_admin**.

> Para mais administradores, repita os passos com o e-mail da pessoa.

### 1.4 Copiar as chaves
**Project Settings → API Keys** (ou **Data API**) e anote:

| O que copiar | Onde vai usar (Vercel) |
|---|---|
| **Project URL** (https://xxxx.supabase.co) | `NEXT_PUBLIC_SUPABASE_URL` |
| **anon public** — ou **Publishable key** (`sb_publishable_…`) | `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| **service_role** — ou **Secret key** (`sb_secret_…`) | `SUPABASE_SERVICE_ROLE_KEY` |

> A chave **service_role / secret** é secreta: só vai na Vercel. Nunca coloque no código, no GitHub nem mande em mensagem.

---

## 2. GitHub

1. Extraia o zip. Você vai ter a pasta **`zenfy-site`**.
2. No GitHub: **New repository** → nome `zenfy-site` → **Private** → sem README → **Create**.
3. Envie os arquivos de **dentro** da pasta `zenfy-site` (a raiz do repositório precisa ter `package.json`, `app/`, `public/`…):
   - **Mais fácil:** GitHub Desktop → *Add existing repository* / *Publish*.
   - **Pelo site:** *uploading an existing file* e arraste o conteúdo da pasta. O site aceita até 100 arquivos por envio, então mande em partes se precisar (por exemplo: primeiro `app`, depois `components`, depois o resto). Nenhum arquivo passa de 25 MB, então o vídeo sobe normalmente.
   - **Terminal:**
     ```bash
     cd zenfy-site
     git init && git add . && git commit -m "Site Zenfy"
     git branch -M main
     git remote add origin https://github.com/SEU-USUARIO/zenfy-site.git
     git push -u origin main
     ```

---

## 3. Vercel

1. **vercel.com → Add New → Project → Import** o repositório `zenfy-site`.
2. Framework: **Next.js** (detecta sozinho). Não mude os comandos de build.
3. Abra **Environment Variables** e cadastre:

| Nome | Valor |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL do passo 1.4 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | chave anon / publishable |
| `SUPABASE_SERVICE_ROLE_KEY` | chave service_role / secret |
| `NEXT_PUBLIC_SITE_URL` | por enquanto `https://zenfy-site.vercel.app` (ajuste depois) |

Opcionais (podem ficar para depois): redes sociais (`NEXT_PUBLIC_INSTAGRAM_URL`…), WhatsApp/e-mail diferentes do padrão, Meta Ads (`META_ACCESS_TOKEN`, `META_GRAPH_VERSION`, `CRON_SECRET`) e pixels. A lista completa com explicações está em **`.env.example`**.

4. **Deploy**. Quando terminar, copie o endereço do site (ex.: `https://zenfy-site.vercel.app`).
5. Se o endereço for diferente do que você colocou em `NEXT_PUBLIC_SITE_URL`: **Settings → Environment Variables** → corrija → **Deployments → ⋯ → Redeploy**.

---

## 4. Ajustes finais no Supabase (login e e-mails)

### 4.1 Endereço do site
**Authentication → URL Configuration**
- **Site URL:** o endereço do site na Vercel (ex.: `https://zenfy-site.vercel.app`) — ou o seu domínio, quando tiver.
- **Redirect URLs → Add URL:**
  - `https://zenfy-site.vercel.app/**`
  - `http://localhost:3000/**` (só para testes no computador)

### 4.2 Modelos de e-mail
**Authentication → Emails → Templates**
- **Confirm signup:** cole o conteúdo de `supabase/templates/confirmation.html`.
- **Reset password:** cole o conteúdo de `supabase/templates/recovery.html`.

Os assuntos sugeridos e o envio pelo Gmail (SMTP com senha de app) estão em `docs/EMAIL_ZENFY_SETUP.md`.

---

## 5. Testar (5 minutos)

1. Abra o site: a abertura com a logo aparece, e logo abaixo do topo está o vídeo com som.
2. **Contato → Agendar reunião estratégica**: preencha e envie.
3. Entre em **/login** com o seu e-mail de administrador → você cai em **/admin/dashboard**.
4. Em **Leads**, o contato do passo 2 aparece como **Novo Lead · Site Zenfy**, e chega uma notificação no sino.
5. Em **Admin → Portfólio**, os projetos marcados como **publicados** aparecem em `/portfolio` (e os **destaques** na página inicial) em até 5 minutos.

Se o formulário disser que o envio não está disponível, confira as três variáveis do Supabase na Vercel e faça um **Redeploy**.
