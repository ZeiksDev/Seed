import type { InterestContent } from "../types";

// Escrita — percurso de ~1 ano, exercícios práticos (Aprender → Experimentar → Criar → Partilhar → Refletir)
// e atividades rápidas. Ferramentas: um caderno, o telemóvel ou qualquer editor de texto.
const content: InterestContent = {
  roadmap: {
    interestSlug: "writing",
    estimatedMonths: 12,
    stages: [
      {
        title: "Criar o hábito de escrever",
        description: "Escrever sem julgar, com regularidade leve, até a página em branco deixar de assustar.",
      },
      {
        title: "Fundamentos: detalhe, frase e ritmo",
        description: "Perceber como palavras concretas, frases variadas e cortes certeiros dão vida a um texto.",
      },
      {
        title: "Primeiros textos completos",
        description: "Terminar textos curtos — microcontos, crónicas, poemas — com princípio, meio e fim.",
      },
      {
        title: "Personagens, diálogo e ponto de vista",
        description: "Dar vida a pessoas no papel e escolher de onde e por quem a história é contada.",
      },
      {
        title: "Reescrever e editar",
        description: "Descobrir que escrever é sobretudo reescrever, e aprender a ouvir opiniões sobre o teu texto.",
      },
      {
        title: "Encontrar a tua voz",
        description: "Explorar influências, temas e obsessões até perceberes o que só tu escreves assim.",
      },
      {
        title: "Um projeto mais ambicioso",
        description: "Planear e terminar uma obra maior e levá-la até leitores reais.",
      },
    ],
  },
  exercises: [
    // ── Etapa 0 · Criar o hábito de escrever ─────────────────────────────────
    {
      key: "writing.s0.free-writing",
      interestSlug: "writing",
      stageIndex: 0,
      title: "Escrita livre: 10 minutos sem parar",
      objective: "Escrever durante 10 minutos seguidos sem apagar, corrigir nem reler, para calar o crítico interior.",
      learn:
        "A escrita livre é uma técnica usada por muitos escritores para aquecer e desbloquear. A regra é simples: a mão não para. Se não sabes o que escrever, escreves 'não sei o que escrever' até surgir outra coisa. Separar o momento de criar do momento de corrigir é libertador — o crítico interior tem o seu lugar, mas só mais tarde.",
      steps: [
        "Põe um temporizador de 10 minutos",
        "Começa com a frase 'Neste momento, eu…' e continua sem parar",
        "Não apagues nem corrijas nada, mesmo os erros",
        "No fim, sublinha uma frase de que gostes",
      ],
      createPrompt: "Pega na frase que sublinhaste e usa-a como primeira linha de uma nova escrita livre de 10 minutos.",
      reflectPrompt: "Em que momento sentiste vontade de parar ou corrigir? O que apareceu depois de passares esse ponto?",
      hints: [
        "Se ficas bloqueado, é provável que estejas a tentar escrever algo 'bom' em vez de escrever qualquer coisa.",
        "Descreve o que vês, ouves ou sentes agora mesmo — os sentidos são uma porta que nunca fecha.",
        "Experimenta escrever com a outra mão, ou muito depressa, ou só com letras minúsculas. O que muda no que sai?",
      ],
      durationMin: 15,
    },
    {
      key: "writing.s0.observation-notebook",
      interestSlug: "writing",
      stageIndex: 0,
      title: "O caderno de observações",
      objective: "Começar um caderno (ou nota no telemóvel) para recolher frases ouvidas, detalhes e ideias do dia a dia.",
      learn:
        "Quase todos os escritores têm um caderno onde recolhem matéria-prima: uma conversa ouvida no autocarro, a cor do céu às sete da tarde, uma ideia a meio de um banho. Quem escreve não espera pela inspiração — vai-a guardando aos bocadinhos. Com o tempo, este caderno torna-se uma mina para os teus textos.",
      steps: [
        "Escolhe um caderno pequeno ou cria uma nota fixa no telemóvel",
        "Durante um dia, regista 5 coisas: uma frase ouvida, um cheiro, um gesto, uma imagem e uma ideia",
        "Escreve cada uma em 1 ou 2 linhas, o mais concreta possível",
        "À noite, relê e marca a que te dá mais vontade de escrever",
      ],
      createPrompt: "Escreve um parágrafo curto a partir da observação que marcaste.",
      reflectPrompt: "Em que tipo de coisas costumas reparar? Isso diz alguma coisa sobre o que te interessa?",
      hints: [
        "Se as notas parecem banais, provavelmente são gerais demais ('estava um dia bonito').",
        "Pergunta 'qual?' e 'como?' a cada nota: qual cor exatamente? Como se mexia a mão dela?",
        "Escolhe uma nota e reescreve-a 3 vezes, cada vez mais específica. Qual das versões te faz ver a cena?",
      ],
      durationMin: 15,
    },
    {
      key: "writing.s0.object-memory",
      interestSlug: "writing",
      stageIndex: 0,
      title: "Um objeto que guardas",
      objective: "Escrever uma página sobre um objeto com história, partindo do que se vê para o que se lembra.",
      learn:
        "Os objetos são ótimos pontos de partida porque guardam memórias e emoções sem precisares de as nomear. Começar por descrever o objeto — peso, marcas, cheiro — dá-te chão firme. A partir daí, a memória chega sozinha. É uma boa forma de escrever sobre coisas importantes sem cair em frases gastas.",
      steps: [
        "Escolhe um objeto que guardas há anos e põe-no à tua frente",
        "Descreve-o durante 5 minutos só com o que vês, tocas e cheiras",
        "Escreve de onde veio e o primeiro momento de que te lembras com ele",
        "Termina com uma frase sobre o objeto hoje",
      ],
      createPrompt: "Escreve uma página sobre o objeto, sem nunca dizer diretamente o que sentes por ele.",
      reflectPrompt: "Que parte do texto te custou mais? Sentiste que o objeto falou por ti?",
      hints: [
        "Se o texto fica abstrato, voltaste a explicar sentimentos em vez de mostrar o objeto.",
        "Junta um pormenor físico (um risco, uma mancha, um cheiro) sempre que sentires vontade de explicar uma emoção.",
        "Lê o texto a alguém sem dizer o que sentes pelo objeto e pergunta-lhe o que achou que sentias. Coincide?",
      ],
      durationMin: 25,
    },

    // ── Etapa 1 · Fundamentos: detalhe, frase e ritmo ────────────────────────
    {
      key: "writing.s1.show-dont-tell",
      interestSlug: "writing",
      stageIndex: 1,
      title: "Mostrar em vez de dizer",
      objective: "Transformar frases que dizem emoções ('Ela estava nervosa') em cenas que as mostram.",
      learn:
        "Quando escreves 'Ela estava nervosa', o leitor recebe a informação mas não a sente. Quando escreves 'Ela dobrou o bilhete pela quarta vez', o leitor tira a conclusão sozinho — e isso envolve-o. Mostrar faz-se com ações, gestos, objetos e diálogo. Não é uma regra absoluta: às vezes dizer é mais rápido e certo. O truque é escolher conscientemente.",
      steps: [
        "Escreve 5 frases que dizem uma emoção: triste, alegre, nervoso, com ciúmes, aliviado",
        "Para cada uma, escreve uma ação ou gesto que a mostre",
        "Junta um objeto ou detalhe do espaço a cada cena",
        "Lê as duas versões em voz alta e compara",
      ],
      createPrompt: "Escreve uma cena curta (200 palavras) sobre alguém à espera de uma notícia, sem usar nenhuma palavra de emoção.",
      reflectPrompt: "Houve alguma frase em que 'dizer' funcionava melhor do que 'mostrar'? Porquê?",
      hints: [
        "Se a cena continua a parecer explicada, procura adjetivos de emoção escondidos (ansioso, feliz, tenso).",
        "Pensa no que a câmara de um filme mostraria: o que vês e ouves, não o que a personagem pensa.",
        "Escreve a cena sem nenhum adjetivo. Depois devolve apenas os 2 que mais falta te fazem.",
      ],
      durationMin: 25,
    },
    {
      key: "writing.s1.five-senses",
      interestSlug: "writing",
      stageIndex: 1,
      title: "Um lugar com os 5 sentidos",
      objective: "Descrever um lugar real usando os 5 sentidos e escolher só os detalhes mais fortes.",
      learn:
        "A maior parte das descrições usa apenas a visão. Mas o cheiro, o som, o tato e até o sabor puxam o leitor para dentro da cena de forma muito mais direta. O segredo não é usar tudo: é recolher muito e escolher pouco. Um único detalhe inesperado (o zumbido do frigorífico, o chão pegajoso) vale mais do que um parágrafo de pormenores óbvios.",
      steps: [
        "Vai a um lugar (ou lembra-te de um com detalhe) e fica lá 5 minutos",
        "Escreve 3 detalhes para cada sentido",
        "Sublinha o detalhe mais inesperado de cada lista",
        "Escreve um parágrafo usando só os detalhes sublinhados",
      ],
      createPrompt: "Escreve a descrição de um lugar que conheces bem em 150 palavras, usando pelo menos 3 sentidos.",
      reflectPrompt: "Que sentido foi mais difícil de usar? Qual te deu o detalhe mais vivo?",
      hints: [
        "Se a descrição parece uma lista, os detalhes estão a ser apresentados sem nada que os ligue.",
        "Põe uma pessoa (pode ser 'eu') a atravessar o lugar e deixa que os detalhes apareçam por onde ela passa.",
        "Corta metade dos detalhes e lê outra vez. O lugar ficou mais fraco ou mais nítido?",
      ],
      durationMin: 25,
    },
    {
      key: "writing.s1.sentence-rhythm",
      interestSlug: "writing",
      stageIndex: 1,
      title: "Ritmo: frases curtas e longas",
      objective: "Perceber como o comprimento das frases muda o ritmo e a emoção de um texto.",
      learn:
        "Frases curtas criam tensão, impacto, pausa. Frases longas, cheias de vírgulas e de respiração, arrastam o leitor numa corrente que pode ser calma ou vertiginosa. Um texto com frases todas do mesmo tamanho cansa, mesmo que cada frase esteja certa. Ler em voz alta é a melhor ferramenta para ouvir o ritmo.",
      steps: [
        "Pega num parágrafo teu e conta as palavras de cada frase",
        "Reescreve-o só com frases curtas (até 6 palavras)",
        "Reescreve-o com uma única frase longa",
        "Faz uma terceira versão a misturar as duas, lendo em voz alta",
      ],
      createPrompt: "Escreve um parágrafo sobre um momento de susto ou surpresa onde o ritmo das frases acompanha o que acontece.",
      reflectPrompt: "Qual das 3 versões soou mais parecida com o que querias dizer? Porquê?",
      hints: [
        "Se a versão mista parece aleatória, as frases curtas podem não estar nos momentos certos.",
        "Guarda as frases curtas para os momentos de impacto, e as longas para os de acumulação ou de calma.",
        "Lê o texto em voz alta e marca onde respiras sem querer. Esses sítios dizem-te onde está o ritmo natural.",
      ],
      durationMin: 25,
    },

    // ── Etapa 2 · Primeiros textos completos ─────────────────────────────────
    {
      key: "writing.s2.microfiction",
      interestSlug: "writing",
      stageIndex: 2,
      title: "Um microconto de 100 palavras",
      objective: "Escrever uma história completa — com mudança e final — em exatamente 100 palavras.",
      learn:
        "O microconto obriga-te a cortar tudo o que não é essencial e a confiar no leitor. Uma história completa precisa de uma situação, uma mudança e um final que faça sentido (nem que seja uma surpresa). O título pode trabalhar por ti: pode dar contexto e poupar palavras. Terminar textos curtos dá-te o hábito mais importante de todos — acabar.",
      steps: [
        "Escreve a ideia numa frase: quem, o que quer e o que muda",
        "Escreve um primeiro rascunho sem contar palavras",
        "Corta ou acrescenta até chegares a exatamente 100",
        "Escolhe um título que acrescente algo que não está no texto",
      ],
      createPrompt: "Partilha o teu microconto de 100 palavras com o título.",
      reflectPrompt: "Que palavra ou frase te custou mais cortar? O texto ficou melhor sem ela?",
      hints: [
        "Se a história não parece completa, pode faltar a mudança: no fim, alguma coisa tem de estar diferente do início.",
        "Pergunta-te: o que é que a personagem sabe, tem ou sente no fim que não tinha no princípio?",
        "Começa a história o mais tarde possível — mesmo no momento antes da mudança. O que podes cortar do início?",
      ],
      durationMin: 30,
    },
    {
      key: "writing.s2.chronicle",
      interestSlug: "writing",
      stageIndex: 2,
      title: "Uma crónica do quotidiano",
      objective: "Transformar um episódio banal do teu dia numa crónica curta com olhar pessoal.",
      learn:
        "A crónica é um género muito português: parte de algo pequeno do dia a dia — uma fila no supermercado, um vizinho, uma chuvada — e tira dali uma reflexão, um sorriso ou uma pergunta. Não precisa de grandes acontecimentos, precisa de um olhar. Uma estrutura comum é: episódio concreto, desvio para uma ideia maior, regresso ao episódio com outro sentido.",
      steps: [
        "Escolhe um episódio pequeno desta semana",
        "Conta-o em poucas linhas, com detalhes concretos",
        "Pergunta-te o que esse episódio diz sobre algo maior e escreve sobre isso",
        "Regressa ao episódio no fim, com um novo olhar",
      ],
      createPrompt: "Escreve uma crónica de 400 a 600 palavras e dá-lhe um título.",
      reflectPrompt: "Que ideia maior descobriste no episódio que não tinhas visto antes de escrever?",
      hints: [
        "Se a crónica parece só um relato, falta-lhe o 'desvio' — o momento em que o episódio te leva a pensar noutra coisa.",
        "A meio do texto, escreve 'E isto fez-me pensar que…' e continua. Mais tarde podes apagar essa frase.",
        "Muda o tom: conta o mesmo episódio com humor e depois com melancolia. Qual te deixou mais curioso?",
      ],
      durationMin: 45,
    },
    {
      key: "writing.s2.list-poem",
      interestSlug: "writing",
      stageIndex: 2,
      title: "Um poema a partir de uma lista",
      objective: "Escrever um poema curto usando uma lista como estrutura e a repetição como ritmo.",
      learn:
        "Muitos poemas são, no fundo, listas bem escolhidas: coisas que alguém guardou, sítios onde já esteve, razões para ficar. A lista dá estrutura sem exigir rima, e a repetição de uma palavra no início de cada verso (anáfora) cria música. O momento mais poderoso costuma ser quando a lista quebra o padrão no último verso.",
      steps: [
        "Escolhe um tema como 'Coisas que a minha avó dizia' ou 'O que cabe numa mala'",
        "Escreve 15 itens sem pensar muito",
        "Escolhe os 6 a 8 mais concretos e surpreendentes e ordena-os",
        "Termina com um verso que quebre o padrão",
      ],
      createPrompt: "Partilha o teu poema-lista com um título.",
      reflectPrompt: "A ordem dos itens mudou o sentido do poema? Que verso final escolheste e porquê?",
      hints: [
        "Se o poema parece plano, todos os itens podem estar ao mesmo nível de intensidade.",
        "Ordena os itens do mais leve para o mais pesado, ou do mais distante para o mais íntimo.",
        "Experimenta pôr o item mais forte no fim e depois no início. Lê as duas versões em voz alta.",
      ],
      durationMin: 25,
    },

    // ── Etapa 3 · Personagens, diálogo e ponto de vista ──────────────────────
    {
      key: "writing.s3.character-want",
      interestSlug: "writing",
      stageIndex: 3,
      title: "Uma personagem que quer alguma coisa",
      objective: "Criar uma personagem a partir do que ela deseja e do que a impede de o ter.",
      learn:
        "Uma personagem ganha vida quando quer alguma coisa e algo a impede. O desejo põe-na em movimento; o obstáculo cria conflito; as escolhas que faz revelam quem é. É mais útil saber o que a personagem quer numa cena concreta do que conhecer a cor favorita dela. Às vezes o que quer (um emprego) esconde o que precisa (ser vista).",
      steps: [
        "Escreve nome, idade e uma coisa concreta que a personagem quer hoje",
        "Escreve o que a impede: uma pessoa, uma circunstância ou ela própria",
        "Escreve o que ela está disposta a fazer para conseguir",
        "Escreve um segredo que ela não conta a ninguém",
      ],
      createPrompt: "Escreve uma cena de 300 a 500 palavras em que a personagem tenta obter o que quer e algo corre mal.",
      reflectPrompt: "O que descobriste sobre a personagem ao escrever a cena, que não estava na ficha?",
      hints: [
        "Se a cena parece parada, o desejo da personagem pode não estar a ser posto à prova.",
        "Faz com que o obstáculo apareça dentro da cena e obrigue a personagem a escolher.",
        "Reescreve a cena com o obstáculo duas vezes mais forte. O que é que a personagem faz que não faria antes?",
      ],
      durationMin: 35,
    },
    {
      key: "writing.s3.dialogue-subtext",
      interestSlug: "writing",
      stageIndex: 3,
      title: "Diálogo com subtexto",
      objective: "Escrever um diálogo em que as personagens falam de uma coisa mas estão a discutir outra.",
      learn:
        "As pessoas raramente dizem exatamente o que sentem. Num bom diálogo, há uma conversa à superfície (a loiça por lavar) e outra por baixo (quem se sente sozinho na relação) — é o subtexto. Em português europeu, o diálogo marca-se normalmente com travessão (—) no início da fala. Usa verbos de atribuição simples ('disse', 'perguntou') ou gestos, em vez de 'exclamou furiosamente'.",
      steps: [
        "Escolhe duas personagens e um conflito que nenhuma vai nomear",
        "Escolhe um tema de superfície banal (o jantar, o carro, as chaves)",
        "Escreve o diálogo só com falas e travessões",
        "Junta 2 ou 3 gestos que traiam o que sentem",
      ],
      createPrompt: "Escreve um diálogo de uma página em que o verdadeiro conflito nunca é dito, mas o leitor percebe.",
      reflectPrompt: "Em que fala o subtexto quase veio à superfície? Mantiveste-o escondido ou deixaste-o escapar?",
      hints: [
        "Se o conflito está demasiado óbvio, há falas em que as personagens explicam o que sentem.",
        "Sempre que uma personagem diz o que sente, troca essa fala por uma pergunta ou por uma mudança de assunto.",
        "Lê o diálogo a alguém e pergunta-lhe de que estão as personagens realmente a falar. A resposta é a que esperavas?",
      ],
      durationMin: 30,
    },
    {
      key: "writing.s3.point-of-view",
      interestSlug: "writing",
      stageIndex: 3,
      title: "A mesma cena, três pontos de vista",
      objective: "Contar a mesma cena na 1.ª pessoa, na 3.ª pessoa próxima e pelos olhos de outra personagem.",
      learn:
        "O ponto de vista decide o que o leitor sabe, vê e sente. Na 1.ª pessoa ('eu'), estamos dentro da cabeça de quem conta, com toda a sua subjetividade. Na 3.ª pessoa próxima ('ela'), seguimos uma personagem de perto mas com um pouco mais de distância. Mudar o narrador de uma cena muda o que é importante nela — às vezes muda a própria história.",
      steps: [
        "Escolhe uma cena simples com duas pessoas (um encontro, uma despedida)",
        "Escreve-a na 1.ª pessoa de uma delas",
        "Reescreve-a na 3.ª pessoa próxima da mesma personagem",
        "Reescreve-a na 1.ª pessoa da outra personagem",
      ],
      createPrompt: "Partilha a versão de que mais gostas e explica numa frase porque escolheste esse ponto de vista.",
      reflectPrompt: "Que detalhe apareceu numa versão e desapareceu noutra? O que isso te ensinou?",
      hints: [
        "Se as 3 versões parecem iguais, provavelmente só mudaste os pronomes e não o olhar.",
        "Pergunta-te o que cada narrador repararia primeiro e o que nunca notaria.",
        "Dá a cada narrador uma preocupação diferente nesse momento. Como é que isso muda o que descrevem?",
      ],
      durationMin: 40,
      minExperience: "some",
    },

    // ── Etapa 4 · Reescrever e editar ────────────────────────────────────────
    {
      key: "writing.s4.cut-twenty-percent",
      interestSlug: "writing",
      stageIndex: 4,
      title: "Corta 20% sem perder nada",
      objective: "Reduzir um texto teu em um quinto das palavras e descobrir o que fica mais forte.",
      learn:
        "Os primeiros rascunhos têm quase sempre gordura: advérbios que repetem o verbo, frases que explicam o que a cena já mostrou, inícios lentos. Cortar não é perder — é tirar o que está a esconder o que importa. Uma boa ordem de trabalho: primeiro cortar parágrafos inteiros, depois frases, depois palavras.",
      steps: [
        "Escolhe um texto teu com mais de 300 palavras e conta-as",
        "Procura parágrafos ou frases que repetem o que já foi dito e corta-os",
        "Procura advérbios em '-mente' e expressões como 'de repente' e 'começou a'",
        "Continua até chegares a 80% do tamanho original",
      ],
      createPrompt: "Partilha as duas versões (antes e depois) e assinala um corte de que te orgulhes.",
      reflectPrompt: "O que foi mais fácil cortar? Houve algo que voltaste a pôr?",
      hints: [
        "Se não encontras nada para cortar, começa pelo primeiro parágrafo: muitos textos começam um pouco antes do sítio certo.",
        "Experimenta apagar a primeira e a última frase de cada parágrafo e ver se fazem falta.",
        "Imprime o texto (ou muda a letra no ecrã) e lê-o como se fosse de outra pessoa. O que saltarias como leitor?",
      ],
      durationMin: 40,
    },
    {
      key: "writing.s4.read-aloud-revision",
      interestSlug: "writing",
      stageIndex: 4,
      title: "Rever em voz alta",
      objective: "Usar a leitura em voz alta para encontrar tropeços, repetições e ritmos partidos.",
      learn:
        "Os olhos perdoam o que o ouvido não perdoa. Quando lês em voz alta, tropeças nas frases mal construídas, ouves as palavras repetidas e sentes onde o texto perde energia. Muitos escritores gravam-se a ler, ou usam a leitura automática do computador para ouvir o texto com 'outra voz'.",
      steps: [
        "Lê o texto em voz alta, devagar, com um lápis na mão",
        "Marca cada sítio onde tropeçaste ou perdeste o fôlego",
        "Marca palavras repetidas perto umas das outras",
        "Corrige as marcas e volta a ler",
      ],
      createPrompt: "Grava-te a ler a versão final (ou um excerto) e partilha o áudio ou o texto com as alterações.",
      reflectPrompt: "Que tipo de erro encontraste mais vezes? É um padrão teu?",
      hints: [
        "Se não encontras tropeços, podes estar a ler depressa demais e a corrigir na cabeça.",
        "Lê palavra a palavra, apontando com o dedo, ou usa a leitura em voz alta do teu editor de texto.",
        "Ouve o texto lido pela voz do computador. As repetições e as frases longas tornam-se muito mais evidentes.",
      ],
      durationMin: 25,
    },
    {
      key: "writing.s4.feedback-questions",
      interestSlug: "writing",
      stageIndex: 4,
      title: "Pedir uma opinião que ajuda",
      objective: "Pedir comentários a um leitor com perguntas concretas e transformá-los numa nova versão.",
      learn:
        "'Gostaste?' é uma pergunta que raramente ajuda. Perguntas específicas dão respostas úteis: onde perdeste o interesse? O que achaste que a personagem queria? Que imagem te ficou? Os leitores são ótimos a dizer onde algo não funciona e menos bons a dizer como resolver — essa parte é tua. Agradece, ouve sem te defenderes e decide depois.",
      steps: [
        "Escolhe um texto e escreve 3 perguntas concretas sobre ele",
        "Partilha-o com um leitor (ou na comunidade) junto com as perguntas",
        "Anota as respostas sem responder nem justificar",
        "Escolhe 2 sugestões para aplicar numa nova versão",
      ],
      createPrompt: "Partilha a nova versão e conta que comentário te fez mudar mais o texto.",
      reflectPrompt: "Houve algum comentário que te custou ouvir? O que fizeste com ele?",
      hints: [
        "Se as respostas são vagas ('está giro'), as perguntas podem estar demasiado abertas.",
        "Pede ao leitor que marque com um sinal onde se distraiu e com outro onde se sentiu dentro do texto.",
        "Se dois leitores diferentes marcarem o mesmo sítio, começa por aí. É quase sempre o ponto mais valioso.",
      ],
      durationMin: 30,
    },

    // ── Etapa 5 · Encontrar a tua voz ────────────────────────────────────────
    {
      key: "writing.s5.imitation",
      interestSlug: "writing",
      stageIndex: 5,
      title: "Imita um autor que admiras",
      objective: "Escrever um texto original à maneira de um autor de que gostes, para perceber como ele faz o que faz.",
      learn:
        "Imitar é uma das formas mais antigas de aprender a escrever. Ao copiar conscientemente o estilo de alguém — o comprimento das frases, o tipo de imagens, o humor, a pontuação — percebes as escolhas que antes eram invisíveis. A tua voz não nasce do nada: nasce da mistura das vozes que te marcaram, filtradas pelo que és.",
      steps: [
        "Escolhe uma página de um autor de que gostes",
        "Analisa-a: frases curtas ou longas? Que tipo de imagens? Muito ou pouco diálogo?",
        "Escreve uma página tua sobre outro tema, imitando esse estilo",
        "Marca o que te soube natural e o que te soube a disfarce",
      ],
      createPrompt: "Partilha a tua imitação e identifica o autor e 3 características de estilo que tentaste reproduzir.",
      reflectPrompt: "O que deste estilo queres guardar para ti? E o que não combina contigo?",
      hints: [
        "Se a imitação parece forçada, podes estar a copiar as palavras em vez das escolhas.",
        "Foca-te numa só característica (por exemplo, o tipo de pontuação) e aplica-a de forma consistente.",
        "Copia à mão um parágrafo do autor antes de escrever o teu. A mão aprende ritmos que os olhos não veem.",
      ],
      durationMin: 40,
    },
    {
      key: "writing.s5.your-territory",
      interestSlug: "writing",
      stageIndex: 5,
      title: "O teu território",
      objective: "Descobrir os temas, lugares e imagens a que voltas sempre, e escrever a partir deles.",
      learn:
        "Todos os escritores têm obsessões: temas e imagens que regressam, livro após livro. Reconhecer o teu território não te limita, dá-te profundidade — escreves melhor sobre aquilo que conheces por dentro. Relê o que já escreveste: o que se repete? Uma cidade, uma relação, uma pergunta? Isso é pista da tua voz.",
      steps: [
        "Relê os textos que escreveste neste percurso",
        "Lista temas, lugares, objetos e palavras que se repetem",
        "Escreve 10 coisas sobre as quais só tu poderias escrever",
        "Escolhe uma e escreve sobre ela sem pensar no leitor",
      ],
      createPrompt: "Escreve um texto (de qualquer género) sobre um tema do teu território e partilha-o.",
      reflectPrompt: "Ficaste surpreendido com algum padrão na tua escrita? O que diz sobre ti?",
      hints: [
        "Se a lista das 10 coisas parece genérica, pensa em experiências que poucas pessoas à tua volta tiveram.",
        "Junta dois elementos do teu território que nunca puseste no mesmo texto.",
        "Escreve sobre o tema como se fosse uma carta para alguém que o conhece tão bem como tu. O tom muda?",
      ],
      durationMin: 40,
    },

    // ── Etapa 6 · Um projeto mais ambicioso ──────────────────────────────────
    {
      key: "writing.s6.project-plan",
      interestSlug: "writing",
      stageIndex: 6,
      title: "Planear uma obra maior",
      objective: "Escolher um projeto maior — conto longo, coletânea, novela, série de crónicas — e planeá-lo de forma realista.",
      learn:
        "Projetos longos não se escrevem de uma vez: escrevem-se em sessões. Ajuda ter uma frase-síntese ('É a história de… que quer… mas…'), uma estrutura em partes (cenas, capítulos ou textos) e um ritmo que caiba na tua vida. Alguns escritores planeiam tudo, outros descobrem enquanto escrevem; quase todos precisam de saber pelo menos onde começa e para onde vai.",
      steps: [
        "Escreve a frase-síntese do projeto",
        "Divide-o em 5 a 12 partes, com uma linha por parte",
        "Define um ritmo realista (por exemplo, 2 sessões de 30 minutos por semana)",
        "Escreve a primeira parte sem a corrigir",
      ],
      createPrompt: "Partilha o plano do teu projeto e a frase-síntese, e pede à comunidade que te diga o que mais a intriga.",
      reflectPrompt: "O que te assusta neste projeto? O que te entusiasma?",
      hints: [
        "Se a frase-síntese é longa demais, ainda não sabes qual é o centro da história.",
        "Pergunta: se só pudesse ficar uma cena, qual seria? Essa cena aponta para o coração do projeto.",
        "Escreve 3 frases-síntese diferentes para o mesmo projeto. Qual te dá mais vontade de começar já?",
      ],
      durationMin: 45,
      minExperience: "some",
    },
    {
      key: "writing.s6.reach-readers",
      interestSlug: "writing",
      stageIndex: 6,
      title: "Levar o teu texto a leitores",
      objective: "Preparar um texto terminado para ser lido: num concurso, numa revista, numa newsletter ou num blogue.",
      learn:
        "Partilhar um texto fora do teu círculo é um passo grande e muito útil. Há concursos literários, revistas e antologias que aceitam submissões, e plataformas onde podes publicar por tua conta. Lê sempre as regras (tamanho, tema, formato, se aceitam textos já publicados). A rejeição faz parte do caminho de qualquer escritor — e diz mais sobre o encaixe do que sobre o valor do texto.",
      steps: [
        "Escolhe o teu melhor texto terminado e faz uma última revisão",
        "Procura um concurso, revista ou plataforma adequada e lê as regras",
        "Prepara o texto no formato pedido e escreve uma nota biográfica curta",
        "Submete-o ou publica-o, e regista a data",
      ],
      createPrompt: "Conta na comunidade onde submeteste ou publicaste o teu texto e partilha um excerto.",
      reflectPrompt: "Olhando para o teu primeiro texto deste percurso, o que mudou na tua escrita e na tua confiança?",
      hints: [
        "Se não encontras onde publicar, procura por tema ou por género em vez de por prestígio.",
        "Lê 2 ou 3 textos já publicados no sítio que escolheste: o teu texto encaixa naquele tom?",
        "Faz uma pequena lista de 3 destinos possíveis e submete ao primeiro. Se não resultar, já tens o próximo passo.",
      ],
      durationMin: 45,
    },
  ],
  activities: [
    {
      key: "writing.a.overheard",
      interestSlug: "writing",
      title: "Escreve uma frase que ouviste hoje e imagina o que veio antes",
      shortTitle: "Uma frase ouvida, uma cena",
      description: "As conversas dos outros são histórias a meio. Inventa-lhes um princípio em poucas linhas.",
      emojis: "👂 💬 ✍️",
      minutes: 7,
    },
    {
      key: "writing.a.five-minute-free",
      interestSlug: "writing",
      title: "Escreve 5 minutos sem parar sobre o que estás a ver",
      shortTitle: "Escrita livre em 5 min",
      description: "Sem apagar, sem reler. Só a mão a andar. Ótimo para aquecer e desligar o crítico interior.",
      emojis: "⏱️ 📝 🌊",
      minutes: 5,
    },
    {
      key: "writing.a.six-word-story",
      interestSlug: "writing",
      title: "Escreve 3 histórias com 6 palavras cada",
      shortTitle: "3 histórias de 6 palavras",
      description: "Pouquíssimas palavras, uma história inteira. Um treino divertido de escolha e corte.",
      emojis: "6️⃣ 📖 ✨",
      minutes: 6,
    },
    {
      key: "writing.a.window-description",
      interestSlug: "writing",
      title: "Descreve o que vês da janela com 3 sentidos",
      shortTitle: "A tua janela em 3 sentidos",
      description: "O que vês, o que ouves e mais um sentido à tua escolha. Pequenos detalhes, grande treino de observação.",
      emojis: "🪟 👀 👂",
      minutes: 7,
    },
    {
      key: "writing.a.rewrite-a-sentence",
      interestSlug: "writing",
      title: "Reescreve uma frase tua de 5 maneiras diferentes",
      shortTitle: "Uma frase, 5 versões",
      description: "Mais curta, mais longa, mais estranha, mais simples, ao contrário. Vais ver quanto uma frase pode mudar.",
      emojis: "🔁 ✏️ 💡",
      minutes: 8,
    },
    {
      key: "writing.a.word-collection",
      interestSlug: "writing",
      title: "Junta 10 palavras de que gostas do som",
      shortTitle: "10 palavras bonitas",
      description: "Abre um livro ao calhas ou presta atenção ao teu dia. Guarda-as no caderno: um dia vão encaixar num texto.",
      emojis: "📚 🔤 💛",
      minutes: 5,
    },
  ],
};

export default content;
