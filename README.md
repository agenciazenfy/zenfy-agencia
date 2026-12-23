# Zenfy Soluções Digitais

**Estratégia personalizada. Crescimento inteligente.**
Uma empresa da Companhia A & P.

Site institucional + CRM + portal do cliente da Zenfy, em Next.js, TypeScript, Tailwind CSS, Framer Motion e Supabase, pronto para GitHub → Vercel.

> **Passo a passo para colocar no ar:** [`COMO-COLOCAR-NO-AR.md`](COMO-COLOCAR-NO-AR.md)

## O que tem neste projeto

**Site institucional (novo design)**
`/` · `/sobre` · `/solucoes` · `/solucoes/[serviço]` · `/metodologia` · `/planos` · `/portfolio` · `/contato` · `/politica-de-privacidade`

- Abertura animada (logo desenhada + slogan), exibida uma vez por sessão.
- VSL "Entenda como a Zenfy funciona" logo abaixo do topo, com áudio.
- Todos os botões levam a **Agendar reunião estratégica** (sem preços).
- Formulário em 2 etapas → grava o lead direto no CRM.
- Portfólio e depoimentos vêm do painel admin (somente o que estiver publicado).

**Área do cliente (painel novo)** — `/cliente/*`, visual escuro no estilo do site
- **Dashboard** de tráfego com filtros (hoje, ontem, 7, 30, 90 dias e máximo), comparação com o período anterior, gráfico, funil e campanhas.
  Dados: Meta Ads automático (`ad_daily_metrics`) e/ou números lançados pela equipe no admin (`traffic_reports`).
- **Relatórios** escritos pela equipe (`client_daily_updates`, em Admin → Clientes → cliente → relatório do dia).
- **Meus sites** (`client_sites`, em Admin → Clientes → cliente → sites).
- **Pergunte à IA**: perguntas prontas e campo livre, respostas montadas com os dados do próprio cliente (sem custo de API).
- Botão de suporte no WhatsApp sempre visível. Menu lateral no computador e barra inferior no celular.
- Página pública explicando o painel: `/area-do-cliente`, com demonstração interativa (dados fictícios) em `/area-do-cliente/demo`.

**Área logada (sistema que já existia)**
- `/login`, `/cadastro`, `/recuperar-senha`, `/redefinir-senha`, `/auth/*`
- `/admin/*` — dashboard, leads (Kanban), empresas, clientes, projetos, propostas, tarefas, faturamento, tráfego/Meta Ads, portfólio, modelos, integrações e configurações.
- `/cliente/*` — visão geral, resultados, sites e inspirações, projetos, faturamento, suporte e perfil.

Endereços antigos continuam funcionando: `/servicos` → `/solucoes` e `/solicitar-orcamento` → `/contato`.

## Como os leads do site chegam no CRM

`/api/lead` grava, com a chave secreta do Supabase (somente no servidor):

1. `companies` — reaproveita a empresa se o nome já existir; senão cria (com segmento em `industry`);
2. `leads` — status **Novo Lead**, origem **Site Zenfy**, serviço convertido para as categorias do CRM e um resumo completo em `notes`;
3. `contact_requests` — todos os dados enviados;
4. `activities` — histórico "lead criado".

O próprio banco cria a notificação **"Novo lead pelo site"** para os administradores.
Opcionalmente também envia para um webhook (`LEAD_WEBHOOK_URL`) e/ou e-mail (Resend).

## Vídeo (VSL)

Arquivos em `public/video/`: `zenfy-vsl-1080.mp4` (computadores), `zenfy-vsl-720.mp4` (celulares) e `zenfy-vsl-poster.webp` (capa). Os dois vídeos têm áudio (narração + trilha).
Até o clique em "assistir" só a capa (~35 KB) é carregada, então o site não fica mais lento.

## Tema claro/escuro

O tema escolhido pelo usuário vale só na área logada (login, admin e portal). O site institucional mantém sempre o mesmo visual.

## Rodar no computador

```bash
npm install
cp .env.example .env.local   # preencha as chaves do Supabase
npm run dev
```

`npm run build` gera a versão de produção. `npm run typecheck` confere os tipos.

> Nunca publique `.env.local` ou a chave secreta do Supabase no GitHub.

## Banco de dados (Supabase)

- Projeto novo: rode **`supabase/setup-completo.sql`** inteiro no SQL Editor (schema + todas as migrations, na ordem).
- Banco que já existia: rode só as migrations de `supabase/migrations/` que ainda não foram aplicadas, em ordem.
- Administrador: `supabase/promover-admin.sql`.
- Modelos de e-mail: `supabase/templates/` · guias em `docs/`.

## Integração Meta Ads

Sincronização diária (`vercel.json` → `/api/meta/sync`). Veja `docs/META_ADS_SETUP.md`.

## Estrutura

```
app/                 rotas (site, admin, cliente, auth e APIs)
components/
  layout/ ui/ sections/ effects/ illustrations/ forms/   ← site institucional
  *.tsx                                                  ← painel admin e portal
config/site.ts       nome, contatos, redes e marca
content/             textos do site (serviços, planos, FAQ, demonstrações…)
lib/                 Supabase, CRM, autenticação, SEO, rotas
proxy.ts             sessão do Supabase e proteção de /admin e /cliente
supabase/            setup-completo.sql, migrations, templates de e-mail
public/brand/        logomarca · public/video/ VSL
```
