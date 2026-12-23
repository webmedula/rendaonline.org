// Conteúdo para as redes sociais: uma lista única de tudo que pode virar post
// (artigos, calculadoras, páginas e reviews de plataformas), com legenda pronta
// e imagens geradas no build em /social/<id>/<formato>.jpg.
//
// - /social/fila.json  → lida pelo robô de postagem (scripts/social/publicar.mjs)
// - /pinterest.xml     → feed que o Pinterest lê sozinho (publicação automática por RSS)
// - BlogPost/ToolLayout usam /social/<id>/og.jpg como imagem de compartilhamento
import { getCollection } from 'astro:content';
import carrosseis from '../data/carrosseis.json';
import { CATEGORIES, DEV_TOOLS, SITE_URL, TOOLS, type CategorySlug } from '../consts';

export type SocialTipo = 'artigo' | 'ferramenta' | 'pagina' | 'plataforma';

export interface Slide {
  titulo: string;
  texto?: string;
  itens?: string[];
}

export interface SocialItem {
  id: string;
  tipo: SocialTipo;
  path: string;
  /** Selo no topo da imagem. */
  selo: string;
  /** Título grande da imagem. */
  titulo: string;
  /** Texto menor da imagem. */
  subtitulo: string;
  /** Texto do botão da imagem e da chamada na legenda. */
  cta: string;
  /** Primeira linha da legenda (a que aparece antes do "ver mais"). */
  gancho: string;
  /** Corpo da legenda. */
  texto: string;
  hashtags: string[];
  /** Data de publicação (ISO). Artigos novos passam na frente da fila. */
  data: string;
  /** Ordem na fila de conteúdo antigo: menor sai antes. */
  prioridade: number;
  /** Pode voltar a ser postado depois de um tempo. */
  repetir: boolean;
  /** Só artigos: categoria e tags, usadas para escolher a pasta do Pinterest. */
  categoria?: string;
  tags?: string[];
  /** Páginas do meio do carrossel do Instagram (a capa e o fim são montados sozinhos). */
  slides?: Slide[];
  /** false = só gera a imagem de compartilhamento (og), fora da fila do robô e do Pinterest. */
  fila?: boolean;
}

export const FORMATOS = {
  instagram: { width: 1080, height: 1350 },
  pinterest: { width: 1000, height: 1500 },
  og: { width: 1200, height: 630 },
} as const;
export type Formato = keyof typeof FORMATOS;

// Páginas do carrossel de cada artigo, escritas à mão: { "<id do artigo>": [{ titulo, texto | itens }] }.
// Artigo sem entrada aqui não vira carrossel (só Reel). Mínimo de 3 páginas, máximo de 8.
const CARROSSEIS = carrosseis as Record<string, Slide[]>;

const BASE_TAGS = ['#rendaonline'];
const TAGS_CATEGORIA: Record<CategorySlug, string[]> = {
  'ia-conteudo': ['#inteligenciaartificial', '#ia', '#chatgpt', '#criacaodeconteudo', '#marketingdigital'],
  automacao: ['#automacao', '#inteligenciaartificial', '#n8n', '#produtividade', '#ia'],
  ferramentas: ['#ferramentasdeia', '#inteligenciaartificial', '#ia', '#produtividade', '#tecnologia'],
  'criar-site': ['#blog', '#adsense', '#criarsite', '#marketingdigital', '#rendaextra'],
  'ia-empresas': ['#empreendedorismo', '#pequenasempresas', '#automacao', '#whatsappbusiness', '#vendas'],
  dinheiro: ['#financaspessoais', '#clt', '#direitostrabalhistas', '#dinheiro', '#educacaofinanceira'],
};
const TAGS_TRABALHO = ['#trabalhoonline', '#rendaextra', '#trabalhoremoto', '#ganhardinheiro', '#homeoffice', '#freelancer'];
const TAGS_FINANCAS = ['#financaspessoais', '#clt', '#direitostrabalhistas', '#dinheiro', '#educacaofinanceira'];

