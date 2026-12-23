import Sidebar from "@/components/Sidebar";
import WhatsAppSupport from "@/components/WhatsAppSupport";
import { getCurrentAccount } from "@/lib/account";
import InternalTopbar from "@/components/InternalTopbar";
import { requireProfile } from "@/lib/auth";
import { ADMIN_ROLES } from "@/lib/permissions";

/** Menu do admin, em grupos ("#" = título do grupo). */
const items: [string, string][] = [
  ["#principal", "Principal"],
  ["/admin/visao-geral", "Visão geral"],
  ["/admin/leads", "Leads do site"],
  ["/admin/clientes", "Clientes e painéis"],
  ["/admin/usuarios", "Contas da Área do cliente"],
  ["/admin/trafego", "Campanhas (todos)"],
  ["#operacao", "Operação"],
  ["/admin/projetos", "Projetos"],
  ["/admin/propostas", "Propostas"],
  ["/admin/tarefas", "Tarefas e suporte"],
  ["/admin/faturamento", "Faturamento"],
  ["/admin/mensagens", "Mensagens"],
  ["/admin/arquivos", "Arquivos"],
  ["#site", "Site e vendas"],
  ["/admin/portfolio", "Portfólio e depoimentos"],
  ["/admin/empresas", "Empresas"],
  ["/admin/prospeccao", "Prospecção"],
  ["/admin/modelos", "Modelos"],
  ["#sistema", "Sistema"],
  ["/admin/dashboard", "Indicadores"],
  ["/admin/configuracoes", "Configurações"],
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireProfile(ADMIN_ROLES);
  const account = await getCurrentAccount();

  return (
    <div className="min-h-screen bg-[#eef3fb] md:flex">
      <Sidebar items={items} title="Zenfy Admin" subtitle="Companhia A & P" userName={profile.name} />
      <div className="min-w-0 flex-1">
        <InternalTopbar mode="admin" name={profile.name} email={profile.email} />
        <main className="min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
      <WhatsAppSupport account={account} />
    </div>
  );
}
