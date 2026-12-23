import { bestDay, brl, campaignTotals, change, compact, int, inRange, longDate, pct, periodRange, PERIODS, todayISO, totals, type PeriodKey } from "./metrics";
import type { PortalData } from "./types";

/**
 * "Pergunte para a IA" — assistente do painel.
 * Responde perguntas sobre o negócio do cliente usando os números do próprio painel
 * (campanhas, leads, investimento, relatórios e sites). Roda no navegador, sem custo de API
 * e sem enviar dados para terceiros. Perguntas fora do tema são redirecionadas com educação.
 */

export type AiAnswer = {
  text: string;
  suggestions?: string[];
  action?: { label: string; href: string; external?: boolean };
};

export const SUGGESTED_QUESTIONS = [
  "Como estão meus resultados?",
  "Quanto investi nos últimos 30 dias?",
  "Quantos leads eu recebi esta semana?",
  "Qual é o meu custo por lead?",
  "Qual campanha está trazendo mais resultado?",
  "Qual foi o meu melhor dia?",
  "O que a Zenfy fez recentemente?",
  "Como posso receber mais leads?",
  "O que significa CTR?",
  "Quais são os meus sites?",
];

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s%]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const has = (q: string, ...words: string[]) => words.some((w) => q.includes(w));

function periodFrom(q: string): PeriodKey | null {
  if (has(q, "hoje")) return "hoje";
  if (has(q, "ontem")) return "ontem";
  if (has(q, "semana", "7 dias", "sete dias")) return "7d";
  if (has(q, "90 dias", "trimestre", "3 meses", "tres meses")) return "90d";
  if (has(q, "mes", "30 dias", "trinta dias")) return "30d";
  if (has(q, "total", "tudo", "maximo", "desde o inicio", "todo o periodo", "sempre")) return "max";
  return null;
}

const WHEN: Record<PeriodKey, string> = { hoje: "hoje", ontem: "ontem", "7d": "nos últimos 7 dias", "30d": "nos últimos 30 dias", "90d": "nos últimos 90 dias", max: "desde o início" };
const VS: Record<PeriodKey, string> = { hoje: "que ontem", ontem: "que anteontem", "7d": "que nos 7 dias anteriores", "30d": "que nos 30 dias anteriores", "90d": "que nos 90 dias anteriores", max: "" };
const label = (p: PeriodKey) => PERIODS.find((x) => x.key === p)!.label.toLowerCase();
let vsText = "que o período anterior";
const trendWord = (c: number | null, goodWhenUp = true) => {
  if (c === null || !vsText) return "";
  const up = c > 0;
  const abs = Math.abs(c);
  if (abs < 3) return ` (estável ${vsText.replace(/^que/, "em relação ao que").replace("em relação ao que ontem", "em relação a ontem")})`.replace("em relação ao que nos", "em relação aos").replace("em relação ao que anteontem", "em relação a anteontem");
  const good = up === goodWhenUp;
  return ` (${up ? "▲" : "▼"} ${pct(abs, 0)} ${up ? "a mais" : "a menos"} ${vsText}${good ? " ✅" : ""})`;
};

const GLOSSARY: { keys: string[]; title: string; text: string }[] = [
  { keys: ["ctr", "taxa de clique"], title: "CTR (taxa de cliques)", text: "É a porcentagem de pessoas que **clicaram** no anúncio depois de vê-lo. Exemplo: 1.000 visualizações e 20 cliques = CTR de 2%. Quanto maior, mais o anúncio chama atenção." },
  { keys: ["cpl", "custo por lead"], title: "CPL (custo por lead)", text: "É quanto custa, em média, cada **contato** (lead) que chega. É o investimento dividido pelo número de leads. Quanto menor, melhor." },
  { keys: ["cpc", "custo por clique"], title: "CPC (custo por clique)", text: "É quanto custa, em média, cada **clique** no anúncio. É o investimento dividido pelo número de cliques." },
  { keys: ["cpm"], title: "CPM", text: "É o custo para o anúncio aparecer **mil vezes**. Ajuda a entender se está caro ou barato alcançar o seu público." },
  { keys: ["roas", "retorno sobre"], title: "ROAS (retorno sobre o investimento em anúncios)", text: "Mostra quanto voltou em vendas para cada real investido. ROAS 3 = cada R$ 1 investido trouxe R$ 3 em vendas atribuídas." },
  { keys: ["alcance"], title: "Alcance", text: "É o número de **pessoas diferentes** que viram o seu anúncio pelo menos uma vez." },
  { keys: ["impress", "visualiza"], title: "Visualizações (impressões)", text: "É o número de **vezes** que o anúncio apareceu na tela das pessoas. A mesma pessoa pode ver mais de uma vez." },
  { keys: ["lead"], title: "Lead", text: "É um **contato interessado**: alguém que preencheu um formulário, mandou mensagem ou pediu informações pela campanha." },
  { keys: ["conversao", "converte"], title: "Taxa de conversão", text: "É a porcentagem de cliques que viraram **leads**. Mostra se a página ou a conversa está convencendo quem chega." },
  { keys: ["funil"], title: "Funil", text: "É o caminho do cliente: **vê o anúncio → clica → vira lead → compra**. No painel, o funil mostra quantas pessoas passam de uma etapa para a outra." },
];

