// Testes de perfil: cada resposta soma pontos para um ou mais perfis; o perfil com mais pontos é o resultado.
// Cada resultado leva para um produto ou serviço (WebMedula, mentoria, CurrículoZap).
// Estas páginas não têm anúncios, para não competir com os botões do resultado.

export const WHATSAPP_WEBMEDULA = '5562982908000';

export interface Opcao {
  t: string;
  /** Pontos por perfil */
  p: Record<string, number>;
}

export interface PerguntaTeste {
  p: string;
  o: Opcao[];
}

export interface Perfil {
  titulo: string;
  emoji: string;
  /** Diagnóstico em 2 a 3 frases */
  texto: string;
  /** O que fazer agora (lista curta) */
  passos: string[];
  cta: { texto: string; url: string };
  /** Segundo botão (opcional) */
  cta2?: { texto: string; url: string };
  /** Mensagem pronta para o WhatsApp da WebMedula (opcional) */
  whats?: string;
}

export interface Teste {
  slug: string;
  titulo: string;
  curto: string;
  descricao: string;
  intro: string;
  /** Para quem é (aparece no card) */
  publico: string;
  emoji: string;
  data: string;
  perguntas: PerguntaTeste[];
  perfis: Record<string, Perfil>;
}

const RO = 'https://rendaonline.org';

