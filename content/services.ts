export type IconKey =
  | "traffic"
  | "strategy"
  | "funnel"
  | "website"
  | "landing"
  | "system"
  | "app"
  | "ai"
  | "crm"
  | "instagram"
  | "video";

export type Service = {
  slug: string;
  title: string;
  shortTitle: string;
  icon: IconKey;
  summary: string;
  headline: string;
  intro: string;
  howItHelps: { title: string; text: string }[];
  scope: string[];
  forWho: string[];
  related: string[];
  seoDescription: string;
};

export const services: Service[] = [
  {
    slug: "gestao-de-trafego-pago",
    title: "Gestão de tráfego pago",
    shortTitle: "Tráfego pago",
    icon: "traffic",
    summary:
      "Planejamento, criação, gerenciamento e otimização de campanhas publicitárias digitais para alcançar potenciais clientes, gerar oportunidades comerciais e ampliar a presença da empresa.",
    headline: "Campanhas planejadas para alcançar quem realmente pode comprar de você.",
    intro:
      "O tráfego pago é uma das formas mais rápidas de colocar sua empresa diante de potenciais clientes. Na Zenfy, cada campanha nasce do entendimento do seu negócio, do seu público e dos seus objetivos comerciais — não de fórmulas prontas.",
    howItHelps: [
      {
        title: "Alcance direcionado",
        text: "Segmentações construídas a partir do perfil real dos seus clientes e da região onde sua empresa atua.",
      },
      {
        title: "Oportunidades comerciais",
        text: "Campanhas conectadas ao funil de vendas, pensadas para gerar contatos que sua equipe consiga atender.",
      },
      {
        title: "Decisões orientadas por dados",
        text: "Acompanhamento contínuo de indicadores para ajustar investimento, públicos, criativos e mensagens.",
      },
    ],
    scope: [
      "Planejamento de campanhas por objetivo",
      "Definição de públicos e segmentações",
      "Estruturação de anúncios e mensagens",
      "Configuração de mensuração e eventos de conversão",
      "Gerenciamento e otimização contínua",
      "Análise de indicadores e relatórios estratégicos",
    ],
    forWho: [
      "Empresas que querem gerar novas oportunidades pela internet",
      "Negócios que já anunciam, mas não sabem o que realmente funciona",
      "Empresas que desejam ampliar sua presença em Cascavel, na região ou no Brasil",
    ],
    related: ["estrategia-de-marketing", "funil-de-vendas", "landing-pages"],
    seoDescription:
      "Gestão de tráfego pago em Cascavel (PR): planejamento, criação e otimização de campanhas digitais conectadas aos objetivos comerciais da sua empresa.",
  },
  {
    slug: "estrategia-de-marketing",
    title: "Estratégia de marketing",
    shortTitle: "Estratégia de marketing",
    icon: "strategy",
    summary:
      "Desenvolvimento de um planejamento personalizado com base nos objetivos, público-alvo, segmento, posicionamento e oportunidades do negócio.",
    headline: "Um plano de marketing construído a partir da realidade da sua empresa.",
    intro:
      "Antes de qualquer ação, é preciso clareza: para quem a empresa fala, como deseja ser percebida e quais oportunidades fazem sentido agora. A estratégia de marketing organiza essas respostas em um plano prático e personalizado.",
    howItHelps: [
      {
        title: "Clareza de posicionamento",
        text: "Definição de como sua empresa deve se apresentar e se diferenciar no mercado.",
      },
      {
        title: "Prioridades bem definidas",
        text: "Escolha das ações e canais mais adequados para o seu momento, evitando esforços dispersos.",
      },
      {
        title: "Integração entre ações",
        text: "Marketing, tecnologia e processo comercial trabalhando na mesma direção.",
      },
    ],
    scope: [
      "Análise do negócio, do segmento e da concorrência",
      "Definição de público-alvo e personas",
      "Posicionamento e proposta de valor",
      "Escolha de canais e ações prioritárias",
      "Planejamento de conteúdo e campanhas",
      "Definição de indicadores de acompanhamento",
    ],
    forWho: [
      "Empresas que fazem ações isoladas e querem uma direção clara",
      "Negócios em fase de reposicionamento ou expansão",
      "Empresários que desejam entender onde investir primeiro",
    ],
    related: ["gestao-de-trafego-pago", "funil-de-vendas", "identidade-visual-para-instagram"],
    seoDescription:
      "Estratégia de marketing personalizada para empresas de Cascavel e região: posicionamento, público-alvo, canais e planejamento alinhados aos seus objetivos.",
  },
  {
    slug: "funil-de-vendas",
    title: "Funil de vendas",
    shortTitle: "Funil de vendas",
    icon: "funnel",
    summary:
      "Estruturação da jornada comercial do cliente, desde o primeiro contato com a empresa até o fechamento da venda e o relacionamento posterior.",
    headline: "Uma jornada comercial organizada, do primeiro contato ao pós-venda.",
    intro:
      "Gerar contatos é apenas o começo. O funil de vendas organiza cada etapa da jornada do cliente para que nenhuma oportunidade se perca e para que sua equipe saiba exatamente o que fazer em cada momento.",
    howItHelps: [
      {
        title: "Visão de cada etapa",
        text: "Mapeamento claro de como o cliente conhece, considera e decide comprar da sua empresa.",
      },
      {
        title: "Menos oportunidades perdidas",
        text: "Processos de acompanhamento e follow-up definidos para cada fase da negociação.",
      },
      {
        title: "Relacionamento contínuo",
        text: "Estratégias para manter o vínculo com quem já é cliente e estimular novas compras.",
      },
    ],
    scope: [
      "Mapeamento da jornada atual do cliente",
      "Definição das etapas do funil",
      "Estratégias de captação, nutrição e conversão",
      "Roteiros e processos de atendimento",
      "Integração com CRM e automações",
      "Acompanhamento de indicadores por etapa",
    ],
    forWho: [
      "Empresas que recebem contatos, mas têm dificuldade em convertê-los",
      "Equipes comerciais sem processo definido",
      "Negócios que desejam previsibilidade comercial",
    ],
    related: ["crm-e-inteligencia-comercial", "automacao-com-inteligencia-artificial", "landing-pages"],
    seoDescription:
      "Estruturação de funil de vendas para empresas: jornada comercial organizada, processos de atendimento, CRM e automações integradas.",
  },
  {
    slug: "desenvolvimento-de-sites",
    title: "Desenvolvimento de sites",
    shortTitle: "Sites",
    icon: "website",
    summary:
      "Criação de sites profissionais, modernos, responsivos e estratégicos, voltados ao fortalecimento da marca e à geração de novas oportunidades.",
    headline: "Sites que apresentam sua empresa com a credibilidade que ela merece.",
    intro:
      "O site é, muitas vezes, o primeiro contato de um cliente com a sua empresa. Desenvolvemos sites rápidos, responsivos e estratégicos, pensados para comunicar valor e transformar visitas em oportunidades.",
    howItHelps: [
      {
        title: "Credibilidade imediata",
        text: "Design profissional e conteúdo estratégico que transmitem confiança desde o primeiro acesso.",
      },
      {
        title: "Experiência em qualquer tela",
        text: "Navegação fluida em computadores, tablets e smartphones.",
      },
      {
        title: "Preparado para crescer",
        text: "Estrutura com SEO técnico, mensuração e integrações com suas ferramentas comerciais.",
      },
    ],
    scope: [
      "Arquitetura de informação e jornada do usuário",
      "Design de interface exclusivo",
      "Desenvolvimento responsivo e de alta performance",
      "SEO técnico e SEO local",
      "Integração com WhatsApp, formulários e CRM",
      "Configuração de mensuração e eventos de conversão",
    ],
    forWho: [
      "Empresas sem site ou com um site desatualizado",
      "Negócios que precisam transmitir mais credibilidade",
      "Empresas que desejam gerar oportunidades pelo próprio site",
    ],
    related: ["landing-pages", "gestao-de-trafego-pago", "desenvolvimento-de-sistemas"],
    seoDescription:
      "Desenvolvimento de sites profissionais em Cascavel (PR): sites modernos, responsivos, rápidos e estratégicos para fortalecer sua marca e gerar oportunidades.",
  },
  {
    slug: "landing-pages",
    title: "Landing pages",
    shortTitle: "Landing pages",
    icon: "landing",
    summary:
      "Desenvolvimento de páginas focadas em conversão, captação de contatos, divulgação de serviços e campanhas comerciais.",
    headline: "Páginas com um único objetivo: transformar interesse em contato.",
    intro:
      "Uma landing page bem construída concentra a atenção do visitante em uma oferta, um serviço ou uma campanha específica. Criamos páginas objetivas, persuasivas e conectadas às suas campanhas e ao seu processo comercial.",
    howItHelps: [
      {
        title: "Foco em conversão",
        text: "Estrutura, copy e chamadas pensadas para conduzir o visitante a uma ação clara.",
      },
      {
        title: "Campanhas mais eficientes",
        text: "Páginas alinhadas aos anúncios, com mensagens consistentes do clique ao contato.",
      },
      {
        title: "Testes e evolução",
        text: "Mensuração de cada etapa para identificar melhorias ao longo do tempo.",
      },
    ],
    scope: [
      "Planejamento da oferta e da mensagem",
      "Copywriting orientado à conversão",
      "Design e desenvolvimento responsivo",
      "Formulários e integração com WhatsApp ou CRM",
      "Mensuração de eventos e conversões",
      "Ajustes a partir dos indicadores",
    ],
    forWho: [
      "Empresas que investem ou pretendem investir em anúncios",
      "Lançamentos de produtos, serviços ou campanhas sazonais",
      "Negócios que precisam captar contatos qualificados",
    ],
    related: ["gestao-de-trafego-pago", "desenvolvimento-de-sites", "funil-de-vendas"],
    seoDescription:
      "Criação de landing pages focadas em conversão para campanhas, serviços e captação de contatos, integradas a WhatsApp, CRM e mensuração.",
  },
  {
    slug: "desenvolvimento-de-sistemas",
    title: "Desenvolvimento de sistemas",
    shortTitle: "Sistemas",
    icon: "system",
    summary:
      "Criação de sistemas personalizados de acordo com as necessidades operacionais e comerciais de cada empresa.",
    headline: "Sistemas sob medida para a forma como a sua empresa trabalha.",
    intro:
      "Planilhas, controles manuais e ferramentas desconectadas costumam limitar o crescimento. Desenvolvemos sistemas personalizados que organizam processos, centralizam informações e acompanham a evolução da sua operação.",
    howItHelps: [
      {
        title: "Processos organizados",
        text: "Fluxos de trabalho digitais construídos a partir da rotina real da sua equipe.",
      },
      {
        title: "Informação centralizada",
        text: "Dados importantes reunidos em um único ambiente, com acesso controlado.",
      },
      {
        title: "Escalabilidade",
        text: "Arquitetura preparada para evoluir junto com as necessidades da empresa.",
      },
    ],
    scope: [
      "Levantamento de requisitos e processos",
      "Prototipação das telas e fluxos",
      "Desenvolvimento web sob medida",
      "Painéis de gestão e indicadores",
      "Integrações com outras ferramentas",
      "Evolução e manutenção contínua",
    ],
    forWho: [
      "Empresas que dependem de planilhas e controles manuais",
      "Operações com processos específicos que ferramentas prontas não atendem",
      "Negócios que desejam ganhar eficiência e controle",
    ],
    related: ["desenvolvimento-de-aplicativos", "automacao-com-inteligencia-artificial", "crm-e-inteligencia-comercial"],
    seoDescription:
      "Desenvolvimento de sistemas personalizados para empresas em Cascavel e região: soluções sob medida para processos operacionais e comerciais.",
  },
  {
    slug: "desenvolvimento-de-aplicativos",
    title: "Desenvolvimento de aplicativos",
    shortTitle: "Aplicativos",
    icon: "app",
    summary:
      "Construção de aplicativos que solucionem necessidades específicas, melhorem processos e proporcionem novas experiências digitais.",
    headline: "Aplicativos que resolvem necessidades reais do seu negócio.",
    intro:
      "Um aplicativo pode aproximar sua empresa dos clientes, simplificar o trabalho da equipe ou abrir novas possibilidades de negócio. Construímos aplicativos a partir de um objetivo claro e de uma experiência pensada para quem vai utilizá-los.",
    howItHelps: [
      {
        title: "Experiência no bolso do cliente",
        text: "Novas formas de relacionamento, atendimento e fidelização.",
      },
      {
        title: "Equipes mais produtivas",
        text: "Aplicativos internos que agilizam tarefas em campo ou no dia a dia.",
      },
      {
        title: "Produto digital",
        text: "Estruturação de novas soluções digitais para a sua empresa.",
      },
    ],
    scope: [
      "Definição de objetivos e funcionalidades",
      "Design de experiência (UX) e interface (UI)",
      "Desenvolvimento para Android e iOS",
      "Integração com sistemas e APIs",
      "Publicação nas lojas de aplicativos",
      "Evolução e suporte",
    ],
    forWho: [
      "Empresas que desejam uma nova experiência digital para seus clientes",
      "Operações com equipes externas ou em campo",
      "Negócios que querem transformar um processo em produto digital",
    ],
    related: ["desenvolvimento-de-sistemas", "automacao-com-inteligencia-artificial", "desenvolvimento-de-sites"],
    seoDescription:
      "Desenvolvimento de aplicativos para empresas: soluções mobile personalizadas para clientes e equipes, integradas aos seus sistemas.",
  },
  {
    slug: "automacao-com-inteligencia-artificial",
    title: "Automação com inteligência artificial",
    shortTitle: "Automação com IA",
    icon: "ai",
    summary:
      "Implementação de soluções inteligentes para automatizar tarefas, atendimentos, fluxos comerciais, processos internos e relacionamento com clientes.",
    headline: "Inteligência artificial aplicada à rotina da sua empresa.",
    intro:
      "A inteligência artificial deixou de ser tendência e passou a ser ferramenta de trabalho. Identificamos onde ela faz sentido no seu negócio e implementamos automações que economizam tempo, padronizam processos e melhoram o atendimento.",
    howItHelps: [
      {
        title: "Atendimento mais ágil",
        text: "Assistentes e fluxos que respondem, qualificam e direcionam contatos com rapidez.",
      },
      {
        title: "Menos tarefas repetitivas",
        text: "Automação de rotinas operacionais para liberar a equipe para o que exige estratégia.",
      },
      {
        title: "Processos conectados",
        text: "Integração entre canais de atendimento, CRM, planilhas e sistemas.",
      },
    ],
    scope: [
      "Diagnóstico de processos automatizáveis",
      "Assistentes de atendimento com IA",
      "Automação de fluxos comerciais e de follow-up",
      "Integrações entre ferramentas",
      "Automação de rotinas internas",
      "Monitoramento e aprimoramento contínuo",
    ],
    forWho: [
      "Empresas com alto volume de atendimentos",
      "Equipes sobrecarregadas com tarefas repetitivas",
      "Negócios que querem responder clientes com mais agilidade",
    ],
    related: ["crm-e-inteligencia-comercial", "funil-de-vendas", "desenvolvimento-de-sistemas"],
    seoDescription:
      "Automação com inteligência artificial para empresas em Cascavel (PR): atendimento, fluxos comerciais e processos internos mais eficientes.",
  },
  {
    slug: "crm-e-inteligencia-comercial",
    title: "CRM e inteligência comercial",
    shortTitle: "CRM",
    icon: "crm",
    summary:
      "Estruturação de ferramentas para organizar contatos, acompanhar oportunidades, controlar negociações e melhorar a gestão comercial.",
    headline: "Gestão comercial organizada, com visão clara de cada oportunidade.",
    intro:
      "Sem organização, oportunidades se perdem em conversas, cadernos e planilhas. Estruturamos o CRM e os processos de inteligência comercial para que sua empresa acompanhe cada negociação e tome decisões com base em informação.",
    howItHelps: [
      {
        title: "Nenhum contato esquecido",
        text: "Todos os contatos e oportunidades registrados e acompanhados em um só lugar.",
      },
      {
        title: "Pipeline visível",
        text: "Visão clara das negociações em andamento e das próximas ações de cada uma.",
      },
      {
        title: "Gestão com indicadores",
        text: "Relatórios que mostram onde o processo comercial pode melhorar.",
      },
    ],
    scope: [
      "Escolha ou adequação da ferramenta de CRM",
      "Estruturação do pipeline de vendas",
      "Importação e organização da base de contatos",
      "Integração com site, WhatsApp e campanhas",
      "Automações de follow-up",
      "Treinamento da equipe e acompanhamento",
    ],
    forWho: [
      "Empresas que controlam vendas em planilhas ou anotações",
      "Equipes comerciais que precisam de processo e acompanhamento",
      "Gestores que querem visibilidade sobre as negociações",
    ],
    related: ["funil-de-vendas", "automacao-com-inteligencia-artificial", "gestao-de-trafego-pago"],
    seoDescription:
      "Implementação de CRM e inteligência comercial: organização de contatos, pipeline de vendas, automações de follow-up e gestão com indicadores.",
  },
  {
    slug: "identidade-visual-para-instagram",
    title: "Identidade visual para Instagram",
    shortTitle: "Identidade visual",
    icon: "instagram",
    summary:
      "Desenvolvimento de uma presença digital profissional, consistente e alinhada ao posicionamento da marca.",
    headline: "Uma presença no Instagram que comunica o valor da sua marca.",
    intro:
      "O Instagram é uma vitrine importante para muitas empresas. Desenvolvemos uma identidade visual consistente para o perfil, alinhada ao posicionamento da marca e pensada para transmitir profissionalismo a cada publicação.",
    howItHelps: [
      {
        title: "Consistência visual",
        text: "Padrões de cores, tipografia e composição que tornam a marca reconhecível.",
      },
      {
        title: "Percepção profissional",
        text: "Um perfil que transmite credibilidade a quem conhece a empresa pela primeira vez.",
      },
      {
        title: "Comunicação estratégica",
        text: "Visual alinhado às mensagens e aos objetivos de marketing da empresa.",
      },
    ],
    scope: [
      "Análise do perfil e do posicionamento",
      "Direção visual e padrões de composição",
      "Modelos para publicações e stories",
      "Organização de destaques e bio",
      "Orientações de uso da identidade",
      "Alinhamento com a estratégia de conteúdo",
    ],
    forWho: [
      "Empresas com perfis sem padrão visual",
      "Marcas que desejam transmitir mais profissionalismo",
      "Negócios que usam o Instagram como canal de vendas",
    ],
    related: ["estrategia-de-marketing", "producao-audiovisual", "gestao-de-trafego-pago"],
    seoDescription:
      "Identidade visual para Instagram: presença digital profissional, consistente e alinhada ao posicionamento da sua marca.",
  },
  {
    slug: "producao-audiovisual",
    title: "Produção audiovisual",
    shortTitle: "Produção audiovisual",
    icon: "video",
    summary:
      "Produção de vídeos e conteúdos estratégicos com filmmaker, conforme a necessidade e o planejamento de cada empresa.",
    headline: "Vídeos estratégicos que mostram a sua empresa como ela realmente é.",
    intro:
      "Vídeos aproximam pessoas de marcas. Planejamos e produzimos conteúdos audiovisuais com filmmaker, sempre conectados à estratégia de marketing e aos objetivos de cada empresa.",
    howItHelps: [
      {
        title: "Conexão com o público",
        text: "Conteúdos que apresentam pessoas, processos e diferenciais de forma autêntica.",
      },
      {
        title: "Material para campanhas",
        text: "Vídeos pensados para anúncios, redes sociais e site.",
      },
      {
        title: "Planejamento estratégico",
        text: "Roteiros e produções definidos conforme a necessidade e o momento da empresa.",
      },
    ],
    scope: [
      "Planejamento e roteiro",
      "Captação com filmmaker",
      "Edição e finalização",
      "Formatos para redes sociais, anúncios e site",
      "Alinhamento com a identidade visual",
      "Produções conforme o planejamento",
    ],
    forWho: [
      "Empresas que desejam humanizar sua comunicação",
      "Negócios que precisam de material para campanhas",
      "Marcas que querem apresentar estrutura, equipe e processos",
    ],
    related: ["identidade-visual-para-instagram", "gestao-de-trafego-pago", "estrategia-de-marketing"],
    seoDescription:
      "Produção audiovisual estratégica com filmmaker em Cascavel (PR): vídeos para redes sociais, anúncios e site, conectados à sua estratégia.",
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
