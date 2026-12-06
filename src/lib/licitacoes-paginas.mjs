// Páginas fixas de licitações abertas, por estado (/licitacoes/goias/) e por ramo (/licitacoes/material-de-limpeza/).
// Cada página já vem com as licitações do dia no HTML, para o Google ler sem depender do JavaScript.
// Os dados vêm de scripts/licitacoes-snapshot.mjs (rodado no deploy, duas vezes por dia).
// Usado pelas páginas, pelo script e pelo astro.config.mjs (sitemap).
//
// Conjunto pequeno de propósito (27 estados + 14 ramos): medir indexação antes de criar combinações estado + ramo.

/** Mínimo de licitações para a página ser indexada; abaixo disso vai com noindex (ainda funciona para quem chega). */
export const MIN_ITENS_INDEXAR = 8;

export const ESTADOS = [
  { uf: 'AC', nome: 'Acre', prep: 'no', capital: 'Rio Branco', municipios: 22 },
  { uf: 'AL', nome: 'Alagoas', prep: 'em', capital: 'Maceió', municipios: 102 },
  { uf: 'AP', nome: 'Amapá', prep: 'no', capital: 'Macapá', municipios: 16 },
  { uf: 'AM', nome: 'Amazonas', prep: 'no', capital: 'Manaus', municipios: 62 },
  { uf: 'BA', nome: 'Bahia', prep: 'na', capital: 'Salvador', municipios: 417 },
  { uf: 'CE', nome: 'Ceará', prep: 'no', capital: 'Fortaleza', municipios: 184 },
  { uf: 'DF', nome: 'Distrito Federal', prep: 'no', capital: 'Brasília', municipios: 1 },
  { uf: 'ES', nome: 'Espírito Santo', prep: 'no', capital: 'Vitória', municipios: 78 },
  { uf: 'GO', nome: 'Goiás', prep: 'em', capital: 'Goiânia', municipios: 246 },
  { uf: 'MA', nome: 'Maranhão', prep: 'no', capital: 'São Luís', municipios: 217 },
  { uf: 'MT', nome: 'Mato Grosso', prep: 'em', capital: 'Cuiabá', municipios: 142 },
  { uf: 'MS', nome: 'Mato Grosso do Sul', prep: 'em', capital: 'Campo Grande', municipios: 79 },
  { uf: 'MG', nome: 'Minas Gerais', prep: 'em', capital: 'Belo Horizonte', municipios: 853 },
  { uf: 'PA', nome: 'Pará', prep: 'no', capital: 'Belém', municipios: 144 },
  { uf: 'PB', nome: 'Paraíba', prep: 'na', capital: 'João Pessoa', municipios: 223 },
  { uf: 'PR', nome: 'Paraná', prep: 'no', capital: 'Curitiba', municipios: 399 },
  { uf: 'PE', nome: 'Pernambuco', prep: 'em', capital: 'Recife', municipios: 185 },
  { uf: 'PI', nome: 'Piauí', prep: 'no', capital: 'Teresina', municipios: 224 },
  { uf: 'RJ', nome: 'Rio de Janeiro', prep: 'no', capital: 'Rio de Janeiro', municipios: 92 },
  { uf: 'RN', nome: 'Rio Grande do Norte', prep: 'no', capital: 'Natal', municipios: 167 },
  { uf: 'RS', nome: 'Rio Grande do Sul', prep: 'no', capital: 'Porto Alegre', municipios: 497 },
  { uf: 'RO', nome: 'Rondônia', prep: 'em', capital: 'Porto Velho', municipios: 52 },
  { uf: 'RR', nome: 'Roraima', prep: 'em', capital: 'Boa Vista', municipios: 15 },
  { uf: 'SC', nome: 'Santa Catarina', prep: 'em', capital: 'Florianópolis', municipios: 295 },
  { uf: 'SP', nome: 'São Paulo', prep: 'em', capital: 'São Paulo', municipios: 645 },
  { uf: 'SE', nome: 'Sergipe', prep: 'em', capital: 'Aracaju', municipios: 75 },
  { uf: 'TO', nome: 'Tocantins', prep: 'no', capital: 'Palmas', municipios: 139 },
].map((e) => ({ ...e, slug: slugify(e.nome) }));

