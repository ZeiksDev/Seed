import type { HobbySeed } from "@/lib/exercises/schema";

// Escrita — percurso inicial: mostrar em vez de dizer, frases e ritmo, personagens, diálogo e ponto de vista.
// Tudo se resolve dentro da app: lês excertos curtos, escolhes, ordenas e completas.
const hobby: HobbySeed = {
  slug: "writing",
  name: "Escrita",
  emoji: "✍️",
  tint: "peach",
  tagline: "Histórias, ensaios e voz própria.",
  description:
    "Aprende as ferramentas base da escrita criativa com desafios curtos: mostrar em vez de dizer, escolher o detalhe concreto, cortar o que sobra, dar ritmo às frases, criar personagens com vontade própria e pontuar um diálogo. Lês excertos, comparas versões e completas frases, tudo dentro da app.",
  position: 90,
  status: "published",
  lessons: [
    {
      key: "writing-l1",
      title: "Mostrar em vez de dizer",
      summary: "Dar ao leitor sinais concretos em vez de conclusões, e usar os cinco sentidos para tornar uma cena viva.",
      intro:
        "Dizer é dar ao leitor a conclusão: \"O João estava nervoso.\" Mostrar é dar-lhe os sinais para que ele próprio lá chegue: \"O João limpou as mãos às calças pela terceira vez.\" Detalhes concretos e específicos, que se podem ver, ouvir, cheirar, tocar ou provar, tornam uma cena mais viva do que adjetivos gerais como \"bonito\" ou \"triste\". Dizer também tem o seu lugar: serve para resumir e passar depressa pelos momentos menos importantes.",
      estimatedMinutes: 5,
      status: "published",
      exercises: [
        {
          key: "writing-l1-e1",
          type: "multiple_choice",
          status: "published",
          title: "A Rita está cansada",
          prompt: "Qual destas frases mostra, em vez de dizer, que a Rita está cansada?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["c"],
            options: [
              {
                id: "a",
                text: "A Rita estava muito, muito cansada.",
                feedback: "Repetir \"muito\" reforça a ideia, mas continua a dizer a conclusão em vez de a mostrar.",
              },
              {
                id: "b",
                text: "A Rita sentia um enorme cansaço.",
                feedback: "\"Enorme cansaço\" é uma etiqueta: o leitor não vê nada que o leve a concluir isso.",
              },
              {
                id: "c",
                text: "A Rita deixou-se cair no sofá sem tirar o casaco e adormeceu a meio da frase.",
                feedback: "Isso mesmo! Não aparece a palavra \"cansada\", mas o leitor percebe-o pelos gestos.",
              },
              {
                id: "d",
                text: "Era evidente que a Rita estava exausta.",
                feedback: "\"Era evidente\" diz ao leitor o que pensar, em vez de lhe dar a evidência.",
              },
            ],
          },
          explanation:
            "Mostrar é descrever ações e detalhes que levam o leitor à conclusão sem a nomear. Deixar-se cair no sofá de casaco vestido e adormecer a meio de uma frase são sinais que qualquer pessoa reconhece, e por isso o cansaço sente-se mais.",
          hints: ["Procura a frase que não usa nenhuma palavra parecida com \"cansada\"."],
        },
        {
          key: "writing-l1-e2",
          type: "multiple_choice",
          status: "published",
          title: "O detalhe concreto",
          prompt: "Qual destas frases usa o detalhe mais concreto e específico?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["b"],
            options: [
              {
                id: "a",
                text: "Na mesa havia algumas coisas.",
                feedback: "\"Algumas coisas\" é tão vago que o leitor não consegue imaginar nada.",
              },
              {
                id: "b",
                text: "Na mesa havia uma caneca lascada com restos de café frio.",
                feedback: "Certo! Consegues ver a caneca, e o café frio até sugere uma história: alguém saiu à pressa?",
              },
              {
                id: "c",
                text: "A mesa estava desarrumada e era feia.",
                feedback: "\"Desarrumada\" e \"feia\" são opiniões gerais: dizem, mas não mostram.",
              },
              {
                id: "d",
                text: "Na mesa havia objetos muito interessantes.",
                feedback: "\"Interessantes\" pede ao leitor que confie em ti, em vez de lhe mostrar o que torna os objetos interessantes.",
              },
            ],
          },
          explanation:
            "Um detalhe concreto nomeia algo que se pode ver ou tocar (uma caneca, lascada, com café frio) em vez de o resumir numa palavra geral. Um bom detalhe também sugere mais do que diz, e deixa o leitor a imaginar o que aconteceu.",
          hints: ["Em qual das frases consegues desenhar o que está na mesa?"],
        },
        {
          key: "writing-l1-e3",
          type: "multiple_choice",
          status: "published",
          title: "Além dos olhos",
          prompt: "Quais destes detalhes apelam a um sentido além da visão? Escolhe todas as opções certas.",
          presentation: "plain",
          data: {
            multiple: true,
            correct: ["a", "c", "d"],
            options: [
              { id: "a", text: "O cheiro a pão queimado vinha da cozinha.", feedback: "Sim: é o olfato." },
              {
                id: "b",
                text: "O céu estava cinzento.",
                feedback: "É um detalhe visual: vê-se a cor do céu.",
              },
              { id: "c", text: "O soalho rangia a cada passo.", feedback: "Sim: é a audição." },
              { id: "d", text: "A areia escaldava-lhe os pés.", feedback: "Sim: é o tato (a temperatura sente-se na pele)." },
              {
                id: "e",
                text: "A porta era azul.",
                feedback: "Também é um detalhe visual: a cor vê-se.",
              },
            ],
          },
          explanation:
            "A maioria das descrições fica pela visão. Juntar um cheiro, um som, uma textura ou uma temperatura põe o leitor dentro da cena, porque mexe com mais memórias. Não precisas de usar os cinco sentidos sempre: um ou dois bem escolhidos chegam.",
          hints: ["Há mais do que uma resposta certa.", "Para cada frase, pergunta-te: preciso dos olhos para sentir isto?"],
        },
        {
          key: "writing-l1-e4",
          type: "fill_blank",
          status: "published",
          title: "O conselho clássico",
          prompt:
            "O conselho \"show, don't tell\", muito repetido em oficinas de escrita, quer dizer: ___ em vez de dizer.",
          presentation: "plain",
          data: {
            caseSensitive: false,
            blanks: [{ accepted: ["mostrar", "mostra"] }],
          },
          explanation:
            "\"Show, don't tell\" significa mostrar em vez de dizer: dar ao leitor ações, gestos e detalhes que o levem às conclusões, em vez de lhas entregar já feitas. É um conselho, não uma regra absoluta: resumir também é útil para passar depressa pelo que é menos importante.",
          hints: ["Pensa no que a introdução desta lição diz sobre dar ao leitor sinais em vez de conclusões.", "É um verbo no infinitivo, tal como \"dizer\"."],
        },
      ],
    },
    {
      key: "writing-l2",
      title: "Frases, ritmo e cortes",
      summary: "Cortar redundâncias, preferir verbos precisos, variar o comprimento das frases e rever do geral para o particular.",
      intro:
        "Um texto ganha força quando cada palavra trabalha. Corta redundâncias, como \"subir para cima\", em que uma palavra repete o que a outra já diz. Prefere um verbo preciso a um verbo vago com advérbio: \"andou muito devagar\" pode ser \"arrastou-se\". Varia o comprimento das frases: depois de várias frases longas, uma frase curta cria impacto. Ao rever, começa pelo geral (a estrutura) e só no fim trata dos pormenores (vírgulas e gralhas).",
      estimatedMinutes: 6,
      status: "published",
      exercises: [
        {
          key: "writing-l2-e1",
          type: "multiple_choice",
          status: "published",
          title: "Dizer duas vezes",
          prompt: "Quais destas expressões são redundantes, ou seja, dizem a mesma coisa duas vezes? Escolhe todas as opções certas.",
          presentation: "plain",
          data: {
            multiple: true,
            correct: ["a", "c", "d"],
            options: [
              { id: "a", text: "subir para cima", feedback: "Sim: não se sobe para baixo. Basta \"subir\"." },
              {
                id: "b",
                text: "subir a encosta",
                feedback: "Não é redundante: \"a encosta\" diz onde se sobe, uma informação nova.",
              },
              { id: "c", text: "surpresa inesperada", feedback: "Sim: uma surpresa já é inesperada. Basta \"surpresa\"." },
              { id: "d", text: "elo de ligação", feedback: "Sim: um elo já é uma ligação. Basta \"elo\" ou \"ligação\"." },
              {
                id: "e",
                text: "ligação rápida",
                feedback: "Não é redundante: \"rápida\" acrescenta uma característica que a ligação podia não ter.",
              },
            ],
          },
          explanation:
            "Uma expressão é redundante quando uma das palavras já contém o sentido da outra, como em \"subir para cima\", \"surpresa inesperada\" ou \"elo de ligação\". Cortar a parte repetida torna a frase mais limpa sem perder nada. Se a segunda palavra acrescenta informação nova, como em \"ligação rápida\", não há redundância.",
          hints: ["Há mais do que uma resposta certa.", "Tira uma das palavras: a expressão perde alguma informação?"],
        },
        {
          key: "writing-l2-e2",
          type: "multiple_choice",
          status: "published",
          title: "Um verbo que trabalha",
          prompt:
            "Qual é a melhor forma de reescrever \"Ele andou muito devagar até à porta.\" com um verbo mais preciso, sem perder informação?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["c"],
            options: [
              {
                id: "a",
                text: "Ele andou muitíssimo devagar até à porta.",
                feedback: "Reforçar o advérbio não torna o verbo mais preciso: a frase fica ainda mais pesada.",
              },
              {
                id: "b",
                text: "Ele foi de forma muito lenta até à porta.",
                feedback: "\"Foi\" é ainda mais vago do que \"andou\", e \"de forma muito lenta\" acrescenta palavras.",
              },
              {
                id: "c",
                text: "Ele arrastou-se até à porta.",
                feedback: "Exato! \"Arrastou-se\" diz que foi devagar e ainda sugere cansaço ou dor, numa só palavra.",
              },
              {
                id: "d",
                text: "Ele andou até à porta.",
                feedback: "Ficou mais curta, mas perdeu-se a informação de que era devagar.",
              },
            ],
          },
          explanation:
            "Um verbo preciso faz o trabalho do verbo vago e do advérbio ao mesmo tempo. \"Arrastou-se\" mostra a lentidão e ainda dá uma imagem: o leitor vê o corpo pesado a avançar. Não é preciso eliminar todos os advérbios, mas vale a pena perguntar se há um verbo melhor.",
          hints: ["Procura a frase que tem menos palavras sem perder a ideia de lentidão."],
        },
        {
          key: "writing-l2-e3",
          type: "order_steps",
          status: "published",
          title: "Rever do geral para o particular",
          prompt: "Acabaste o primeiro rascunho de um conto. Ordena os passos de uma revisão eficaz.",
          presentation: "plain",
          data: {
            steps: [
              { id: "rest", text: "Deixar o texto descansar algum tempo antes de o reler" },
              { id: "structure", text: "Ver se a história faz sentido do princípio ao fim e se a ordem das cenas funciona" },
              { id: "cut", text: "Cortar frases e palavras que não acrescentam nada" },
              { id: "proof", text: "Corrigir gralhas, ortografia e pontuação" },
            ],
          },
          explanation:
            "Com algum distanciamento, lês o texto como um leitor e não como autor. Depois, revê-se do geral para o particular: não vale a pena acertar as vírgulas de um parágrafo que talvez vá ser cortado quando mexeres na estrutura. As gralhas ficam para o fim.",
          hints: ["Qual é o passo que pode deitar fora parágrafos inteiros? Faz sentido vir cedo ou tarde?"],
        },
        {
          key: "writing-l2-e4",
          type: "fill_blank",
          status: "published",
          title: "O peso de uma frase",
          prompt: "Depois de várias frases longas e cheias de pormenores, uma frase ___ cria impacto e chama a atenção do leitor.",
          presentation: "plain",
          data: {
            caseSensitive: false,
            blanks: [{ accepted: ["curta", "breve", "pequena", "curtinha"] }],
          },
          explanation:
            "O ritmo nasce do contraste. Depois de frases longas, uma frase curta parece uma pausa ou um golpe e dá destaque ao que diz. Se todas as frases tiverem o mesmo tamanho, o texto fica monótono, sejam todas curtas ou todas longas.",
          hints: ["É o contrário de \"longa\"."],
        },
      ],
    },
    {
      key: "writing-l3",
      title: "Personagens, diálogo e ponto de vista",
      summary: "Criar conflito com desejo e obstáculo, pontuar um diálogo em português europeu, reconhecer o narrador e a estrutura de uma história.",
      intro:
        "Uma personagem ganha vida quando quer alguma coisa e algo se põe no caminho: desejo e obstáculo criam conflito, e o conflito faz a história avançar. Num diálogo em português europeu, cada fala começa numa linha nova com um travessão (—). O ponto de vista é o lugar de onde a história é contada: na primeira pessoa, o narrador é uma personagem e diz \"eu\"; na terceira pessoa, o narrador fala das personagens como \"ele\" ou \"ela\". Muitas histórias curtas seguem a estrutura situação inicial, complicação, clímax e desfecho.",
      estimatedMinutes: 7,
      status: "published",
      exercises: [
        {
          key: "writing-l3-e1",
          type: "multiple_choice",
          status: "published",
          title: "Desejo e obstáculo",
          prompt: "Qual destas frases dá à personagem um desejo e um obstáculo, criando conflito?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["d"],
            options: [
              {
                id: "a",
                text: "A Inês é alta e tem o cabelo ruivo.",
                feedback: "Descreve o aspeto da Inês, mas não diz o que ela quer nem o que a impede.",
              },
              {
                id: "b",
                text: "A Inês gosta de música e de passear.",
                feedback: "Gostos dão cor à personagem, mas sem um obstáculo não há história a acontecer.",
              },
              {
                id: "c",
                text: "A Inês vai ao concerto da irmã e chega a horas.",
                feedback: "Há um desejo, mas nada se põe no caminho: tudo corre bem e não há tensão.",
              },
              {
                id: "d",
                text: "A Inês quer chegar ao concerto da irmã, mas o último comboio acabou de partir.",
                feedback: "Isso mesmo! Ela quer algo e há um obstáculo claro: o leitor quer saber o que vai fazer.",
              },
            ],
          },
          explanation:
            "O conflito nasce quando uma personagem quer alguma coisa e encontra um obstáculo. A pergunta \"será que ela consegue?\" é o que faz o leitor continuar. Descrições e gostos ajudam a conhecer a personagem, mas sozinhos não põem a história em movimento.",
          hints: ["Procura duas coisas na mesma frase: o que a Inês quer e o que a impede."],
        },
        {
          key: "writing-l3-e2",
          type: "fill_blank",
          status: "published",
          title: "Pontuar o diálogo",
          prompt:
            "Em português europeu, cada fala de um diálogo começa numa linha nova com um ___ (—), em vez das aspas usadas noutras línguas.",
          presentation: "plain",
          data: {
            caseSensitive: false,
            blanks: [{ accepted: ["travessão", "travessao"] }],
          },
          explanation:
            "Na tradição portuguesa, o diálogo marca-se com travessão (—) no início de cada fala, numa linha nova. Quando se indica quem fala, também se usa travessão: \"— Já vou — disse a Ana.\" O travessão é mais comprido do que o hífen (-) usado em palavras como \"guarda-chuva\".",
          hints: ["É um sinal de pontuação: um traço mais comprido do que o hífen.", "A introdução desta lição diz-te o nome deste sinal."],
        },
        {
          key: "writing-l3-e3",
          type: "multiple_choice",
          status: "published",
          title: "Quem está a contar?",
          prompt:
            "\"Abri a gaveta devagar. Lá dentro, as cartas da minha avó ainda cheiravam a alfazema.\" Em que pessoa está narrado este excerto?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["a"],
            options: [
              {
                id: "a",
                text: "Na primeira pessoa.",
                feedback: "Certo! \"Abri\" e \"minha avó\" mostram que o narrador é uma personagem que fala de si.",
              },
              {
                id: "b",
                text: "Na terceira pessoa.",
                feedback: "Na terceira pessoa leríamos \"Ela abriu a gaveta\" e \"a avó dela\".",
              },
              {
                id: "c",
                text: "Na segunda pessoa.",
                feedback: "Na segunda pessoa, o narrador falaria contigo: \"Abres a gaveta devagar.\" É uma escolha mais rara.",
              },
            ],
          },
          explanation:
            "Os verbos na primeira pessoa (\"abri\") e os possessivos como \"minha\" mostram que quem conta é uma personagem dentro da história. A primeira pessoa aproxima o leitor dos pensamentos do narrador, mas só lhe deixa ver o que esse narrador sabe.",
          hints: ["Olha para a forma do verbo \"abri\" e para a palavra \"minha\"."],
        },
        {
          key: "writing-l3-e4",
          type: "order_steps",
          status: "published",
          title: "Um microconto por ordem",
          prompt: "As frases deste microconto ficaram baralhadas. Ordena-as: situação inicial, complicação, clímax e desfecho.",
          presentation: "plain",
          data: {
            steps: [
              { id: "start", text: "Todas as manhãs, o Rui regava o pequeno limoeiro da varanda." },
              { id: "problem", text: "Um dia, chegou um aviso: por causa das obras no prédio, todos os vasos tinham de sair das varandas." },
              { id: "climax", text: "Na véspera das obras, o Rui desceu os três andares com o vaso ao colo, degrau a degrau." },
              { id: "end", text: "Agora o limoeiro cresce no pátio do prédio, e já não é só o Rui que o rega." },
            ],
          },
          explanation:
            "A situação inicial mostra o normal (o Rui e o limoeiro). A complicação quebra essa rotina (o aviso das obras). O clímax é o momento de maior esforço ou tensão (descer o vaso ao colo) e o desfecho mostra como as coisas ficaram depois. Mesmo num texto de quatro frases, esta estrutura dá a sensação de história completa.",
          hints: ["Começa pela frase que descreve uma rotina, antes de alguma coisa mudar."],
        },
      ],
    },
  ],
  examples: [
    {
      key: "writing-ex-show-dont-tell",
      title: "Dizer e mostrar: a mesma ideia, duas versões",
      body:
        "Três frases que dizem um estado ou uma emoção e, logo abaixo, uma forma possível de o mostrar com gestos e detalhes. Repara que nas versões mostradas o estado nunca é nomeado: o leitor chega lá sozinho.",
      code:
        "DIZER:   O João estava nervoso.\nMOSTRAR: O João limpou as mãos às calças pela terceira vez e voltou a ver as horas.\n\nDIZER:   A casa estava abandonada.\nMOSTRAR: Havia ervas a crescer entre as tábuas do alpendre e um calendário de 2009 na parede.\n\nDIZER:   A Rita estava cansada.\nMOSTRAR: A Rita deixou-se cair no sofá sem tirar o casaco e adormeceu a meio da frase.",
      language: "text",
      exerciseKey: "writing-l1-e1",
      status: "published",
    },
  ],
};

export default hobby;
