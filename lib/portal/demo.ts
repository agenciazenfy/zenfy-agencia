import { addDays, todayISO } from "./metrics";
import type { CampaignRow, DailyRow, PortalData } from "./types";

/**
 * Dados FICTÍCIOS para a demonstração pública da Área do cliente (/area-do-cliente/demo).
 * Gerados de forma determinística a partir da data de hoje: a demo está sempre "atual".
 * Nunca são exibidos para clientes reais.
 */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function demoData(today = todayISO()): PortalData {
  const rand = rng(20261222);
  const DAYS = 150;
  const daily: DailyRow[] = [];
  const campaigns: CampaignRow[] = [];
  const camps = [
    { name: "Leads | Formulário Instagram", share: 0.5, ctr: 1.5, conv: 0.075 },
    { name: "Mensagens | WhatsApp", share: 0.32, ctr: 1.2, conv: 0.065 },
    { name: "Remarketing | Visitantes do site", share: 0.18, ctr: 2.0, conv: 0.055 },
  ];

  for (let i = DAYS - 1; i >= 0; i--) {
    const date = addDays(today, -i);
    const progress = (DAYS - i) / DAYS; // melhora ao longo do tempo
    const dow = new Date(date + "T12:00:00Z").getUTCDay();
    const weekend = dow === 0 || dow === 6 ? 0.78 : 1;
    const row: DailyRow = { date, spend: 0, impressions: 0, reach: 0, clicks: 0, leads: 0, conversions: 0, revenue: 0 };
    for (const c of camps) {
      const spend = (38 + progress * 34 + rand() * 14) * c.share * weekend;
      const impressions = Math.round(spend * (62 + rand() * 22));
      const clicks = Math.round(impressions * ((c.ctr + progress * 0.35 + (rand() - 0.5) * 0.4) / 100));
      const leads = Math.max(0, Math.round(clicks * (c.conv + progress * 0.02 + (rand() - 0.5) * 0.03)));
      campaigns.push({ date, name: c.name, spend, impressions, clicks, leads });
      row.spend += spend;
      row.impressions += impressions;
      row.clicks += clicks;
      row.leads += leads;
    }
    row.reach = Math.round(row.impressions * (0.62 + rand() * 0.08));
    row.conversions = rand() < row.leads * 0.16 - Math.floor(row.leads * 0.16) ? Math.ceil(row.leads * 0.16) : Math.floor(row.leads * 0.16);
    row.revenue = row.conversions * (220 + rand() * 160);
    daily.push(row);
  }

  const d = (n: number) => addDays(today, -n);
  return {
    demo: true,
    companyName: "Empresa Exemplo",
    userName: "Visitante",
    daily,
    campaigns,
    updatedAt: new Date().toISOString(),
    source: "meta",
    pendingInvoice: null,
    reports: [
      {
        id: "r1",
        date: d(0),
        title: "Novo criativo superou o anterior",
        workDone: "Publicamos o novo vídeo curto com depoimento e mantivemos o mesmo público e orçamento para comparar com o criativo anterior.",
        results: "Os cliques aumentaram 3 vezes em relação ao criativo passado, e o custo por lead caiu 22% no mesmo período.",
        nextSteps: "Vamos aumentar o orçamento dessa campanha em 15% e testar uma segunda versão do vídeo com outra chamada.",
      },
      {
        id: "r2",
        date: d(2),
        title: "Ajuste de público",
        workDone: "Removemos públicos que geravam cliques mas não geravam contatos e ativamos um público semelhante aos clientes atuais.",
        results: "A taxa de conversão de cliques em leads subiu de 9% para 12%.",
        nextSteps: "Acompanhar por mais 5 dias antes de novas mudanças.",
      },
      {
        id: "r3",
        date: d(6),
        title: "Relatório semanal",
        workDone: "Revisão completa das campanhas, orçamento e qualidade dos contatos recebidos pelo WhatsApp.",
        results: "Semana com o maior número de leads do mês. A campanha de formulário no Instagram foi a que mais trouxe contatos.",
        nextSteps: "Criar dois novos criativos para a campanha de remarketing.",
      },
      {
        id: "r4",
        date: d(13),
        title: "Landing page publicada",
        workDone: "A nova landing page entrou no ar e as campanhas passaram a direcionar para ela.",
        results: "Tempo de carregamento abaixo de 2 segundos no celular.",
        nextSteps: "Testar duas versões do título principal.",
      },
    ],
    sites: [
      { id: "s1", name: "Site institucional", url: "https://preview-estetica-beleza.vercel.app/", domain: "preview-estetica-beleza.vercel.app", platform: "Next.js", status: "ativo", notes: "Site principal da empresa (demonstração)." },
      { id: "s2", name: "Landing page de campanha", url: "https://preview-climatizacao.vercel.app/", domain: "preview-climatizacao.vercel.app", platform: "Next.js", status: "ativo", notes: "Página usada nos anúncios (demonstração)." },
      { id: "s3", name: "Nova página de serviços", url: null, domain: null, platform: null, status: "desenvolvimento", notes: "Em desenvolvimento pela equipe Zenfy." },
    ],
  };
}
