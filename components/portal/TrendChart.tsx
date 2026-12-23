"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { DailyRow } from "@/lib/portal/types";

export type ChartPoint = { label: string; row: DailyRow; highlight?: boolean };

/**
 * Gráfico de barras (métrica principal) + linha (investimento), em SVG puro.
 * Anima ao trocar de período/métrica e mostra os valores ao passar o dedo ou o mouse.
 */
export function TrendChart({
  points,
  barKey,
  barLabel,
  formatBar,
  lineKey,
  lineLabel,
  formatLine,
  height = 260,
}: {
  points: ChartPoint[];
  barKey: keyof Omit<DailyRow, "date">;
  barLabel: string;
  formatBar: (n: number) => string;
  lineKey?: keyof Omit<DailyRow, "date">;
  lineLabel?: string;
  formatLine?: (n: number) => string;
  height?: number;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(320);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pad = { l: 8, r: 8, t: 16, b: 28 };
  const ih = height - pad.t - pad.b;
  const iw = w - pad.l - pad.r;
  const n = Math.max(1, points.length);
  const slot = iw / n;
  const barW = Math.max(3, Math.min(34, slot * 0.62));

  const maxBar = Math.max(1, ...points.map((p) => p.row[barKey]));
  const maxLine = lineKey ? Math.max(1, ...points.map((p) => p.row[lineKey])) : 1;

  const linePath = useMemo(() => {
    if (!lineKey || points.length < 2) return "";
    return points
      .map((p, i) => {
        const x = pad.l + slot * i + slot / 2;
        const y = pad.t + ih - (p.row[lineKey] / maxLine) * ih * 0.92;
        return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(" ");
  }, [points, lineKey, slot, ih, maxLine, pad.l, pad.t]);

  const labelEvery = Math.ceil(n / Math.max(2, Math.floor(iw / 64)));
  const animKey = `${barKey}-${points.length}-${points[0]?.row.date}-${points[n - 1]?.row.date}`;

  const onMove = (clientX: number) => {
    const r = wrap.current?.getBoundingClientRect();
    if (!r) return;
    const i = Math.floor((clientX - r.left - pad.l) / slot);
    setHover(i >= 0 && i < n ? i : null);
  };

  const hp = hover !== null ? points[hover] : null;
  const hx = hover !== null ? pad.l + slot * hover + slot / 2 : 0;

  return (
    <div
      ref={wrap}
      className="relative w-full min-w-0 touch-pan-y select-none overflow-hidden"
      onPointerMove={(e) => onMove(e.clientX)}
      onPointerDown={(e) => onMove(e.clientX)}
      onPointerLeave={() => setHover(null)}
      role="img"
      aria-label={`Gráfico de ${barLabel.toLowerCase()} por dia`}
    >
      <svg width={w} height={height} className="block" key={animKey}>
        <defs>
          <linearGradient id="bar-g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#16c8f4" />
            <stop offset="1" stopColor="#1454ed" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id="bar-hl" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5ee7ff" />
            <stop offset="1" stopColor="#7028ee" />
          </linearGradient>
          <linearGradient id="line-g" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#a63cef" />
            <stop offset="1" stopColor="#f0abfc" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <line key={f} x1={pad.l} x2={w - pad.r} y1={pad.t + ih - ih * f * 0.92} y2={pad.t + ih - ih * f * 0.92} stroke="rgb(255 255 255 / 0.06)" strokeDasharray="3 5" />
        ))}
        {points.map((p, i) => {
          const v = p.row[barKey];
          const h = Math.max(v > 0 ? 3 : 1.5, (v / maxBar) * ih * 0.92);
          const x = pad.l + slot * i + (slot - barW) / 2;
          return (
            <rect
              key={i}
              x={x}
              y={pad.t + ih - h}
              width={barW}
              height={h}
              rx={Math.min(6, barW / 2.5)}
              fill={p.highlight || hover === i ? "url(#bar-hl)" : "url(#bar-g)"}
              opacity={v > 0 ? (hover === null || hover === i ? 1 : 0.45) : 0.25}
              className="portal-bar"
              style={{ animationDelay: `${Math.min(i * 14, 600)}ms`, transformOrigin: `${x + barW / 2}px ${pad.t + ih}px` }}
            />
          );
        })}
        {linePath && (
          <path d={linePath} fill="none" stroke="url(#line-g)" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" className="portal-line" pathLength={1} />
        )}
        {points.map((p, i) =>
          i % labelEvery === 0 ? (
            <text key={i} x={pad.l + slot * i + slot / 2} y={height - 8} textAnchor="middle" className="fill-white/40 text-[11px]">
              {p.label}
            </text>
          ) : null,
        )}
        {hp && <line x1={hx} x2={hx} y1={pad.t} y2={pad.t + ih} stroke="rgb(255 255 255 / 0.2)" />}
      </svg>

      {hp && (
        <div
          className={cn(
            "pointer-events-none absolute top-1 z-10 min-w-[150px] rounded-xl bg-[#0d1336]/95 p-3 text-[12.5px] shadow-xl ring-1 ring-white/10 backdrop-blur",
          )}
          style={{ left: Math.min(Math.max(hx - 75, 0), w - 160) }}
        >
          <p className="font-semibold text-white">{hp.label}</p>
          <p className="mt-1 flex items-center justify-between gap-4 text-white/70">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-cyan" />{barLabel}</span>
            <span className="font-semibold tabular-nums text-white">{formatBar(hp.row[barKey])}</span>
          </p>
          {lineKey && formatLine && (
            <p className="mt-0.5 flex items-center justify-between gap-4 text-white/70">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-violet" />{lineLabel}</span>
              <span className="font-semibold tabular-nums text-white">{formatLine(hp.row[lineKey])}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
