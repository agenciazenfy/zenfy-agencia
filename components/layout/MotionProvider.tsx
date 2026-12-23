"use client";

import { MotionConfig } from "framer-motion";

/** Respeita a preferência de movimento reduzido do sistema em todas as animações Framer Motion. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