/** Separa "Título: complemento" em título curto + subtítulo para a imagem. */
function dividirTitulo(title: string): [string, string] {
  const m = title.match(/^(.{12,70}?)[:?]\s+(.+)$/);
  if (m) {
    const q = title.charAt(m[1].length) === '?' ? '?' : '';
    return [m[1] + q, capitalizar(m[2])];
  }
  const p = title.match(/^(.{12,80}?)\s+\((.+)\)$/);
  if (p) return [p[1], capitalizar(p[2])];
  return [title, ''];
}

function capitalizar(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// Textos das calculadoras (ganchos escritos à mão, com o que a pessoa procura).
const FERRAMENTAS: Record<string, { gancho: string; texto: string; titulo: string; prioridade: number }> = {
  'calculadora-decimo-terceiro': {
    titulo: 'Quanto vai cair do seu 13º?',
    gancho: '💰 A 1ª parcela do 13º sai até 30/11. Já sabe quanto vai receber?',
    texto: 'Calcule em 10 segundos o valor da 1ª e da 2ª parcela, com INSS e Imposto de Renda descontados e o 13º proporcional aos meses trabalhados. Grátis e sem cadastro.',
    prioridade: 1,
  },
  'calculadora-salario-liquido': {
    titulo: 'Quanto sobra do seu salário?',
    gancho: 'Seu salário bruto não é o que cai na conta. Veja quanto sobra de verdade 👇',
    texto: 'A calculadora desconta INSS e Imposto de Renda com as regras de 2026, já com a isenção para quem ganha até R$ 5 mil. Grátis e sem cadastro.',
    prioridade: 3,
  },
  'calculadora-juros-divida': {
    titulo: 'Quanto você paga de juros na sua dívida?',
    gancho: 'Você sabe quanto do seu empréstimo é só juros? Faça a conta em 1 minuto 👇',
    texto: 'Coloque o valor, a parcela e o prazo: a calculadora mostra a taxa real, quanto ainda falta de juros, a comparação com a média do Banco Central e quanto você economiza levando a dívida para outro banco.',
    prioridade: 2,
  },
  'simulador-financiamento-imobiliario': {
    titulo: 'Dá para pagar menos no financiamento da casa?',
    gancho: 'Tem financiamento imobiliário? Veja quanto o seu FGTS corta de juros 👇',
    texto: 'Simule a amortização com o FGTS, compare reduzir o prazo ou a parcela, SAC x Price e veja se a portabilidade para outro banco compensa. Grátis, sem cadastro e sem promessa milagrosa.',
    prioridade: 2,
  },
  'calculadora-rescisao': {
    titulo: 'Quanto você recebe na rescisão?',
    gancho: 'Saiu ou vai sair do emprego? Confira se a rescisão está certa antes de assinar.',
    texto: 'Saldo de salário, aviso prévio, 13º, férias e multa do FGTS para demissão sem justa causa, pedido de demissão ou acordo. Calcule grátis.',
    prioridade: 4,
  },
  'calculadora-das-mei': {
    titulo: 'Quanto é o DAS do MEI em 2026?',
    gancho: 'MEI: o DAS vence todo dia 20. Você sabe o valor certo da sua atividade?',
    texto: 'Veja o valor do DAS por atividade, quanto você paga no ano e se o seu faturamento ainda cabe no limite do MEI.',
    prioridade: 5,
  },
  'calculadora-ferias': {
    titulo: 'Quanto você recebe nas férias?',
    gancho: 'Vai tirar férias? Descubra quanto entra na conta antes de sair.',
    texto: 'Férias com 1/3, venda de 10 dias (abono pecuniário) e adiantamento do 13º, com INSS e IR descontados. Calcule grátis.',
    prioridade: 6,
  },
  'quanto-cobrar-por-hora-freelancer': {
    titulo: 'Quanto cobrar por hora como freelancer?',
    gancho: 'Freelancer: se você cobra pouco, trabalha muito e ganha mal. Faça a conta certa.',
    texto: 'A calculadora considera impostos, custos, férias e as horas que não dá para cobrar, e mostra o seu valor-hora mínimo.',
    prioridade: 7,
  },
  'escala-de-trabalho': {
    titulo: 'Sua escala cabe na regra nova?',
    gancho: 'Acabou a escala 6x1: agora são 42 horas e 2 folgas por semana. Sua escala já está certa?',
    texto: 'Monte a escala do mês (5x2, 6x1, 12x36 ou rodízio) e veja folgas, horas por semana e o que passa do limite. Tem também o quadro da equipe para quem organiza a escala da empresa. Grátis e sem cadastro.',
    prioridade: 0.6,
  },
  'calculadora-hora-extra': {
    titulo: 'Quanto vale sua hora extra agora?',
    gancho: 'Com a jornada de 42 horas, sua hora extra ficou mais cara. Veja o valor novo 👇',
    texto: 'O divisor passou de 220 para 210 e o salário não pode diminuir. Calcule a hora extra com 50% e 100% e o reflexo no descanso semanal. Grátis.',
    prioridade: 1.5,
  },
  'calculadora-seguro-desemprego': {
    titulo: 'Quanto você recebe de seguro-desemprego?',
    gancho: 'Foi demitido? Veja o valor da parcela do seguro-desemprego e quantas você recebe.',
    texto: 'Informe os três últimos salários e o tempo de carteira. A calculadora usa a tabela oficial e mostra o valor e o número de parcelas. Grátis e sem cadastro.',
    prioridade: 4.5,
  },
  'calculadora-dias-uteis': {
    titulo: 'Quantos dias úteis até a data?',
    gancho: 'Prazo em dias úteis? Conte em segundos, já descontando os feriados.',
    texto: 'Escolha as duas datas e veja dias úteis, corridos, sábados e domingos, com feriados nacionais e do seu estado. Grátis.',
    prioridade: 9.5,
  },
  'calculadora-juros-compostos': {
    titulo: 'Quanto seu dinheiro rende com juros compostos?',
    gancho: 'Quanto R$ 200 por mês viram em 10 anos? A resposta surpreende.',
    texto: 'Simule aportes mensais, taxa e prazo e veja o crescimento ano a ano em um gráfico. Grátis e sem cadastro.',
    prioridade: 8,
  },
};

// Páginas fixas que valem divulgar de tempos em tempos.
const PAGINAS: Omit<SocialItem, 'tipo' | 'repetir'>[] = [
  {
    id: 'quiz-renda-extra',
    path: '/quiz-renda-extra/',
    selo: 'Quiz grátis',
    titulo: 'Qual renda extra online combina com você?',
    subtitulo: '7 perguntas rápidas e um plano para os seus primeiros 7 dias.',
    cta: 'Faça o quiz',
    gancho: '🧩 Qual renda extra online combina com você? Faça o teste em 1 minuto.',
    texto: 'Responda 7 perguntas sobre o seu tempo, o que você sabe fazer e a sua urgência e descubra o caminho certo para começar, com um plano para os primeiros 7 dias. Depois, marque um amigo para ele fazer também.',
    hashtags: ['#rendaextra', '#trabalhoonline', '#ganhardinheiro', '#quiz', '#rendaextraonline'],
    data: '2026-11-15',
    prioridade: 0.5,
  },
  {
    id: '50-prompts-ia',
    path: '/50-prompts-ia/',
    selo: 'PDF grátis',
    titulo: '50 prompts para ganhar dinheiro com IA',
    subtitulo: 'Copie, cole no ChatGPT, Claude ou Gemini e use hoje.',
    cta: 'Baixe grátis',
    gancho: '🎁 Material grátis: 50 prompts prontos para ganhar dinheiro com IA.',
    texto: 'Prompts para criar conteúdo, vender serviços como freelancer, montar ofertas e atender clientes. É só copiar, colar e adaptar. O PDF é gratuito.',
    hashtags: ['#prompts', '#chatgpt', '#inteligenciaartificial', '#rendaextra', '#ganhardinheiro'],
    data: '2026-11-14',
    prioridade: 2,
  },
  {
    id: 'diagnostico-automacao',
    path: '/diagnostico-automacao/',
    selo: 'Teste grátis para empresas',
    titulo: 'Quanto sua empresa perde sem automação?',
    subtitulo: '10 perguntas, 2 minutos e um plano do que automatizar primeiro.',
    cta: 'Faça o diagnóstico',
    gancho: 'Quanto tempo sua equipe gasta respondendo a mesma pergunta no WhatsApp?',
    texto: 'Responda 10 perguntas em 2 minutos e veja quanto tempo e dinheiro sua empresa perde com tarefas manuais e atendimento lento, e o que automatizar primeiro. Gratuito.',
    hashtags: ['#empreendedorismo', '#automacao', '#pequenasempresas', '#produtividade', '#gestao'],
    data: '2026-11-14',
    prioridade: 9,
  },
  {
    id: 'trabalho-online',
    path: '/trabalho-online/',
    selo: 'Trabalho online',
    titulo: '12 sites para trabalhar online e ganhar em dólar',
    subtitulo: 'Testamos quanto pagam, se aceitam brasileiros e como receber.',
    cta: 'Veja a lista',
    gancho: 'Quer ganhar em dólar de casa? Estas plataformas pagam de verdade.',
    texto: 'Treinar IA, testar sites, freelas e pesquisas: avaliamos 12 plataformas com quanto pagam, se aceitam brasileiros e como receber o dinheiro.',
    hashtags: TAGS_TRABALHO,
    data: '2026-11-13',
    prioridade: 10,
  },
  {
    id: 'delivery-sem-comissao',
    path: '/delivery-sem-comissao/',
    selo: 'Para restaurantes',
    titulo: 'Delivery próprio sem pagar comissão',
    subtitulo: 'Cardápio digital no seu link, mensalidade fixa e 14 dias grátis.',
    cta: 'Teste grátis',
    gancho: 'Cansou de deixar até 23% de cada pedido para o aplicativo de delivery?',
    texto: 'Tenha cardápio digital com link próprio, pedidos de entrega e retirada e painel do lojista, com mensalidade fixa e sem taxa por pedido. 14 dias grátis para testar.',
    hashtags: ['#delivery', '#restaurante', '#lanchonete', '#cardapiodigital', '#empreendedorismo'],
    data: '2026-11-14',
    prioridade: 12,
  },
  {
    id: 'atendimento-whatsapp-com-ia',
    path: '/atendimento-whatsapp-com-ia/',
    selo: 'Para empresas',
    titulo: 'Seu WhatsApp respondendo clientes 24 horas',
    subtitulo: 'Assistente com IA que tira dúvidas, agenda e chama a equipe quando precisa.',
    cta: 'Saiba mais',
    gancho: 'Cliente que espera resposta no WhatsApp compra do concorrente.',
    texto: 'Um assistente com inteligência artificial no número da sua empresa: responde dúvidas, agenda horários, qualifica o contato e passa para um humano quando precisa.',
    hashtags: ['#whatsappbusiness', '#atendimento', '#inteligenciaartificial', '#pequenasempresas', '#vendas'],
    data: '2026-11-13',
    prioridade: 14,
  },
  {
    id: 'taxas-de-juros',
    path: '/taxas-de-juros/',
    selo: 'Banco Central',
    titulo: 'Taxas de juros hoje: quanto cada crédito cobra',
    subtitulo: 'Consignado, empréstimo pessoal, cheque especial e cartão, atualizado todo mês.',
    cta: 'Veja as taxas',
    gancho: 'Você sabe quanto o seu banco cobra a mais que a média? Veja as taxas do mês 👇',
    texto: 'A média de juros de cada tipo de crédito segundo o Banco Central, do mais barato ao mais caro, com quanto custam R$ 1.000 em 12 parcelas em cada um.',
    hashtags: ['#juros', '#emprestimo', '#consignado', '#educacaofinanceira', '#financaspessoais'],
    data: '2026-11-22',
    prioridade: 3,
  },
  {
    id: 'comprar-negocio-online',
    path: '/comprar-negocio-online/',
    selo: 'Guia',
    titulo: 'Como comprar um negócio online pronto',
    subtitulo: 'Onde achar site, loja ou SaaS que já fatura, quanto pagar e como fugir de golpe.',
    cta: 'Leia o guia',
    gancho: 'Comprar um site que já dá dinheiro pode ser mais rápido que começar do zero. Mas tem golpe para todo lado 👇',
    texto: 'Comparamos Acquire.com, Flippa, Empire Flippers, BizBuySell, BizQuest e MeuBiz, explicamos quanto vale um site (múltiplo do lucro) e listamos o que conferir antes de pagar.',
    hashtags: ['#empreendedorismo', '#negociosonline', '#rendaextra', '#investimento', '#marketingdigital'],
    data: '2026-12-20',
    prioridade: 6,
  },
  {
    id: 'sistemas-instalados',
    path: '/sistemas-instalados/',
    selo: 'Para empresas',
    titulo: 'Sistemas de atendimento sem pagar por usuário',
    subtitulo: 'Multiatendimento no WhatsApp, Chatwoot, e-mail marketing e agenda online.',
    cta: 'Veja os sistemas',
    gancho: 'Sua empresa paga licença por atendente? Dá para ter o mesmo sistema no seu servidor.',
    texto: 'Instalamos e hospedamos sistemas de código aberto para atendimento no WhatsApp, central omnichannel, e-mail marketing e agenda online, com seus dados no seu servidor.',
    hashtags: ['#empreendedorismo', '#atendimento', '#whatsappbusiness', '#tecnologia', '#pequenasempresas'],
    data: '2026-11-14',
    prioridade: 16,
  },
];

// Páginas que só precisam da imagem de compartilhamento (WhatsApp, Facebook, LinkedIn),
// sem entrar na fila de postagem automática.
const SO_COMPARTILHAMENTO: Omit<SocialItem, 'tipo' | 'repetir' | 'fila' | 'prioridade' | 'hashtags' | 'gancho' | 'texto'>[] = [
  {
    id: 'mentoria',
    path: '/mentoria/',
    selo: 'Mentoria ao vivo',
    titulo: 'Aprenda a criar sites e automações com IA',
    subtitulo: 'E a vender esses serviços para empresas, com quem faz isso todo dia.',
    cta: 'Conheça a mentoria',
    data: '2026-11-13',
  },
  {
    id: 'servicos',
    path: '/servicos/',
    selo: 'Serviços',
    titulo: 'Sites, automações e IA para o seu negócio',
    subtitulo: 'n8n instalado, VPS configurada, blogs prontos e atendimento com IA.',
    cta: 'Veja os serviços',
    data: '2026-11-12',
  },
  {
    id: 'automacao-shopee-mercado-livre',
    path: '/automacao-shopee-mercado-livre/',
    selo: 'Para lojistas',
    titulo: 'Automação para Shopee e Mercado Livre',
    subtitulo: 'Pedidos no Tiny e nota fiscal emitida sem digitação.',
    cta: 'Saiba mais',
    data: '2026-11-13',
  },
  {
    id: 'ferramentas',
    path: '/ferramentas/',
    selo: 'Calculadoras grátis',
    titulo: 'Calculadoras grátis de salário, rescisão, férias e MEI',
    subtitulo: 'Atualizadas com as tabelas de 2026. Sem cadastro.',
    cta: 'Calcule grátis',
    data: '2026-11-13',
  },
];

// Conteúdo com data marcada: depois deste dia (AAAA-MM-DD, inclusive) o robô não posta mais.
const VALIDADE: Record<string, string> = {
  'calculadora-decimo-terceiro': '2026-12-20', // em novembro de 2027, trocar o gancho e apagar esta linha
  'segunda-parcela-do-decimo-terceiro-2026': '2026-12-20',
  'trabalhar-no-natal-e-ano-novo-quanto-recebo': '2027-01-01',
  'ferias-coletivas-fim-de-ano-regras': '2027-01-01',
  'tabela-inss-2026': '2026-12-31',
  'tabela-imposto-de-renda-2026': '2026-12-31',
};
export const validade = (id: string) => VALIDADE[id];

// Carrosséis e vídeos feitos à mão (kit de novembro), em public/midia-social/<id>/.
// Enquanto valem (`ate`), entram no lugar dos gerados sozinhos.
interface Kit {
  paginas: number;
  video?: boolean;
  ate?: string;
  legenda: string;
}
const KIT: Record<string, Kit> = {
  'calculadora-rescisao': {
    paginas: 6,
    video: true,
    legenda: `Demitido, pediu as contas ou fez acordo? Cada um recebe uma coisa diferente 👇

O que entra na rescisão em cada caso, o que você perde quando pede demissão e o prazo que a empresa tem para pagar (10 dias).

Antes de assinar, faça a conta na calculadora grátis do link da bio 🔗

💾 Salve: um dia você ou alguém da família vai precisar.

#rescisao #demissao #clt #direitostrabalhistas #fgts #segurodesemprego #trabalho #rendaonline`,
  },
  'calculadora-juros-divida': {
    paginas: 6,
    video: true,
    ate: '2027-01-31', // usa as taxas médias de setembro de 2026
    legenda: `Sua dívida pode estar custando muito mais do que deveria 💳

O rotativo do cartão estava em média em 15,29% ao mês em setembro. O consignado do INSS, 1,76%. E existe um direito pouco usado para pagar menos: a portabilidade de crédito, em que outro banco quita a sua dívida com juros menores, sem tarifa.

Descubra a taxa real da sua dívida na calculadora grátis do link da bio 🔗 Não pede CPF.

💾 Salve e 📤 mande pra quem está apertado com dívida.

#dividas #emprestimo #consignado #portabilidade #cartaodecredito #juros #financaspessoais #educacaofinanceira #rendaonline`,
  },
  'calculadora-salario-liquido': {
    paginas: 6,
    video: true,
    ate: '2026-12-31', // tabelas de 2026
    legenda: `Ganha até R$ 5 mil? Seu IR no salário é ZERO em 2026 💸

Quem ganha até R$ 5.000 por mês não tem mais Imposto de Renda descontado na fonte. Entre R$ 5 mil e R$ 7.350 o imposto diminui. O INSS continua.

Coloque o seu salário na calculadora grátis do link da bio 🔗 e confira o contracheque.

#impostoderenda #ir2026 #salario #clt #financaspessoais #educacaofinanceira #dinheiro #rendaonline`,
  },
  'trabalho-online': {
    paginas: 7,
    legenda: `4 sites que pagam em dólar e aceitam brasileiros 🌎💵

Outlier, Mindrift, Userfeel e OneForma pagam para pessoas treinarem inteligência artificial, testarem sites e fazerem tarefas online, várias delas em português.

O penúltimo slide é o mais importante: o que ninguém conta sobre esse tipo de trabalho.

As 12 plataformas avaliadas (com nota e como sacar) estão no link da bio 🔗

#trabalhoonline #rendaextra #ganhardinheiro #trabalhoremoto #homeoffice #inteligenciaartificial #dolar #rendaonline`,
  },
};
export const kitDe = (id: string) => {
  const k = KIT[id];
  if (!k) return undefined;
  const base = `${SITE_URL}/midia-social/${id}`;
  return {
    ate: k.ate,
    legenda: k.legenda,
    carrossel: Array.from({ length: k.paginas }, (_, n) => `${base}/${n + 1}.jpg`),
    video: k.video ? `${base}/reel.mp4` : undefined,
  };
};

let cache: SocialItem[] | undefined;

export async function getSocialItems(): Promise<SocialItem[]> {
  if (cache) return cache;
  const itens: SocialItem[] = [];

  const posts = await getCollection('blog', ({ data }) => !data.draft);
  for (const post of posts) {
    const d = post.data;
    const [titulo, sub] = dividirTitulo(d.socialTitle ?? d.title);
    itens.push({
      id: post.id,
      tipo: 'artigo',
      path: `/${post.id}/`,
      selo: CATEGORIES[d.category].name,
      titulo,
      subtitulo: sub || d.description,
      cta: 'Leia o guia completo',
      gancho: d.title,
      texto: d.description,
      hashtags: d.tags.some((t) => ['trabalho online', 'renda extra', 'freelancer', 'treinar ia'].includes(t.toLowerCase()))
        ? TAGS_TRABALHO
        : TAGS_CATEGORIA[d.category],
      data: d.pubDate.toISOString(),
      prioridade: 20,
      repetir: true,
      categoria: d.category,
      tags: d.tags.map((t) => t.toLowerCase()),
      slides: CARROSSEIS[post.id],
    });
  }

  for (const t of TOOLS) {
    const f = FERRAMENTAS[t.slug];
    itens.push({
      id: t.slug,
      tipo: 'ferramenta',
      path: `/ferramentas/${t.slug}/`,
      selo: 'Calculadora grátis',
      titulo: f?.titulo ?? t.name,
      subtitulo: t.summary,
      cta: 'Calcule grátis',
      gancho: f?.gancho ?? `${t.name}: grátis e sem cadastro.`,
      texto: f?.texto ?? t.summary,
      hashtags: t.slug === 'simulador-financiamento-imobiliario'
        ? ['#financiamentoimobiliario', '#fgts', '#casapropria', '#educacaofinanceira', '#financaspessoais']
        : t.slug === 'calculadora-juros-divida'
        ? ['#dividas', '#emprestimo', '#portabilidade', '#educacaofinanceira', '#financaspessoais']
        : t.slug.includes('freelancer') || t.slug.includes('mei')
        ? ['#freelancer', '#mei', '#empreendedorismo', '#rendaextra', '#financas']
        : TAGS_FINANCAS,
      data: '2026-11-13T12:00:00.000Z',
      prioridade: f?.prioridade ?? 11,
      repetir: true,
    });
  }

  for (const p of PAGINAS) itens.push({ ...p, tipo: 'pagina', repetir: true, data: new Date(p.data + 'T12:00:00Z').toISOString() });

  const plataformas = await getCollection('plataformas');
  for (const p of plataformas) {
    const d = p.data;
    itens.push({
      id: `plataforma-${p.id}`,
      tipo: 'plataforma',
      path: `/trabalho-online/${p.id}/`,
      selo: 'Trabalho online',
      titulo: `${d.name} paga mesmo?`,
      subtitulo: `Ganhos: ${d.ganhos}. Aceita brasileiros: ${d.aceitaBrasil}.`,
      cta: 'Leia a avaliação',
      gancho: `${d.name} paga mesmo? Testamos e contamos tudo.`,
      texto: d.description,
      hashtags: TAGS_TRABALHO,
      data: d.pubDate.toISOString(),
      prioridade: 30 + d.order / 100,
      repetir: true,
      slides: [
        { titulo: 'Quanto paga', texto: `${d.ganhos}. Pagamento: ${d.pagamento}.` },
        { titulo: 'Aceita brasileiros?', texto: `${d.aceitaBrasil}. Idioma: ${d.idioma}.` },
        { titulo: 'Pontos fortes', itens: d.pros.slice(0, 4) },
        { titulo: 'Pontos fracos', itens: d.contras.slice(0, 4) },
        { titulo: 'Para quem é', texto: d.paraQuem },
        { titulo: `Nossa nota: ${String(d.nota).replace('.', ',')} de 5`, texto: d.veredito },
      ],
    });
  }

  // Na fila de conteúdo antigo, artigos se alternam com calculadoras e páginas (o mais novo primeiro).
  itens
    .filter((i) => i.tipo === 'artigo')
    .sort((a, b) => b.data.localeCompare(a.data))
    .forEach((i, n) => (i.prioridade = 1.5 + n * 1.5));

  for (const p of SO_COMPARTILHAMENTO)
    itens.push({ ...p, tipo: 'pagina', gancho: p.titulo, texto: p.subtitulo, hashtags: [], prioridade: 99, repetir: false, fila: false, data: new Date(p.data + 'T12:00:00Z').toISOString() });

  // Geradores para desenvolvedores: só a imagem de compartilhamento (público diferente do das redes).
  for (const t of DEV_TOOLS)
    itens.push({
      id: t.slug,
      tipo: 'ferramenta',
      path: `/ferramentas/${t.slug}/`,
      selo: 'Grátis · roda no seu navegador',
      titulo: t.name,
      subtitulo: t.summary,
      cta: 'Gere grátis',
      gancho: t.name,
      texto: t.summary,
      hashtags: [],
      data: '2026-12-11T12:00:00.000Z',
      prioridade: 99,
      repetir: false,
      fila: false,
    });

  for (const i of itens) i.hashtags = [...new Set([...i.hashtags, ...BASE_TAGS])];
  cache = itens;
  return itens;
}

/** Carrossel só com pelo menos 3 páginas de conteúdo (fora capa e fim). */
export const temCarrossel = (i: SocialItem) => i.fila !== false && (i.slides?.length ?? 0) >= 3;

/** Link com UTM para medir no Analytics de onde veio a visita. */
export function linkComUtm(path: string, origem: string) {
  return `${SITE_URL}${path}?utm_source=${origem}&utm_medium=social&utm_campaign=autopost`;
}

export function legendas(i: SocialItem) {
  const tags = i.hashtags;
  const facebook = [i.gancho, '', i.texto, '', `👉 ${i.cta}: ${linkComUtm(i.path, 'facebook')}`, '', tags.slice(0, 4).join(' ')].join('\n');
  const instagram = [
    i.gancho,
    '',
    i.texto,
    '',
    `🔗 ${i.cta}: link na bio (rendaonline.org/links)`,
    '',
    'Salve este post para consultar depois e mande para quem precisa ver isso.',
    '',
    tags.slice(0, 10).join(' '),
  ].join('\n');
  return { facebook, instagram };
}

// Pastas (boards) do Pinterest: cada uma tem o seu feed em /pinterest/<slug>.xml
// e cada conteúdo cai em exatamente uma pasta.
export const QUADROS = {
  calculadoras: 'Calculadoras trabalhistas e financeiras',
  financas: 'Finanças pessoais e direitos do trabalhador',
  trabalho: 'Trabalho online e renda extra',
  ia: 'Inteligência artificial e ferramentas',
  negocios: 'Sites e automação para pequenos negócios',
} as const;
export type Quadro = keyof typeof QUADROS;

const TAGS_QUADRO_TRABALHO = ['trabalho online', 'renda extra', 'freelancer', 'treinar ia', 'curriculo', 'emprego'];

export function quadroDe(i: SocialItem): Quadro {
  if (i.tipo === 'ferramenta' || ['ferramentas', 'taxas-de-juros'].includes(i.id)) return 'calculadoras';
  if (i.tipo === 'plataforma' || ['trabalho-online', 'quiz-renda-extra', 'mentoria'].includes(i.id)) return 'trabalho';
  if (i.id === '50-prompts-ia') return 'ia';
  if (i.tipo === 'pagina') return 'negocios';
  const tags = i.tags ?? [];
  if (tags.some((t) => TAGS_QUADRO_TRABALHO.includes(t))) return 'trabalho';
  if (i.categoria === 'dinheiro') return 'financas';
  if (i.categoria === 'ia-conteudo' || i.categoria === 'ferramentas') return 'ia';
  if (i.categoria === 'automacao') return tags.some((t) => ['vps', 'cyberpanel', 'wordpress'].includes(t)) ? 'negocios' : 'ia';
  return 'negocios'; // criar-site, ia-empresas
}
