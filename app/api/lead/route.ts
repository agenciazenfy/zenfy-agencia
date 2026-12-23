import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { plans } from "@/content/plans";

/**
 * Recebe as solicitações de "Agendar reunião estratégica" do site.
 *
 * Grava no CRM da Zenfy (Supabase), nas mesmas tabelas do painel admin:
 *   companies → leads (status "new", origem "Site Zenfy") → contact_requests → activities
 * O próprio banco avisa os administradores (trigger de notificação em `leads`).
 *
 * Opcional: também envia para um webhook (LEAD_WEBHOOK_URL) e/ou e-mail via Resend.
 * Sem nenhuma integração configurada, responde `not_configured` e o formulário
 * oferece o WhatsApp oficial — nada é simulado.
 */

export const runtime = "nodejs";

const LIMITS: Record<string, number> = {
  nome: 120,
  empresa: 120,
  whatsapp: 20,
  email: 160,
  segmento: 120,
  objetivo: 120,
  desafio: 1200,
  plano: 40,
  page: 200,
};

/** Serviços do site → categorias de serviço do CRM (lib/crm.ts → LEAD_SERVICES). */
const SERVICE_MAP: Record<string, string> = {
  "Gestão de tráfego pago": "Tráfego Pago",
  "Estratégia de marketing": "Consultoria Digital",
  "Funil de vendas": "Consultoria Digital",
  "Desenvolvimento de sites": "Site Institucional",
  "Landing pages": "Landing Page",
  "Desenvolvimento de sistemas": "Desenvolvimento Web",
  "Desenvolvimento de aplicativos": "Desenvolvimento Web",
  "Automação com inteligência artificial": "Automação",
  "CRM e inteligência comercial": "Automação",
  "Identidade visual para Instagram": "Criativos",
  "Produção audiovisual": "Criativos",
};

const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const list = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(ip, list);
  return list.length > 5;
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
/** Busca exata (sem diferenciar maiúsculas) — escapa os curingas do ILIKE. */
const likeExact = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

const supabaseReady = () => Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

type Lead = Record<keyof typeof LIMITS, string>;

