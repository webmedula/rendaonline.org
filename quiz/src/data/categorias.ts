export interface Categoria {
  slug: string;
  nome: string;
  emoji: string;
  descricao: string;
}

export const CATEGORIAS: Categoria[] = [
  {
    slug: 'conhecimentos-gerais',
    nome: 'Conhecimentos gerais',
    emoji: '🧠',
    descricao: 'Perguntas de tudo um pouco, do fácil ao difícil, para testar sua cultura geral.',
  },
  {
    slug: 'brasil',
    nome: 'Brasil',
    emoji: '🇧🇷',
    descricao: 'Geografia e história do Brasil: estados, capitais, datas e fatos que todo brasileiro deveria saber.',
  },
  {
    slug: 'portugues',
    nome: 'Português',
    emoji: '✍️',
    descricao: 'Ortografia, crase e concordância: descubra se você escreve certo e aprenda com a explicação de cada resposta.',
  },
  {
    slug: 'dinheiro',
    nome: 'Dinheiro e trabalho',
    emoji: '💰',
    descricao: 'Educação financeira, juros, inflação e direitos do trabalhador explicados em perguntas rápidas.',
  },
  {
    slug: 'matematica',
    nome: 'Matemática',
    emoji: '➗',
    descricao: 'Contas do dia a dia: porcentagem, desconto, juros e regra de três sem decoreba.',
  },
  {
    slug: 'tecnologia',
    nome: 'Tecnologia e IA',
    emoji: '💻',
    descricao: 'Internet, segurança digital e inteligência artificial: o que você sabe sobre o mundo digital?',
  },
  {
    slug: 'ciencias',
    nome: 'Ciências',
    emoji: '🔬',
    descricao: 'Corpo humano, planetas e o universo em perguntas curiosas com explicação.',
  },
  {
    slug: 'mundo',
    nome: 'Mundo',
    emoji: '🌍',
    descricao: 'Capitais, países e curiosidades do mundo.',
  },
];

export const categoriaPorSlug = (slug: string) => CATEGORIAS.find((c) => c.slug === slug);
