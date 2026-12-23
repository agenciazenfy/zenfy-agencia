"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useFinePointer } from "@/hooks/useFinePointer";
import { cn } from "@/lib/utils";

type Props = {
  children: React.ReactNode;
  className?: string;
  tilt?: number;
  spotColor?: string;
};

/** Card com iluminação que acompanha o cursor, borda luminosa e leve inclinação 3D. */
export function SpotlightCard({ children, className, tilt = 5, spotColor }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 180, damping: 20 });
  const sry = useSpring(ry, { stiffness: 180, damping: 20 });

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
    if (fine && tilt) {
      rx.set((0.5 - py) * tilt);
      ry.set((px - 0.5) * tilt);
    }
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ rotateX: srx, rotateY: sry, transformPerspective: 900, ["--spot-color" as string]: spotColor }}
      className={cn("spotlight group", className)}
    >
      {children}
    </motion.div>
  );
}
