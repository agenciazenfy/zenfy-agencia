export const methodology = {
  title: "Tudo começa entendendo o seu negócio.",
  note: "Nenhuma estratégia é definida antes de compreender a empresa.",
  steps: [
    {
      number: "01",
      icon: "meeting",
      title: "Reunião estratégica",
      text: "Conversamos com o empresário para compreender seu negócio, seus objetivos, seus desafios e seu momento atual.",
    },
    {
      number: "02",
      icon: "diagnosis",
      title: "Diagnóstico empresarial",
      text: "Analisamos o posicionamento digital, os processos comerciais, o público-alvo e as oportunidades de crescimento.",
    },
    {
      number: "03",
      icon: "planning",
      title: "Planejamento personalizado",
      text: "Definimos quais soluções são necessárias e construímos uma estratégia alinhada aos objetivos da empresa.",
    },
    {
      number: "04",
      icon: "proposal",
      title: "Proposta estratégica",
      text: "Apresentamos o plano e o escopo mais adequados à realidade do negócio, considerando suas necessidades e prioridades.",
    },
    {
      number: "05",
      icon: "implementation",
      title: "Implementação",
      text: "Executamos as estratégias de marketing, desenvolvimento tecnológico, automação e organização comercial acordadas.",
    },
    {
      number: "06",
      icon: "evolution",
      title: "Acompanhamento e evolução",
      text: "Analisamos os indicadores e resultados para identificar oportunidades de melhoria e otimização.",
    },
  ],
} as const;

export type MethodStepIcon = (typeof methodology.steps)[number]["icon"];
