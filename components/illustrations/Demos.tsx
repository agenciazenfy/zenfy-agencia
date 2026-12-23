/**
 * Demonstrações visuais animadas (ilustrativas) de cada solução.
 * Não representam projetos de clientes nem resultados reais.
 * Animações em CSS (transform/opacity), pausadas fora da tela pelo container.
 */
import { Bot, MessageSquare, Users, Megaphone, Target, Play, Heart, LayoutGrid, Home, BarChart3, Settings, Search } from "lucide-react";
import { cn } from "@/lib/utils";

const bar = "rounded-full bg-white/15";

export function CampaignsDemo() {
  return (
    <div className="flex h-full flex-col gap-2.5 p-5">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 font-display text-[11px] font-semibold text-white/70">
          <Megaphone className="h-3.5 w-3.5 text-cyan" /> Campanhas
        </span>
        <span className="rounded-md bg-gradient-to-r from-electric to-purple px-2 py-1 font-display text-[10px] font-semibold text-white">+ Nova</span>
      </div>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="flex items-center gap-3 rounded-xl bg-white/[0.05] p-2.5 ring-1 ring-white/[0.06]"
          style={{ animation: `demo-slide-in 7s ease ${i * 0.5}s infinite both` }}
        >
          <span className={cn("grid h-8 w-8 place-items-center rounded-lg", ["bg-cyan/20", "bg-electric/25", "bg-purple/25"][i])}>
            <Target className="h-4 w-4 text-white/80" />
          </span>
          <div className="flex-1 space-y-1.5">
            <div className={cn(bar, "h-1.5 w-3/4")} />
            <div className={cn(bar, "h-1.5 w-1/2 bg-white/10")} />
          </div>
          <span className="relative h-4 w-7 rounded-full bg-cyan/70">
            <span className="absolute right-0.5 top-0.5 h-3 w-3 rounded-full bg-white" />
          </span>
        </div>
      ))}
      <div className="mt-auto flex h-14 items-end gap-1.5">
        {[0.3, 0.5, 0.45, 0.65, 0.6, 0.8, 0.75, 0.95].map((h, i) => (
          <span
            key={i}
            className="flex-1 origin-bottom rounded-t bg-gradient-to-t from-electric/50 to-cyan/80"
            style={{ height: `${h * 100}%`, animation: `demo-grow ${4 + (i % 3)}s ease-in-out ${i * 0.15}s infinite` }}
          />
        ))}
      </div>
    </div>
  );
}

