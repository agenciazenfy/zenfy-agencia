import Image from "next/image";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

type Props = { variant?: "light" | "dark"; className?: string; priority?: boolean };

/** Logomarca original da Zenfy (símbolo + nome). `light` = para fundos escuros. */
export function Logo({ variant = "dark", className, priority }: Props) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Image
        src={siteConfig.brand.symbol}
        alt=""
        width={584}
        height={590}
        priority={priority}
        className="h-8 w-auto"
        sizes="40px"
      />
      <Image
        src={variant === "light" ? siteConfig.brand.wordmarkLight : siteConfig.brand.wordmark}
        alt={siteConfig.name}
        width={890}
        height={332}
        priority={priority}
        className="h-[22px] w-auto"
        sizes="80px"
      />
    </span>
  );
}
