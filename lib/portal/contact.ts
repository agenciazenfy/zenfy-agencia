import { BUSINESS_CONTACT, whatsappHref } from "@/lib/contact";

/** Link do WhatsApp do suporte, já com o nome da empresa na mensagem. */
export const supportHref = (companyName?: string | null) =>
  whatsappHref(
    companyName
      ? `Olá, equipe Zenfy! Sou da ${companyName} e estou na Área do cliente. Preciso de ajuda.`
      : "Olá, equipe Zenfy! Estou na Área do cliente e preciso de ajuda.",
    BUSINESS_CONTACT,
  );
