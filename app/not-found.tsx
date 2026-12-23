import { PageHero } from "@/components/layout/PageHero";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <PageHero eyebrow="Erro 404" title="Esta página não foi encontrada." description="O endereço pode ter mudado. Que tal voltar ao início ou conversar com a nossa equipe?">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button href="/" size="lg">
          Voltar ao início
        </Button>
        <Button href="/contato" size="lg" variant="ghost-light" arrow={false}>
          Agendar reunião
        </Button>
      </div>
    </PageHero>
  );
}