/**
 * Ramos com página própria. `consultas` (a primeira é lida em 2 páginas de 30) vão para a API (cada palavra é um filtro E, sem acento; radicais pegam plural).
 * `filtro` confere o objeto do edital (sem acento, minúsculo), porque a API também procura nas informações complementares.
 */
export const RAMOS = [
  {
    slug: 'material-de-limpeza',
    nome: 'Material de limpeza',
    termo: 'material de limpeza',
    consultas: ['materia limpeza', 'produtos limpeza', 'higiene limpeza', 'saneantes'],
    filtro: /(materia\w* (de |para )?(limpeza|higiene)|produtos? (de |para )?(limpeza|higiene)|higiene e limpeza|limpeza e higiene|saneantes|descartaveis)/,
    quemCompra: 'Prefeituras, escolas, hospitais, câmaras e secretarias compram material de limpeza o ano inteiro: detergente, desinfetante, água sanitária, sacos de lixo, papel higiênico e papel toalha, panos, vassouras e luvas.',
    dica: 'É um dos ramos com mais dispensas eletrônicas, o que facilita para MEI e pequenas distribuidoras. Atenção aos produtos saneantes: muitos editais pedem registro ou notificação na Anvisa e ficha técnica (FISPQ) de cada item.',
  },
  {
    slug: 'generos-alimenticios',
    nome: 'Gêneros alimentícios',
    termo: 'gêneros alimentícios',
    consultas: ['generos aliment', 'merenda', 'alimentacao escolar', 'hortifrut', 'aquisicao alimentos'],
    filtro: /(generos aliment|merenda|alimentacao escolar|hortifrut|aquisicao de alimentos|produtos aliment|carnes|panificacao|cesta basica|cestas basicas)/,
    quemCompra: 'Escolas (merenda), hospitais, creches, presídios, assistência social e secretarias compram arroz, feijão, carnes, hortifrúti, pães, leite e lanches.',
    dica: 'Agricultores familiares têm chamada pública própria do PNAE para a merenda. Para alimentos perecíveis, o edital costuma exigir entrega fracionada e alvará sanitário; calcule frete e frequência de entrega antes do preço.',
  },
  {
    slug: 'medicamentos',
    nome: 'Medicamentos',
    termo: 'medicamentos',
    consultas: ['medicament'],
    filtro: /medicament|farmac/,
    quemCompra: 'Secretarias de saúde, consórcios intermunicipais, hospitais e fundos municipais de saúde compram medicamentos da atenção básica, de uso hospitalar e por ordem judicial.',
    dica: 'Quase sempre exigem Autorização de Funcionamento (AFE) da Anvisa, licença sanitária e registro do produto. Muitas compras são por registro de preços (ata de 12 meses), boas para distribuidoras com estoque.',
  },
  {
    slug: 'material-hospitalar',
    nome: 'Material hospitalar',
    termo: 'material hospitalar',
    consultas: ['materia hospitalar', 'medico hospitalar', 'insumos hospitalar', 'equipamentos hospitalar', 'odontolog'],
    filtro: /(hospitalar|medico-hospitalar|insumos? (de |para )?saude|odontolog|laboratori)/,
    quemCompra: 'Hospitais, UPAs, unidades básicas de saúde e secretarias compram seringas, luvas, curativos, equipamentos médicos, insumos de laboratório e material odontológico.',
    dica: 'Confira se o edital pede registro na Anvisa de cada produto e amostra antes da assinatura. Material odontológico e de laboratório costuma ter menos concorrentes que o hospitalar comum.',
  },
  {
    slug: 'informatica',
    nome: 'Informática',
    termo: 'informática',
    consultas: ['informatica', 'computador', 'notebook', 'impressora', 'toner'],
    filtro: /(informatica|computador|notebook|impressora|toner|cartucho|tecnologia da informacao|equipamentos de ti|monitores|nobreak)/,
    quemCompra: 'Escolas, secretarias, tribunais, câmaras e autarquias compram computadores, notebooks, impressoras, toner, redes, nobreaks e manutenção de equipamentos.',
    dica: 'Leia com atenção a especificação técnica: muitos editais pedem garantia on-site e modelo homologado. Manutenção de computadores e outsourcing de impressão são bons serviços recorrentes para pequenas empresas locais.',
  },
  {
    slug: 'software-e-sistemas',
    nome: 'Software e sistemas',
    termo: 'software e sistemas',
    consultas: ['software', 'sistema gestao', 'licenca uso', 'desenvolvimento sistema', 'site institucional', 'hospedagem'],
    filtro: /(software|sistemas? (integrado |informatizado )?(de |para )?gestao|licenca(s)? de uso|desenvolvimento de (sistema|software|aplicativo|site|portal)|site institucional|portal (da )?transparencia|hospedagem|aplicativo)/,
    quemCompra: 'Prefeituras e câmaras contratam sistemas de gestão (contabilidade, folha, tributos, saúde, educação), sites e portais da transparência, hospedagem, licenças de software e desenvolvimento de aplicativos.',
    dica: 'Muitos editais pedem prova de conceito (demonstração do sistema funcionando) e atestados de capacidade técnica. Para sites e sistemas sob medida, quem já tem portfólio com órgãos públicos sai na frente.',
  },
  {
    slug: 'uniformes',
    nome: 'Uniformes e confecção',
    termo: 'uniformes',
    consultas: ['uniforme', 'fardamento', 'camiseta', 'vestuario'],
    filtro: /(uniforme|fardamento|camiset|confeccao de (roupa|uniforme|camiset|farda|vestuario|jaleco)|vestuario|jaleco|\bepis?\b|calcados)/,
    quemCompra: 'Escolas (kit uniforme), guardas municipais, secretarias de saúde e obras, times e eventos compram camisetas, jalecos, fardas, calçados e equipamentos de proteção.',
    dica: 'Costuma haver exigência de amostra e de prazo de entrega curto antes do início das aulas. Confecções pequenas podem disputar lotes exclusivos para ME/EPP (até R$ 80 mil por item).',
  },
  {
    slug: 'eventos',
    nome: 'Eventos e festividades',
    termo: 'eventos',
    consultas: ['eventos', 'sonorizacao', 'palco', 'shows', 'tendas', 'buffet'],
    filtro: /(evento|sonorizacao|iluminacao cenica|palco|shows?\b|tendas|festividade|carnaval|reveillon|natalin|buffet|coffee break|decoracao)/,
    quemCompra: 'Prefeituras contratam estrutura para festas da cidade, Natal, Réveillon e Carnaval (palco, som, luz, tendas, banheiros químicos), além de buffet, coffee break, decoração e shows artísticos.',
    dica: 'Dezembro a fevereiro é a época mais forte. Estrutura de eventos costuma exigir ART de engenheiro, alvará dos bombeiros e seguro. Buffet e coffee break são porta de entrada boa para empresas pequenas.',
  },
  {
    slug: 'combustiveis',
    nome: 'Combustíveis',
    termo: 'combustíveis',
    consultas: ['combustive', 'gasolina', 'diesel', 'lubrificante'],
    filtro: /^(?!.*\blocacao\b)(.*(fornecimento|aquisicao|abastecimento|compra|registro de precos)[^.;]{0,60}(combustive|gasolina|diesel|etanol|lubrificante|gas de cozinha|glp)|(combustive|gasolina|oleo diesel|lubrificante))/, // locação de veículo "com combustível" fica de fora
    quemCompra: 'Prefeituras, câmaras, fundos de saúde e consórcios compram gasolina, diesel e etanol para a frota, além de óleo lubrificante e gás de cozinha (GLP).',
    dica: 'Para a frota, o edital costuma exigir posto no próprio município ou a poucos quilômetros, o que favorece postos locais. Gás de cozinha e lubrificantes têm disputas menores e boas para revendas.',
  },
  {
    slug: 'material-de-construcao',
    nome: 'Material de construção',
    termo: 'material de construção',
    consultas: ['materia construcao', 'materia eletrico', 'materia hidraulico', 'ferragens', 'tintas'],
    filtro: /(materia\w* (de |para )?(construcao|eletric|hidraulic)|ferragens|tintas|cimento|areia|brita|tubos e conexoes)/,
    quemCompra: 'Secretarias de obras, educação e saúde compram cimento, areia, brita, tijolos, tintas, ferragens, material elétrico e hidráulico para manutenção de prédios e vias.',
    dica: 'Lojas de material de construção locais têm vantagem no frete e na entrega rápida. Muitas compras são por registro de preços, com pedidos ao longo do ano.',
  },
  {
    slug: 'obras-e-reformas',
    nome: 'Obras e reformas',
    termo: 'obras e reformas',
    consultas: ['reforma', 'manutencao predial', 'pavimentacao', 'construcao de', 'ampliacao'],
    filtro: /(reforma|manutencao predial|pavimenta|construcao de|ampliacao|recapeamento|drenagem|calcamento|engenharia)/,
    quemCompra: 'Prefeituras e governos estaduais contratam reformas de escolas e postos de saúde, pavimentação, drenagem, calçamento, construção de quadras e manutenção predial.',
    dica: 'Obras pedem registro no CREA ou CAU, responsável técnico e atestados de obras parecidas. Pequenas reformas e manutenção predial são o caminho para quem está começando no setor.',
  },
  {
    slug: 'veiculos-e-pecas',
    nome: 'Veículos, peças e manutenção',
    termo: 'veículos e peças',
    consultas: ['pecas veicul', 'pneu', 'locacao veicul', 'aquisicao veicul', 'manutencao veicul', 'manutencao frota'],
    filtro: /(veicul|pneu|pecas (automotivas|para (a )?frota)|autopecas|frota|ambulancia|onibus|caminhao|maquinas pesadas)/,
    quemCompra: 'Prefeituras compram e alugam carros, ambulâncias, ônibus e máquinas, além de pneus, peças e serviços de mecânica para a frota.',
    dica: 'Oficinas e autopeças locais disputam bem a manutenção da frota (às vezes por desconto sobre tabela). Locação de veículos com motorista é comum em cidades pequenas.',
  },
  {
    slug: 'transporte-escolar',
    nome: 'Transporte escolar',
    termo: 'transporte escolar',
    consultas: ['transporte escolar', 'transporte alunos', 'transporte estudantes'],
    filtro: /(transporte (escolar|de alunos|de estudantes|universitario))/,
    quemCompra: 'Secretarias de educação contratam rotas de transporte escolar, principalmente na zona rural, com ônibus, vans e micro-ônibus.',
    dica: 'O edital costuma dividir em rotas (lotes), e cada rota pode ser disputada separadamente. Exige veículo vistoriado pelo Detran para transporte escolar e motorista com curso específico.',
  },
  {
    slug: 'material-de-escritorio-e-grafica',
    nome: 'Material de escritório e gráfica',
    termo: 'material de escritório e gráfica',
    consultas: ['materia expediente', 'materia escritorio', 'papelaria', 'grafic', 'impressos'],
    filtro: /(expediente|escritorio|papelaria|grafic|impressos|banners?|papel a4|materia\w* didatic|materia\w* escolar)/,
    quemCompra: 'Escolas, secretarias e câmaras compram papel A4, canetas, pastas e material escolar, além de serviços gráficos: impressos, banners, adesivos, placas e materiais de campanha.',
    dica: 'Papelarias e gráficas pequenas encontram muitas dispensas de baixo valor. Kits de material escolar têm pico entre novembro e fevereiro.',
  },
];

export function slugify(s) {
  return String(s)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export const normTexto = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ');

/** Caminho do arquivo com as licitações do dia (gerado no deploy, fora do git). */
export const ARQUIVO_SNAPSHOT = 'src/data/licitacoes-snapshot.json';
