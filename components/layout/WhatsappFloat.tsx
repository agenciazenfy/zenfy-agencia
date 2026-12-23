"use client";

import { motion } from "framer-motion";
import { whatsappLink } from "@/config/site";
import { WhatsappIcon } from "@/components/ui/SocialIcon";
import { track } from "@/lib/track";
import { useIntro } from "./IntroProvider";

/** Botão flutuante de WhatsApp — exibido somente quando o número oficial estiver configurado. */
export function WhatsappFloat() {
  const { ready } = useIntro();
  const href = whatsappLink("Olá! Vim pelo site da Zenfy e gostaria de agendar uma reunião estratégica.");
  if (!href) return null;
  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Conversar com a Zenfy pelo WhatsApp"
      onClick={() => track("whatsapp_click", { label: "floating_button" })}
      initial={{ scale: 0, opacity: 0 }}
      animate={ready ? { scale: 1, opacity: 1 } : undefined}
      transition={{ delay: 1.4, type: "spring", stiffness: 260, damping: 20 }}
      className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#1fb256] text-white shadow-[0_12px_30px_-8px_rgb(31_178_86/0.6)] ring-4 ring-white/60 transition-transform hover:scale-105 sm:bottom-7 sm:right-7"
    >
      <span className="absolute inset-0 rounded-full bg-[#1fb256]" style={{ animation: "pulse-ring 2.6s ease-out infinite" }} aria-hidden="true" />
      <WhatsappIcon className="relative h-7 w-7" />
    </motion.a>
  );
}
