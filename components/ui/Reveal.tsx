import { cn } from "@/lib/utils";

/**
 * Animações de entrada das seções — versão leve, sem JavaScript de animação.
 *
 * Os componentes só marcam os elementos (data-rv). Um script pequeno (lib/reveal-script.ts,
 * carregado no layout) observa quando cada um entra na tela e o CSS faz a transição.
 * Resultado: o mesmo efeito visual, sem custo de hidratação no celular.
 * Sem JavaScript, ou com "movimento reduzido" ativo, o conteúdo aparece direto.
 */
export type RevealKind = "up" | "left" | "right" | "scale" | "blur" | "mask" | "fade";

type Tag = "div" | "section" | "li" | "article" | "span" | "p" | "h2" | "h3" | "ul" | "ol" | "h1";

const vars = (delay?: number, duration?: number) =>
  ({
    ...(delay ? { "--rv-delay": `${delay}s` } : {}),
    ...(duration ? { "--rv-d": `${duration}s` } : {}),
  }) as React.CSSProperties;

type Props = {
  children: React.ReactNode;
  kind?: RevealKind;
  delay?: number;
  duration?: number;
  className?: string;
  as?: Tag;
  /** Mantido por compatibilidade (o gatilho é a entrada na tela). */
  amount?: number;
};

/** Revelação ao entrar na área visível (uma única vez). */
export function Reveal({ children, kind = "up", delay = 0, duration = 0.8, className, as = "div" }: Props) {
  const Cmp = as;
  return (
    <Cmp data-rv={kind} data-reveal className={className} style={vars(delay, duration)}>
      {children}
    </Cmp>
  );
}

/** Container com efeito cascata para os filhos <RevealItem>. */
export function RevealGroup({
  children,
  className,
  stagger = 0.08,
  delay = 0,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
  as?: "div" | "ul" | "ol";
  amount?: number;
}) {
  const Cmp = as;
  return (
    <Cmp data-rv-group="" data-rv-stagger={stagger} data-rv-delay={delay} className={className}>
      {children}
    </Cmp>
  );
}

export function RevealItem({
  children,
  kind = "up",
  className,
  as = "div",
  duration = 0.7,
}: {
  children: React.ReactNode;
  kind?: RevealKind;
  className?: string;
  as?: "div" | "li" | "article";
  duration?: number;
}) {
  const Cmp = as;
  return (
    <Cmp data-rv={kind} data-rv-item="" data-reveal className={cn(className)} style={vars(0, duration)}>
      {children}
    </Cmp>
  );
}

/** Revela um título palavra por palavra com máscara. */
export function WordsReveal({
  text,
  className,
  highlight = [],
  delay = 0,
  as = "h2",
}: {
  text: string;
  className?: string;
  highlight?: string[];
  delay?: number;
  as?: "h1" | "h2" | "h3" | "p";
}) {
  const Cmp = as;
  const words = text.split(" ");
  return (
    <Cmp data-rv-group="" data-rv-stagger={0.045} data-rv-delay={delay} className={className} aria-label={text}>
      {words.map((w, i) => {
        const clean = w.replace(/[.,!?]/g, "");
        const hl = highlight.includes(clean);
        return (
          <span key={i} aria-hidden="true" className="inline-block overflow-hidden pb-[0.2em] -mb-[0.2em] align-bottom">
            <span data-rv="word" data-rv-item="" data-reveal className={cn("inline-block", hl && "text-gradient")}>
              {w}
            </span>
            {i < words.length - 1 && "\u00A0"}
          </span>
        );
      })}
    </Cmp>
  );
}
