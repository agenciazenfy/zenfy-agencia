"use client";

/* eslint-disable @next/next/no-img-element */
import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { siteConfig } from "@/config/site";
import { useFinePointer } from "@/hooks/useFinePointer";
import { useInViewPause } from "@/hooks/useInViewPause";
import { cn } from "@/lib/utils";

/**
 * Símbolo da Zenfy em composição tridimensional (CSS 3D, sem WebGL):
 * extrusão por camadas, iluminação que acompanha o cursor, reflexo percorrendo
 * a superfície, flutuação lenta e reflexo no "piso". Fiel à logomarca original.
 */
export function Logo3D({ className }: { className?: string }) {
  const fine = useFinePointer();
  const { ref: viewRef, inView } = useInViewPause<HTMLDivElement>();
  const box = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [14, -14]), { stiffness: 90, damping: 16 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-20, 20]), { stiffness: 90, damping: 16 });
  const lightX = useTransform(mx, [-0.5, 0.5], ["20%", "80%"]);
  const lightY = useTransform(my, [-0.5, 0.5], ["15%", "85%"]);
  const lightBg = useTransform(
    [lightX, lightY],
    ([x, y]) => `radial-gradient(circle at ${x} ${y}, rgba(255,255,255,0.85), transparent 55%)`,
  );

  const onMove = (e: React.PointerEvent) => {
    if (!fine || !box.current) return;
    const r = box.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const reset = () => {
    mx.set(0);
    my.set(0);
  };

  const layers = 14;
  const src = siteConfig.brand.symbol;

  return (
    <div ref={viewRef} className={cn("relative", !inView && "is-paused", className)}>
      <div
        ref={box}
        onPointerMove={onMove}
        onPointerLeave={reset}
        className="relative mx-auto aspect-square w-full max-w-[420px] [perspective:1100px]"
      >
        {/* halo */}
        <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,rgb(20_84_237/0.45),rgb(112_40_238/0.18)_55%,transparent)] blur-2xl" />
        {/* anéis orbitais */}
        <div className="absolute inset-[2%] rounded-full border border-white/[0.07]" />
        <div className="absolute inset-[-6%] rounded-full border border-dashed border-white/[0.06]" style={{ animation: "spin-slow 60s linear infinite" }} />
        <div className="absolute inset-[12%] rounded-full border border-cyan/10" style={{ animation: "spin-slow 40s linear infinite reverse" }}>
          <span className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan shadow-[0_0_12px_2px_rgb(22_200_244/0.8)]" />
        </div>

        <div className="absolute inset-[22%]" style={{ animation: "float-y 7s ease-in-out infinite" }}>
          <motion.div className="relative h-full w-full [transform-style:preserve-3d]" style={{ rotateX: rx, rotateY: ry }}>
            <div className="absolute inset-0 [transform-style:preserve-3d]" style={{ animation: fine ? undefined : "logo-sway 9s ease-in-out infinite" }}>
              {Array.from({ length: layers }).map((_, i) => (
                <img
                  key={i}
                  src={src}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className="absolute inset-0 h-full w-full select-none"
                  style={{
                    transform: `translateZ(${-(layers - i) * 1.6}px)`,
                    filter: `brightness(${0.28 + (i / layers) * 0.35}) saturate(1.2)`,
                  }}
                />
              ))}
              <img
                src={src}
                alt="Símbolo da Zenfy"
                draggable={false}
                className="absolute inset-0 h-full w-full select-none drop-shadow-[0_20px_40px_rgb(20_84_237/0.45)]"
              />
              {/* luz dinâmica */}
              <motion.div
                aria-hidden="true"
                className="absolute inset-0 mix-blend-soft-light"
                style={{
                  WebkitMaskImage: `url(${src})`,
                  maskImage: `url(${src})`,
                  WebkitMaskSize: "100% 100%",
                  maskSize: "100% 100%",
                  background: lightBg,
                }}
              />
              {/* reflexo percorrendo a superfície */}
              <div
                aria-hidden="true"
                className="absolute inset-0 overflow-hidden"
                style={{ WebkitMaskImage: `url(${src})`, maskImage: `url(${src})`, WebkitMaskSize: "100% 100%", maskSize: "100% 100%" }}
              >
                <div
                  className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/50 to-transparent mix-blend-overlay"
                  style={{ animation: "shine-sweep 5.5s ease-in-out infinite" }}
                />
              </div>
            </div>
          </motion.div>
        </div>

        {/* reflexo no piso */}
        <div className="absolute inset-x-[18%] bottom-[2%] h-[14%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(22_200_244/0.35),rgb(20_84_237/0.15)_50%,transparent)] blur-md" />
        <div className="absolute inset-x-[10%] bottom-[8%] h-px bg-gradient-to-r from-transparent via-cyan/50 to-transparent" />
      </div>
    </div>
  );
}
