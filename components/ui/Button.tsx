"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { track, type ConversionEvent } from "@/lib/track";
import { useFinePointer } from "@/hooks/useFinePointer";

type Variant = "primary" | "secondary" | "ghost-light" | "ghost-dark" | "white";
type Size = "md" | "lg";

type Props = {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  size?: Size;
  arrow?: boolean;
  magnetic?: boolean;
  className?: string;
  event?: ConversionEvent;
  eventLabel?: string;
  external?: boolean;
  onClick?: () => void;
};

const variants: Record<Variant, string> = {
  primary: "btn-gradient btn-shine text-white shadow-[0_8px_24px_-10px_rgb(20_84_237/0.6)]",
  secondary:
    "bg-white text-navy ring-1 ring-navy/10 hover:ring-electric/40 hover:shadow-[0_10px_30px_-12px_rgb(20_84_237/0.35)]",
  "ghost-light":
    "text-white ring-1 ring-white/20 bg-white/[0.04] backdrop-blur-md hover:bg-white/[0.09] hover:ring-white/35",
  "ghost-dark": "text-navy ring-1 ring-navy/15 hover:ring-navy/30 hover:bg-navy/[0.03]",
  white: "btn-shine bg-white text-navy hover:shadow-[0_12px_34px_-10px_rgb(255_255_255/0.45)]",
};

const sizes: Record<Size, string> = {
  md: "min-h-11 px-5 py-2.5 text-[14px]",
  lg: "min-h-[52px] px-6 py-3 sm:px-7 text-[15px]",
};

export function Button({
  href,
  children,
  variant = "primary",
  size = "md",
  arrow = true,
  magnetic = false,
  className,
  event,
  eventLabel,
  external,
  onClick,
}: Props) {
  const fine = useFinePointer();
  const ref = useRef<HTMLSpanElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 });

  const onMove = (e: React.PointerEvent) => {
    if (!magnetic || !fine || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set(((e.clientX - r.left) / r.width - 0.5) * 10);
    y.set(((e.clientY - r.top) / r.height - 0.5) * 8);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  const handleClick = () => {
    if (event) track(event, { label: eventLabel ?? (typeof children === "string" ? children : undefined) });
    onClick?.();
  };

  const classes = cn(
    "group relative inline-flex max-w-full select-none items-center text-center leading-tight justify-center gap-2 rounded-full font-display font-semibold tracking-[-0.01em] transition-[transform,box-shadow,background-color] duration-300 active:scale-[0.97]",
    variants[variant],
    sizes[size],
    className,
  );

  const inner = (
    <>
      <span className="relative z-[2]">{children}</span>
      {arrow && (
        <ArrowRight
          className="relative z-[2] h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1"
          strokeWidth={2.2}
          aria-hidden="true"
        />
      )}
    </>
  );

  return (
    <motion.span
      ref={ref}
      className={cn("max-w-full", className?.includes("w-full") && "w-full", className?.includes("shrink-0") && "shrink-0")}
      style={{ x: sx, y: sy, display: "inline-flex" }}
      onPointerMove={onMove}
      onPointerLeave={reset}
    >
      {external ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={classes} onClick={handleClick}>
          {inner}
        </a>
      ) : (
        <Link href={href} className={classes} onClick={handleClick}>
          {inner}
        </Link>
      )}
    </motion.span>
  );
}
