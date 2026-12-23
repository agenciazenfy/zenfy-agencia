"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type Props = { className?: string; density?: number; intensity?: number };

/**
 * Superfície de partículas em onda (canvas 2D, leve).
 * Pausa fora da tela / aba oculta, reduz densidade no mobile e respeita movimento reduzido.
 */
export function ParticleWave({ className, density = 1, intensity = 1 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 768px)").matches;
    const cols = Math.round((small ? 46 : 92) * density);
    const rows = Math.round((small ? 18 : 30) * density);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    let w = 0;
    let h = 0;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Paleta da marca ao longo do eixo X: ciano → azul elétrico → roxo → violeta
    const stops = [
      [22, 200, 244],
      [20, 84, 237],
      [112, 40, 238],
      [166, 60, 239],
    ];
    const colorAt = (t: number) => {
      const p = t * (stops.length - 1);
      const i = Math.min(Math.floor(p), stops.length - 2);
      const f = p - i;
      const a = stops[i];
      const b = stops[i + 1];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f].map(Math.round);
    };
    const palette = Array.from({ length: cols }, (_, i) => colorAt(i / (cols - 1)));

    let raf = 0;
    let running = false;
    let t = Math.random() * 10;
    let last = performance.now();

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const horizon = h * 0.36;
      const fov = 1.1;
      for (let j = 0; j < rows; j++) {
        const z = j / (rows - 1); // 0 = fundo, 1 = frente
        const depth = 0.35 + z * 1.4;
        const scale = fov / (fov + (1 - z) * 1.8);
        for (let i = 0; i < cols; i++) {
          const x = i / (cols - 1) - 0.5;
          const y =
            Math.sin(x * 5.2 + t * 0.55 + z * 2.2) * 0.12 +
            Math.sin(x * 2.1 - t * 0.35 + z * 5.0) * 0.1 +
            Math.cos(z * 6.0 + t * 0.4) * 0.05;
          const px = w / 2 + x * w * 1.55 * scale;
          const py = horizon + (z * 0.9 + y) * h * 0.62 * scale + h * 0.12;
          if (px < -4 || px > w + 4 || py < -4 || py > h + 4) continue;
          const c = palette[i];
          const alpha = Math.min(1, (0.1 + z * 0.75) * (0.55 + (y + 0.25) * 1.2)) * intensity;
          ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${alpha.toFixed(3)})`;
          const s = Math.max(0.6, depth * 1.15 * scale);
          ctx.fillRect(px, py, s, s);
        }
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      draw();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduce) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    draw();
    let visible = false;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !document.hidden) start();
      else stop();
    });
    io.observe(canvas);
    const onVis = () => (document.hidden ? stop() : visible && start());
    document.addEventListener("visibilitychange", onVis);
    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(canvas);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [density, intensity]);

  return <canvas ref={canvasRef} aria-hidden="true" className={cn("pointer-events-none absolute inset-0 h-full w-full", className)} />;
}
