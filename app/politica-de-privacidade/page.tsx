import { PageHero } from "@/components/layout/PageHero";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/site-seo";

export const metadata = pageMetadata({
  title: "Política de privacidade",
  description: "Saiba como a Zenfy Soluções Digitais coleta, utiliza e protege os dados pessoais informados no site, em conformidade com a LGPD.",
  path: "/politica-de-privacidade",
});

const updated = "dezembro de 2026";

export default function PrivacidadePage() {
  const { email } = siteConfig.contact;
  const contactLine = email ? (
    <>
      pelo e-mail{" "}
      <a href={`mailto:${email}`} className="font-semibold text-electric">
        {email}
      </a>
    </>
  ) : (
    <>pelos canais oficiais de atendimento informados neste site</>
  );

  return (
    <>
      <PageHero eyebrow="Privacidade" title="Política de privacidade" breadcrumb={[{ label: "Política de privacidade" }]} description={`Última atualização: ${updated}.`} />
      <section className="bg-white py-20 sm:py-24">
        <div className="container-x">
          <article className="mx-auto max-w-3xl space-y-10 text-[16px] leading-relaxed text-slate [&_h2]:mb-3 [&_h2]:text-[22px] [&_h2]:font-bold [&_h2]:text-navy [&_li]:ml-5 [&_li]:list-disc [&_ul]:mt-3 [&_ul]:space-y-1.5">
            <p>
              A {siteConfig.name} respeita a sua privacidade e trata os dados pessoais em conformidade com a Lei Geral de Proteção de Dados
              Pessoais (Lei nº 13.709/2018 — LGPD). Esta política explica quais dados coletamos neste site, para quais finalidades e quais são os
              seus direitos.
            </p>
            <section>
              <h2>1. Dados que coletamos</h2>
              <p>Ao preencher o formulário de solicitação de reunião estratégica, você pode nos informar:</p>
              <ul>
                <li>nome completo, nome da empresa, WhatsApp e e-mail;</li>
                <li>segmento da empresa, principal objetivo, maior desafio no digital e serviços de interesse.</li>
              </ul>
              <p className="mt-3">
                Também podemos coletar dados de navegação (como páginas visitadas e interações) por meio de cookies de medição, somente após o
                seu consentimento.
              </p>
            </section>
            <section>
              <h2>2. Finalidades do uso</h2>
              <ul>
                <li>entrar em contato para agendar e realizar a reunião estratégica solicitada;</li>
                <li>compreender as necessidades da sua empresa e elaborar uma proposta personalizada;</li>
                <li>melhorar a experiência de navegação e a comunicação do site, quando houver consentimento para cookies de medição.</li>
              </ul>
            </section>
            <section>
              <h2>3. Base legal</h2>
              <p>
                Tratamos os dados com base no seu consentimento e na execução de procedimentos preliminares relacionados a um possível contrato,
                a seu pedido, conforme o artigo 7º da LGPD.
              </p>
            </section>
            <section>
              <h2>4. Compartilhamento</h2>
              <p>
                Não vendemos dados pessoais. Os dados podem ser processados por fornecedores que nos apoiam na operação do site e no atendimento
                (como hospedagem, envio de e-mails, CRM e ferramentas de medição), sempre de forma limitada às finalidades desta política.
              </p>
            </section>
            <section>
              <h2>5. Cookies</h2>
              <p>
                Cookies de medição e publicidade (como Google Analytics, Google Tag Manager, Google Ads e Meta Pixel) só são carregados se você
                aceitar no aviso de cookies. Você pode alterar sua escolha a qualquer momento limpando os dados de navegação do seu navegador
                para este site.
              </p>
            </section>
            <section>
              <h2>6. Armazenamento e segurança</h2>
              <p>
                Adotamos medidas técnicas e organizacionais adequadas para proteger os dados contra acessos não autorizados. Os dados são
                mantidos pelo tempo necessário para cumprir as finalidades descritas ou obrigações legais.
              </p>
            </section>
            <section>
              <h2>7. Seus direitos</h2>
              <p>Você pode, a qualquer momento, solicitar:</p>
              <ul>
                <li>confirmação da existência de tratamento e acesso aos dados;</li>
                <li>correção de dados incompletos, inexatos ou desatualizados;</li>
                <li>anonimização, bloqueio ou eliminação de dados desnecessários;</li>
                <li>revogação do consentimento e eliminação dos dados tratados com base nele.</li>
              </ul>
            </section>
            <section>
              <h2>8. Contato</h2>
              <p>
                Para exercer seus direitos ou tirar dúvidas sobre esta política, entre em contato com a {siteConfig.name} {contactLine}.
              </p>
            </section>
            <p className="text-[14px]">{siteConfig.name} · {siteConfig.location.full}</p>
          </article>
        </div>
      </section>
    </>
  );
}