export const TESTES: Teste[] = [
  {
    slug: 'seu-negocio-precisa-de-automacao',
    titulo: 'Teste: seu negócio precisa de automação?',
    curto: 'Seu negócio precisa de automação?',
    descricao:
      'Responda 8 perguntas rápidas e descubra onde seu negócio perde mais tempo e dinheiro: atendimento, pedidos, presença online ou processos.',
    intro:
      'Responder cliente o dia inteiro no WhatsApp, digitar pedido em planilha, perder venda porque ninguém acha sua empresa no Google: tudo isso tem solução simples hoje. Responda com sinceridade e veja qual é o gargalo do seu negócio e por onde começar.',
    publico: 'Para donos de negócio',
    emoji: '⚙️',
    data: '2026-12-07',
    perguntas: [
      {
        p: 'Qual é o tipo do seu negócio?',
        o: [
          { t: 'Atendo clientes com hora marcada (clínica, salão, consultório, oficina)', p: { atendimento: 2 } },
          { t: 'Vendo produtos pela internet (Shopee, Mercado Livre, loja virtual)', p: { pedidos: 3 } },
          { t: 'Loja física, restaurante ou delivery', p: { presenca: 1, atendimento: 1 } },
          { t: 'Presto serviços para empresas', p: { presenca: 1, escala: 1 } },
        ],
      },
      {
        p: 'Quanto tempo por dia você (ou alguém da equipe) passa respondendo WhatsApp?',
        o: [
          { t: 'Mais de 3 horas', p: { atendimento: 3 } },
          { t: 'De 1 a 3 horas', p: { atendimento: 2 } },
          { t: 'Menos de 1 hora', p: { escala: 1 } },
          { t: 'Quase nada, o movimento é baixo', p: { presenca: 2 } },
        ],
      },
      {
        p: 'O que acontece quando um cliente manda mensagem fora do horário?',
        o: [
          { t: 'Fica sem resposta até o dia seguinte', p: { atendimento: 3 } },
          { t: 'Eu respondo do celular à noite, cansado', p: { atendimento: 2 } },
          { t: 'Tenho uma mensagem automática simples', p: { atendimento: 1, escala: 1 } },
          { t: 'Quase ninguém manda mensagem', p: { presenca: 2 } },
        ],
      },
      {
        p: 'Como seus clientes encontram sua empresa?',
        o: [
          { t: 'Só indicação e boca a boca', p: { presenca: 3 } },
          { t: 'Instagram, mas não tenho site', p: { presenca: 2 } },
          { t: 'Marketplaces (Shopee, Mercado Livre, iFood)', p: { pedidos: 2 } },
          { t: 'Google, site e redes sociais', p: { escala: 2 } },
        ],
      },
      {
        p: 'Como você controla pedidos, vendas ou agendamentos?',
        o: [
          { t: 'Caderno, papel ou de cabeça', p: { escala: 1, atendimento: 1 } },
          { t: 'Planilha que eu atualizo à mão', p: { pedidos: 2, escala: 1 } },
          { t: 'Copio pedido de um sistema para outro (marketplace, ERP, nota fiscal)', p: { pedidos: 3 } },
          { t: 'Tenho um sistema que faz quase tudo sozinho', p: { escala: 2 } },
        ],
      },
      {
        p: 'Qual destas frases mais parece com o seu dia a dia?',
        o: [
          { t: '"Perco venda porque demoro para responder"', p: { atendimento: 3 } },
          { t: '"Passo horas digitando pedido e emitindo nota"', p: { pedidos: 3 } },
          { t: '"O cliente nem sabe que minha empresa existe"', p: { presenca: 3 } },
          { t: '"Está tudo funcionando, mas quero crescer sem contratar"', p: { escala: 3 } },
        ],
      },
      {
        p: 'Se você ganhasse 2 horas livres por dia, o que faria com elas?',
        o: [
          { t: 'Atenderia melhor quem já é cliente', p: { atendimento: 1 } },
          { t: 'Venderia mais e cadastraria mais produtos', p: { pedidos: 2 } },
          { t: 'Divulgaria a empresa para conseguir clientes novos', p: { presenca: 2 } },
          { t: 'Planejaria o crescimento do negócio', p: { escala: 2 } },
        ],
      },
      {
        p: 'Quanto você investiria por mês para resolver esse gargalo?',
        o: [
          { t: 'Até R$ 100', p: { presenca: 1 } },
          { t: 'De R$ 100 a R$ 300', p: { atendimento: 1 } },
          { t: 'De R$ 300 a R$ 1.000', p: { pedidos: 1, escala: 1 } },
          { t: 'Mais de R$ 1.000, se der retorno', p: { escala: 2 } },
        ],
      },
    ],
    perfis: {
      atendimento: {
        titulo: 'Seu gargalo é o atendimento no WhatsApp',
        emoji: '💬',
        texto:
          'Você está perdendo tempo (e provavelmente vendas) respondendo as mesmas perguntas o dia inteiro. Um atendente com inteligência artificial no WhatsApp responde na hora, 24 horas por dia, tira dúvidas, passa preço e agenda horário, e só chama você quando precisa.',
        passos: [
          'Liste as 10 perguntas que seus clientes mais fazem.',
          'Defina o que a IA pode resolver sozinha e quando ela deve passar para você.',
          'Comece com um teste de uma semana e compare quantas conversas viraram venda.',
        ],
        cta: { texto: 'Ver como funciona o atendimento com IA', url: `${RO}/atendimento-whatsapp-com-ia/` },
        whats: 'Olá! Fiz o teste no quiz.rendaonline.org e deu que meu gargalo é o atendimento no WhatsApp. Quero saber como funciona o atendimento com IA.',
      },
      pedidos: {
        titulo: 'Seu gargalo é o trabalho manual com pedidos',
        emoji: '📦',
        texto:
          'Copiar pedido de marketplace para planilha, sistema e nota fiscal toma horas e gera erro. Dá para ligar Shopee, Mercado Livre, ERP, nota fiscal e WhatsApp para que o pedido entre, a nota saia e o cliente seja avisado sem ninguém digitar nada.',
        passos: [
          'Anote quanto tempo por dia vai em digitar pedidos e emitir notas.',
          'Liste os sistemas que você usa (marketplaces, ERP, emissor de nota).',
          'Automatize primeiro a etapa que mais se repete.',
        ],
        cta: { texto: 'Ver a automação para Shopee e Mercado Livre', url: `${RO}/automacao-shopee-mercado-livre/` },
        whats: 'Olá! Fiz o teste no quiz.rendaonline.org e deu que perco tempo com pedidos manuais. Quero automatizar meus pedidos e notas.',
      },
      presenca: {
        titulo: 'Seu gargalo é ser encontrado na internet',
        emoji: '📍',
        texto:
          'Antes de automatizar, você precisa de mais clientes chegando. Quem procura seu serviço no Google ou no Instagram e não acha um site com preço, fotos e botão de WhatsApp vai para o concorrente. Um site simples e bem feito, mais o perfil do Google em dia, já mudam o jogo.',
        passos: [
          'Crie ou atualize o seu Perfil da Empresa no Google (é grátis).',
          'Tenha um site com serviços, fotos, endereço e botão de WhatsApp.',
          'Peça avaliações para os clientes satisfeitos.',
        ],
        cta: { texto: 'Ver os serviços de site da WebMedula', url: `${RO}/servicos/` },
        whats: 'Olá! Fiz o teste no quiz.rendaonline.org e deu que minha empresa precisa aparecer mais na internet. Quero um orçamento de site.',
      },
      escala: {
        titulo: 'Seu negócio está pronto para escalar com automação',
        emoji: '🚀',
        texto:
          'O básico já funciona. Agora o ganho está em ligar as ferramentas entre si: CRM, WhatsApp, planilhas, agenda e relatórios conversando sozinhos, para crescer sem aumentar a equipe na mesma proporção.',
        passos: [
          'Mapeie as tarefas que se repetem toda semana.',
          'Escolha uma para automatizar primeiro e meça o tempo economizado.',
          'Faça um diagnóstico gratuito para achar as próximas.',
        ],
        cta: { texto: 'Fazer o diagnóstico de automação grátis', url: `${RO}/diagnostico-automacao/` },
        whats: 'Olá! Fiz o teste no quiz.rendaonline.org e deu que meu negócio está pronto para escalar com automação. Quero conversar sobre isso.',
      },
    },
  },
  {
    slug: 'voce-esta-pronto-para-ganhar-dinheiro-online',
    titulo: 'Teste: você está pronto para ganhar dinheiro online?',
    curto: 'Você está pronto para ganhar dinheiro online?',
    descricao:
      'Descubra em 7 perguntas em que fase você está para ganhar dinheiro na internet e qual é o próximo passo certo para o seu perfil.',
    intro:
      'Tem gente que precisa de uma renda extra rápida, tem gente que já sabe fazer alguma coisa e só falta cliente, e tem quem quer montar um negócio de verdade. Responda as perguntas e veja em que fase você está e o que fazer agora.',
    publico: 'Para quem quer renda online',
    emoji: '💻',
    data: '2026-12-07',
    perguntas: [
      {
        p: 'Hoje, quanto você ganha pela internet?',
        o: [
          { t: 'Nada ainda', p: { zero: 3 } },
          { t: 'Alguns trocados de vez em quando', p: { zero: 1, habilidade: 1 } },
          { t: 'Uma renda extra, mas instável', p: { habilidade: 2 } },
          { t: 'Já vivo disso, mas quero crescer', p: { negocio: 3 } },
        ],
      },
      {
        p: 'O que você já sabe fazer bem?',
        o: [
          { t: 'Ainda não sei o que poderia oferecer', p: { zero: 3 } },
          { t: 'Escrever, editar vídeo, design ou redes sociais', p: { habilidade: 3 } },
          { t: 'Mexer com sites, sistemas ou ferramentas de IA', p: { negocio: 3 } },
          { t: 'Vender e conversar com clientes', p: { habilidade: 1, negocio: 1 } },
        ],
      },
      {
        p: 'Quanto tempo você tem por semana para isso?',
        o: [
          { t: 'Menos de 5 horas', p: { zero: 2 } },
          { t: 'De 5 a 10 horas', p: { habilidade: 2 } },
          { t: 'De 10 a 20 horas', p: { habilidade: 1, negocio: 1 } },
          { t: 'Mais de 20 horas', p: { negocio: 2 } },
        ],
      },
      {
        p: 'O que mais te trava hoje?',
        o: [
          { t: 'Não sei por onde começar', p: { zero: 3 } },
          { t: 'Sei fazer, mas não consigo clientes', p: { habilidade: 3 } },
          { t: 'Não sei quanto cobrar nem como fechar negócio', p: { habilidade: 2, negocio: 1 } },
          { t: 'Faço tudo sozinho e não consigo crescer', p: { negocio: 3 } },
        ],
      },
      {
        p: 'Você já usa inteligência artificial (ChatGPT, Gemini, Claude)?',
        o: [
          { t: 'Nunca usei', p: { zero: 2 } },
          { t: 'Uso para coisas pessoais', p: { zero: 1, habilidade: 1 } },
          { t: 'Uso para trabalhar mais rápido', p: { habilidade: 2 } },
          { t: 'Uso para criar automações e produtos', p: { negocio: 2 } },
        ],
      },
      {
        p: 'Qual meta parece mais com a sua?',
        o: [
          { t: 'Ganhar os primeiros R$ 100 online', p: { zero: 3 } },
          { t: 'Fazer R$ 1.000 a R$ 3.000 por mês de renda extra', p: { habilidade: 3 } },
          { t: 'Largar o emprego e viver da internet', p: { negocio: 2, habilidade: 1 } },
          { t: 'Ter uma empresa com clientes fixos todo mês', p: { negocio: 3 } },
        ],
      },
      {
        p: 'Você toparia investir para acelerar?',
        o: [
          { t: 'Agora não, quero começar com o que é grátis', p: { zero: 3 } },
          { t: 'Um valor pequeno, se tiver retorno claro', p: { habilidade: 2 } },
          { t: 'Sim, se alguém me mostrar o caminho', p: { habilidade: 1, negocio: 2 } },
          { t: 'Sim, quero acompanhamento de perto', p: { negocio: 3 } },
        ],
      },
    ],
    perfis: {
      zero: {
        titulo: 'Você está começando do zero (e tudo bem)',
        emoji: '🌱',
        texto:
          'Seu melhor caminho agora é testar formas simples de ganhar os primeiros reais, sem gastar, enquanto descobre o que gosta de fazer. A inteligência artificial ajuda muito nessa fase: dá para criar textos, posts e ideias de serviço em minutos.',
        passos: [
          'Baixe os 50 prompts grátis e use em pequenos trabalhos.',
          'Cadastre-se em 2 ou 3 plataformas confiáveis de trabalho online.',
          'Separe 30 minutos por dia, todos os dias, por um mês.',
        ],
        cta: { texto: 'Baixar os 50 prompts grátis', url: `${RO}/50-prompts-ia/` },
        cta2: { texto: 'Ver plataformas de trabalho online', url: `${RO}/trabalho-online/` },
      },
      habilidade: {
        titulo: 'Você tem habilidade, o que falta é cliente',
        emoji: '🎯',
        texto:
          'Você já sabe fazer algo que as pessoas pagam para ter. O que trava é se posicionar, montar uma oferta clara, saber quanto cobrar e chegar até quem compra. Com um passo a passo e alguém revisando sua oferta, o primeiro cliente sai bem mais rápido.',
        passos: [
          'Escolha um serviço só e um tipo de cliente.',
          'Monte uma oferta com preço fechado e prazo.',
          'Fale com 10 potenciais clientes por semana.',
        ],
        cta: { texto: 'Conhecer a mentoria', url: `${RO}/mentoria/` },
        cta2: { texto: 'Calcular quanto cobrar por hora', url: `${RO}/ferramentas/quanto-cobrar-por-hora-freelancer/` },
      },
      negocio: {
        titulo: 'Você está pronto para montar um negócio online',
        emoji: '🏗️',
        texto:
          'Você já tem base para vender serviços de maior valor, como sites, automações e atendimento com IA para empresas, com clientes fixos todo mês. O próximo passo é estruturar a oferta, a prospecção e a entrega para não ficar refém de trabalhos avulsos.',
        passos: [
          'Defina um nicho de empresas para atender.',
          'Transforme seu serviço em um pacote com mensalidade.',
          'Monte uma rotina de prospecção e acompanhe os números.',
        ],
        cta: { texto: 'Ver o Programa Primeiro Cliente', url: `${RO}/mentoria/` },
        whats: 'Olá! Fiz o teste no quiz.rendaonline.org e deu que estou pronto para montar um negócio online. Quero saber mais sobre a mentoria.',
      },
    },
  },
  {
    slug: 'seu-curriculo-passa-na-triagem',
    titulo: 'Teste: seu currículo passa na triagem do RH?',
    curto: 'Seu currículo passa na triagem?',
    descricao:
      'Recrutadores olham um currículo por poucos segundos. Responda 8 perguntas e veja se o seu passa na triagem ou vai direto para a pilha do não.',
    intro:
      'Muita gente é descartada não por falta de experiência, mas por um currículo confuso, longo demais ou sem o básico. Responda sobre o seu currículo atual e veja a nota dele, com o que corrigir primeiro.',
    publico: 'Para quem procura emprego',
    emoji: '📄',
    data: '2026-12-07',
    perguntas: [
      {
        p: 'Quantas páginas tem o seu currículo?',
        o: [
          { t: '1 página', p: { bom: 2 } },
          { t: '2 páginas', p: { ajustes: 1 } },
          { t: '3 ou mais', p: { refazer: 2 } },
          { t: 'Não tenho currículo pronto', p: { refazer: 3 } },
        ],
      },
      {
        p: 'Quando foi a última vez que você atualizou?',
        o: [
          { t: 'Neste mês', p: { bom: 2 } },
          { t: 'Neste ano', p: { ajustes: 1 } },
          { t: 'Há mais de um ano', p: { refazer: 2 } },
          { t: 'Nem lembro', p: { refazer: 3 } },
        ],
      },
      {
        p: 'Seu currículo tem um objetivo ou resumo no topo?',
        o: [
          { t: 'Sim, adaptado para cada vaga', p: { bom: 2 } },
          { t: 'Sim, mas é o mesmo para todas', p: { ajustes: 1 } },
          { t: 'Tem só "busco uma oportunidade"', p: { ajustes: 2 } },
          { t: 'Não tem', p: { refazer: 2 } },
        ],
      },
      {
        p: 'Como estão descritas as suas experiências?',
        o: [
          { t: 'Com resultados (ex.: "aumentei as vendas em 20%")', p: { bom: 3 } },
          { t: 'Com as tarefas que eu fazia', p: { ajustes: 2 } },
          { t: 'Só o nome da empresa e o cargo', p: { refazer: 2 } },
          { t: 'Não tenho experiência para colocar', p: { ajustes: 1, refazer: 1 } },
        ],
      },
      {
        p: 'Seus contatos estão certos e profissionais?',
        o: [
          { t: 'Sim: celular com WhatsApp e e-mail com meu nome', p: { bom: 2 } },
          { t: 'Uso um e-mail antigo ou com apelido', p: { ajustes: 2 } },
          { t: 'Coloquei endereço completo, RG e CPF', p: { ajustes: 2 } },
          { t: 'Não tenho certeza', p: { refazer: 1 } },
        ],
      },
      {
        p: 'Em que formato você envia o currículo?',
        o: [
          { t: 'PDF', p: { bom: 2 } },
          { t: 'Arquivo do Word', p: { ajustes: 1 } },
          { t: 'Foto ou print do celular', p: { refazer: 3 } },
          { t: 'Papel impresso', p: { ajustes: 1 } },
        ],
      },
      {
        p: 'Alguém já revisou seu currículo procurando erros de português?',
        o: [
          { t: 'Sim, revisei com cuidado', p: { bom: 2 } },
          { t: 'Dei só uma olhada rápida', p: { ajustes: 1 } },
          { t: 'Nunca revisei', p: { refazer: 2 } },
          { t: 'Escrevi com pressa no celular', p: { refazer: 2 } },
        ],
      },
      {
        p: 'Quantas respostas você recebeu das últimas 10 vagas em que se candidatou?',
        o: [
          { t: '3 ou mais', p: { bom: 3 } },
          { t: '1 ou 2', p: { ajustes: 2 } },
          { t: 'Nenhuma', p: { refazer: 3 } },
          { t: 'Ainda não me candidatei', p: { ajustes: 1 } },
        ],
      },
    ],
    perfis: {
      refazer: {
        titulo: 'Seu currículo está sendo descartado na triagem',
        emoji: '🚨',
        texto:
          'Do jeito que está, é bem provável que o recrutador passe para o próximo em poucos segundos. A boa notícia: não precisa de computador nem de modelo complicado para resolver. Dá para fazer um currículo novo, em PDF e com cara profissional, em poucos minutos pelo celular.',
        passos: [
          'Deixe o currículo com 1 página e em PDF.',
          'Coloque um resumo de 2 linhas no topo, focado na vaga.',
          'Descreva o que você fez em cada emprego, com resultados quando puder.',
        ],
        cta: { texto: 'Fazer meu currículo pelo WhatsApp', url: 'https://curriculo.rendaonline.org/' },
        cta2: { texto: 'Ver o passo a passo grátis', url: `${RO}/como-fazer-curriculo-pelo-celular/` },
      },
      ajustes: {
        titulo: 'Seu currículo precisa de alguns ajustes',
        emoji: '🛠️',
        texto:
          'A base existe, mas alguns detalhes estão tirando suas chances: resumo genérico, experiências sem resultado, contato pouco profissional ou formato errado. Corrigindo isso, a taxa de resposta costuma subir bastante.',
        passos: [
          'Troque o objetivo genérico por um resumo para cada tipo de vaga.',
          'Reescreva as experiências começando com verbos de ação.',
          'Envie sempre em PDF, com um e-mail que tenha seu nome.',
        ],
        cta: { texto: 'Refazer meu currículo pelo WhatsApp', url: 'https://curriculo.rendaonline.org/' },
        cta2: { texto: 'Ver o passo a passo grátis', url: `${RO}/como-fazer-curriculo-pelo-celular/` },
      },
      bom: {
        titulo: 'Seu currículo está no caminho certo',
        emoji: '✅',
        texto:
          'Parabéns: seu currículo tem o que os recrutadores procuram. Para aumentar ainda mais as chances, tenha versões prontas para cada tipo de vaga e atualize sempre que conquistar algo novo.',
        passos: [
          'Monte uma versão do currículo para cada área em que você se candidata.',
          'Atualize o LinkedIn com as mesmas informações.',
          'Prepare-se para a entrevista com exemplos do que você já fez.',
        ],
        cta: { texto: 'Criar uma versão nova pelo WhatsApp', url: 'https://curriculo.rendaonline.org/' },
        cta2: { texto: 'Calcular salário líquido da vaga', url: `${RO}/ferramentas/calculadora-salario-liquido/` },
      },
    },
  },
];

export const testePorSlug = (slug: string) => TESTES.find((t) => t.slug === slug);
