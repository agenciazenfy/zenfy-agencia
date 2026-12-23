/**
 * Demonstrações de sites e landing pages criadas pela Zenfy.
 * São modelos de referência (não são clientes): servem para o visitante
 * ver estilos possíveis e conversar sobre um projeto sob medida.
 */
export type Demo = { title: string; tag: string; url: string; text: string };

export const demos: Demo[] = [
  { title: "Climatização", tag: "Serviços locais", url: "https://preview-climatizacao.vercel.app/", text: "Página comercial focada em confiança, apresentação dos serviços e contato rápido." },
  { title: "Estética & Beleza", tag: "Beleza", url: "https://preview-estetica-beleza.vercel.app/", text: "Visual elegante para apresentar procedimentos, serviços e agendamentos." },
  { title: "Móveis Planejados", tag: "Interiores · Modelo 01", url: "https://preview-moveis-planejados.vercel.app/", text: "Estrutura para apresentar ambientes e transformar interesse em novos contatos." },
  { title: "Móveis Planejados", tag: "Interiores · Modelo 02", url: "https://silveira-moveis-planejados-preview.vercel.app/", text: "Uma segunda direção visual para empresas de móveis e projetos personalizados." },
  { title: "Automotivo", tag: "Automóveis", url: "https://preview-automotivo.vercel.app/", text: "Experiência forte para estética automotiva, serviços e atendimento pelo WhatsApp." },
  { title: "Energia Solar", tag: "Energia", url: "https://preview-energia-solar.vercel.app/", text: "Página comercial para explicar economia, benefícios e captar novos contatos." },
];
