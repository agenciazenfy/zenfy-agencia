/** Dados do painel do cliente (compartilhados entre servidor e navegador — só valores simples). */

/** Métricas de um dia (somando todas as plataformas). Datas no formato AAAA-MM-DD. */
export type DailyRow = {
  date: string;
  spend: number;
  impressions: number;
  reach: number;
  clicks: number;
  leads: number;
  conversions: number;
  revenue: number;
};

/** Métricas de uma campanha em um dia (vem da integração com o Meta Ads). */
export type CampaignRow = {
  date: string;
  name: string;
  spend: number;
  impressions: number;
  clicks: number;
  leads: number;
};

/** Relatório escrito pela equipe Zenfy (tabela client_daily_updates). */
export type PortalReport = {
  id: string;
  date: string;
  title: string;
  workDone: string;
  results: string | null;
  nextSteps: string | null;
};

/** Site criado pela Zenfy para o cliente (tabela client_sites). */
export type PortalSite = {
  id: string;
  name: string;
  url: string | null;
  domain: string | null;
  platform: string | null;
  status: string;
  notes: string | null;
};

export type PortalData = {
  companyName: string;
  userName: string;
  daily: DailyRow[];
  campaigns: CampaignRow[];
  reports: PortalReport[];
  sites: PortalSite[];
  /** Data/hora da última atualização dos números (ISO), se conhecida. */
  updatedAt: string | null;
  /** "meta" = Meta Ads conectado · "manual" = números lançados pela equipe · "none" = ainda sem dados. */
  source: "meta" | "manual" | "mixed" | "none";
  pendingInvoice: { description: string; amount: number; dueDate: string | null; url: string | null } | null;
  /** Demonstração com dados fictícios (página pública). */
  demo?: boolean;
};
