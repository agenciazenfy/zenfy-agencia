import { MapPin, Mail, CalendarCheck, MessagesSquare, FileText } from "lucide-react";
import { LeadForm } from "@/components/forms/LeadForm";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { WhatsappIcon } from "@/components/ui/SocialIcon";
import { TrackedLink } from "@/components/ui/TrackedLink";
import { siteConfig, whatsappLink, formatWhatsapp } from "@/config/site";
import { services } from "@/content/services";

/** Só os nomes vão para o navegador (o conteúdo completo das soluções fica no servidor). */
const serviceOptions = services.map(({ slug, title, shortTitle }) => ({ slug, title, shortTitle }));

const steps = [
  { icon: MessagesSquare, title: "Você conta sobre o seu negócio", text: "Preencha o formulário com algumas informações básicas." },
  { icon: CalendarCheck, title: "Combinamos a reunião", text: "Nossa equipe entra em contato para agendar o melhor horário." },
  { icon: FileText, title: "Proposta personalizada", text: "Após o diagnóstico, apresentamos o caminho mais adequado." },
];

export function ContactSection({ heading = true }: { heading?: boolean }) {
  const wa = whatsappLink("Olá! Vim pelo site da Zenfy e gostaria de agendar uma reunião estratégica.");
  const { email } = siteConfig.contact;
  return (
    <section id="agendar" className="relative overflow-hidden bg-ice py-24 sm:py-32" aria-labelledby="agendar-title">
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-electric/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-violet/10 blur-3xl" />
      <div className="container-x relative grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          {!heading && <SectionHeading eyebrow="Como funciona" title="Três passos até a sua reunião estratégica." highlight={["reunião", "estratégica"]} />}
          {heading && (
            <SectionHeading
              eyebrow="Reunião estratégica"
              title="Vamos montar a estratégia certa para a sua empresa?"
              highlight={["estratégia", "certa"]}
              subtitle="Conte um pouco sobre o seu negócio. Na reunião, analisamos o seu cenário e apresentamos um plano feito para a sua realidade, sem compromisso."
            />
          )}
          <Reveal kind="up" delay={0.15}>
            <ol className="mt-10 space-y-5">
              {steps.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-electric shadow-sm ring-1 ring-navy/[0.06]">
                    <s.icon className="h-5 w-5" />
                    <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-navy font-display text-[10px] font-bold text-white">{i + 1}</span>
                  </span>
                  <div>
                    <p className="font-display text-[16px] font-bold text-navy">{s.title}</p>
                    <p className="mt-0.5 text-[14.5px] text-slate">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
          <Reveal kind="up" delay={0.25}>
            <ul className="mt-10 space-y-3 border-t border-navy/[0.07] pt-8 text-[15px] text-navy/75">
              <li className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-electric" /> {siteConfig.location.full}
              </li>
              {wa && (
                <li>
                  <TrackedLink href={wa} external event="whatsapp_click" label="contact_section" className="flex items-center gap-3 hover:text-navy">
                    <WhatsappIcon className="h-4 w-4 text-[#1fb256]" /> {formatWhatsapp(siteConfig.contact.whatsapp)}
                  </TrackedLink>
                </li>
              )}
              {email && (
                <li>
                  <a href={`mailto:${email}`} className="flex items-center gap-3 hover:text-navy">
                    <Mail className="h-4 w-4 text-electric" /> {email}
                  </a>
                </li>
              )}
            </ul>
          </Reveal>
        </div>
        <Reveal kind="scale" duration={0.9} amount={0.1}>
          <LeadForm services={serviceOptions} />
        </Reveal>
      </div>
    </section>
  );
}
