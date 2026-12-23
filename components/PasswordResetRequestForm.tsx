"use client";

import Link from "next/link";
import { useState } from "react";
import { createRecoveryClient } from "@/lib/supabase/recovery";
import { normalizeSiteUrl } from "@/config/site";
import { SUPPORT_EMAIL_HREF } from "@/lib/contact";

function productionOrigin() {
  const configured = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
  if (configured && !configured.includes("localhost")) return configured;
  return typeof window !== "undefined" ? window.location.origin : configured || "";
}

export default function PasswordResetRequestForm() {
  const [pending,setPending]=useState(false);
  const [sent,setSent]=useState(false);
  const [error,setError]=useState("");

  async function submit(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if(pending)return;
    setError(""); setPending(true);
    const fd=new FormData(e.currentTarget);
    const email=String(fd.get("email")||"").trim();
    try{
      const {error:sendError}=await createRecoveryClient().auth.resetPasswordForEmail(email,{redirectTo:`${productionOrigin()}/redefinir-senha`});
      if(sendError){
        return setError(sendError.status===429
          ? "Você fez várias solicitações em pouco tempo. Aguarde alguns minutos antes de pedir outro link."
          : "Não foi possível enviar o link agora. Tente novamente em alguns minutos ou fale com o suporte.");
      }
      setSent(true);
    }catch{
      setError("Não conseguimos concluir o envio. Confira sua conexão e tente novamente.");
    }finally{
      setPending(false);
    }
  }

  if(sent) return <div role="status" className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5 text-sm leading-relaxed text-emerald-900">Se esse e-mail estiver cadastrado, enviamos um novo link para redefinir a senha. Use somente o e-mail mais recente recebido.<div className="mt-4"><Link href="/login" className="font-bold underline">Voltar ao login</Link></div><p className="mt-3 text-xs">Não encontrou o e-mail? Confira a pasta de spam ou <a href={SUPPORT_EMAIL_HREF} className="font-bold underline">fale com o suporte</a>.</p></div>;

  return <form onSubmit={submit} className="space-y-4">
    <label className="block text-sm"><span className="mb-1.5 block font-bold text-zinc-700">E-mail da conta</span><input name="email" type="email" required autoComplete="email" className="input" placeholder="voce@empresa.com" /></label>
    {error && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <button disabled={pending} className="btn btn-primary w-full">{pending ? "Enviando..." : "Enviar link de recuperação"}</button>
    <p className="text-center text-sm text-zinc-500"><Link href="/login" className="font-semibold hover:text-brand">← Voltar ao login</Link></p>
    <p className="text-center text-xs text-zinc-500">Precisa de ajuda? <a href={SUPPORT_EMAIL_HREF} className="font-semibold text-brand hover:underline">Fale com o suporte</a>.</p>
  </form>;
}
