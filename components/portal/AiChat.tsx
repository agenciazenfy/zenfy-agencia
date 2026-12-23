"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import type { PortalData } from "@/lib/portal/types";
import { answer, SUGGESTED_QUESTIONS, type AiAnswer } from "@/lib/portal/ai";
import { siteConfig } from "@/config/site";
import { WhatsappIcon } from "@/components/ui/SocialIcon";
import { RichText } from "./ui";
import { cn } from "@/lib/utils";

type Msg = { id: number; role: "user" | "ai"; text: string; done: boolean; meta?: AiAnswer };

/** Chat "Pergunte para a IA": perguntas prontas + campo livre, respostas com os dados do painel. */
export function AiChat({ data, whatsappHref }: { data: PortalData; whatsappHref: string }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(1);
  const asked = useRef(false);

  const scroll = () => requestAnimationFrame(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }));

  const ask = (question: string) => {
    const q = question.trim();
    if (!q || busy) return;
    setInput("");
    setBusy(true);
    const uid = idRef.current++;
    const aid = idRef.current++;
    setMsgs((m) => [...m, { id: uid, role: "user", text: q, done: true }, { id: aid, role: "ai", text: "", done: false }]);
    scroll();

    const res = answer(q, data);
    const full = res.text;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // "pensando" + efeito de digitação
    window.setTimeout(() => {
      if (reduce) {
        setMsgs((m) => m.map((x) => (x.id === aid ? { ...x, text: full, done: true, meta: res } : x)));
        setBusy(false);
        scroll();
        return;
      }
      let i = 0;
      const step = Math.max(2, Math.round(full.length / 70));
      const iv = window.setInterval(() => {
        i = Math.min(full.length, i + step);
        const done = i >= full.length;
        setMsgs((m) => m.map((x) => (x.id === aid ? { ...x, text: full.slice(0, i), done, meta: done ? res : undefined } : x)));
        if (done) {
          window.clearInterval(iv);
          setBusy(false);
        }
        scroll();
      }, 16);
    }, 650);
  };

  // Pergunta vinda do Dashboard (?q=)
  useEffect(() => {
    if (asked.current) return;
    asked.current = true;
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) ask(q);
  }); // eslint-disable-line react-hooks/exhaustive-deps

  const empty = msgs.length === 0;

  return (
    <div className="flex min-h-[calc(100dvh-15rem)] flex-col pb-8 md:min-h-[calc(100dvh-13rem)] md:pb-20">
      <div className="portal-in flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 rounded-full bg-cyan/10 px-2.5 py-1 text-[12px] font-semibold text-cyan ring-1 ring-cyan/20">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Novo
          </p>
          <h1 className="mt-2 font-display text-[26px] font-extrabold tracking-[-0.02em] sm:text-[32px]">Pergunte para a IA</h1>
          <p className="mt-1 max-w-2xl text-[14.5px] text-white/60">Pergunte sobre os resultados da {data.companyName} e entenda tudo sem precisar de termos técnicos.</p>
        </div>
        {!empty && (
          <button
            type="button"
            data-ripple
            onClick={() => setMsgs([])}
            className="relative inline-flex items-center gap-2 overflow-hidden rounded-xl px-3 py-2 text-[13px] font-semibold text-white/60 ring-1 ring-white/10 transition hover:text-white"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Nova conversa
          </button>
        )}
      </div>

      <div className="portal-card portal-in relative mt-5 flex flex-1 flex-col overflow-hidden rounded-[22px]">
        <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6" aria-live="polite" aria-busy={busy}>
          {empty ? (
            <div className="mx-auto flex max-w-xl flex-col items-center py-6 text-center sm:py-10">
              <span className="portal-ai-orb relative grid h-20 w-20 place-items-center rounded-full">
                <Image src={siteConfig.brand.symbol} alt="" width={584} height={590} className="relative h-9 w-auto" sizes="40px" />
              </span>
              <p className="mt-5 font-display text-[20px] font-bold">Como posso ajudar hoje?</p>
              <p className="mt-1 text-[14px] text-white/55">Toque em uma pergunta ou escreva a sua.</p>
              <div className="mt-6 grid w-full gap-2 sm:grid-cols-2">
                {SUGGESTED_QUESTIONS.slice(0, 8).map((q, i) => (
                  <button
                    key={q}
                    type="button"
                    data-ripple
                    onClick={() => ask(q)}
                    className="portal-in relative overflow-hidden rounded-xl bg-white/[0.04] px-4 py-3 text-left text-[14px] text-white/85 ring-1 ring-white/[0.08] transition hover:bg-white/[0.08] hover:ring-cyan/30"
                    style={{ "--i": i } as React.CSSProperties}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            msgs.map((m) =>
              m.role === "user" ? (
                <div key={m.id} className="flex justify-end">
                  <p className="portal-msg max-w-[85%] rounded-2xl rounded-br-md bg-[linear-gradient(135deg,#1e6bff,#7028ee)] px-4 py-2.5 text-[14.5px] text-white">{m.text}</p>
                </div>
              ) : (
                <div key={m.id} className="portal-msg flex gap-3">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/[0.06] ring-1 ring-white/10">
                    <Image src={siteConfig.brand.symbol} alt="" width={584} height={590} className="h-4 w-auto" sizes="20px" />
                  </span>
                  <div className="min-w-0 max-w-[88%]">
                    <div className="rounded-2xl rounded-tl-md bg-white/[0.05] px-4 py-3 text-[14.5px] leading-relaxed text-white/80 ring-1 ring-white/[0.07]">
                      {m.text ? (
                        <RichText text={m.text} />
                      ) : (
                        <span className="flex items-center gap-1.5 py-1" aria-label="Pensando">
                          <span className="portal-dot" />
                          <span className="portal-dot [animation-delay:.15s]" />
                          <span className="portal-dot [animation-delay:.3s]" />
                        </span>
                      )}
                    </div>
                    {m.done && m.meta?.action && (
                      <a
                        href={m.meta.action.href === "whatsapp" ? whatsappHref : m.meta.action.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-ripple
                        className="relative mt-2 inline-flex min-h-10 items-center gap-2 overflow-hidden rounded-xl bg-[#25d366] px-3.5 font-display text-[13.5px] font-bold text-[#06210f]"
                      >
                        <WhatsappIcon className="h-4 w-4" /> {m.meta.action.label}
                      </a>
                    )}
                    {m.done && m.meta?.suggestions && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {m.meta.suggestions.map((s) => (
                          <button
                            key={s}
                            type="button"
                            data-ripple
                            onClick={() => ask(s)}
                            className="relative overflow-hidden rounded-full bg-white/[0.04] px-3 py-1.5 text-[13px] text-white/75 ring-1 ring-white/10 transition hover:bg-white/[0.08] hover:text-white"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ),
            )
          )}
        </div>

        <form
          className="border-t border-white/[0.06] bg-[#080c22]/60 p-3 pr-[4.5rem] sm:p-4 md:pr-4"
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
        >
          {!empty && (
            <div className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => ask(q)}
                  disabled={busy}
                  className="shrink-0 rounded-full bg-white/[0.04] px-3 py-1.5 text-[12.5px] text-white/65 ring-1 ring-white/[0.08] transition hover:text-white disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          )}
          <div className="flex items-end gap-2">
            <label className="min-w-0 flex-1">
              <span className="sr-only">Sua pergunta</span>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={300}
                placeholder="Ex.: Quantos leads eu recebi esta semana?"
                className="h-12 w-full rounded-xl bg-white/[0.05] px-4 text-[15px] text-white placeholder:text-white/35 outline-none ring-1 ring-white/[0.1] transition focus:ring-2 focus:ring-cyan/60"
              />
            </label>
            <button
              type="submit"
              data-ripple
              disabled={busy || !input.trim()}
              className={cn(
                "relative grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-[linear-gradient(135deg,#1e6bff,#7028ee)] text-white transition active:scale-95 disabled:opacity-40",
              )}
              aria-label="Enviar pergunta"
            >
              <ArrowUp className="h-5 w-5" />
            </button>
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[11.5px] text-white/40">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Respostas automáticas com os dados do seu painel. Para decisões importantes, fale com a equipe.
          </p>
        </form>
      </div>
    </div>
  );
}
