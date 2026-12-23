export type Plan = {
  id: "essencial" | "premium" | "fatura-ouro";
  name: string;
  headline: string;
  description: string;
  solutions: string[];
  cta: string;
  tone: "default" | "premium" | "gold";
};

export const plansIntro = {
  title: "Soluções para diferentes momentos de crescimento.",
  subtitle:
    "Cada empresa possui desafios e necessidades diferentes. Nossos planos representam níveis de atuação que podem ser personalizados de acordo com os objetivos do seu negócio.",
  disclaimer:
    "Os serviços descritos são possibilidades de atuação, e não uma lista de entregas automaticamente garantidas na contratação. O escopo é definido após a reunião estratégica e o diagnóstico da sua empresa.",
};

export const plans: Plan[] = [
  {
    id: "essencial",
    name: "Essencial",
    headline: "Construa uma presença digital estratégica.",
    description:
      "Voltado para empresas que desejam profissionalizar sua presença digital, estruturar suas primeiras estratégias de marketing e ampliar suas oportunidades comerciais.",
    solutions: [
      "Planejamento estratégico",
      "Gestão de tráfego pago",
      "Identidade visual para Instagram",
      "Estruturação inicial do funil de vendas",
      "Análise de indicadores",
      "Acompanhamento estratégico",
    ],
    cta: "Conversar sobre o Essencial",
    tone: "default",
  },
  {
    id: "premium",
    name: "Premium",
    headline: "Conecte marketing, tecnologia e vendas.",
    description:
      "Voltado para empresas que desejam fortalecer sua operação digital, organizar seus processos comerciais e ampliar suas oportunidades de crescimento.",
    solutions: [
      "Planejamento estratégico avançado",
      "Gestão de tráfego pago",
      "Identidade visual para Instagram",
      "Funil de vendas personalizado",
      "Desenvolvimento de sites e landing pages",
      "Implementação de CRM",
      "Automação com inteligência artificial",
      "Produção audiovisual conforme necessidade",
      "Acompanhamento estratégico personalizado",
    ],
    cta: "Conversar sobre o Premium",
    tone: "premium",
  },
  {
    id: "fatura-ouro",
    name: "Fatura Ouro",
    headline: "Uma estrutura completa para evoluir e crescer.",
    description:
      "Voltado para empresas que buscam uma atuação estratégica mais abrangente, integrando marketing, tecnologia, inteligência artificial e processos comerciais.",
    solutions: [
      "Planejamento estratégico completo",
      "Gestão avançada de tráfego pago",
      "Funil de vendas personalizado",
      "Desenvolvimento de sites e landing pages",
      "Sistemas personalizados",
      "Desenvolvimento de aplicativos",
      "CRM e inteligência comercial",
      "Automações avançadas com IA",
      "Produção audiovisual conforme necessidade",
      "Identidade visual para Instagram",
      "Planejamento contínuo de crescimento",
      "Acompanhamento estratégico personalizado",
    ],
    cta: "Conversar sobre o Fatura Ouro",
    tone: "gold",
  },
];

export const personalization = {
  title: "Antes de escolher um plano, vamos conhecer sua empresa.",
  paragraphs: [
    "Não acreditamos em oferecer a mesma solução para negócios diferentes.",
    "Antes de recomendar qualquer plano, realizamos uma reunião estratégica para conhecer sua empresa, entender seus desafios e identificar quais soluções realmente fazem sentido para o seu momento.",
    "A partir dessa conversa, desenvolvemos uma proposta personalizada, selecionando os serviços e estratégias mais adequados aos seus objetivos.",
    "Você não precisa chegar à Zenfy sabendo qual plano contratar. Nosso papel é ajudar você a identificar o melhor caminho para seu negócio.",
  ],
  highlights: [
    { icon: "calendar", text: "Nenhum plano precisa ser escolhido antes da reunião." },
    { icon: "sliders", text: "As soluções são personalizadas conforme cada empresa." },
    { icon: "file", text: "O escopo da proposta é definido após o diagnóstico." },
  ],
  cta: "Vamos conversar sobre minha empresa",
};
