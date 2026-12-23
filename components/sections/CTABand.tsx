import { Aurora } from "@/components/effects/Aurora";
import { WordsReveal, Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { siteConfig } from "@/config/site";

export function CTABand({
  title = "Vamos construir a próxima etapa do crescimento da sua empresa?",
  text = "Conte-nos um pouco sobre o seu negócio. Vamos entender seus desafios e identificar como nossas soluções podem contribuir para seus objetivos.",
}: {
  title?: string;
  text?: string;
}) {
  return (
    <section className="relative bg-ice py-20 sm:py-24">
      <div className="container-x">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-ink px-7 py-16 text-center text-white sm:px-16 sm:py-20">
          <Aurora />
          <div className="grid-overlay absolute inset-0" aria-hidden="true" />
          <div className="relative mx-auto max-w-3xl">
            <WordsReveal text={title} highlight={["crescimento"]} className="text-[clamp(28px,4vw,46px)] font-bold leading-[1.1]" />
            <Reveal kind="blur" delay={0.2}>
              <p className="mx-auto mt-6 max-w-2xl text-[17px] leading-relaxed text-white/65">{text}</p>
            </Reveal>
            <Reveal kind="up" delay={0.35} className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button href="/contato" size="lg" magnetic event="meeting_request_click" eventLabel="cta_band">
                Agendar reunião estratégica
              </Button>
            </Reveal>
            <Reveal kind="fade" delay={0.5}>
              <p className="mt-8 text-[13px] text-white/40">{siteConfig.location.label} · Atendimento estratégico e personalizado</p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
