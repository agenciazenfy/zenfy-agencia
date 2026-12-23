"use client";

import { motion } from "framer-motion";
import { Icon } from "@/components/ui/icons";
import { useIntro } from "@/components/layout/IntroProvider";

/** Composição decorativa do cabeçalho das páginas de serviço. */
export function ServiceHeroVisual({ icon, label }: { icon: string; label: string }) {
  const { ready } = useIntro();
  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }}
      animate={ready ? { opacity: 1, scale: 1, filter: "blur(0px)" } : undefined}
      transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
      className="relative mx-auto aspect-square w-full max-w-[380px]"
    >
      <div className="absolute inset-[10%] rounded-full bg-[radial-gradient(closest-side,rgb(20_84_237/0.45),rgb(112_40_238/0.18)_60%,transparent)] blur-2xl" />
      <div className="absolute inset-0 rounded-full border border-white/[0.07]" />
      <div className="absolute inset-[14%] rounded-full border border-dashed border-white/10" style={{ animation: "spin-slow 50s linear infinite" }}>
        <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan shadow-[0_0_14px_3px_rgb(22_200_244/0.7)]" />
      </div>
      <div className="absolute inset-[-6%] rounded-full border border-white/[0.05]" style={{ animation: "spin-slow 80s linear infinite reverse" }}>
        <span className="absolute bottom-[14%] right-[6%] h-1.5 w-1.5 rounded-full bg-violet shadow-[0_0_12px_3px_rgb(166_60_239/0.7)]" />
      </div>
      <div className="absolute inset-[30%]" style={{ animation: "float-y 6s ease-in-out infinite" }}>
        <div
          className="gradient-border grid h-full w-full place-items-center rounded-[2rem] bg-[linear-gradient(160deg,rgb(34_42_102/0.9),rgb(14_18_48/0.95))] shadow-[0_40px_80px_-30px_rgb(20_84_237/0.8)]"
          style={{ ["--gb" as string]: "linear-gradient(150deg, rgb(255 255 255 / 0.4), rgb(255 255 255 / 0.05) 40%, rgb(22 200 244 / 0.3) 75%, rgb(166 60 239 / 0.5))" }}
        >
          <span className="grid h-[58%] w-[58%] place-items-center rounded-[1.4rem] bg-[linear-gradient(135deg,#16c8f4,#1454ed_50%,#7028ee)] shadow-[0_20px_40px_-12px_rgb(20_84_237/0.9)]">
            <Icon name={icon} className="h-1/2 w-1/2 text-white" strokeWidth={1.5} />
          </span>
        </div>
      </div>
      <span className="absolute bottom-[8%] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/[0.06] px-4 py-1.5 font-display text-[12px] font-semibold text-white/70 ring-1 ring-white/10 backdrop-blur">
        {label}
      </span>
    </motion.div>
  );
}
