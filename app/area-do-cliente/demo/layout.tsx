import type { Metadata } from "next";
import { DemoProvider } from "@/components/portal/demo/DemoProvider";

export const metadata: Metadata = {
  title: "Demonstração da Área do cliente",
  description: "Veja como funciona o painel da Zenfy: dashboard de tráfego, relatórios, sites e IA. Dados fictícios.",
  robots: { index: false, follow: true },
};

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return <DemoProvider>{children}</DemoProvider>;
}
