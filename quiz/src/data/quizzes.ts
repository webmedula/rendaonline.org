export interface Pergunta {
  /** Enunciado */
  p: string;
  /** Alternativas */
  o: string[];
  /** Índice da alternativa correta (começa em 0) */
  c: number;
  /** Explicação mostrada depois da resposta */
  e: string;
}

export interface Quiz {
  slug: string;
  titulo: string;
  /** Título curto para cards */
  curto: string;
  categoria: string;
  nivel: 'Fácil' | 'Médio' | 'Difícil';
  /** Meta description (até ~155 caracteres) */
  descricao: string;
  /** Texto de abertura da página */
  intro: string;
  /** Link para um guia ou calculadora do site principal */
  saibaMais?: { texto: string; url: string };
  /** Data de publicação (AAAA-MM-DD) */
  data: string;
  perguntas: Pergunta[];
}

export const QUIZZES: Quiz[] = [
  {
    slug: 'conhecimentos-gerais-facil',
    titulo: 'Quiz de conhecimentos gerais: 10 perguntas fáceis',
    curto: 'Conhecimentos gerais (fácil)',
    categoria: 'conhecimentos-gerais',
    nivel: 'Fácil',
    descricao:
      'Teste sua cultura geral com 10 perguntas fáceis de conhecimentos gerais, com resposta e explicação. Será que você acerta todas?',
    intro:
      'Comece por aqui: dez perguntas de conhecimentos gerais que muita gente acha que sabe, mas erra por distração. Cada resposta vem com uma explicação curta, então você aprende alguma coisa mesmo quando erra.',
    data: '2026-12-06',
    perguntas: [
      {
        p: 'Quantos dias tem um ano bissexto?',
        o: ['365', '366', '364', '360'],
        c: 1,
        e: 'O ano bissexto tem 366 dias porque fevereiro ganha o dia 29. Isso acontece a cada quatro anos para compensar as quase 6 horas a mais que a Terra leva para dar a volta no Sol.',
      },
      {
        p: 'Qual é o maior planeta do Sistema Solar?',
        o: ['Saturno', 'Netuno', 'Júpiter', 'Terra'],
        c: 2,
        e: 'Júpiter é o maior planeta: seu diâmetro é cerca de 11 vezes o da Terra, e caberiam mais de mil Terras dentro dele.',
      },
      {
        p: 'Quem pintou a Mona Lisa?',
        o: ['Leonardo da Vinci', 'Michelangelo', 'Rafael', 'Vincent van Gogh'],
        c: 0,
        e: 'A Mona Lisa foi pintada por Leonardo da Vinci no início do século XVI. Hoje ela fica no Museu do Louvre, em Paris.',
      },
      {
        p: 'Qual oceano banha o litoral brasileiro?',
        o: ['Pacífico', 'Índico', 'Ártico', 'Atlântico'],
        c: 3,
        e: 'Todo o litoral do Brasil, com mais de 7 mil quilômetros, é banhado pelo Oceano Atlântico.',
      },
      {
        p: 'Quantos lados tem um hexágono?',
        o: ['5', '6', '7', '8'],
        c: 1,
        e: 'O prefixo "hexa" vem do grego e quer dizer seis. Os alvéolos das colmeias de abelhas têm formato de hexágono.',
      },
      {
        p: 'Qual é a fórmula química da água?',
        o: ['CO₂', 'O₂', 'H₂O', 'NaCl'],
        c: 2,
        e: 'Cada molécula de água tem dois átomos de hidrogênio (H) e um de oxigênio (O). CO₂ é gás carbônico, O₂ é oxigênio e NaCl é o sal de cozinha.',
      },
      {
        p: 'Em que continente fica o Egito?',
        o: ['África', 'Ásia', 'Europa', 'Oceania'],
        c: 0,
        e: 'O Egito fica no nordeste da África. Só a Península do Sinai, a leste do Canal de Suez, fica na Ásia.',
      },
      {
        p: 'Qual é o animal terrestre mais rápido do mundo?',
        o: ['Leão', 'Cavalo', 'Antílope', 'Guepardo'],
        c: 3,
        e: 'O guepardo (ou chita) passa dos 100 km/h em arrancadas curtas, mas só aguenta essa velocidade por algumas centenas de metros.',
      },
      {
        p: 'Quantos minutos tem um dia?',
        o: ['1.200', '1.440', '2.400', '1.000'],
        c: 1,
        e: 'São 24 horas de 60 minutos cada: 24 × 60 = 1.440 minutos.',
      },
      {
        p: 'Qual instrumento mede a temperatura?',
        o: ['Barômetro', 'Higrômetro', 'Termômetro', 'Anemômetro'],
        c: 2,
        e: 'O termômetro mede a temperatura. O barômetro mede a pressão do ar, o higrômetro mede a umidade e o anemômetro mede a velocidade do vento.',
      },
    ],
  },
  {
    slug: 'conhecimentos-gerais-dificil',
    titulo: 'Quiz de conhecimentos gerais difícil: só 1 em 10 gabarita',
    curto: 'Conhecimentos gerais (difícil)',
    categoria: 'conhecimentos-gerais',
    nivel: 'Difícil',
    descricao:
      'Quiz de conhecimentos gerais difícil com 10 perguntas de ciência, história e geografia. Veja a resposta e a explicação de cada uma.',
    intro:
      'Agora o nível sobe. São dez perguntas de ciência, história e geografia que costumam derrubar quem vai no chute. Responda com calma: a explicação de cada uma aparece logo depois.',
    data: '2026-12-06',
    perguntas: [
      {
        p: 'Qual é o menor país do mundo em área?',
        o: ['Mônaco', 'San Marino', 'Vaticano', 'Liechtenstein'],
        c: 2,
        e: 'O Vaticano tem cerca de 0,44 km², menos que muitos bairros. Fica dentro de Roma, na Itália, e é a sede da Igreja Católica.',
      },
      {
        p: 'Qual elemento químico tem o símbolo "Au"?',
        o: ['Ouro', 'Prata', 'Alumínio', 'Argônio'],
        c: 0,
        e: 'Au vem do latim "aurum", que quer dizer ouro. A prata é Ag (argentum), o alumínio é Al e o argônio é Ar.',
      },
      {
        p: 'Em que ano o ser humano pisou na Lua pela primeira vez?',
        o: ['1961', '1965', '1972', '1969'],
        c: 3,
        e: 'Foi em 20 de julho de 1969, na missão Apollo 11. Neil Armstrong foi o primeiro a descer, seguido de Buzz Aldrin.',
      },
      {
        p: 'Qual é o osso mais longo do corpo humano?',
        o: ['Tíbia', 'Fêmur', 'Úmero', 'Rádio'],
        c: 1,
        e: 'O fêmur, o osso da coxa, é o mais longo e também um dos mais resistentes do corpo.',
      },
      {
        p: 'Quem escreveu "Dom Quixote"?',
        o: ['Luís de Camões', 'William Shakespeare', 'Miguel de Cervantes', 'Dante Alighieri'],
        c: 2,
        e: 'Dom Quixote é do espanhol Miguel de Cervantes, publicado em duas partes, em 1605 e 1615. É considerado um dos primeiros romances modernos.',
      },
      {
        p: 'Qual é a montanha mais alta do mundo em relação ao nível do mar?',
        o: ['Monte Everest', 'K2', 'Aconcágua', 'Kilimanjaro'],
        c: 0,
        e: 'O Everest, na fronteira entre Nepal e China, tem 8.849 metros. O K2 é o segundo mais alto, com cerca de 8.611 metros.',
      },
      {
        p: 'Qual é a capital da Austrália?',
        o: ['Sydney', 'Melbourne', 'Perth', 'Canberra'],
        c: 3,
        e: 'A capital é Canberra. A cidade foi planejada justamente para acabar com a disputa entre Sydney e Melbourne, as duas maiores do país.',
      },
      {
        p: 'Quantos ossos tem o corpo de um adulto?',
        o: ['186', '206', '226', '256'],
        c: 1,
        e: 'Um adulto tem 206 ossos. Bebês nascem com cerca de 300, e muitos deles se fundem ao longo do crescimento.',
      },
      {
        p: 'Qual gás é o mais abundante na atmosfera da Terra?',
        o: ['Oxigênio', 'Gás carbônico', 'Nitrogênio', 'Argônio'],
        c: 2,
        e: 'O nitrogênio forma cerca de 78% do ar. O oxigênio vem em segundo, com uns 21%, e o gás carbônico é menos de 0,1%.',
      },
      {
        p: 'Qual é, aproximadamente, a velocidade da luz no vácuo?',
        o: ['300 mil km por segundo', '30 mil km por segundo', '3 mil km por segundo', '3 milhões de km por segundo'],
        c: 0,
        e: 'A luz percorre cerca de 299.792 km por segundo. Nessa velocidade, daria mais de sete voltas na Terra em um segundo.',
      },
    ],
  },
  {
    slug: 'geografia-do-brasil',
    titulo: 'Quiz de geografia do Brasil: estados, capitais e biomas',
    curto: 'Geografia do Brasil',
    categoria: 'brasil',
    nivel: 'Médio',
    descricao:
      'Quanto você sabe sobre o Brasil? Quiz de geografia com 10 perguntas sobre estados, capitais, regiões e biomas, com explicação.',
    intro:
      'O Brasil é o quinto maior país do mundo em área, e pouca gente conhece bem o próprio mapa. Teste o que você sabe sobre estados, capitais, regiões e biomas brasileiros.',
    data: '2026-12-06',
    perguntas: [
      {
        p: 'Quantos estados tem o Brasil?',
        o: ['25', '27', '26', '28'],
        c: 2,
        e: 'São 26 estados mais o Distrito Federal, que não é estado. Juntos, formam as 27 unidades da federação.',
      },
      {
        p: 'Qual é a capital do Tocantins?',
        o: ['Palmas', 'Araguaína', 'Porto Velho', 'Boa Vista'],
        c: 0,
        e: 'Palmas é a capital do Tocantins, o estado mais novo do país, criado pela Constituição de 1988. A cidade foi fundada em 1989.',
      },
      {
        p: 'Qual é o maior estado brasileiro em área?',
        o: ['Pará', 'Mato Grosso', 'Minas Gerais', 'Amazonas'],
        c: 3,
        e: 'O Amazonas tem cerca de 1,56 milhão de km², quase um quinto do território nacional. O Pará vem em segundo.',
      },
      {
        p: 'Qual é o menor estado brasileiro em área?',
        o: ['Alagoas', 'Sergipe', 'Rio de Janeiro', 'Espírito Santo'],
        c: 1,
        e: 'Sergipe tem cerca de 21,9 mil km². O Distrito Federal é ainda menor, mas não conta como estado.',
      },
      {
        p: 'Qual é o ponto mais alto do Brasil?',
        o: ['Pico da Bandeira', 'Monte Roraima', 'Pico da Neblina', 'Pico das Agulhas Negras'],
        c: 2,
        e: 'O Pico da Neblina, no Amazonas, perto da fronteira com a Venezuela, tem cerca de 2.995 metros.',
      },
      {
        p: 'Em quantas regiões o IBGE divide o Brasil?',
        o: ['4', '5', '6', '7'],
        c: 1,
        e: 'São cinco regiões: Norte, Nordeste, Centro-Oeste, Sudeste e Sul.',
      },
      {
        p: 'Qual destes estados NÃO tem litoral?',
        o: ['Piauí', 'Sergipe', 'Paraná', 'Goiás'],
        c: 3,
        e: 'Goiás fica no Centro-Oeste, sem saída para o mar. O Piauí tem o menor litoral entre os estados costeiros, com cerca de 66 km.',
      },
      {
        p: 'Qual bioma ocupa a maior parte do território brasileiro?',
        o: ['Amazônia', 'Cerrado', 'Mata Atlântica', 'Caatinga'],
        c: 0,
        e: 'A Amazônia cobre quase metade do país. O Cerrado é o segundo maior bioma brasileiro.',
      },
      {
        p: 'Qual é a capital de Rondônia?',
        o: ['Rio Branco', 'Macapá', 'Porto Velho', 'Boa Vista'],
        c: 2,
        e: 'Porto Velho é a capital de Rondônia. Rio Branco é a do Acre, Macapá a do Amapá e Boa Vista a de Roraima.',
      },
      {
        p: 'Qual é a cidade mais populosa do Brasil?',
        o: ['Rio de Janeiro', 'São Paulo', 'Brasília', 'Salvador'],
        c: 1,
        e: 'São Paulo tem mais de 11 milhões de habitantes, segundo o Censo 2022 do IBGE. Brasília aparece em terceiro, depois do Rio.',
      },
    ],
  },
  {
    slug: 'historia-do-brasil',
    titulo: 'Quiz de história do Brasil: do descobrimento à Constituição',
    curto: 'História do Brasil',
    categoria: 'brasil',
    nivel: 'Médio',
    descricao:
      'Quiz de história do Brasil com 10 perguntas: descobrimento, independência, abolição, República e Constituição de 1988, com explicação.',
    intro:
      'Das caravelas de Cabral à Constituição de 1988: dez perguntas sobre os momentos que todo mundo estudou na escola. Veja quantas datas e nomes você ainda lembra.',
    data: '2026-12-06',
    perguntas: [
      {
        p: 'Em que ano a esquadra de Pedro Álvares Cabral chegou ao Brasil?',
        o: ['1492', '1500', '1520', '1530'],
        c: 1,
        e: 'A frota de Cabral chegou ao litoral da Bahia em 22 de abril de 1500. 1492 é o ano da chegada de Colombo à América.',
      },
      {
        p: 'Quem proclamou a independência do Brasil?',
        o: ['Dom João VI', 'Tiradentes', 'Dom Pedro I', 'Dom Pedro II'],
        c: 2,
        e: 'Dom Pedro I proclamou a independência em 7 de setembro de 1822, às margens do riacho Ipiranga, em São Paulo.',
      },
      {
        p: 'Qual lei aboliu a escravidão no Brasil?',
        o: ['Lei Áurea', 'Lei do Ventre Livre', 'Lei dos Sexagenários', 'Lei Eusébio de Queirós'],
        c: 0,
        e: 'A Lei Áurea foi assinada pela Princesa Isabel em 13 de maio de 1888. O Brasil foi o último país das Américas a abolir a escravidão.',
      },
      {
        p: 'Em que ano foi proclamada a República?',
        o: ['1822', '1888', '1930', '1889'],
        c: 3,
        e: 'A República foi proclamada em 15 de novembro de 1889, pelo marechal Deodoro da Fonseca, encerrando o Império.',
      },
      {
        p: 'Quem foi o primeiro presidente do Brasil?',
        o: ['Floriano Peixoto', 'Deodoro da Fonseca', 'Prudente de Morais', 'Getúlio Vargas'],
        c: 1,
        e: 'Deodoro da Fonseca chefiou o governo provisório e foi eleito presidente pelo Congresso em 1891. Prudente de Morais foi o primeiro eleito pelo voto direto.',
      },
      {
        p: 'Qual cidade foi a primeira capital do Brasil?',
        o: ['Rio de Janeiro', 'São Paulo', 'Recife', 'Salvador'],
        c: 3,
        e: 'Salvador foi capital de 1549 a 1763. Depois a capital passou para o Rio de Janeiro e, em 1960, para Brasília.',
      },
      {
        p: 'Em que ano Brasília foi inaugurada?',
        o: ['1960', '1950', '1964', '1970'],
        c: 0,
        e: 'Brasília foi inaugurada em 21 de abril de 1960, no governo de Juscelino Kubitschek, depois de pouco mais de três anos de obras.',
      },
      {
        p: 'Tiradentes é lembrado por participar de qual movimento?',
        o: ['Revolta da Vacina', 'Guerra de Canudos', 'Inconfidência Mineira', 'Revolução Farroupilha'],
        c: 2,
        e: 'Tiradentes participou da Inconfidência Mineira, contra o domínio português. Foi executado em 21 de abril de 1792, data que virou feriado nacional.',
      },
      {
        p: 'Qual presidente criou a CLT, a Consolidação das Leis do Trabalho?',
        o: ['Juscelino Kubitschek', 'Getúlio Vargas', 'Eurico Gaspar Dutra', 'João Goulart'],
        c: 1,
        e: 'A CLT foi criada por Getúlio Vargas em 1943 e reuniu as leis trabalhistas que existiam até então.',
      },
      {
        p: 'Em que ano foi promulgada a Constituição que está em vigor hoje?',
        o: ['1967', '1985', '1991', '1988'],
        c: 3,
        e: 'A Constituição atual foi promulgada em 5 de outubro de 1988 e ficou conhecida como "Constituição Cidadã".',
      },
    ],
  },
  {
    slug: 'portugues-voce-escreve-certo',
    titulo: 'Quiz de português: você escreve certo? 10 palavras que confundem',
    curto: 'Você escreve certo?',
    categoria: 'portugues',
    nivel: 'Fácil',
    descricao:
      'Exceção ou excessão? Mas ou mais? Teste sua ortografia com 10 perguntas de português que confundem muita gente, com explicação.',
    intro:
      'Exceção ou excessão? Mau ou mal? Há ou a? São erros que aparecem em mensagens, currículos e até em placas. Faça o teste e veja a regra por trás de cada resposta.',
    data: '2026-12-06',
    perguntas: [
      {
        p: 'Qual é a forma correta?',
        o: ['Excessão', 'Exceção', 'Eceção', 'Exseção'],
        c: 1,
        e: 'O certo é "exceção", com xc e ç. A confusão vem de "excesso", que é escrito com ss.',
      },
      {
        p: 'Complete: "Eu queria ir, ___ choveu."',
        o: ['mais', 'mas', 'más', 'maz'],
        c: 1,
        e: '"Mas" indica oposição e pode ser trocado por "porém". "Mais" é o contrário de menos, e "más" é o feminino plural de mau.',
      },
      {
        p: 'Complete a pergunta: "___ você não veio ontem?"',
        o: ['Porque', 'Porquê', 'Por que', 'Por quê'],
        c: 2,
        e: 'No começo de pergunta, usa-se "por que", separado e sem acento. "Por quê" vai no fim da frase, "porque" é para explicar e "porquê" é substantivo ("o porquê").',
      },
      {
        p: 'Qual é a forma correta?',
        o: ['Com certeza', 'Concerteza', 'Comcerteza', 'Con certeza'],
        c: 0,
        e: '"Com certeza" é sempre escrito separado, como "com cuidado" ou "com calma". "Concerteza" não existe.',
      },
      {
        p: 'Complete: "Ele saiu ___ dez minutos."',
        o: ['a', 'à', 'há', 'á'],
        c: 2,
        e: 'Para tempo que já passou, usa-se "há" (do verbo haver). Dica: se der para trocar por "faz", é "há". Para o futuro, usa-se "a": "daqui a dez minutos".',
      },
      {
        p: 'Qual é a forma correta?',
        o: ['Previlégio', 'Privilégeo', 'Privilégio', 'Previlégeo'],
        c: 2,
        e: 'O certo é "privilégio", com i nas duas primeiras sílabas. A palavra vem do latim "privilegium".',
      },
      {
        p: 'Complete: "Ele não é um ___ aluno."',
        o: ['mal', 'mau', 'mál', 'mao'],
        c: 1,
        e: '"Mau" é adjetivo e é o contrário de "bom". "Mal" é o contrário de "bem". Se der para trocar por "bom", use "mau".',
      },
      {
        p: 'Qual é a forma correta?',
        o: ['Beneficiente', 'Benefiscente', 'Beneficiênte', 'Beneficente'],
        c: 3,
        e: 'O certo é "beneficente", sem o i depois do c. Vem de "beneficência".',
      },
      {
        p: 'Complete: "A ___ de cinema começa às 20h."',
        o: ['seção', 'cessão', 'sessão', 'secção'],
        c: 2,
        e: '"Sessão" é o tempo que dura um evento (sessão de cinema, de terapia). "Seção" é uma divisão ou setor (seção de frios) e "cessão" é o ato de ceder.',
      },
      {
        p: 'Complete: "Pode ___ a luz, por favor?"',
        o: ['acender', 'ascender', 'asender', 'acsender'],
        c: 0,
        e: '"Acender" é pôr fogo ou ligar a luz. "Ascender" quer dizer subir, como em "ascender na carreira".',
      },
    ],
  },
  {
    slug: 'portugues-crase-e-concordancia',
    titulo: 'Quiz de crase e concordância: teste seu português',
    curto: 'Crase e concordância',
    categoria: 'portugues',
    nivel: 'Difícil',
    descricao:
      'Vou à praia ou vou a praia? Faz ou fazem dez anos? Quiz com 10 perguntas de crase e concordância, com a regra explicada.',
    intro:
      'Crase e concordância são os pontos que mais derrubam candidatos em concursos e redações. Responda as dez perguntas e veja a regra de cada uma explicada em uma frase.',
    data: '2026-12-06',
    perguntas: [
      {
        p: 'Complete: "Vou ___ praia no fim de semana."',
        o: ['a', 'à', 'á', 'há'],
        c: 1,
        e: 'Quem vai, vai a algum lugar, e "praia" pede o artigo "a". A preposição a mais o artigo a viram "à". Dica: troque por um masculino. "Vou ao clube" confirma a crase.',
      },
      {
        p: 'Complete: "Ele foi ao trabalho ___ pé."',
        o: ['à', 'há', 'a', 'á'],
        c: 2,
        e: 'Não existe crase antes de palavra masculina como "pé". O certo é "a pé", assim como "a cavalo".',
      },
      {
        p: 'Complete: "Entreguei o documento ___ diretora."',
        o: ['a', 'à', 'há', 'as'],
        c: 1,
        e: 'Quem entrega, entrega algo a alguém, e "diretora" leva o artigo "a". Com o masculino ficaria "ao diretor", então é "à diretora".',
      },
      {
        p: 'Complete: "A loja abre das 8h ___ 18h."',
        o: ['as', 'a', 'à', 'às'],
        c: 3,
        e: 'Em horas determinadas, usa-se crase: "às 18h". Como começa com "das" (de + as), o par certo é "das... às".',
      },
      {
        p: 'Qual frase está correta?',
        o: ['Fazem dez anos que não o vejo.', 'Faz dez anos que não o vejo.', 'Fazem-se dez anos que não o vejo.', 'Faziam dez anos que não o vejo.'],
        c: 1,
        e: 'Quando indica tempo, o verbo "fazer" é impessoal e fica sempre no singular: "faz dez anos", "faz dois meses".',
      },
      {
        p: 'Qual frase está correta?',
        o: ['Haviam muitas pessoas na fila.', 'Houveram muitas pessoas na fila.', 'Havia muitas pessoas na fila.', 'Haverão muitas pessoas na fila.'],
        c: 2,
        e: 'No sentido de existir, o verbo "haver" é impessoal e fica no singular: "havia muitas pessoas", "houve problemas".',
      },
      {
        p: 'Complete: "Seguem ___ as fotos do evento."',
        o: ['anexas', 'anexo', 'anexos', 'em anexas'],
        c: 0,
        e: '"Anexo" é adjetivo e concorda com o substantivo: "seguem anexas as fotos", "segue anexo o contrato". A forma "em anexo" não varia.',
      },
      {
        p: 'Complete: "Ela ficou ___ preocupada com a notícia."',
        o: ['meia', 'meio', 'meias', 'mei'],
        c: 1,
        e: 'Quando quer dizer "um pouco", "meio" é advérbio e não varia: "ela ficou meio preocupada". "Meia" é usado para metade: "meia hora".',
      },
      {
        p: 'Qual frase está correta?',
        o: ['É proibido a entrada.', 'São proibida a entrada.', 'É proibidos a entrada.', 'É proibida a entrada.'],
        c: 3,
        e: 'Com artigo ("a entrada"), o adjetivo concorda: "é proibida a entrada". Sem artigo, fica no masculino: "é proibido entrada".',
      },
      {
        p: 'Pela norma culta, qual frase está correta?',
        o: ['Vende-se casas.', 'Vendem-se casas.', 'Vendesse casas.', 'Vende-se as casas.'],
        c: 1,
        e: 'Com "se" apassivador, o verbo concorda com o sujeito: casas são vendidas, então "vendem-se casas". No singular, "vende-se uma casa".',
      },
    ],
  },
  {
    slug: 'matematica-do-dia-a-dia',
    titulo: 'Quiz de matemática do dia a dia: porcentagem, desconto e juros',
    curto: 'Matemática do dia a dia',
    categoria: 'matematica',
    nivel: 'Médio',
    descricao:
      'Você faz conta de cabeça? Quiz com 10 perguntas de porcentagem, desconto, juros e regra de três, com a conta explicada passo a passo.',
    intro:
      'Desconto na loja, parcela sem juros, consumo do carro, receita para mais gente: a matemática que usamos todo dia. Faça as contas de cabeça (ou no papel) e confira a resolução de cada uma.',
    saibaMais: { texto: 'Calculadora de juros compostos', url: 'https://rendaonline.org/ferramentas/calculadora-juros-compostos/' },
    data: '2026-12-06',
    perguntas: [
      {
        p: 'Quanto é 10% de R$ 250?',
        o: ['R$ 2,50', 'R$ 25', 'R$ 0,25', 'R$ 250'],
        c: 1,
        e: 'Para achar 10%, basta dividir por 10: 250 ÷ 10 = 25.',
      },
      {
        p: 'Um produto de R$ 80 está com 25% de desconto. Quanto você paga?',
        o: ['R$ 55', 'R$ 65', 'R$ 60', 'R$ 20'],
        c: 2,
        e: '25% é um quarto: 80 ÷ 4 = 20 de desconto. 80 − 20 = R$ 60.',
      },
      {
        p: 'R$ 1.000 aplicados a 1% ao mês, em juros simples, rendem quanto de juros em 12 meses?',
        o: ['R$ 120', 'R$ 100', 'R$ 112', 'R$ 12'],
        c: 0,
        e: 'Nos juros simples, o juro de cada mês é sempre sobre o valor inicial: 1% de 1.000 = 10 por mês. 10 × 12 = R$ 120.',
      },
      {
        p: 'R$ 1.000 aplicados a 10% ao ano, em juros compostos, viram quanto em 2 anos?',
        o: ['R$ 1.200', 'R$ 1.100', 'R$ 1.220', 'R$ 1.210'],
        c: 3,
        e: 'No primeiro ano: 1.000 + 10% = 1.100. No segundo, os 10% são sobre 1.100: 1.100 + 110 = R$ 1.210. Esse "juro sobre juro" é o que faz o dinheiro crescer mais rápido.',
      },
      {
        p: 'Um preço sobe 50% e depois cai 50%. O que acontece?',
        o: ['Volta ao preço original', 'Fica 25% mais caro', 'Fica 25% mais barato', 'Fica 50% mais barato'],
        c: 2,
        e: 'Exemplo: R$ 100 sobe 50% e vai a R$ 150. Cair 50% de 150 dá R$ 75. No fim, ficou 25% mais barato que o começo.',
      },
      {
        p: 'Um carro faz 12 km por litro. Quantos litros ele gasta para rodar 300 km?',
        o: ['20 litros', '25 litros', '30 litros', '36 litros'],
        c: 1,
        e: 'Basta dividir a distância pelo consumo: 300 ÷ 12 = 25 litros.',
      },
      {
        p: 'Três quartos de uma hora são quantos minutos?',
        o: ['34', '40', '75', '45'],
        c: 3,
        e: 'Um quarto de hora são 15 minutos (60 ÷ 4). Três quartos: 15 × 3 = 45 minutos.',
      },
      {
        p: 'Qual é a média das notas 6, 8 e 10?',
        o: ['8', '7', '9', '24'],
        c: 0,
        e: 'Soma tudo e divide pela quantidade: (6 + 8 + 10) ÷ 3 = 24 ÷ 3 = 8.',
      },
      {
        p: 'Uma receita para 4 pessoas leva 300 g de farinha. Quanto vai para 10 pessoas?',
        o: ['600 g', '900 g', '750 g', '1 kg'],
        c: 2,
        e: 'Regra de três: 300 g ÷ 4 = 75 g por pessoa. 75 × 10 = 750 g.',
      },
      {
        p: 'Uma TV custa R$ 1.200 em 12 vezes sem juros ou R$ 1.080 à vista. Qual é o desconto à vista?',
        o: ['8%', '12%', '12,5%', '10%'],
        c: 3,
        e: 'A diferença é R$ 120. 120 ÷ 1.200 = 0,10, ou seja, 10% de desconto. Se o dinheiro parado rende menos que isso no período, pagar à vista compensa.',
      },
    ],
  },
  {
    slug: 'educacao-financeira',
    titulo: 'Quiz de educação financeira: você sabe cuidar do seu dinheiro?',
    curto: 'Educação financeira',
    categoria: 'dinheiro',
    nivel: 'Médio',
    descricao:
      'Selic, IPCA, FGC, rotativo do cartão e reserva de emergência: teste sua educação financeira com 10 perguntas e explicações simples.',
    intro:
      'Selic, IPCA, CET, rotativo do cartão: esses termos aparecem toda hora no noticiário e no extrato do banco. Veja o quanto você entende do assunto e aprenda o básico para não perder dinheiro.',
    saibaMais: { texto: 'Calculadora de juros de dívida e portabilidade', url: 'https://rendaonline.org/ferramentas/calculadora-juros-divida/' },
    data: '2026-12-06',
    perguntas: [
      {
        p: 'O que é uma reserva de emergência?',
        o: [
          'Dinheiro investido em ações para ganhar mais',
          'Dinheiro guardado, fácil de sacar, para cobrir imprevistos',
          'O limite do cheque especial',
          'O saldo do FGTS',
        ],
        c: 1,
        e: 'É um dinheiro guardado em aplicação segura e de resgate rápido para cobrir desemprego, doença ou conserto inesperado. A recomendação comum é juntar de 3 a 6 meses de gastos, ou mais para quem é autônomo.',
      },
      {
        p: 'Entre as dívidas mais comuns, qual costuma ter os juros mais altos?',
        o: ['Financiamento imobiliário', 'Consignado do INSS', 'Rotativo do cartão de crédito', 'Financiamento de carro'],
        c: 2,
        e: 'O rotativo do cartão e o cheque especial têm os maiores juros do mercado, segundo o Banco Central, muitas vezes acima de 100% ao ano. O financiamento imobiliário e o consignado estão entre os mais baratos.',
      },
      {
        p: 'O que o FGC (Fundo Garantidor de Créditos) garante?',
        o: [
          'O valor de ações compradas na bolsa',
          'Depósitos e investimentos como poupança e CDB, até R$ 250 mil por CPF em cada instituição',
          'Qualquer investimento, sem limite',
          'Apenas o saldo da conta salário',
        ],
        c: 1,
        e: 'Se um banco quebrar, o FGC devolve até R$ 250 mil por CPF em cada instituição, com teto de R$ 1 milhão a cada quatro anos. Cobre poupança, CDB, LCI e LCA, mas não ações nem fundos.',
      },
      {
        p: 'Qual é o índice oficial de inflação do Brasil?',
        o: ['IGP-M', 'Selic', 'CDI', 'IPCA'],
        c: 3,
        e: 'O IPCA, medido pelo IBGE, é o índice usado na meta de inflação do governo. O IGP-M é muito usado em contratos de aluguel.',
      },
      {
        p: 'O que é a taxa Selic?',
        o: [
          'A taxa básica de juros da economia, definida pelo Banco Central',
          'O imposto cobrado sobre investimentos',
          'A taxa que os bancos cobram no cartão',
          'O índice que corrige o salário mínimo',
        ],
        c: 0,
        e: 'A Selic é a taxa básica de juros, definida pelo Copom do Banco Central a cada 45 dias, mais ou menos. Ela influencia os juros dos empréstimos e o rendimento de muitos investimentos.',
      },
      {
        p: 'A poupança paga Imposto de Renda para pessoa física?',
        o: ['Sim, 15% sobre o rendimento', 'Sim, 22,5% sobre o rendimento', 'Não, é isenta', 'Só acima de R$ 10 mil'],
        c: 2,
        e: 'O rendimento da poupança é isento de Imposto de Renda para pessoa física. Mesmo assim, ela costuma render menos que outras aplicações seguras, como o Tesouro Selic.',
      },
      {
        p: 'Na regra 50-30-20 de orçamento, para que servem os 20%?',
        o: ['Lazer', 'Contas fixas, como aluguel', 'Compras no cartão', 'Guardar e investir (ou quitar dívidas)'],
        c: 3,
        e: 'A regra sugere 50% da renda para necessidades, 30% para desejos e 20% para poupar, investir ou pagar dívidas. É um ponto de partida, não uma lei.',
      },
      {
        p: 'O que é o CET em um empréstimo?',
        o: [
          'O Custo Efetivo Total: juros mais tarifas, seguros e impostos',
          'O valor da primeira parcela',
          'A taxa de juros do mês',
          'O nome do contrato no cartório',
        ],
        c: 0,
        e: 'O CET soma tudo o que você paga: juros, tarifas, seguros e IOF. Para comparar empréstimos, olhe o CET, não só a taxa de juros.',
      },
      {
        p: 'O que acontece quando você paga só o valor mínimo da fatura do cartão?',
        o: [
          'Nada, o restante fica para o mês seguinte sem custo',
          'O restante entra no rotativo e passa a ter juros altos',
          'O cartão é cancelado na hora',
          'O banco desconta o restante do FGTS',
        ],
        c: 1,
        e: 'O saldo vai para o rotativo, com juros altos, e depois de um mês o banco precisa oferecer um parcelamento. Desde 2024, a lei limita os juros e encargos dessa dívida a 100% do valor original.',
      },
      {
        p: 'Investindo um pouco todo mês, o que mais faz o dinheiro crescer no longo prazo?',
        o: ['Trocar de banco todo ano', 'Sacar os rendimentos todo mês', 'Os juros compostos e o tempo', 'Guardar o dinheiro em casa'],
        c: 2,
        e: 'Com juros compostos, o rendimento de cada mês passa a render também. Quanto mais tempo o dinheiro fica aplicado, maior o efeito.',
      },
    ],
  },
  {
    slug: 'direitos-do-trabalhador',
    titulo: 'Quiz dos direitos do trabalhador: férias, 13º, FGTS e hora extra',
    curto: 'Direitos do trabalhador',
    categoria: 'dinheiro',
    nivel: 'Médio',
    descricao:
      'Você conhece seus direitos na CLT? Quiz com 10 perguntas sobre férias, 13º salário, FGTS, hora extra e aviso prévio, com explicação.',
    intro:
      'Quem trabalha com carteira assinada tem uma série de direitos garantidos pela CLT e pela Constituição. Responda as dez perguntas e descubra se você sabe o que é seu por lei.',
    saibaMais: { texto: 'Calculadora de rescisão', url: 'https://rendaonline.org/ferramentas/calculadora-rescisao/' },
    data: '2026-12-06',
    perguntas: [
      {
        p: 'Nas férias, o trabalhador recebe o salário mais quanto de adicional?',
        o: ['Nada a mais', 'Um terço do salário', 'Metade do salário', 'Um salário inteiro'],
        c: 1,
        e: 'A Constituição garante o "terço de férias": além do salário do mês, o trabalhador recebe um adicional de 1/3.',
      },
      {
        p: 'Quanto a empresa deposita de FGTS por mês para um empregado comum?',
        o: ['5% do salário', '10% do salário', '11% do salário', '8% do salário'],
        c: 3,
        e: 'O depósito é de 8% do salário bruto, pago pela empresa (não é descontado do trabalhador). Para jovem aprendiz, é 2%.',
      },
      {
        p: 'Até quando deve ser paga a segunda parcela do 13º salário?',
        o: ['30 de novembro', '31 de dezembro', '20 de dezembro', '10 de janeiro'],
        c: 2,
        e: 'A primeira parcela vai até 30 de novembro e a segunda até 20 de dezembro. É na segunda que saem os descontos de INSS e Imposto de Renda.',
      },
      {
        p: 'Depois de quantos meses de trabalho o empregado ganha direito a 30 dias de férias?',
        o: ['12 meses', '6 meses', '10 meses', '24 meses'],
        c: 0,
        e: 'A cada 12 meses trabalhados (o período aquisitivo), o empregado tem direito a 30 dias de férias, que a empresa deve dar nos 12 meses seguintes.',
      },
      {
        p: 'Qual é o adicional mínimo da hora extra em dia normal de trabalho?',
        o: ['20%', '50%', '100%', '30%'],
        c: 1,
        e: 'A Constituição garante pelo menos 50% a mais sobre o valor da hora normal. Muitas convenções coletivas pagam mais, e domingos e feriados costumam ter 100%.',
      },
      {
        p: 'Qual é o aviso prévio mínimo?',
        o: ['15 dias', '45 dias', '60 dias', '30 dias'],
        c: 3,
        e: 'O mínimo é de 30 dias. Quando a empresa demite, somam-se 3 dias por ano completo trabalhado, até o máximo de 90 dias.',
      },
      {
        p: 'Na demissão sem justa causa, qual é a multa sobre o saldo do FGTS?',
        o: ['10%', '20%', '40%', '50%'],
        c: 2,
        e: 'A empresa paga multa de 40% sobre o total depositado no FGTS durante o contrato. Na demissão por acordo, a multa cai para 20%.',
      },
      {
        p: 'Qual é a jornada máxima semanal de trabalho prevista na Constituição?',
        o: ['44 horas', '40 horas', '48 horas', '36 horas'],
        c: 0,
        e: 'O limite é de 8 horas por dia e 44 horas por semana. O que passar disso é hora extra.',
      },
      {
        p: 'Quantos dias dura a licença-maternidade padrão?',
        o: ['90 dias', '120 dias', '150 dias', '200 dias'],
        c: 1,
        e: 'A licença padrão é de 120 dias. Empresas do programa Empresa Cidadã podem estender para 180 dias.',
      },
      {
        p: 'Qual é o adicional noturno mínimo para o trabalhador urbano?',
        o: ['10%', '50%', '25%', '20%'],
        c: 3,
        e: 'Para quem trabalha na cidade entre 22h e 5h, o adicional é de pelo menos 20% sobre a hora normal, e a hora noturna conta como 52 minutos e 30 segundos.',
      },
    ],
  },
  {
    slug: 'internet-e-seguranca-digital',
    titulo: 'Quiz de internet e segurança digital: você cairia em um golpe?',
    curto: 'Internet e segurança',
    categoria: 'tecnologia',
    nivel: 'Fácil',
    descricao:
      'Phishing, senha forte, Pix e cadeado no navegador: teste seus conhecimentos de internet e segurança digital com 10 perguntas.',
    intro:
      'Golpes pelo WhatsApp, links falsos e senhas fracas fazem vítimas todos os dias. Responda as dez perguntas e veja se você está protegido, com uma dica prática em cada resposta.',
    data: '2026-12-06',
    perguntas: [
      {
        p: 'O que significa "www" nos endereços de sites?',
        o: ['World Wide Web', 'Web World Wide', 'World Web Window', 'Wide Web World'],
        c: 0,
        e: '"World Wide Web" quer dizer "rede de alcance mundial". Ela foi criada por Tim Berners-Lee em 1989.',
      },
      {
        p: 'Quem fundou a Microsoft, ao lado de Paul Allen?',
        o: ['Steve Jobs', 'Mark Zuckerberg', 'Bill Gates', 'Jeff Bezos'],
        c: 2,
        e: 'Bill Gates e Paul Allen fundaram a Microsoft em 1975. Steve Jobs fundou a Apple, Zuckerberg o Facebook e Bezos a Amazon.',
      },
      {
        p: 'O que é phishing?',
        o: [
          'Um tipo de antivírus',
          'Golpe que imita empresas ou pessoas para roubar senhas e dados',
          'Uma rede social de pescadores',
          'Um aplicativo de mensagens',
        ],
        c: 1,
        e: 'No phishing, o golpista finge ser banco, loja ou conhecido para fazer você clicar em link falso ou passar dados. Desconfie de urgência e confira sempre pelo canal oficial.',
      },
      {
        p: 'Qual destas medidas de armazenamento é a maior?',
        o: ['1 GB', '1 MB', '1 KB', '1 TB'],
        c: 3,
        e: 'A ordem é KB, MB, GB e TB, cada uma cerca de mil vezes maior que a anterior. 1 TB é mais ou menos mil GB.',
      },
      {
        p: 'O cadeado e o "https" no endereço do site garantem o quê?',
        o: [
          'Que o site é honesto e confiável',
          'Que a conexão entre você e o site é criptografada',
          'Que o site é do governo',
          'Que o site não tem anúncios',
        ],
        c: 1,
        e: 'O cadeado só garante que os dados trafegam criptografados. Sites falsos também podem ter cadeado, então confira se o endereço está certo.',
      },
      {
        p: 'Em que ano o Pix foi lançado no Brasil?',
        o: ['2018', '2019', '2021', '2020'],
        c: 3,
        e: 'O Pix, criado pelo Banco Central, começou a funcionar para todos em 16 de novembro de 2020.',
      },
      {
        p: 'O que é a verificação em duas etapas?',
        o: [
          'Trocar a senha duas vezes por mês',
          'Uma segunda prova de identidade além da senha, como um código',
          'Ter duas contas no mesmo aplicativo',
          'Digitar a senha duas vezes',
        ],
        c: 1,
        e: 'Com ela, quem descobre sua senha ainda precisa de um código enviado ao seu celular ou gerado em app. Ative no WhatsApp, no e-mail e no banco.',
      },
      {
        p: 'Qual empresa desenvolve o sistema Android?',
        o: ['Google', 'Apple', 'Microsoft', 'Samsung'],
        c: 0,
        e: 'O Android foi criado por uma pequena empresa comprada pelo Google em 2005, que desenvolve o sistema até hoje. A Samsung usa o Android nos seus celulares.',
      },
      {
        p: 'O que é guardar arquivos "na nuvem"?',
        o: [
          'Guardar em um pendrive',
          'Guardar em servidores na internet, acessíveis de qualquer aparelho',
          'Apagar os arquivos depois de 30 dias',
          'Enviar por Bluetooth',
        ],
        c: 1,
        e: 'Na nuvem, os arquivos ficam em servidores de empresas como Google, Apple ou Microsoft. Se o celular quebrar, você não perde as fotos.',
      },
      {
        p: 'Qual destas senhas é a mais segura?',
        o: ['123456', 'joao1990', 'Cavalo-Azul-Pula-Lago-27', 'senha'],
        c: 2,
        e: 'Senhas longas, com várias palavras sem relação entre si, são fortes e fáceis de lembrar. Evite datas de nascimento e nomes, e não repita a mesma senha em vários sites.',
      },
    ],
  },
  {
    slug: 'inteligencia-artificial',
    titulo: 'Quiz de inteligência artificial: o que você sabe sobre IA?',
    curto: 'Inteligência artificial',
    categoria: 'tecnologia',
    nivel: 'Médio',
    descricao:
      'ChatGPT, Gemini, prompt e alucinação: teste o que você sabe sobre inteligência artificial com 10 perguntas e explicações simples.',
    intro:
      'A inteligência artificial saiu dos laboratórios e foi parar no celular de todo mundo. Teste o que você sabe sobre as ferramentas, os termos e os cuidados ao usar IA.',
    saibaMais: { texto: 'Guias de IA no Renda Online', url: 'https://rendaonline.org/' },
    data: '2026-12-06',
    perguntas: [
      {
        p: 'O que é um "prompt"?',
        o: ['Um vírus de computador', 'A instrução ou pergunta que você escreve para a IA', 'Um tipo de processador', 'O nome do robô do Google'],
        c: 1,
        e: 'Prompt é o texto que você manda para a IA. Quanto mais claro e com mais contexto, melhor costuma ser a resposta.',
      },
      {
        p: 'Qual empresa criou o ChatGPT?',
        o: ['Google', 'Meta', 'OpenAI', 'Microsoft'],
        c: 2,
        e: 'O ChatGPT é da OpenAI e foi lançado em novembro de 2022. A Microsoft é investidora da OpenAI, mas não é a criadora.',
      },
      {
        p: 'O Gemini é o assistente de IA de qual empresa?',
        o: ['Google', 'Apple', 'Amazon', 'OpenAI'],
        c: 0,
        e: 'O Gemini é do Google e substituiu o antigo Bard. Ele também aparece no Android e nos apps do Google.',
      },
      {
        p: 'O Claude é o assistente de IA de qual empresa?',
        o: ['Meta', 'Microsoft', 'Google', 'Anthropic'],
        c: 3,
        e: 'O Claude é da Anthropic, empresa americana fundada em 2021 que desenvolve modelos de IA.',
      },
      {
        p: 'O que é uma "alucinação" de inteligência artificial?',
        o: [
          'Quando a IA trava e reinicia',
          'Quando a IA inventa uma informação falsa e apresenta como verdadeira',
          'Um filtro de imagem',
          'Quando a IA fala sozinha',
        ],
        c: 1,
        e: 'A IA pode inventar dados, nomes ou fontes com total confiança. Por isso, confira sempre informações importantes antes de usar.',
      },
      {
        p: 'Quem propôs o famoso "teste" para saber se uma máquina parece pensar como um humano?',
        o: ['Albert Einstein', 'Bill Gates', 'Alan Turing', 'Steve Jobs'],
        c: 2,
        e: 'O matemático britânico Alan Turing propôs o "jogo da imitação", hoje chamado de teste de Turing, em 1950.',
      },
      {
        p: 'O que significa a sigla LLM?',
        o: ['Large Language Model (modelo de linguagem grande)', 'Linguagem Lógica de Máquina', 'Low Level Memory', 'Lista de Leitura Mensal'],
        c: 0,
        e: 'LLM é o tipo de IA por trás de ChatGPT, Gemini e Claude: modelos treinados com muito texto para entender e gerar linguagem.',
      },
      {
        p: 'Qual destas ferramentas é conhecida por criar imagens a partir de texto?',
        o: ['Excel', 'Waze', 'WhatsApp', 'Midjourney'],
        c: 3,
        e: 'O Midjourney gera imagens a partir de uma descrição em texto. Outras ferramentas parecidas são o DALL-E e o Imagen.',
      },
      {
        p: 'Qual é um cuidado importante ao usar IA no trabalho?',
        o: [
          'Colar senhas e dados de clientes para a IA organizar',
          'Publicar a resposta sem ler',
          'Conferir as informações e não compartilhar dados sigilosos',
          'Usar sempre a primeira resposta',
        ],
        c: 2,
        e: 'Revise o que a IA produz e evite colar dados pessoais, senhas ou informações sigilosas da empresa.',
      },
      {
        p: 'O que é um "agente" de IA?',
        o: [
          'Uma IA que executa tarefas em etapas, usando ferramentas, além de responder',
          'Um funcionário que vende IA',
          'Um antivírus com IA',
          'Um robô físico',
        ],
        c: 0,
        e: 'Agentes de IA não só respondem: planejam passos e usam ferramentas, como buscar na web, preencher planilhas ou enviar mensagens.',
      },
    ],
  },
  {
    slug: 'corpo-humano',
    titulo: 'Quiz do corpo humano: 10 perguntas curiosas',
    curto: 'Corpo humano',
    categoria: 'ciencias',
    nivel: 'Médio',
    descricao:
      'Qual é o maior órgão do corpo? E o menor osso? Quiz do corpo humano com 10 perguntas curiosas de ciências, com explicação.',
    intro:
      'Você convive com ele a vida inteira, mas quanto sabe sobre o próprio corpo? Dez perguntas curiosas de biologia, cada uma com a explicação logo depois da resposta.',
    data: '2026-12-06',
    perguntas: [
      {
        p: 'Qual é o maior órgão do corpo humano?',
        o: ['Fígado', 'Pulmão', 'Pele', 'Intestino'],
        c: 2,
        e: 'A pele é o maior órgão: num adulto, cobre perto de 2 m² e pesa alguns quilos. O fígado é o maior órgão interno.',
      },
      {
        p: 'Quantas cavidades tem o coração humano?',
        o: ['2', '3', '4', '5'],
        c: 2,
        e: 'São quatro: dois átrios, que recebem o sangue, e dois ventrículos, que bombeiam o sangue para o corpo e para os pulmões.',
      },
      {
        p: 'Qual tipo de sangue é conhecido como "doador universal" de hemácias?',
        o: ['AB+', 'O−', 'A+', 'B−'],
        c: 1,
        e: 'O tipo O negativo pode ser doado para pessoas de qualquer tipo sanguíneo em emergências. Já o AB+ é o "receptor universal".',
      },
      {
        p: 'Onde começa a digestão dos alimentos?',
        o: ['Na boca', 'No estômago', 'No esôfago', 'No intestino delgado'],
        c: 0,
        e: 'A digestão começa na boca: a mastigação quebra os alimentos e a saliva tem uma enzima, a amilase, que começa a digerir o amido.',
      },
      {
        p: 'Qual órgão filtra o sangue e produz a urina?',
        o: ['Fígado', 'Bexiga', 'Pâncreas', 'Rins'],
        c: 3,
        e: 'Os rins filtram o sangue e eliminam o que sobra pela urina. A bexiga só armazena a urina até a hora de ir ao banheiro.',
      },
      {
        p: 'Quantos dentes tem a dentição completa de um adulto?',
        o: ['28', '30', '32', '36'],
        c: 2,
        e: 'São 32 dentes, contando os quatro sisos. Muita gente tem 28 porque os sisos não nascem ou são extraídos.',
      },
      {
        p: 'Qual é o menor osso do corpo humano?',
        o: ['Estribo', 'Falange do dedo mindinho', 'Cóccix', 'Rótula'],
        c: 0,
        e: 'O estribo fica no ouvido médio e mede cerca de 3 milímetros. Ele ajuda a transmitir o som até o ouvido interno.',
      },
      {
        p: 'Qual vitamina o corpo produz com a exposição ao sol?',
        o: ['Vitamina C', 'Vitamina A', 'Vitamina B12', 'Vitamina D'],
        c: 3,
        e: 'A pele produz vitamina D com a luz do sol. Ela é importante para os ossos, porque ajuda o corpo a absorver cálcio.',
      },
      {
        p: 'Qual é a principal função das hemácias (glóbulos vermelhos)?',
        o: ['Combater infecções', 'Transportar oxigênio', 'Fazer a coagulação', 'Produzir hormônios'],
        c: 1,
        e: 'As hemácias carregam oxigênio dos pulmões para o corpo graças à hemoglobina, que dá a cor vermelha ao sangue. Quem combate infecções são os glóbulos brancos.',
      },
      {
        p: 'Qual parte do encéfalo é a principal responsável pelo equilíbrio e pela coordenação dos movimentos?',
        o: ['Cerebelo', 'Hipotálamo', 'Bulbo', 'Hipófise'],
        c: 0,
        e: 'O cerebelo, na parte de trás da cabeça, coordena os movimentos e o equilíbrio. É por isso que o álcool, que afeta o cerebelo, deixa a pessoa cambaleando.',
      },
    ],
  },
  {
    slug: 'sistema-solar',
    titulo: 'Quiz do Sistema Solar: planetas, Lua e espaço',
    curto: 'Sistema Solar',
    categoria: 'ciencias',
    nivel: 'Fácil',
    descricao:
      'Qual é o planeta mais quente? Quanto tempo a luz do Sol leva até a Terra? Quiz do Sistema Solar com 10 perguntas e explicação.',
    intro:
      'Planetas, Lua, Sol e as primeiras viagens ao espaço. Responda as dez perguntas sobre o Sistema Solar e veja algumas curiosidades que costumam pegar até quem gosta de astronomia.',
    data: '2026-12-06',
    perguntas: [
      {
        p: 'Qual é o planeta mais próximo do Sol?',
        o: ['Vênus', 'Mercúrio', 'Marte', 'Terra'],
        c: 1,
        e: 'Mercúrio é o primeiro planeta a partir do Sol e também o menor dos oito.',
      },
      {
        p: 'Qual planeta é chamado de "planeta vermelho"?',
        o: ['Júpiter', 'Vênus', 'Marte', 'Saturno'],
        c: 2,
        e: 'Marte tem a superfície coberta de óxido de ferro, a mesma substância da ferrugem, o que dá a cor avermelhada.',
      },
      {
        p: 'Quantos planetas tem o Sistema Solar hoje?',
        o: ['8', '9', '7', '10'],
        c: 0,
        e: 'São oito planetas. Plutão foi reclassificado como planeta-anão pela União Astronômica Internacional em 2006.',
      },
      {
        p: 'Qual planeta é famoso pelos anéis mais visíveis?',
        o: ['Urano', 'Júpiter', 'Netuno', 'Saturno'],
        c: 3,
        e: 'Os anéis de Saturno são feitos de gelo e rocha e dá para vê-los até com telescópios pequenos. Júpiter, Urano e Netuno também têm anéis, mas bem mais fracos.',
      },
      {
        p: 'Quanto tempo a luz do Sol leva para chegar à Terra?',
        o: ['8 segundos', 'Cerca de 8 minutos', '8 horas', '1 dia'],
        c: 1,
        e: 'A luz leva cerca de 8 minutos e 20 segundos para percorrer os quase 150 milhões de km entre o Sol e a Terra.',
      },
      {
        p: 'Quanto tempo a Lua leva, aproximadamente, para dar uma volta completa ao redor da Terra?',
        o: ['24 horas', '7 dias', 'Cerca de 27 dias', '365 dias'],
        c: 2,
        e: 'A volta completa leva cerca de 27,3 dias. Já o ciclo das fases, de uma lua cheia até a outra, dura uns 29,5 dias.',
      },
      {
        p: 'Qual é o planeta mais quente do Sistema Solar?',
        o: ['Mercúrio', 'Marte', 'Júpiter', 'Vênus'],
        c: 3,
        e: 'Vênus passa dos 460 °C, mesmo sendo mais longe do Sol que Mercúrio. A atmosfera grossa de gás carbônico prende o calor, num efeito estufa extremo.',
      },
      {
        p: 'Quanto tempo a Terra leva para dar uma volta em torno do Sol?',
        o: ['Cerca de 365 dias', '30 dias', '24 horas', '100 dias'],
        c: 0,
        e: 'São cerca de 365 dias e 6 horas. Essas 6 horas a mais formam um dia extra a cada quatro anos: o 29 de fevereiro.',
      },
      {
        p: 'O Sol é:',
        o: ['Um planeta', 'Uma estrela', 'Um cometa', 'Uma galáxia'],
        c: 1,
        e: 'O Sol é uma estrela de tamanho médio, do tipo anã amarela. Ele concentra mais de 99% da massa do Sistema Solar.',
      },
      {
        p: 'Quem foi o primeiro ser humano a viajar ao espaço?',
        o: ['Neil Armstrong', 'Buzz Aldrin', 'Yuri Gagarin', 'Marcos Pontes'],
        c: 2,
        e: 'O soviético Yuri Gagarin deu uma volta na Terra em 12 de abril de 1961. Marcos Pontes foi o primeiro astronauta brasileiro, em 2006.',
      },
    ],
  },
  {
    slug: 'capitais-do-mundo',
    titulo: 'Quiz de capitais do mundo: acerte as 10',
    curto: 'Capitais do mundo',
    categoria: 'mundo',
    nivel: 'Médio',
    descricao:
      'Qual é a capital do Canadá? E da Turquia? Quiz de capitais do mundo com 10 perguntas que confundem muita gente, com explicação.',
    intro:
      'Muita gente acha que a capital é a maior cidade do país, e é aí que o quiz pega. Teste seus conhecimentos com dez capitais, algumas fáceis e outras traiçoeiras.',
    data: '2026-12-06',
    perguntas: [
      {
        p: 'Qual é a capital do Canadá?',
        o: ['Toronto', 'Vancouver', 'Ottawa', 'Montreal'],
        c: 2,
        e: 'A capital é Ottawa, na província de Ontário. Toronto é a maior cidade do país.',
      },
      {
        p: 'Qual é a capital da Turquia?',
        o: ['Ancara', 'Istambul', 'Esmirna', 'Antália'],
        c: 0,
        e: 'Ancara é a capital desde 1923. Istambul é a maior cidade e foi capital do Império Otomano.',
      },
      {
        p: 'Qual é a capital do Japão?',
        o: ['Osaka', 'Kyoto', 'Hiroshima', 'Tóquio'],
        c: 3,
        e: 'Tóquio é a capital e o centro da maior região metropolitana do mundo. Kyoto foi capital por mais de mil anos.',
      },
      {
        p: 'Qual cidade é a sede do governo da Suíça?',
        o: ['Zurique', 'Berna', 'Genebra', 'Basileia'],
        c: 1,
        e: 'Berna é a "cidade federal", sede do governo suíço. Zurique é a maior cidade e Genebra é famosa pelas organizações internacionais.',
      },
      {
        p: 'Qual é a capital da Nova Zelândia?',
        o: ['Auckland', 'Christchurch', 'Wellington', 'Queenstown'],
        c: 2,
        e: 'Wellington é a capital, no sul da Ilha Norte. Auckland é a maior cidade do país.',
      },
      {
        p: 'Qual é a capital do Marrocos?',
        o: ['Casablanca', 'Marrakech', 'Fez', 'Rabat'],
        c: 3,
        e: 'Rabat é a capital. Casablanca é a maior cidade e o principal centro econômico.',
      },
      {
        p: 'Qual é a capital dos Estados Unidos?',
        o: ['Washington, D.C.', 'Nova York', 'Los Angeles', 'Chicago'],
        c: 0,
        e: 'Washington, D.C. é a capital e fica num distrito federal, fora de qualquer estado, como Brasília.',
      },
      {
        p: 'Qual é a capital da Coreia do Sul?',
        o: ['Busan', 'Seul', 'Pyongyang', 'Incheon'],
        c: 1,
        e: 'Seul é a capital sul-coreana. Pyongyang é a capital da Coreia do Norte.',
      },
      {
        p: 'Qual é a capital do Paraguai?',
        o: ['Ciudad del Este', 'Encarnación', 'Assunção', 'Luque'],
        c: 2,
        e: 'Assunção é a capital, às margens do rio Paraguai. Ciudad del Este, na fronteira com Foz do Iguaçu, é famosa pelo comércio.',
      },
      {
        p: 'Qual é a capital do Egito?',
        o: ['Alexandria', 'Luxor', 'Gizé', 'Cairo'],
        c: 3,
        e: 'O Cairo é a capital e a maior cidade do mundo árabe. As pirâmides ficam em Gizé, na região metropolitana do Cairo.',
      },
    ],
  },
];

export const quizzesDaCategoria = (cat: string) => QUIZZES.filter((q) => q.categoria === cat);
export const quizPorSlug = (slug: string) => QUIZZES.find((q) => q.slug === slug);