async function saveToCrm(lead: Lead, servicos: string[], planName: string | undefined, payload: Record<string, unknown>) {
  const db = createServiceClient();

  // 1) Empresa: reaproveita se já existir com o mesmo nome; senão cria.
  // ("*" também é curinga na API do Supabase; nesse caso cria uma empresa nova.)
  const { data: existing } = lead.empresa.includes("*")
    ? { data: null }
    : await db.from("companies").select("id").ilike("name", likeExact(lead.empresa)).limit(1).maybeSingle();
  let companyId = existing?.id as string | undefined;
  if (!companyId) {
    const { data: company, error } = await db
      .from("companies")
      .insert({ name: lead.empresa, whatsapp: lead.whatsapp, email: lead.email, industry: lead.segmento })
      .select("id")
      .single();
    if (error) throw new Error(`companies: ${error.message}`);
    companyId = company.id as string;
  }

  // 2) Lead no funil do CRM.
  const crmServices = Array.from(new Set(servicos.map((s) => SERVICE_MAP[s]).filter(Boolean)));
  const notes = [
    "Solicitação de reunião estratégica pelo site.",
    `Segmento: ${lead.segmento}`,
    `Objetivo principal: ${lead.objetivo}`,
    lead.desafio ? `Maior desafio no digital: ${lead.desafio}` : "",
    servicos.length ? `Serviços de interesse: ${servicos.join(", ")}` : "",
    planName ? `Plano de interesse: ${planName}` : "",
    lead.page ? `Página: ${lead.page}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const { data: created, error: leadError } = await db
    .from("leads")
    .insert({
      company_id: companyId,
      contact_name: lead.nome,
      whatsapp: lead.whatsapp,
      email: lead.email,
      service: crmServices[0] ?? "Consultoria Digital",
      source: "Site Zenfy",
      status: "new",
      notes,
    })
    .select("id")
    .single();
  if (leadError) throw new Error(`leads: ${leadError.message}`);

  // 3) Registro completo da solicitação + histórico (não bloqueiam o sucesso).
  const [req, act] = await Promise.all([
    db.from("contact_requests").insert({ lead_id: created.id, payload }),
    db.from("activities").insert({ lead_id: created.id, action: "lead_criado", description: "Solicitação de reunião estratégica recebida pelo site." }),
  ]);
  if (req.error) console.error("contact_requests", req.error.message);
  if (act.error) console.error("activities", act.error.message);
}

export async function POST(req: Request) {
  // Proteção básica de origem
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
    } catch {
      return NextResponse.json({ ok: false, reason: "forbidden" }, { status: 403 });
    }
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) return NextResponse.json({ ok: false, reason: "rate_limited" }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 10_000) return NextResponse.json({ ok: false, reason: "too_large" }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, reason: "invalid" }, { status: 400 });
  }
  if (!body || typeof body !== "object") return NextResponse.json({ ok: false, reason: "invalid" }, { status: 400 });

  // Anti-spam: honeypot preenchido ou envio rápido demais → descarta silenciosamente
  if (str(body.website, 200) || Number(body.elapsedMs) < 2500) {
    return NextResponse.json({ ok: true });
  }

  const lead = Object.fromEntries(Object.entries(LIMITS).map(([k, max]) => [k, str(body[k], max)])) as Lead;
  const servicos = Array.isArray(body.servicos) ? body.servicos.filter((s): s is string => typeof s === "string").slice(0, 15).map((s) => s.slice(0, 80)) : [];
  const consentimento = body.consentimento === true;

  const digits = lead.whatsapp.replace(/\D/g, "");
  const valid =
    lead.nome.length >= 3 &&
    lead.empresa.length >= 2 &&
    digits.length >= 10 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email) &&
    lead.segmento.length >= 2 &&
    lead.objetivo.length > 0 &&
    consentimento;
  if (!valid) return NextResponse.json({ ok: false, reason: "invalid" }, { status: 422 });
  lead.whatsapp = digits;

  const planName = plans.find((p) => p.id === lead.plano)?.name;
  const payload = {
    type: "reuniao_estrategica",
    createdAt: new Date().toISOString(),
    ...lead,
    plano: planName ?? lead.plano,
    servicos,
    consentimento,
    source: "Site Zenfy",
  };

  const webhook = process.env.LEAD_WEBHOOK_URL;
  const resendKey = process.env.RESEND_API_KEY;
  const emailTo = process.env.LEAD_EMAIL_TO;
  const emailFrom = process.env.LEAD_EMAIL_FROM;
  const canEmail = Boolean(resendKey && emailTo && emailFrom);

  if (!supabaseReady() && !webhook && !canEmail) {
    return NextResponse.json({ ok: false, reason: "not_configured" }, { status: 503 });
  }

  const tasks: Promise<boolean>[] = [];

  if (supabaseReady()) {
    tasks.push(
      saveToCrm(lead, servicos, planName, payload)
        .then(() => true)
        .catch((e: unknown) => {
          console.error("lead → CRM", e instanceof Error ? e.message : e);
          return false;
        }),
    );
  }

  if (webhook) {
    tasks.push(
      fetch(webhook, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(process.env.LEAD_WEBHOOK_TOKEN ? { Authorization: `Bearer ${process.env.LEAD_WEBHOOK_TOKEN}` } : {}),
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(8000),
      })
        .then((r) => r.ok)
        .catch(() => false),
    );
  }

  if (canEmail) {
    const rows = [
      ["Nome", lead.nome],
      ["Empresa", lead.empresa],
      ["WhatsApp", lead.whatsapp],
      ["E-mail", lead.email],
      ["Segmento", lead.segmento],
      ["Objetivo principal", lead.objetivo],
      ["Maior desafio no digital", lead.desafio || "—"],
      ["Serviços de interesse", servicos.join(", ") || "—"],
      ["Plano de interesse (opcional)", planName || "—"],
      ["Página", lead.page || "—"],
    ];
    const html = `<h2 style="font-family:sans-serif">Nova solicitação de reunião estratégica</h2><table style="font-family:sans-serif;font-size:14px;border-collapse:collapse">${rows
      .map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;color:#64748b">${esc(k)}</td><td style="padding:6px 0;color:#10142f"><strong>${esc(v)}</strong></td></tr>`)
      .join("")}</table>`;
    tasks.push(
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: emailFrom,
          to: emailTo!.split(",").map((s) => s.trim()),
          reply_to: lead.email,
          subject: `Reunião estratégica — ${lead.empresa}`,
          html,
        }),
        signal: AbortSignal.timeout(8000),
      })
        .then((r) => r.ok)
        .catch(() => false),
    );
  }

  const results = await Promise.all(tasks);
  if (results.some(Boolean)) return NextResponse.json({ ok: true });
  return NextResponse.json({ ok: false, reason: "delivery_failed" }, { status: 502 });
}
