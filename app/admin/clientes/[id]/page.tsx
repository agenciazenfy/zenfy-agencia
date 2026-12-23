import { notFound } from "next/navigation";
import AdminClientForms from "@/components/AdminClientForms";
import TrafficReportManager from "@/components/TrafficReportManager";
import DailyMetricsQuickUpdate from "@/components/DailyMetricsQuickUpdate";
import MetaIntegrationCard from "@/components/MetaIntegrationCard";
import { ReportsEditor, SitesEditor, ClientInfoEditor } from "@/components/admin/panel/Editors";
import { Dashboard } from "@/components/portal/Dashboard";
import { requireProfile } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { ADMIN_ROLES } from "@/lib/permissions";
import { brl, dateBr, statusLabel } from "@/lib/client-portal";
import { loadPortalDataFor } from "@/lib/portal/load";
import { ClientManagerFrame, CLIENT_TABS, PortalPreviewBox, type ClientTab } from "@/components/admin/panel/ClientManagerFrame";

/** Abas da gestão do cliente: tudo o que ele vê na Área do cliente é editado aqui. */
const TABS = CLIENT_TABS;
type Tab = ClientTab;

export default async function ClienteDetalhe({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{aba?:string}>}){
  const {supabase}=await requireProfile(ADMIN_ROLES);
  const {id}=await params;
  const {aba}=await searchParams;
  const tab:Tab=(TABS.some(t=>t.key===aba)?aba:"previa") as Tab;

  const {data:client}=await supabase
    .from("clients")
    .select("*,profiles(id,name,email,phone),companies(id,name,whatsapp,email,website,instagram,city,state,industry)")
    .eq("id",id)
    .maybeSingle();

  if(!client) notFound();

  const profile:any=Array.isArray((client as any).profiles)?(client as any).profiles[0]:(client as any).profiles;
  const company:any=Array.isArray((client as any).companies)?(client as any).companies[0]:(client as any).companies;
  const companyName=company?.name||profile?.name||"Cliente";
  const today=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  const base=`/admin/clientes/${id}`;

  let body:React.ReactNode=null;

  if(tab==="previa"){
    const data=await loadPortalDataFor(supabase,id,companyName,profile?.name||companyName);
    body=<PortalPreviewBox>
      <Dashboard data={data} base={base} paths={{reports:`${base}?aba=relatorios`,sites:`${base}?aba=sites`,ai:`${base}?aba=previa`}} />
    </PortalPreviewBox>;
  }

  if(tab==="numeros"){
    const [trafficRes,integrationRes]=await Promise.all([
      supabase.from("traffic_reports").select("*").eq("client_id",id).order("period_end",{ascending:false}).order("created_at",{ascending:false}).limit(120),
      supabase.from("analytics_integrations").select("external_account_id,account_name,status,last_synced_at,last_error").eq("client_id",id).eq("provider","meta_ads").maybeSingle(),
    ]);
    const traffic=trafficRes.data??[];
    const integration=(integrationRes as any).data??null;
    // Final do token próprio do cliente (o token em si nunca sai do servidor).
    const tokenHint=integration?(await createServiceClient().from("integration_secrets").select("token_hint").eq("client_id",id).eq("provider","meta_ads").maybeSingle()).data?.token_hint??null:null;
    const todayReport=traffic.find((r:any)=>r.period_start===today&&r.period_end===today)??null;
    body=<div className="space-y-6">
      <div className="rounded-2xl bg-blue-50 p-4 text-sm leading-relaxed text-blue-900">
        <b>Como os números chegam no Dashboard do cliente:</b> pela conexão automática com o Meta Ads (abaixo) e/ou pelos números que você lança aqui.
        Lançamentos manuais podem ser de um dia ou de um período, e podem ser editados ou excluídos a qualquer momento. Se houver número automático e manual da mesma plataforma no mesmo dia, vale o automático.
      </div>
      <MetaIntegrationCard clientId={id} integration={integration as any} tokenHint={tokenHint} hasGlobalToken={Boolean(process.env.META_ACCESS_TOKEN)} />
      <DailyMetricsQuickUpdate clientId={id} today={today} initial={todayReport as any} />
      <TrafficReportManager clientId={id} reports={traffic as any} />
    </div>;
  }

  if(tab==="relatorios"){
    const {data}=await supabase.from("client_daily_updates").select("id,update_date,title,work_done,results,next_steps").eq("client_id",id).order("update_date",{ascending:false}).limit(200);
    body=<ReportsEditor clientId={id} reports={(data??[]) as any} today={today}/>;
  }

  if(tab==="sites"){
    const {data}=await supabase.from("client_sites").select("id,name,url,domain,platform,status,notes").eq("client_id",id).order("created_at",{ascending:false});
    body=<SitesEditor clientId={id} sites={(data??[]) as any}/>;
  }

  if(tab==="projetos"){
    const [projectsRes,invoicesRes,requestsRes]=await Promise.all([
      supabase.from("projects").select("*").eq("client_id",id).order("created_at",{ascending:false}),
      supabase.from("invoices").select("*").eq("client_id",id).order("created_at",{ascending:false}).limit(20),
      profile?.id?supabase.from("service_requests").select("*").eq("client_id",profile.id).order("created_at",{ascending:false}).limit(10):Promise.resolve({data:[]}),
    ]);
    const projects=projectsRes.data??[];
    const invoices=invoicesRes.data??[];
    const requests=(requestsRes as any).data??[];
    body=<div className="space-y-6">
      <AdminClientForms clientId={id} companyId={(client as any).company_id} projects={projects.map((p:any)=>({id:p.id,name:p.name}))}/>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3 [&>*]:min-w-0">
        <List title="Projetos" empty="Nenhum projeto." items={projects.map((p:any)=>({title:p.name,meta:`${statusLabel(p.status)} · ${p.progress??0}% · prazo ${dateBr(p.deadline)}`}))}/>
        <List title="Faturamento" empty="Nenhuma cobrança." items={invoices.map((i:any)=>({title:i.description,meta:`${brl(i.amount)} · ${statusLabel(i.status)} · vence ${dateBr(i.due_date)}`}))}/>
        <List title="Suporte" empty="Nenhuma solicitação." items={requests.map((r:any)=>({title:r.subject,meta:`${r.kind} · ${statusLabel(r.status)} · ${r.priority}`}))}/>
      </div>
    </div>;
  }

  if(tab==="dados"){
    body=<ClientInfoEditor info={{
      clientId:id,
      companyId:company?.id??(client as any).company_id??null,
      profileId:profile?.id??(client as any).profile_id??null,
      companyName:company?.name??"",
      whatsapp:company?.whatsapp??"",
      email:company?.email??"",
      website:company?.website??"",
      instagram:company?.instagram??"",
      city:company?.city??"",
      state:company?.state??"",
      industry:company?.industry??"",
      status:(client as any).status??"ativo",
      plan:(client as any).plan??"",
      contactName:profile?.name??"",
      contactEmail:profile?.email??"",
      contactPhone:profile?.phone??"",
    }}/>;
  }

  return <ClientManagerFrame
    tab={tab}
    hrefFor={(t)=>`${base}?aba=${t}`}
    companyName={companyName}
    contactName={profile?.name}
    contactEmail={profile?.email}
    status={(client as any).status}
    plan={(client as any).plan}
    whatsapp={company?.whatsapp}
  >{body}</ClientManagerFrame>;
}

function List({title,items,empty}:{title:string;items:{title:string;meta:string}[];empty:string}) {
  return <section className="surface p-6"><h2 className="text-xl font-black text-[#09113f]">{title}</h2>{items.length?<div className="mt-4 divide-y divide-zinc-100">{items.map((item,index)=><div key={index} className="py-3 first:pt-0 last:pb-0"><p className="font-bold text-[#09113f]">{item.title}</p><p className="mt-1 text-sm text-zinc-500">{item.meta}</p></div>)}</div>:<p className="mt-4 text-sm text-zinc-500">{empty}</p>}</section>;
}
