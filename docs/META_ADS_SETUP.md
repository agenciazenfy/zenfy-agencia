# Integração Meta Ads — Zenfy Soluções Digitais

A Zenfy só **lê** os resultados das campanhas (gasto, alcance, visualizações, cliques, leads, vendas). Nada é alterado nas contas de anúncios.

Cada cliente tem a **própria Business Manager (BM)**. Por isso cada cliente tem a **própria conexão**, feita manualmente por você no admin: o ID da conta de anúncios e o token da BM daquele cliente.

## 1. Banco de dados (uma vez)

No Supabase → SQL Editor, rode o que ainda não rodou:

- Quem rodou o `setup-completo.sql` antes desta versão: rode só **`supabase/migrations/010_meta_token_por_cliente.sql`**.
- Projeto novo: rode o `supabase/setup-completo.sql` (já inclui a 010).

A 010 cria a tabela `integration_secrets`. Ela guarda o token de cada cliente **criptografado** e não tem nenhuma política de acesso. Assim nenhum cliente, nem o navegador, consegue ler o token. Só o servidor da Zenfy consegue ler, com a chave secreta.

## 2. Gerar o token na BM do cliente

Na BM do cliente (business.facebook.com → Configurações do negócio):

1. **Usuários → Usuários do sistema → Adicionar.** Crie um usuário do sistema, por exemplo "Zenfy Relatórios", com função *Funcionário*.
2. **Atribuir ativos.** Escolha a conta de anúncios do cliente e marque a permissão de ver desempenho.
3. **Contas → Apps.** Adicione o app da Zenfy à BM do cliente, ou crie um app nessa BM.
4. No usuário do sistema, clique em **Gerar novo token**:
   - escolha o app;
   - em validade, escolha **Nunca**;
   - marque a permissão **`ads_read`**.
5. Copie o token. Ele só aparece uma vez.

## 3. Conectar no admin

```
Admin → Clientes e painéis → abra o cliente → aba "Números do Dashboard" → Meta Ads
```

1. Informe o ID da conta de anúncios, no formato `act_1234567890` ou só `1234567890`.
2. Cole o token no campo **Token de acesso da BM deste cliente**.
3. Clique em salvar.

Ao salvar, a Zenfy:

- testa o token na Meta e mostra um aviso claro se faltar permissão ou acesso;
- guarda o token criptografado e mostra só o final dele (ex.: `••••a1B2`);
- busca os **últimos 90 dias** de resultados.

Depois disso, os números são atualizados sozinhos quando o cliente abre o painel, se a última atualização tiver mais de 20 minutos, e também pelo cron diário.

Para trocar o token, cole um novo e salve. Para tirar, use **Remover token** ou **Desconectar**.

## 4. Variáveis da Vercel

Em Vercel → Project → Settings → Environment Variables:

| Variável | Obrigatória? | Para quê |
|---|---|---|
| `SUPABASE_SERVICE_ROLE_KEY` | Sim | Ler e gravar os tokens e as métricas no servidor |
| `CRON_SECRET` | Sim, para o cron | Proteger a rota de sincronização diária |
| `INTEGRATIONS_SECRET` | Recomendada | Senha longa e aleatória usada para criptografar os tokens. Se não existir, a criptografia usa a chave de serviço. Defina **antes** de salvar o primeiro token: se trocar depois, será preciso colar os tokens de novo. |
| `META_ACCESS_TOKEN` | Opcional | Token "geral", usado só para clientes sem token próprio |
| `META_GRAPH_VERSION` | Opcional | Versão da Graph API. Padrão: `v23.0` |

Nunca use `NEXT_PUBLIC_` em tokens. Depois de criar ou trocar variáveis, faça um novo deploy.

## 5. Sem a Meta

Para qualquer cliente, você também pode lançar os números à mão, na mesma aba ("Atualização rápida do dia" e "Relatórios de tráfego"). Quando existe dado automático da Meta para o mesmo dia, o automático vale.
