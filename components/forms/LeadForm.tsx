"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, CircleCheck, AlertCircle, Loader2, X } from "lucide-react";
import { plans } from "@/content/plans";

export type ServiceOption = { slug: string; title: string; shortTitle: string };
import { whatsappLink } from "@/config/site";
import { WhatsappIcon } from "@/components/ui/SocialIcon";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";

export const objectiveOptions = [
  "Conseguir mais clientes",
  "Aumentar as vendas",
  "Melhorar o posicionamento digital",
  "Desenvolver um site ou sistema",
  "Automatizar processos",
  "Organizar o setor comercial",
  "Entender quais soluções minha empresa precisa",
] as const;

type Data = {
  nome: string;
  empresa: string;
  whatsapp: string;
  email: string;
  segmento: string;
  objetivo: string;
  desafio: string;
  servicos: string[];
  plano: string;
  consentimento: boolean;
  website: string; // honeypot
};

const empty: Data = {
  nome: "",
  empresa: "",
  whatsapp: "",
  email: "",
  segmento: "",
  objetivo: "",
  desafio: "",
  servicos: [],
  plano: "",
  consentimento: false,
  website: "",
};

type Status = "idle" | "sending" | "success" | "whatsapp" | "error" | "unavailable";
type Errors = Partial<Record<keyof Data, string>>;

const ease = [0.16, 1, 0.3, 1] as const;

function maskPhone(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

function validateStep1(d: Data): Errors {
  const e: Errors = {};
  if (d.nome.trim().length < 3) e.nome = "Informe seu nome completo.";
  if (d.empresa.trim().length < 2) e.empresa = "Informe o nome da empresa.";
  const digits = d.whatsapp.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 11) e.whatsapp = "Informe um WhatsApp válido com DDD.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) e.email = "Informe um e-mail válido.";
  return e;
}

function validateStep2(d: Data): Errors {
  const e: Errors = {};
  if (d.segmento.trim().length < 2) e.segmento = "Informe o segmento da empresa.";
  if (!d.objetivo) e.objetivo = "Selecione o principal objetivo atual.";
  if (!d.consentimento) e.consentimento = "É necessário concordar para enviarmos sua solicitação.";
  return e;
}

function buildWhatsappMessage(d: Data) {
  const planName = plans.find((p) => p.id === d.plano)?.name;
  return [
    "Olá! Gostaria de solicitar uma reunião estratégica com a Zenfy.",
    "",
    `*Nome:* ${d.nome}`,
    `*Empresa:* ${d.empresa}`,
    `*Segmento:* ${d.segmento}`,
    `*Objetivo principal:* ${d.objetivo}`,
    d.desafio ? `*Maior desafio no digital:* ${d.desafio}` : "",
    d.servicos.length ? `*Serviços de interesse:* ${d.servicos.join(", ")}` : "",
    planName ? `*Plano de interesse (opcional):* ${planName}` : "",
    `*E-mail:* ${d.email}`,
  ]
    .filter(Boolean)
    .join("\n");
}

const inputCls =
  "peer w-full rounded-xl border-0 bg-ice px-4 pb-2.5 pt-6 text-[15px] text-navy ring-1 ring-navy/10 outline-none transition placeholder:text-transparent focus:bg-white focus:ring-2 focus:ring-electric/60 aria-[invalid=true]:ring-red-400";

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="relative">
        {children}
        <label
          htmlFor={id}
          className="pointer-events-none absolute left-4 top-2 font-display text-[11.5px] font-semibold text-navy/50 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-[15px] peer-placeholder-shown:font-medium peer-focus:top-2 peer-focus:text-[11.5px] peer-focus:font-semibold peer-focus:text-electric"
        >
          {label}
        </label>
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1.5 text-[13px] text-red-500">
          <AlertCircle className="h-3.5 w-3.5" /> {error}
        </p>
      )}
    </div>
  );
}

