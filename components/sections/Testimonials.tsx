import { Quote, Star } from "lucide-react";
import type { Testimonial } from "@/types/portfolio";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";

/**
 * Depoimentos reais cadastrados no painel admin (tabela `testimonials`, somente publicados).
 * Sem depoimentos publicados, a seção não aparece.
 */
export function Testimonials({ testimonials }: { testimonials: Testimonial[] }) {
  if (!testimonials.length) return null;

  return (
    <section className="relative overflow-hidden bg-ice py-24 sm:py-32">
      <div className="grid-overlay-light absolute inset-0" aria-hidden="true" />
      <div className="container-x relative">
        <SectionHeading eyebrow="Depoimentos" title="O que clientes reais dizem sobre o trabalho." highlight={["clientes", "reais"]} />
        <RevealGroup className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3" stagger={0.07}>
          {testimonials.map((t) => (
            <RevealItem key={t.id} className="h-full">
              <figure className="relative flex h-full flex-col rounded-[1.5rem] bg-white p-7 ring-1 ring-navy/[0.06]">
                <Quote className="h-7 w-7 text-electric/25" aria-hidden="true" />
                {t.rating ? (
                  <div className="mt-3 flex gap-0.5" aria-label={`${t.rating} de 5 estrelas`}>
                    {Array.from({ length: Math.min(5, t.rating) }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-gold text-gold" aria-hidden="true" />
                    ))}
                  </div>
                ) : null}
                <blockquote className="mt-4 flex-1 text-[16px] leading-relaxed text-navy/80">“{t.quote}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-navy/[0.06] pt-5">
                  {t.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={t.avatar_url} alt="" loading="lazy" className="h-10 w-10 rounded-full object-cover" />
                  ) : (
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-electric to-violet font-display text-[14px] font-bold text-white">
                      {t.name.trim().charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span>
                    <span className="block font-display font-bold text-navy">{t.name}</span>
                    <span className="block text-[13px] text-slate">{[t.role, t.company].filter(Boolean).join(" · ")}</span>
                  </span>
                </figcaption>
              </figure>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
