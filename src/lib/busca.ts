// Índice da busca do site (campo no topo e página /busca/).
// Gerado no build em /busca.json e baixado só quando alguém abre a busca: não pesa no carregamento das páginas.
//
// Para uma página nova aparecer com prioridade, coloque aqui as palavras que as pessoas digitam
// (sinônimos, erros comuns, siglas). Artigos e reviews entram sozinhos pelo título, descrição e tags.
import { getCollection } from 'astro:content';
import { CATEGORIES, CURRICULO_URL, DEV_TOOLS, SERVICES, SYSTEMS, TOOLS, TIPOS_TRABALHO } from '../consts';
import { ESTADOS, RAMOS } from './licitacoes-paginas.mjs';

/** Tipos de resultado, na ordem de prioridade. */
export const GRUPOS = {
  f: 'Ferramenta grátis',
  s: 'Serviço',
  p: 'Página',
  r: 'Review',
  a: 'Artigo',
  l: 'Licitações',
} as const;
export type Grupo = keyof typeof GRUPOS;

export interface ItemBusca {
  /** título */ t: string;
  /** endereço */ u: string;
  /** resumo */ d: string;
  /** palavras extras e sinônimos (não aparecem) */ k: string;
  /** grupo */ g: Grupo;
}

// Sinônimos e termos de busca por endereço. Escreva como as pessoas digitam, sem se preocupar com acento.
const SINONIMOS: Record<string, string> = {
  // Calculadoras
  '/ferramentas/calculadora-salario-liquido/': 'salario liquido quanto recebo desconto inss imposto de renda irrf clt holerite contracheque isencao 5 mil bruto para liquido',
  '/ferramentas/calculadora-juros-divida/': 'emprestimo consignado cartao de credito rotativo cheque especial juros taxa real portabilidade divida financiamento veiculo carro credito pessoal renegociar',
  '/ferramentas/simulador-financiamento-imobiliario/': 'casa apartamento imovel fgts amortizar amortizacao sac price caixa portabilidade financiamento habitacional minha casa minha vida parcela',
  '/ferramentas/escala-de-trabalho/': 'escala 6x1 5x2 12x36 folga folgas plantao turno jornada 42 horas 44 horas fim da escala 6x1 pec',
  '/ferramentas/calculadora-hora-extra/': 'hora extra horas extras 50% 100% dsr adicional banco de horas divisor 220 210',
  '/ferramentas/calculadora-rescisao/': 'rescisao demissao demitido pedido de demissao acordo justa causa aviso previo multa 40% fgts verbas rescisorias acerto',
  '/ferramentas/calculadora-decimo-terceiro/': '13 13o decimo terceiro salario primeira parcela segunda parcela gratificacao natalina',
  '/ferramentas/calculadora-ferias/': 'ferias 1/3 terco abono pecuniario vender ferias 10 dias',
  '/ferramentas/calculadora-seguro-desemprego/': 'seguro desemprego parcelas valor desempregado',
  '/ferramentas/calculadora-dias-uteis/': 'dias uteis contar dias prazo entre datas feriados calendario',
  '/ferramentas/calculadora-juros-compostos/': 'juros compostos investimento render rendimento aplicacao poupanca cdb tesouro aporte',
  '/ferramentas/quanto-cobrar-por-hora-freelancer/': 'freelancer freela valor hora preco quanto cobrar orcamento precificar',
  '/ferramentas/calculadora-das-mei/': 'mei das boleto microempreendedor imposto mei limite faturamento 81 mil',
  // Geradores
  '/ferramentas/gerador-de-chaves/': 'chave chaves secret token api key env evolution chatwoot n8n encryption key senha sistema',
  '/ferramentas/gerador-de-senha/': 'senha senhas password forte aleatoria segura criar senha',
  '/ferramentas/gerador-de-uuid/': 'uuid guid id identificador unico v4 v7',
  '/ferramentas/gerador-de-chave-jwt/': 'jwt token secret hs256 assinatura',
  '/ferramentas/gerador-app-key-laravel/': 'laravel app key artisan php',
  '/ferramentas/gerador-wordpress-salt/': 'wordpress wp config salt salts chaves',
  '/ferramentas/gerador-hash-bcrypt/': 'bcrypt hash criptografia senha verificar',
  '/ferramentas/gerador-htpasswd/': 'htpasswd senha pasta proteger apache nginx litespeed traefik basic auth',
  // Outras ferramentas e páginas
  '/ferramentas/': 'calculadoras ferramentas gratis todas calculadora',
  '/taxas-de-juros/': 'taxa de juros bancos banco central bcb ranking emprestimo consignado cartao',
  '/feriados-2027/': 'feriados 2027 feriadao calendario ponto facultativo carnaval',
  '/salario-liquido/': 'tabela salario liquido por valor quanto sobra',
  '/decimo-terceiro/': 'tabela 13 decimo terceiro por valor parcela',
  '/licitacoes/': 'licitacao licitacoes edital editais pncp compras publicas prefeitura governo pregao vender para o governo',
  '/licitacoes/dispensa-eletronica/': 'dispensa dispensas eletronica mei compra direta sem licitacao 65 mil',
  '/quiz-renda-extra/': 'quiz teste renda extra o que fazer ganhar dinheiro descobrir',
  '/50-prompts-ia/': 'prompts prompt chatgpt gemini claude ia gratis pdf ebook ganhar dinheiro com ia',
  '/trabalho-online/': 'trabalhar online trabalho em casa home office ganhar em dolar plataformas sites que pagam renda extra',
  [CURRICULO_URL]: 'curriculo cv emprego vaga whatsapp fazer curriculo pelo celular',
  'https://quiz.rendaonline.org/': 'quiz quizzes teste testes personalidade divertido',
  '/comprar-negocio-online/': 'comprar negocio pronto site pronto vender site comprar site comprar empresa loja virtual pronta saas startup acquire acquire.com microacquire flippa empire flippers bizbuysell bizquest meubiz negocios a venda empresa a venda valuation multiplo quanto vale um site',
  '/sobre/': 'sobre quem somos autor joao paulo',
  '/contato/': 'contato falar email whatsapp telefone',
  // Serviços e páginas de venda
  '/servicos/': 'servicos contratar orcamento preco webmedula empresa',
  '/mentoria/': 'mentoria curso aula aprender ensinar consultoria primeiro cliente',
  '/diagnostico-automacao/': 'diagnostico gratis teste empresa automacao quanto perco',
  '/atendimento-whatsapp-com-ia/': 'whatsapp chatbot bot robo atendimento automatico ia agente sdr secretaria virtual',
  '/automacao-shopee-mercado-livre/': 'shopee mercado livre marketplace tiny olist nota fiscal nfe erp loja virtual',
  '/delivery-sem-comissao/': 'delivery cardapio digital ifood pedidos restaurante lanchonete pizzaria hamburgueria webtenda',
  '/sistemas-instalados/': 'sistemas instalar codigo aberto open source whaticket ticketz multiatendimento chatwoot evolution api n8n mautic cal.com agenda email marketing crm',
};

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export async function montarIndice(): Promise<ItemBusca[]> {
  const itens: ItemBusca[] = [];
  const add = (g: Grupo, t: string, u: string, d: string, k = '') =>
    itens.push({ g, t, u, d, k: norm([SINONIMOS[u] ?? '', k].join(' ')).trim() });

  for (const x of TOOLS) add('f', x.name, `/ferramentas/${x.slug}/`, x.summary);
  for (const x of DEV_TOOLS) add('f', x.name, `/ferramentas/${x.slug}/`, x.summary);
  add('f', 'Taxas de juros dos bancos (Banco Central)', '/taxas-de-juros/', 'Ranking atualizado das taxas de empréstimo, consignado, cartão e cheque especial por banco.');
  add('f', 'Feriados 2027: calendário e feriadões', '/feriados-2027/', 'Feriados nacionais, pontos facultativos, estaduais e dias úteis de cada mês.');
  add('f', 'Busca de licitações abertas (PNCP)', '/licitacoes/', 'Licitações com prazo aberto em todo o Brasil, por palavra, estado e cidade. Grátis e sem cadastro.');
  add('f', 'Dispensas eletrônicas abertas (boas para MEI)', '/licitacoes/dispensa-eletronica/', 'Compras públicas de até R$ 65 mil, filtradas por estado, cidade e ramo.');
  add('f', 'Tabela de salário líquido por valor', '/salario-liquido/', 'Quanto sobra de R$ 1.621 a R$ 25.000, com INSS e IR descontados.');
  add('f', 'Tabela do 13º salário por valor', '/decimo-terceiro/', '1ª e 2ª parcela do 13º para cada faixa de salário.');
  add('f', 'Quiz: qual renda extra online combina com você?', '/quiz-renda-extra/', '7 perguntas e um plano para os primeiros 7 dias.');
  add('f', 'Todas as calculadoras e ferramentas grátis', '/ferramentas/', 'Salário, rescisão, férias, 13º, juros, financiamento, MEI, geradores de senha e chaves.');

  // Serviços (com página própria ou em /servicos/)
  add('s', 'Serviços com preço fechado (WebMedula)', '/servicos/', 'Sites, automações, n8n, VPS, hospedagem e atendimento com IA para o seu negócio.');
  for (const [key, x] of Object.entries(SERVICES)) {
    const page = 'page' in x ? x.page : undefined;
    if (page) add('s', x.name, page, `${x.summary} ${x.price}.`, x.includes.join(' '));
    else add('s', x.name, `/servicos/#${key}`, `${x.summary} ${x.price}.`, x.includes.join(' '));
  }
  add('s', 'Sistemas instalados para empresas', '/sistemas-instalados/', 'Multiatendimento no WhatsApp, Chatwoot, Evolution API, n8n, Mautic e Cal.com, sem licença por usuário.');
  for (const x of SYSTEMS) add('s', `${x.name} (${x.tech})`, `/sistemas-instalados/#${x.key}`, `${x.summary} Instalação ${x.setup}.`, `${x.tech} ${x.forWho}`);
  add('s', 'Mentoria em sites e automações', '/mentoria/', 'Aprenda a criar sites e automações com IA e a vender esses serviços. Sessão avulsa, mensal ou Primeiro Cliente.');
  add('s', 'Diagnóstico de automação grátis', '/diagnostico-automacao/', 'Responda 10 perguntas e veja quanto sua empresa perde sem automação.');
  add('s', 'Currículo profissional pelo WhatsApp (CurrículoZap)', CURRICULO_URL, 'Currículo pronto e bonito feito pelo WhatsApp, direto do celular.');

  // Páginas
  add('p', 'Trabalho online: 14 plataformas avaliadas', '/trabalho-online/', 'Sites para trabalhar online e ganhar em dólar: treinar IA, testar sites, freelas, pesquisas, revenda sem estoque e gravar tarefas para treinar robôs.');
  add('p', 'Como comprar um negócio online pronto', '/comprar-negocio-online/', 'Onde comprar site, loja virtual ou SaaS que já fatura (Acquire, Flippa, BizBuySell, BizQuest, MeuBiz), quanto pagar e como fugir de golpes.');
  add('p', '50 prompts para ganhar dinheiro com IA (grátis)', '/50-prompts-ia/', 'PDF grátis com prompts prontos para ChatGPT, Gemini e Claude.');
  add('p', 'Quizzes e testes', 'https://quiz.rendaonline.org/', 'Quizzes rápidos e testes no site de quizzes do Renda Online.');
  add('p', 'Sobre o Renda Online', '/sobre/', 'Quem escreve e como os guias são testados.');
  add('p', 'Contato', '/contato/', 'Fale pelo WhatsApp ou e-mail.');
  for (const [slug, c] of Object.entries(CATEGORIES)) add('p', `Artigos: ${c.name}`, `/categoria/${slug}/`, c.description);

  // Reviews de plataformas
  for (const p of await getCollection('plataformas')) {
    const tipo = TIPOS_TRABALHO[p.data.tipo];
    add('r', p.data.title, `/trabalho-online/${p.id}/`, p.data.description, `${p.data.name} ${tipo.name} ${tipo.short} trabalho online renda extra`);
  }

  // Artigos (mais novos primeiro)
  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
  for (const p of posts) add('a', p.data.title, `/${p.id}/`, p.data.description, `${p.data.tags.join(' ')} ${CATEGORIES[p.data.category].name}`);

  // Licitações por estado e por ramo
  for (const e of ESTADOS) add('l', `Licitações abertas ${e.prep} ${e.nome}`, `/licitacoes/${e.slug}/`, `Editais com prazo aberto ${e.prep} ${e.nome} (${e.uf}), atualizados duas vezes por dia.`, `${e.uf} ${e.capital} licitacao edital`);
  for (const r of RAMOS) add('l', `Licitações de ${r.termo}`, `/licitacoes/${r.slug}/`, `Editais abertos de ${r.termo} em todo o Brasil.`, `${r.nome} licitacao edital`);

  return itens;
}
