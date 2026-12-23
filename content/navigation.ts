export const mainNav = [
  { label: "Início", href: "/" },
  { label: "Como funciona", href: "/#video" },
  { label: "Soluções", href: "/solucoes" },
  { label: "Planos", href: "/planos" },
  { label: "Portfólio", href: "/portfolio" },
  { label: "Sobre", href: "/sobre" },
  { label: "Contato", href: "/contato" },
] as const;

/** Rodapé: inclui também as páginas que saíram do menu principal. */
export const footerNav = [
  { label: "Início", href: "/" },
  { label: "Sobre nós", href: "/sobre" },
  { label: "Soluções", href: "/solucoes" },
  { label: "Metodologia", href: "/metodologia" },
  { label: "Planos", href: "/planos" },
  { label: "Portfólio", href: "/portfolio" },
  { label: "Área do cliente", href: "/area-do-cliente" },
  { label: "Contato", href: "/contato" },
] as const;

export const primaryCta = { label: "Agendar reunião", href: "/contato" } as const;