export function LeadForm({ className, services }: { className?: string; services: ServiceOption[] }) {
  const [step, setStep] = useState<1 | 2>(1);
  const [dir, setDir] = useState(1);
  const [data, setData] = useState<Data>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const startedAt = useRef<number>(0);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
    const plano = new URLSearchParams(window.location.search).get("plano");
    if (plano && plans.some((p) => p.id === plano)) setData((d) => ({ ...d, plano }));
  }, []);

  const set = <K extends keyof Data>(k: K, v: Data[K]) => {
    setData((d) => ({ ...d, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const focusFirstError = (e: Errors) => {
    const first = Object.keys(e)[0];
    if (first) window.setTimeout(() => formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(), 50);
  };

  const next = () => {
    const e = validateStep1(data);
    setErrors(e);
    if (Object.keys(e).length) return focusFirstError(e);
    track("form_step_complete", { step: 1 });
    setDir(1);
    setStep(2);
  };

  const back = () => {
    setDir(-1);
    setStep(1);
  };

  const waMessage = useMemo(() => buildWhatsappMessage(data), [data]);
  const waHref = whatsappLink(waMessage);

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (step === 1) return next();
    const e = validateStep2(data);
    setErrors(e);
    if (Object.keys(e).length) return focusFirstError(e);

    setStatus("sending");
    track("form_submit", { objective: data.objetivo, plan: data.plano || "nenhum" });
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, elapsedMs: Date.now() - startedAt.current, page: window.location.pathname }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; reason?: string };
      if (res.ok && json.ok) {
        track("lead_submitted", { objective: data.objetivo, plan: data.plano || "nenhum" });
        setStatus("success");
        return;
      }
      if (json.reason === "not_configured") {
        setStatus(waHref ? "whatsapp" : "unavailable");
        return;
      }
      setStatus("error");
    } catch {
      // Sem backend disponível (ex.: hospedagem estática): usa o WhatsApp oficial, se configurado.
      setStatus(waHref ? "whatsapp" : "error");
    }
  };

  const planName = plans.find((p) => p.id === data.plano)?.name;

  if (status === "success" || status === "whatsapp" || status === "unavailable") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease }}
        className={cn("rounded-[1.75rem] bg-white p-8 text-center shadow-[0_40px_80px_-40px_rgb(16_20_47/0.4)] ring-1 ring-navy/[0.06] sm:p-12", className)}
        role="status"
        aria-live="polite"
      >
        {status === "success" && (
          <>
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[linear-gradient(135deg,#16c8f4,#1454ed_50%,#7028ee)] text-white shadow-[0_14px_30px_-10px_rgb(20_84_237/0.8)]">
              <Check className="h-8 w-8" strokeWidth={2.5} />
            </span>
            <h3 className="mt-6 text-[26px] font-bold text-navy">Solicitação recebida!</h3>
            <p className="mx-auto mt-3 max-w-md text-[16px] leading-relaxed text-slate">
              Obrigado, {data.nome.split(" ")[0]}. Nossa equipe entrará em contato pelo WhatsApp ou e-mail informado para combinar o melhor
              horário da sua reunião estratégica.
            </p>
          </>
        )}
        {status === "whatsapp" && waHref && (
          <>
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#1fb256] text-white">
              <WhatsappIcon className="h-8 w-8" />
            </span>
            <h3 className="mt-6 text-[26px] font-bold text-navy">Falta só um passo</h3>
            <p className="mx-auto mt-3 max-w-md text-[16px] leading-relaxed text-slate">
              Preparamos uma mensagem com as informações que você preencheu. Envie pelo WhatsApp oficial da Zenfy para solicitar sua reunião.
            </p>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("whatsapp_click", { label: "form_fallback" })}
              className="mt-7 inline-flex h-[52px] items-center gap-2 rounded-full bg-[#1fb256] px-7 font-display text-[15px] font-semibold text-white transition hover:brightness-110"
            >
              <WhatsappIcon className="h-5 w-5" /> Enviar pelo WhatsApp
            </a>
          </>
        )}
        {status === "unavailable" && (
          <>
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-amber-100 text-amber-600">
              <AlertCircle className="h-8 w-8" />
            </span>
            <h3 className="mt-6 text-[24px] font-bold text-navy">Envio temporariamente indisponível</h3>
            <p className="mx-auto mt-3 max-w-md text-[16px] leading-relaxed text-slate">
              O canal de recebimento de solicitações ainda está sendo configurado. Sua solicitação não foi enviada. Por favor, tente
              novamente em breve.
            </p>
          </>
        )}
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setStep(1);
            setData(empty);
          }}
          className="mt-8 font-display text-[14px] font-semibold text-navy/50 hover:text-navy"
        >
          Voltar ao formulário
        </button>
      </motion.div>
    );
  }

  const variants = {
    enter: (d: number) => ({ opacity: 0, x: d * 40 }),
    center: { opacity: 1, x: 0 },
    exit: (d: number) => ({ opacity: 0, x: d * -40 }),
  };

  return (
    <form
      ref={formRef}
      onSubmit={submit}
      noValidate
      className={cn("relative overflow-hidden rounded-[1.75rem] bg-white p-6 shadow-[0_40px_80px_-40px_rgb(16_20_47/0.4)] ring-1 ring-navy/[0.06] sm:p-9", className)}
      aria-label="Solicitar reunião estratégica"
    >
      {/* progresso */}
      <div className="flex items-center gap-4">
        {[1, 2].map((s) => (
          <div key={s} className="flex flex-1 items-center gap-3">
            <span
              className={cn(
                "grid h-8 w-8 shrink-0 place-items-center rounded-full font-display text-[13px] font-bold transition-all duration-500",
                step >= s ? "bg-[linear-gradient(135deg,#16c8f4,#1454ed_50%,#7028ee)] text-white" : "bg-ice text-navy/40 ring-1 ring-navy/10",
              )}
            >
              {step > s ? <Check className="h-4 w-4" strokeWidth={3} /> : s}
            </span>
            <span className={cn("font-display text-[13px] font-semibold", step >= s ? "text-navy" : "text-navy/40")}>
              {s === 1 ? "Informações de contato" : "Conhecendo o negócio"}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-5 h-1 overflow-hidden rounded-full bg-ice">
        <motion.div className="h-full rounded-full bg-gradient-to-r from-cyan via-electric to-violet" animate={{ width: step === 1 ? "50%" : "100%" }} transition={{ duration: 0.6, ease }} />
      </div>

      {/* honeypot anti-spam */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" value={data.website} onChange={(e) => set("website", e.target.value)} />
      </div>

      <div className="relative mt-8">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          {step === 1 ? (
            <motion.fieldset key="s1" custom={dir} variants={variants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.35, ease }} className="grid gap-4 sm:grid-cols-2">
              <legend className="sr-only">Primeira etapa — Informações de contato</legend>
              <div className="sm:col-span-2">
                <Field id="nome" label="Nome completo" error={errors.nome}>
                  <input id="nome" name="nome" autoComplete="name" placeholder="Nome completo" className={inputCls} value={data.nome} onChange={(e) => set("nome", e.target.value)} aria-invalid={!!errors.nome} aria-describedby={errors.nome ? "nome-error" : undefined} maxLength={120} />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field id="empresa" label="Nome da empresa" error={errors.empresa}>
                  <input id="empresa" name="empresa" autoComplete="organization" placeholder="Nome da empresa" className={inputCls} value={data.empresa} onChange={(e) => set("empresa", e.target.value)} aria-invalid={!!errors.empresa} aria-describedby={errors.empresa ? "empresa-error" : undefined} maxLength={120} />
                </Field>
              </div>
              <Field id="whatsapp" label="WhatsApp" error={errors.whatsapp}>
                <input id="whatsapp" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="WhatsApp" className={inputCls} value={data.whatsapp} onChange={(e) => set("whatsapp", maskPhone(e.target.value))} aria-invalid={!!errors.whatsapp} aria-describedby={errors.whatsapp ? "whatsapp-error" : undefined} />
              </Field>
              <Field id="email" label="E-mail" error={errors.email}>
                <input id="email" name="email" type="email" inputMode="email" autoComplete="email" placeholder="E-mail" className={inputCls} value={data.email} onChange={(e) => set("email", e.target.value)} aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} maxLength={160} />
              </Field>
            </motion.fieldset>
          ) : (
            <motion.fieldset key="s2" custom={dir} variants={variants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.35, ease }} className="grid gap-5">
              <legend className="sr-only">Segunda etapa — Conhecendo o negócio</legend>
              <Field id="segmento" label="Segmento da empresa" error={errors.segmento}>
                <input id="segmento" name="segmento" placeholder="Segmento da empresa" className={inputCls} value={data.segmento} onChange={(e) => set("segmento", e.target.value)} aria-invalid={!!errors.segmento} aria-describedby={errors.segmento ? "segmento-error" : undefined} maxLength={120} />
              </Field>

              <div role="radiogroup" aria-labelledby="objetivo-label" aria-describedby={errors.objetivo ? "objetivo-error" : undefined}>
                <p id="objetivo-label" className="mb-2.5 font-display text-[13px] font-semibold text-navy/70">
                  Principal objetivo atual
                </p>
                <div className="flex flex-wrap gap-2">
                  {objectiveOptions.map((o, i) => {
                    const on = data.objetivo === o;
                    return (
                      <button
                        key={o}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        name={i === 0 ? "objetivo" : undefined}
                        onClick={() => set("objetivo", o)}
                        className={cn(
                          "rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-all",
                          on ? "bg-navy text-white shadow-md" : "bg-ice text-navy/75 ring-1 ring-navy/10 hover:ring-electric/40",
                        )}
                      >
                        {o}
                      </button>
                    );
                  })}
                </div>
                {errors.objetivo && (
                  <p id="objetivo-error" className="mt-1.5 flex items-center gap-1.5 text-[13px] text-red-500">
                    <AlertCircle className="h-3.5 w-3.5" /> {errors.objetivo}
                  </p>
                )}
              </div>

              <Field id="desafio" label="Maior desafio no digital (opcional)">
                <textarea id="desafio" name="desafio" rows={3} placeholder="Maior desafio no digital" className={cn(inputCls, "resize-none")} value={data.desafio} onChange={(e) => set("desafio", e.target.value)} maxLength={1200} />
              </Field>

              <div>
                <p className="mb-2.5 font-display text-[13px] font-semibold text-navy/70">Serviços de interesse (opcional)</p>
                <div className="flex flex-wrap gap-2">
                  {services.map((s) => {
                    const on = data.servicos.includes(s.title);
                    return (
                      <button
                        key={s.slug}
                        type="button"
                        aria-pressed={on}
                        onClick={() => set("servicos", on ? data.servicos.filter((x) => x !== s.title) : [...data.servicos, s.title])}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium transition-all",
                          on ? "bg-electric/10 text-electric ring-1 ring-electric/40" : "bg-ice text-navy/65 ring-1 ring-navy/10 hover:ring-electric/30",
                        )}
                      >
                        {on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                        {s.shortTitle}
                      </button>
                    );
                  })}
                </div>
              </div>

              {planName && (
                <div className="flex items-center justify-between gap-3 rounded-xl bg-ice px-4 py-3 text-[13.5px] text-slate ring-1 ring-navy/[0.06]">
                  <span>
                    Interesse inicial no plano <strong className="text-navy">{planName}</strong>. A recomendação final é feita após a reunião.
                  </span>
                  <button type="button" onClick={() => set("plano", "")} aria-label="Remover plano de interesse" className="grid h-7 w-7 shrink-0 place-items-center rounded-full hover:bg-white">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              <div>
                <label className="flex cursor-pointer items-start gap-3 text-[13.5px] leading-relaxed text-slate">
                  <input
                    type="checkbox"
                    name="consentimento"
                    checked={data.consentimento}
                    onChange={(e) => set("consentimento", e.target.checked)}
                    className="mt-0.5 h-[18px] w-[18px] shrink-0 accent-electric"
                    aria-invalid={!!errors.consentimento}
                  />
                  <span>
                    Autorizo a Zenfy a utilizar os dados informados para entrar em contato sobre minha solicitação, conforme a{" "}
                    <Link href="/politica-de-privacidade" className="font-semibold text-electric underline-offset-2 hover:underline">
                      Política de privacidade
                    </Link>
                    .
                  </span>
                </label>
                {errors.consentimento && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-red-500">
                    <AlertCircle className="h-3.5 w-3.5" /> {errors.consentimento}
                  </p>
                )}
              </div>
            </motion.fieldset>
          )}
        </AnimatePresence>
      </div>

      {status === "error" && (
        <p role="alert" className="mt-6 flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-[14px] text-red-600">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          Não foi possível enviar sua solicitação agora. Verifique sua conexão e tente novamente.
        </p>
      )}

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        {step === 2 ? (
          <button type="button" onClick={back} className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 font-display text-[14px] font-semibold text-navy/60 hover:text-navy">
            <ArrowLeft className="h-4 w-4" /> Voltar
          </button>
        ) : (
          <p className="text-[13px] text-slate">Etapa 1 de 2 · leva menos de 1 minuto</p>
        )}
        <button
          type="submit"
          disabled={status === "sending"}
          className="btn-gradient btn-shine group inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full px-7 font-display text-[15px] font-semibold text-white active:scale-[0.97] disabled:opacity-70"
        >
          <span className="relative z-[2]">{step === 1 ? "Continuar" : status === "sending" ? "Enviando..." : "Solicitar reunião estratégica"}</span>
          {status === "sending" ? (
            <Loader2 className="relative z-[2] h-4 w-4 animate-spin" />
          ) : (
            <ArrowRight className="relative z-[2] h-4 w-4 transition-transform group-hover:translate-x-1" />
          )}
        </button>
      </div>

      <p className="mt-6 flex items-center gap-2 text-[13px] text-slate">
        <CircleCheck className="h-4 w-4 shrink-0 text-electric" />
        Nossa equipe entrará em contato para combinar o atendimento. Nenhum plano precisa ser escolhido.
      </p>
    </form>
  );
}
