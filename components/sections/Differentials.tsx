import { differentials } from "@/content/differentials";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { Icon } from "@/components/ui/icons";

export function Differentials() {
  return (
    <section className="relative bg-white py-24 sm:py-32" aria-labelledby="diferenciais-title">
      <div className="container-x">
        <SectionHeading eyebrow="Diferenciais" title={differentials.title} subtitle={differentials.subtitle} highlight={["Zenfy"]} />
        <RevealGroup className="mt-14 grid gap-px overflow-hidden rounded-[1.6rem] bg-navy/[0.07] ring-1 ring-navy/[0.07] sm:grid-cols-2 lg:grid-cols-3" stagger={0.05}>
          {differentials.items.map((d) => (
            <RevealItem key={d.title} kind="fade">
              <SpotlightCard tilt={0} className="h-full bg-white p-7 sm:p-8">
                <div className="relative z-[1]">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-ice text-electric ring-1 ring-navy/[0.06] transition-all duration-500 group-hover:bg-[linear-gradient(135deg,#16c8f4,#1454ed_50%,#7028ee)] group-hover:text-white">
                    <Icon name={d.icon} className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-[18px] font-bold leading-snug text-navy">{d.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-slate">{d.text}</p>
                </div>
              </SpotlightCard>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