export function CrmDemo() {
  const cols = ["Novo contato", "Em negociação", "Fechamento"];
  return (
    <div className="relative h-full p-5">
      <div className="grid h-full grid-cols-3 gap-2">
        {cols.map((c, i) => (
          <div key={c} className="flex flex-col gap-2 rounded-xl bg-white/[0.04] p-2 ring-1 ring-white/[0.05]">
            <span className="flex items-center gap-1.5 font-display text-[9.5px] font-semibold uppercase tracking-wide text-white/50">
              <span className={cn("h-1.5 w-1.5 rounded-full", ["bg-cyan", "bg-electric", "bg-violet"][i])} />
              {c}
            </span>
            {[0, 1].map((k) => (
              <div key={k} className="rounded-lg bg-white/[0.06] p-2">
                <div className="flex items-center gap-1.5">
                  <span className="h-4 w-4 rounded-full bg-white/20" />
                  <span className={cn(bar, "h-1 flex-1")} />
                </div>
                <div className={cn(bar, "mt-1.5 h-1 w-2/3 bg-white/10")} />
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="absolute left-5 top-[86px] w-[calc((100%-40px-16px)/3)] px-2" style={{ animation: "demo-move-right 6s cubic-bezier(.6,0,.2,1) infinite" }}>
        <div className="rounded-lg bg-gradient-to-r from-electric to-purple p-2 shadow-[0_10px_24px_-8px_rgb(20_84_237/0.8)]">
          <div className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-white" />
            <span className="h-1 flex-1 rounded-full bg-white/60" />
          </div>
          <div className="mt-1.5 h-1 w-2/3 rounded-full bg-white/40" />
        </div>
      </div>
    </div>
  );
}

export function AiFlowDemo() {
  const steps = [
    { icon: MessageSquare, label: "Mensagem recebida" },
    { icon: Bot, label: "IA identifica a necessidade" },
    { icon: Users, label: "Encaminha para a equipe certa" },
  ];
  return (
    <div className="relative flex h-full flex-col justify-center gap-4 p-5">
      <div className="absolute bottom-10 left-[38px] top-10 w-px bg-gradient-to-b from-cyan/60 via-electric/60 to-violet/60" />
      <span
        className="absolute left-[35px] top-10 h-[7px] w-[7px] rounded-full bg-cyan shadow-[0_0_12px_3px_rgb(22_200_244/0.8)]"
        style={{ animation: "ai-dot 3s cubic-bezier(.5,0,.3,1) infinite" }}
      />
      {steps.map((s, i) => (
        <div key={s.label} className="relative flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl border bg-ink" style={{ animation: `demo-node 3s ease-in-out ${i}s infinite` }}>
            <s.icon className="h-4 w-4 text-white/85" />
          </span>
          <span className="rounded-lg bg-white/[0.05] px-3 py-2 text-[12px] text-white/75 ring-1 ring-white/[0.06]">{s.label}</span>
        </div>
      ))}
      <div className="ml-12 flex w-fit items-center gap-1 rounded-full bg-white/[0.06] px-3 py-2">
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-1.5 w-1.5 rounded-full bg-white/70" style={{ animation: `demo-pulse-dot 1.2s ease-in-out ${i * 0.2}s infinite` }} />
        ))}
      </div>
    </div>
  );
}

export function WebsiteDemo() {
  return (
    <div className="relative h-full p-5">
      <div className="absolute left-5 right-14 top-5 overflow-hidden rounded-xl bg-white/[0.06] ring-1 ring-white/10">
        <div className="flex items-center gap-1 border-b border-white/10 px-3 py-2">
          <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
          <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
          <span className="h-1.5 w-1.5 rounded-full bg-white/10" />
          <span className="ml-2 h-2 flex-1 rounded-full bg-white/[0.07]" />
        </div>
        <div className="space-y-2.5 p-3">
          <div className="flex items-center justify-between" style={{ animation: "demo-fade-seq 8s ease 0s infinite both" }}>
            <span className="h-2 w-10 rounded-full bg-gradient-to-r from-cyan to-electric" />
            <span className="flex gap-1.5">
              {[0, 1, 2].map((i) => (
                <span key={i} className="h-1.5 w-6 rounded-full bg-white/15" />
              ))}
            </span>
          </div>
          <div className="rounded-lg bg-gradient-to-br from-electric/40 to-purple/30 p-3" style={{ animation: "demo-fade-seq 8s ease .5s infinite both" }}>
            <div className="h-2 w-2/3 rounded-full bg-white/70" />
            <div className="mt-1.5 h-2 w-1/2 rounded-full bg-white/40" />
            <div className="mt-3 h-4 w-16 rounded-full bg-white/80" />
          </div>
          <div className="grid grid-cols-3 gap-2" style={{ animation: "demo-fade-seq 8s ease 1s infinite both" }}>
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-10 rounded-md bg-white/[0.08]" />
            ))}
          </div>
        </div>
      </div>
      <div className="absolute bottom-4 right-5 w-[74px] overflow-hidden rounded-[14px] bg-ink p-1 ring-1 ring-white/15" style={{ animation: "float-y 5s ease-in-out infinite" }}>
        <div className="space-y-1.5 rounded-[10px] bg-white/[0.06] p-1.5">
          <span className="mx-auto block h-1 w-5 rounded-full bg-white/20" />
          <div className="h-12 rounded-md bg-gradient-to-br from-electric/50 to-purple/40" style={{ animation: "demo-fade-seq 8s ease .7s infinite both" }} />
          <div className="h-1.5 w-4/5 rounded-full bg-white/20" />
          <div className="h-1.5 w-3/5 rounded-full bg-white/10" />
          <div className="h-3 w-full rounded-full bg-gradient-to-r from-cyan to-electric" style={{ animation: "demo-fade-seq 8s ease 1.2s infinite both" }} />
        </div>
      </div>
    </div>
  );
}

