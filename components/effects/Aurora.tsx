import { cn } from "@/lib/utils";

/** Iluminação ambiental em movimento lento (CSS puro). */
export function Aurora({ className, variant = "dark" }: { className?: string; variant?: "dark" | "light" }) {
  const dark = variant === "dark";
  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <div className={cn("aurora-blob aurora-a left-[-10%] top-[-20%] h-[55vmax] w-[55vmax]", dark ? "bg-electric/25" : "bg-electric/[0.09]")} />
      <div className={cn("aurora-blob aurora-b right-[-15%] top-[10%] h-[50vmax] w-[50vmax]", dark ? "bg-purple/20" : "bg-violet/[0.08]")} />
      <div className={cn("aurora-blob aurora-a bottom-[-30%] left-[25%] h-[40vmax] w-[40vmax]", dark ? "bg-cyan/10" : "bg-cyan/[0.08]")} style={{ animationDelay: "-8s" }} />
    </div>
  );
}
