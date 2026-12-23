import NotificationBell from "@/components/NotificationBell";
import { PortalShell, type NavLink } from "@/components/portal/PortalShell";
import { requireClientPortal } from "@/lib/client-portal";
import { supportHref } from "@/lib/portal/contact";

const links: NavLink[] = [
  { href: "/cliente/dashboard", label: "Dashboard", icon: "dashboard", hint: "Início" },
  { href: "/cliente/relatorios", label: "Relatórios", icon: "reports" },
  { href: "/cliente/ia", label: "Pergunte à IA", icon: "ai", hint: "IA" },
  { href: "/cliente/sites", label: "Meus sites", icon: "sites", hint: "Sites" },
];

const secondary: NavLink[] = [
  { href: "/cliente/resultados", label: "Campanhas e criativos", icon: "campaigns" },
  { href: "/cliente/projetos", label: "Projetos", icon: "projects" },
  { href: "/cliente/faturamento", label: "Faturamento", icon: "billing" },
  { href: "/cliente/inspiracoes", label: "Inspirações", icon: "ideas" },
  { href: "/cliente/perfil", label: "Minha conta", icon: "account" },
];

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const { profile, company } = await requireClientPortal();
  return (
    <PortalShell
      links={links}
      secondary={secondary}
      companyName={company?.name ?? "Sua empresa"}
      userName={profile.name}
      whatsappHref={supportHref(company?.name)}
      topRight={<NotificationBell />}
    >
      {children}
    </PortalShell>
  );
}