export function AppDemo() {
  const screens = [
    <div key="a" className="space-y-1.5">
      <div className="h-14 rounded-lg bg-gradient-to-br from-cyan/50 to-electric/40" />
      <div className="grid grid-cols-2 gap-1.5">
        <span className="h-8 rounded-md bg-white/10" />
        <span className="h-8 rounded-md bg-white/10" />
      </div>
      <div className="h-1.5 w-3/4 rounded-full bg-white/20" />
    </div>,
    <div key="b" className="space-y-1.5">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-1.5 rounded-md bg-white/[0.07] p-1.5">
          <span className="h-4 w-4 rounded-full bg-gradient-to-br from-electric to-purple" />
          <span className="h-1.5 flex-1 rounded-full bg-white/20" />
        </div>
      ))}
    </div>,
    <div key="c" className="space-y-2">
      <div className="mx-auto mt-2 grid h-14 w-14 place-items-center rounded-full border-4 border-violet/60 border-t-cyan">
        <span className="h-2 w-5 rounded-full bg-white/40" />
      </div>
      <div className="h-1.5 w-full rounded-full bg-white/15" />
      <div className="h-6 rounded-full bg-gradient-to-r from-electric to-purple" />
    </div>,
  ];
  return (
    <div className="flex h-full items-center justify-center gap-4 p-5">
      <div className="relative h-[190px] w-[100px] rounded-[22px] bg-ink p-1.5 ring-1 ring-white/15 shadow-[0_30px_50px_-20px_rgb(20_84_237/0.6)]">
        <span className="absolute left-1/2 top-2 z-10 h-1.5 w-8 -translate-x-1/2 rounded-full bg-white/15" />
        <div className="h-full overflow-hidden rounded-[17px] bg-white/[0.05]">
          <div className="flex h-full w-full" style={{ animation: "demo-screen 9s cubic-bezier(.7,0,.2,1) infinite" }}>
            {screens.map((s, i) => (
              <div key={i} className="h-full w-full shrink-0 px-2 pb-2 pt-5">
                {s}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-2.5">
        {[Home, LayoutGrid, Heart, Settings].map((I, i) => (
          <span key={i} className="grid h-8 w-8 place-items-center rounded-lg bg-white/[0.06] ring-1 ring-white/10" style={{ animation: `demo-node 4s ease-in-out ${i}s infinite` }}>
            <I className="h-3.5 w-3.5 text-white/70" />
          </span>
        ))}
      </div>
    </div>
  );
}

export function DashboardDemo() {
  return (
    <div className="flex h-full gap-2.5 p-5">
      <div className="flex w-9 flex-col items-center gap-2 rounded-xl bg-white/[0.05] py-2.5 ring-1 ring-white/[0.06]">
        <span className="h-5 w-5 rounded-md bg-gradient-to-br from-cyan to-purple" />
        {[Home, BarChart3, Users, Search].map((I, i) => (
          <I key={i} className={cn("h-3.5 w-3.5", i === 1 ? "text-cyan" : "text-white/40")} />
        ))}
      </div>
      <div className="flex flex-1 flex-col gap-2.5">
        <div className="grid grid-cols-3 gap-2">
          {["from-cyan/30", "from-electric/30", "from-purple/30"].map((c, i) => (
            <div key={c} className={cn("rounded-lg bg-gradient-to-br to-transparent p-2 ring-1 ring-white/[0.06]", c)} style={{ animation: `demo-fade-seq 8s ease ${i * 0.3}s infinite both` }}>
              <div className="h-1 w-8 rounded-full bg-white/30" />
              <div className="mt-2 h-2.5 w-12 rounded-full bg-white/60" />
            </div>
          ))}
        </div>
        <div className="flex-1 rounded-lg bg-white/[0.04] p-2 ring-1 ring-white/[0.06]">
          <svg viewBox="0 0 200 80" className="h-full w-full" preserveAspectRatio="none">
            <path d="M0 64 C25 60 35 40 60 44 S100 30 120 34 S160 12 200 16" fill="none" stroke="#16C8F4" strokeWidth="2" strokeDasharray="600" style={{ animation: "demo-draw 7s ease-in-out infinite" }} />
            <path d="M0 72 C30 70 50 58 80 60 S130 50 150 46 S180 40 200 36" fill="none" stroke="#A63CEF" strokeOpacity=".8" strokeWidth="2" strokeDasharray="600" style={{ animation: "demo-draw 7s ease-in-out .6s infinite" }} />
          </svg>
        </div>
      </div>
    </div>
  );
}

export function FunnelDemo() {
  const levels = [
    { w: "100%", label: "Atração" },
    { w: "78%", label: "Interesse" },
    { w: "56%", label: "Negociação" },
    { w: "36%", label: "Venda" },
  ];
  return (
    <div className="relative flex h-full flex-col items-center justify-center gap-2 p-5">
      {levels.map((l, i) => (
        <div
          key={l.label}
          className="relative grid h-9 place-items-center rounded-lg font-display text-[11px] font-semibold text-white/90"
          style={{
            width: l.w,
            background: `linear-gradient(90deg, ${["#16C8F4", "#1454ED", "#7028EE", "#A63CEF"][i]}55, ${["#1454ED", "#7028EE", "#A63CEF", "#A63CEF"][i]}33)`,
            boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.08)",
          }}
        >
          {l.label}
        </div>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className="absolute left-1/2 top-6 h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_10px_2px_rgb(22_200_244/0.7)]"
          style={{ animation: `demo-funnel 3.2s cubic-bezier(.5,0,.5,1) ${i * 0.8}s infinite`, marginLeft: `${(i % 2 ? 1 : -1) * (i * 6)}px` }}
        />
      ))}
    </div>
  );
}

export function InstagramDemo() {
  const tiles = [
    "from-cyan/70 to-electric/60",
    "from-white/15 to-white/5",
    "from-purple/70 to-violet/60",
    "from-electric/60 to-purple/60",
    "from-cyan/50 to-purple/50",
    "from-white/15 to-white/5",
    "from-white/15 to-white/5",
    "from-violet/60 to-electric/50",
    "from-cyan/60 to-electric/40",
  ];
  return (
    <div className="flex h-full flex-col p-5">
      <div className="flex items-center gap-3">
        <span className="h-10 w-10 rounded-full bg-gradient-to-br from-cyan via-electric to-violet p-[2px]">
          <span className="block h-full w-full rounded-full bg-ink" />
        </span>
        <div className="space-y-1.5">
          <div className="h-2 w-20 rounded-full bg-white/40" />
          <div className="h-1.5 w-28 rounded-full bg-white/15" />
        </div>
      </div>
      <div className="mt-4 grid flex-1 grid-cols-3 gap-1.5">
        {tiles.map((t, i) => (
          <span
            key={i}
            className={cn("relative grid place-items-center rounded-md bg-gradient-to-br", t)}
            style={{ animation: `demo-pop 9s ease ${i * 0.25}s infinite both` }}
          >
            {i === 4 && <Play className="h-4 w-4 text-white/80" />}
          </span>
        ))}
      </div>
    </div>
  );
}