export function answer(question: string, data: PortalData, today = todayISO()): AiAnswer {
  const q = norm(question);
  const daily = data.daily;
  const hasData = daily.some((r) => r.spend || r.leads || r.impressions);
  const wa = { label: "Falar com a equipe no WhatsApp", href: "whatsapp", external: true };

  if (!q) return { text: "Escreva sua pergunta ou escolha uma das sugestões abaixo.", suggestions: SUGGESTED_QUESTIONS.slice(0, 4) };

  // Saudação
  if (/^(oi|ola|bom dia|boa tarde|boa noite|eai|e ai|hey|opa)\b/.test(q) && q.split(" ").length <= 4) {
    return {
      text: `Olá! 👋 Eu sou a assistente da Zenfy. Posso explicar os resultados da **${data.companyName}**: investimento, leads, campanhas, relatórios da equipe e o que cada métrica significa.\n\nO que você quer saber?`,
      suggestions: SUGGESTED_QUESTIONS.slice(0, 4),
    };
  }

  // Falar com pessoas
  if (has(q, "atendente", "humano", "pessoa real", "falar com", "whatsapp", "suporte", "ajuda da equipe", "reclama")) {
    return { text: "Claro! A equipe Zenfy atende pelo WhatsApp. Toque no botão abaixo e já abrimos a conversa com o nome da sua empresa.", action: wa };
  }

  // Glossário
  if (has(q, "o que e", "o que sao", "o que significa", "significado", "explica", "como funciona o", "como funciona a", "o que quer dizer")) {
    const term = GLOSSARY.find((g) => g.keys.some((k) => q.includes(k)));
    if (term) return { text: `**${term.title}**\n\n${term.text}`, suggestions: ["Qual é o meu custo por lead?", "Como estão meus resultados?", "O que significa ROAS?"] };
  }

  // Sites
  if (has(q, "site", "pagina", "landing")) {
    if (!data.sites.length) return { text: "Ainda não há sites cadastrados no seu painel. Quando a Zenfy publicar um site ou landing page para você, ele aparece na aba **Sites**.", action: wa };
    const list = data.sites.map((s) => `• **${s.name}** — ${s.status === "ativo" ? (s.domain || s.url || "no ar") : s.status === "desenvolvimento" ? "em desenvolvimento" : s.status}`).join("\n");
    return { text: `Você tem **${data.sites.length}** ${data.sites.length === 1 ? "site" : "sites"} com a Zenfy:\n\n${list}\n\nPara abrir, use a aba **Sites** no menu.` };
  }

  // Relatórios da equipe
  if (has(q, "relatorio", "zenfy fez", "o que foi feito", "fizeram", "trabalho", "novidade", "atualizacao", "proximos passos", "proximo passo")) {
    const r = data.reports[0];
    if (!r) return { text: "A equipe ainda não publicou relatórios no seu painel. Assim que publicar, eles aparecem aqui e na aba **Relatórios**." };
    return {
      text: `O relatório mais recente é de **${longDate(r.date)}**: _${r.title}_.\n\n**O que foi feito:** ${r.workDone}${r.results ? `\n\n**Resultado:** ${r.results}` : ""}${r.nextSteps ? `\n\n**Próximos passos:** ${r.nextSteps}` : ""}`,
      suggestions: ["Como estão meus resultados?", "Qual campanha está trazendo mais resultado?"],
    };
  }

  const metricQuestion = has(q, "invest", "gast", "orcamento", "verba", "lead", "contato", "mensage", "custo", "cpl", "caro", "clique", "ctr", "visualiza", "impress", "alcance", "viram", "pessoas", "melhor dia", "campanha", "anuncio", "resultado", "desempenho", "como esta", "como estao", "como foi", "resumo", "retorno", "roas", "venda", "faturamento", "dica", "melhorar", "aumentar", "mais leads", "mais clientes", "vender mais", "como posso", "o que fazer", "semana", "hoje", "ontem", "mes");

  if (metricQuestion && !hasData) {
    return {
      text: "Os números das suas campanhas ainda não chegaram ao painel. Assim que a primeira campanha for conectada (ou a equipe lançar os resultados), eu consigo responder com os seus dados reais.",
      action: wa,
    };
  }

  const period = periodFrom(q) ?? (has(q, "melhor dia", "campanha") ? "30d" : "30d");
  const { current, previous } = periodRange(period, daily, today);
  const cur = totals(daily.filter((r) => inRange(r.date, current)), current.days);
  const prev = previous ? totals(daily.filter((r) => inRange(r.date, previous)), previous.days) : null;
  const when = WHEN[period];
  vsText = VS[period];

  // Dicas
  if (has(q, "dica", "melhorar", "aumentar", "mais leads", "mais clientes", "vender mais", "como posso", "o que fazer", "o que eu faco")) {
    const tips: string[] = [];
    if (cur.ctr && cur.ctr < 1) tips.push(`Seu CTR está em **${pct(cur.ctr)}**, abaixo de 1%: criativos novos (vídeos curtos, depoimentos, oferta clara nos primeiros segundos) costumam aumentar os cliques.`);
    else if (cur.ctr) tips.push(`Seu CTR de **${pct(cur.ctr)}** mostra que os anúncios chamam atenção. Manter criativos novos a cada 2–3 semanas evita o desgaste.`);
    if (cur.convRate && cur.convRate < 8) tips.push(`Só **${pct(cur.convRate)}** dos cliques viram leads. Vale revisar a página ou a primeira mensagem do atendimento: menos campos no formulário e resposta rápida no WhatsApp ajudam muito.`);
    else if (cur.convRate) tips.push(`**${pct(cur.convRate)}** dos cliques viram leads, uma boa taxa. Responder os contatos nos primeiros 5 minutos aumenta as chances de venda.`);
    const c = change(cur.cpl, prev?.cpl);
    if (c !== null && c > 10) tips.push(`O custo por lead subiu ${pct(c, 0)}. A equipe pode testar novos públicos ou redistribuir o orçamento para a campanha mais eficiente.`);
    const top = campaignTotals(data.campaigns, current)[0];
    if (top && top.leads) tips.push(`A campanha **${top.name}** é a que mais traz leads (${int(top.leads)}). Ela é uma boa candidata a receber mais orçamento.`);
    tips.push("Converse com a equipe Zenfy sobre esses pontos: cada ajuste é feito de acordo com o momento da sua empresa.");
    return { text: `Com base nos seus números ${when}:\n\n${tips.map((t) => "• " + t).join("\n")}`, action: wa };
  }

  // Melhor dia
  if (has(q, "melhor dia", "dia que mais", "dia com mais")) {
    const rows = daily.filter((r) => inRange(r.date, current));
    const b = bestDay(rows, "leads");
    if (!b || !b.leads) return { text: `Ainda não houve leads ${when}.` };
    return { text: `Seu melhor dia ${when} foi **${longDate(b.date)}**, com **${int(b.leads)} leads** e ${brl(b.spend)} investidos (custo por lead de ${brl(b.spend / b.leads)}).` };
  }

  // Campanhas
  // Visualizações / alcance (antes de campanhas: "quantas pessoas viram meus anúncios")
  if (has(q, "visualiza", "impress", "alcance", "viram", "pessoas", "vist")) {
    return { text: `Seus anúncios foram vistos **${int(cur.impressions)} vezes** ${when}${trendWord(change(cur.impressions, prev?.impressions), true)}${cur.reach ? `, alcançando cerca de **${int(cur.reach)} pessoas** diferentes` : ""}.` };
  }

  if (has(q, "campanha", "criativo") || (has(q, "anuncio") && has(q, "melhor", "qual", "mais"))) {
    const list = campaignTotals(data.campaigns, current).slice(0, 3);
    if (!list.length) return { text: "O detalhamento por campanha aparece quando a conta de anúncios está conectada ao painel. Por enquanto, a equipe acompanha as campanhas e publica os destaques na aba **Relatórios**.", action: wa };
    return {
      text: `Campanhas com mais resultado ${when}:\n\n${list.map((c, i) => `${i + 1}. **${c.name}** — ${int(c.leads)} leads · ${brl(c.spend)} investidos · custo por lead ${c.leads ? brl(c.cpl) : "—"}`).join("\n")}`,
    };
  }

  // Investimento
  if (has(q, "invest", "gast", "orcamento", "verba")) {
    return { text: `Você investiu **${brl(cur.spend)}** em anúncios ${when}${trendWord(change(cur.spend, prev?.spend), true).replace(" ✅", "")}.\n\nEsse investimento gerou **${int(cur.leads)} leads**, com custo médio de **${cur.leads ? brl(cur.cpl) : "—"}** por lead.` };
  }

  // Custo por lead
  if (has(q, "custo", "cpl", "caro", "barato")) {
    if (!cur.leads) return { text: `Ainda não houve leads ${when}, então não dá para calcular o custo por lead.` };
    return { text: `Seu custo por lead ${when} é de **${brl(cur.cpl)}**${trendWord(change(cur.cpl, prev?.cpl), false)}.\n\nOu seja: a cada ${brl(cur.cpl)} investidos, chega um novo contato interessado.` };
  }

  // Leads
  if (has(q, "lead", "contato", "mensage", "clientes novos", "novos clientes")) {
    return { text: `Você recebeu **${int(cur.leads)} leads** ${when}${trendWord(change(cur.leads, prev?.leads), true)}.${cur.days > 1 ? `\n\nIsso equivale a uma média de **${(cur.leads / Math.max(1, cur.days)).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} por dia**.` : ""}` };
  }

  // Cliques / CTR
  if (has(q, "clique", "ctr")) {
    return { text: `Seus anúncios receberam **${int(cur.clicks)} cliques** ${when}${trendWord(change(cur.clicks, prev?.clicks), true)}, com CTR de **${pct(cur.ctr)}** e custo médio de ${brl(cur.cpc)} por clique.` };
  }


  // Retorno
  if (has(q, "retorno", "roas", "venda", "faturamento", "vale a pena", "lucro")) {
    if (!cur.revenue) return { text: `O faturamento das vendas ainda não está ligado ao painel, então mostramos o resultado em leads: **${int(cur.leads)} leads** com custo de **${cur.leads ? brl(cur.cpl) : "—"}** cada ${when}. A equipe pode ajudar a medir as vendas geradas.`, action: wa };
    return { text: `Para cada R$ 1 investido, voltaram **${cur.roas.toLocaleString("pt-BR", { maximumFractionDigits: 2 })} reais** em vendas atribuídas ${when}. Foram ${brl(cur.revenue)} em vendas para ${brl(cur.spend)} investidos.` };
  }

  // Resumo geral
  if (has(q, "resultado", "desempenho", "como esta", "como estao", "como foi", "resumo", "geral", "andamento", "semana", "hoje", "ontem", "mes")) {
    const c = change(cur.leads, prev?.leads);
    const verdict =
      c === null ? "" : c > 5 ? "\n\nSeus leads estão **crescendo**. Ótimo sinal! 🚀" : c < -5 ? "\n\nOs leads caíram em relação ao período anterior. A equipe já acompanha isso; se quiser entender os motivos, fale com a gente." : "\n\nOs resultados estão **estáveis** em relação ao período anterior.";
    return {
      text: `Resumo ${when}:\n\n• **${brl(cur.spend)}** investidos\n• **${compact(cur.impressions)}** visualizações\n• **${int(cur.clicks)}** cliques (CTR ${pct(cur.ctr)})\n• **${int(cur.leads)}** leads${trendWord(c, true)}\n• Custo por lead: **${cur.leads ? brl(cur.cpl) : "—"}**${verdict}`,
      suggestions: ["Qual campanha está trazendo mais resultado?", "Como posso receber mais leads?", "O que a Zenfy fez recentemente?"],
    };
  }

  // Termo do glossário sem "o que é"
  const term = GLOSSARY.find((g) => g.keys.some((k) => q.split(" ").includes(k)));
  if (term) return { text: `**${term.title}**\n\n${term.text}` };

  // Fora do tema
  return {
    text: "Eu respondo perguntas sobre os **resultados e o marketing da sua empresa**: investimento, leads, campanhas, relatórios da equipe, sites e o significado das métricas.\n\nTente uma destas:",
    suggestions: SUGGESTED_QUESTIONS.slice(0, 5),
  };
}
