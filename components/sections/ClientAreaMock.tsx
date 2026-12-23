import { Sparkles, TrendingUp } from "lucide-react";

/**
 * Ilustração do painel do cliente (feita em código, sem imagem):
 * mostra a cara do Dashboard nas páginas de apresentação. Valores ilustrativos.
 */
export function ClientAreaMock({ className = "" }: { className?: string }) {
  const bars = [32, 44, 38, 56, 50, 64, 58, 72, 66, 82, 76, 92];
  return (
    <div className={`relative ${className}`} aria-hidden="true">
      <div className="pointer-events-none absolute -inset-8 rounded-[40px] bg-[radial-gradient(closest-side,rgb(20_84_237/0.35),transparent)] blur-2xl" />
      <div className="gradient-border relative overflow-hidden rounded-[24px] bg-[#0a0f2b] p-3 shadow-[0_50px_100px_-40px_rgb(20_84_237/0.8)] sm:p-4">
        <div className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.04] px-3 py-2 ring-1 ring-white/[0.06]">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff6b6b]/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#ffc24b]/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#3ddc97]/80" />
            <span className="ml-2 text-[11px] font-medium text-white/50">Área do cliente · Dashboard</span>
          </div>
          <span className="flex items-center gap-1 rounded-full bg-emerald-400/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Ao vivo
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1">
          {["Hoje", "Ontem", "7 dias", "30 dias", "Máximo"].map((p, i) => (
            <span key={p} className={`rounded-lg px-2.5 py-1 text-[10.5px] font-semibold ${i === 3 ? "bg-[linear-gradient(135deg,#1e6bff,#7028ee)] text-white" : "text-white/45"}`}>{p}</span>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          {[
            { l: "Investimento", v: "R$ 1.850", d: "" },
            { l: "Leads", v: "214", d: "+18%" },
            { l: "Custo por lead", v: "R$ 8,64", d: "-12%" },
          ].map((k) => (
            <div key={k.l} className="rounded-xl bg-white/[0.045] p-2.5 ring-1 ring-white/[0.07]">
              <p className="text-[9.5px] text-white/50 sm:text-[10.5px]">{k.l}</p>
              <p className="mt-0.5 font-display text-[14px] font-extrabold text-white sm:text-[17px]">{k.v}</p>
              {k.d && <p className="text-[9.5px] font-semibold text-emerald-300 sm:text-[10.5px]">{k.d}</p>}
            </div>
          ))}
        </div>

        <div className="mt-2 rounded-xl bg-white/[0.035] p-3 ring-1 ring-white/[0.07]">
          <p className="text-[10.5px] font-semibold text-white/60">Leads por dia</p>
          <div className="mt-2 flex h-24 items-end gap-1.5 sm:h-28">
            {bars.map((h, i) => (
              <span key={i} className="flex-1 rounded-t-md bg-[linear-gradient(180deg,#16c8f4,#1454ed)]" style={{ height: `${h}%`, opacity: 0.55 + i * 0.035 }} />
            ))}
          </div>
        </div>

        <div className="mt-2 grid grid-cols-[1.1fr_1fr] gap-2">
          <div className="rounded-xl bg-[linear-gradient(135deg,rgb(16_185_129/0.14),rgb(22_200_244/0.06))] p-2.5 ring-1 ring-emerald-400/20">
            <p className="flex items-center gap-1 text-[9.5px] font-semibold uppercase tracking-wider text-emerald-300"><TrendingUp className="h-3 w-3" /> Relatório da equipe</p>
            <p className="mt-1 text-[10.5px] leading-snug text-white/80">O novo criativo trouxe 3x mais cliques que o anterior.</p>
          </div>
          <div className="rounded-xl bg-white/[0.045] p-2.5 ring-1 ring-white/[0.07]">
            <p className="flex items-center gap-1 text-[9.5px] font-semibold uppercase tracking-wider text-cyan"><Sparkles className="h-3 w-3" /> Pergunte para a IA</p>
            <p className="mt-1 rounded-lg bg-[linear-gradient(135deg,#1e6bff,#7028ee)] px-2 py-1 text-[10px] text-white">Qual é o meu custo por lead?</p>
          </div>
        </div>
      </div>
      <p className="mt-3 text-center text-[11.5px] text-white/40">Ilustração com valores de exemplo</p>
    </div>
  );
}
