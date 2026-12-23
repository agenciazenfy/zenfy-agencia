"use client";

import { useState, useTransition } from "react";
import { disconnectMetaIntegrationAction, removeMetaTokenAction, saveMetaIntegrationAction, syncMetaIntegrationAction } from "@/app/admin/integracoes/actions";

type Integration = {
  external_account_id?:string|null;
  account_name?:string|null;
  status?:string|null;
  last_synced_at?:string|null;
  last_error?:string|null;
}|null;

export default function MetaIntegrationCard({clientId,integration,tokenHint=null,hasGlobalToken=false}:{clientId:string;integration:Integration;tokenHint?:string|null;hasGlobalToken?:boolean}) {
  const [showHelp,setShowHelp]=useState(false);
  const [pending,startTransition]=useTransition();
  const [feedback,setFeedback]=useState<{ok:boolean;text:string}|null>(null);

  function save(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form=e.currentTarget;
    const fd=new FormData(form);
    const raw={
      client_id:clientId,
      account_id:String(fd.get("account_id")||""),
      account_name:String(fd.get("account_name")||""),
      access_token:String(fd.get("access_token")||""),
    };
    startTransition(async()=>{
      const result=await saveMetaIntegrationAction(raw);
      setFeedback({ok:result.ok,text:result.ok?result.message:result.error});
      if(result.ok){const t=form.elements.namedItem("access_token") as HTMLInputElement|null;if(t)t.value="";}
    });
  }

  function sync() {
    startTransition(async()=>{
      const result=await syncMetaIntegrationAction({client_id:clientId});
      setFeedback({ok:result.ok,text:result.ok?result.message:result.error});
    });
  }

  function removeToken() {
    if(!window.confirm("Remover o token desta BM? A sincronização deste cliente para até um novo token ser salvo"+(hasGlobalToken?" (ou passa a usar o token geral da Zenfy).":".")))return;
    startTransition(async()=>{
      const result=await removeMetaTokenAction({client_id:clientId});
      setFeedback({ok:result.ok,text:result.ok?result.message:result.error});
    });
  }

  function disconnect() {
    if(!window.confirm("Desconectar Meta Ads deste cliente? Os dados já sincronizados serão mantidos."))return;
    startTransition(async()=>{
      const result=await disconnectMetaIntegrationAction({client_id:clientId});
      setFeedback({ok:result.ok,text:result.ok?result.message:result.error});
    });
  }

  const connected=integration?.status==="active";

  return <section className="relative overflow-hidden rounded-4xl border border-blue-100 bg-white p-5 shadow-xl shadow-blue-950/5 sm:p-6">
    <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-blue-400/10 blur-3xl"/>
    <div className="relative">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="eyebrow">Integração automática</p>
          <h2 className="mt-2 text-2xl font-black text-[#09113f]">Meta Ads</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-zinc-500">Conecte a conta de anúncios deste cliente com o token da BM dele. Os resultados entram sozinhos no Dashboard do cliente e são atualizados todos os dias (e sempre que ele abre o painel).</p>
        </div>
        <span className={`w-fit rounded-full px-3 py-1.5 text-xs font-black ${connected?"bg-emerald-50 text-emerald-700":integration?.status==="error"?"bg-red-50 text-red-600":"bg-zinc-100 text-zinc-500"}`}>{connected?"Conectado":integration?.status==="error"?"Erro na conexão":"Não conectado"}</span>
      </div>

      <form onSubmit={save} className="mt-5 grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
        <label className="text-sm"><span className="mb-1.5 block font-bold text-zinc-700">ID da conta de anúncios</span><input name="account_id" defaultValue={integration?.external_account_id||""} placeholder="act_1234567890" required className="input"/></label>
        <label className="text-sm"><span className="mb-1.5 block font-bold text-zinc-700">Nome da conta</span><input name="account_name" defaultValue={integration?.account_name||""} placeholder="Empresa X" className="input"/></label>
        <label className="text-sm md:col-span-3"><span className="mb-1.5 flex flex-wrap items-center justify-between gap-2 font-bold text-zinc-700"><span>Token de acesso da BM deste cliente</span><button type="button" onClick={()=>setShowHelp(v=>!v)} className="text-xs font-bold text-blue-600 underline">{showHelp?"Fechar ajuda":"Como gerar o token?"}</button></span><input name="access_token" type="password" autoComplete="off" spellCheck={false} placeholder={tokenHint?`Token salvo (${tokenHint}). Cole um novo só se quiser trocar.`:hasGlobalToken?"Opcional: sem token aqui, usa o token geral da Zenfy":"Cole aqui o token gerado na BM do cliente"} className="input font-mono"/><span className="mt-1.5 block text-xs text-zinc-500">O token é testado na hora, guardado criptografado e nunca aparece de novo nem para o cliente. {tokenHint?<b className="text-emerald-700">Token próprio salvo ({tokenHint}).</b>:hasGlobalToken?<b>Sem token próprio: usando o token geral da Zenfy.</b>:<b className="text-amber-700">Nenhum token salvo para este cliente.</b>}</span></label>
        {showHelp&&<ol className="md:col-span-3 list-decimal space-y-1.5 rounded-2xl bg-blue-50/60 p-4 pl-8 text-sm leading-relaxed text-zinc-700">
          <li>Na <b>BM do cliente</b>, abra <b>Configurações do negócio → Usuários → Usuários do sistema</b> e clique em <b>Adicionar</b> (função: Funcionário).</li>
          <li>No usuário criado, clique em <b>Atribuir ativos → Contas de anúncios</b>, escolha a conta do cliente e marque <b>Ver desempenho</b>.</li>
          <li>Em <b>Contas → Apps</b>, adicione o app da Zenfy (pelo ID do app) se ele ainda não estiver nessa BM.</li>
          <li>Volte ao usuário do sistema, clique em <b>Gerar novo token</b>, escolha o app da Zenfy, validade <b>Nunca</b> e marque a permissão <b>ads_read</b>.</li>
          <li>Copie o token e cole aqui. O <b>ID da conta de anúncios</b> fica no Gerenciador de Anúncios (número ao lado do nome da conta).</li>
        </ol>}
        <button disabled={pending} className="btn btn-primary md:col-start-3">{pending?"Testando e salvando...":integration?"Salvar e sincronizar":"Conectar e sincronizar"}</button>
      </form>

      {integration&&<div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Info label="Conta" value={integration.account_name||integration.external_account_id||"—"}/>
        <Info label="Última sincronização" value={integration.last_synced_at?new Date(integration.last_synced_at).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"}):"Ainda não sincronizado"}/>
        <Info label="Token" value={tokenHint?`Próprio da BM (${tokenHint})`:hasGlobalToken?"Token geral da Zenfy":"Não configurado"}/>
      </div>}

      {integration?.last_error&&<p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{integration.last_error}</p>}
      {feedback&&<p className={`mt-3 rounded-xl p-3 text-sm ${feedback.ok?"bg-emerald-50 text-emerald-800":"bg-red-50 text-red-700"}`}>{feedback.text}</p>}

      {integration&&<div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={sync} disabled={pending||!connected} className="btn btn-ghost">Sincronizar agora</button>
        {tokenHint&&<button type="button" onClick={removeToken} disabled={pending} className="btn btn-ghost">Remover token</button>}
        <button type="button" onClick={disconnect} disabled={pending} className="rounded-2xl border border-red-100 bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-100">Desconectar</button>
      </div>}
    </div>
  </section>;
}

function Info({label,value}:{label:string;value:string}){return <div className="rounded-2xl bg-zinc-50 p-4"><p className="text-[10px] font-black uppercase tracking-[.12em] text-zinc-400">{label}</p><p className="mt-1 truncate text-sm font-black text-[#09113f]">{value}</p></div>}
