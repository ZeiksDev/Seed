import type { InterestContent } from "../types";

// Conteúdo universal: usado em interesses personalizados ("Outro") e como recurso.
// {interest} é substituído pelo nome do interesse. Os textos têm de funcionar para qualquer área
// (cerâmica, xadrez, jardinagem, costura, dança…), por isso falam do processo e não de técnicas específicas.
const content: InterestContent = {
  roadmap: {
    interestSlug: "universal",
    estimatedMonths: 12,
    stages: [
      { title: "Conhecer as ferramentas de {interest}", description: "Explorar o material e o software sem pressão." },
      { title: "Fundamentos", description: "Os conceitos base que tornam tudo o resto mais fácil." },
      { title: "Primeiros projetos completos", description: "Terminar coisas pequenas do início ao fim." },
      { title: "Desenvolver um estilo próprio", description: "Descobrir o que te distingue." },
      { title: "Um projeto mais ambicioso", description: "Juntar tudo num projeto de que te orgulhes." },
    ],
  },
  exercises: [
    // ── Etapa 0 · Conhecer as ferramentas ────────────────────────────────────
    {
      key: "universal.s0.explore-tools",
      interestSlug: "universal",
      stageIndex: 0,
      title: "Explora a tua ferramenta principal",
      objective: "Perder o medo da ferramenta: descobrir 3 funções sem procurar tutoriais primeiro.",
      learn:
        "Antes de aprender regras, vale a pena brincar. Quando exploras livremente, o cérebro cria um mapa da ferramenta que torna os tutoriais muito mais fáceis de perceber depois.",
      steps: ["Abre a ferramenta e cria algo vazio", "Experimenta 3 funções que nunca usaste", "Anota uma que te surpreendeu"],
      createPrompt: "Cria algo pequeno usando as 3 funções que descobriste.",
      reflectPrompt: "O que foi mais fácil do que esperavas? E o que ainda te confunde?",
      hints: [
        "Começa pelos menus: muitas vezes as funções mais úteis estão escondidas à vista.",
        "Experimenta desfazer (Ctrl/Cmd+Z) sem medo — errar faz parte da exploração.",
        "Escolhe uma função e tenta usá-la de 3 maneiras diferentes. O que muda?",
      ],
      durationMin: 20,
    },
    {
      key: "universal.s0.learning-map",
      interestSlug: "universal",
      stageIndex: 0,
      title: "O teu mapa de {interest}",
      objective: "Desenhar um mapa do que já sabes, do que queres aprender e do que ainda nem sabes que existe.",
      learn:
        "Quando começamos algo novo, é fácil sentir que há demasiado para aprender. Um mapa simples ajuda a ver o caminho: o que já sabes (mesmo que pouco), o que te dá curiosidade e as perguntas para as quais ainda não tens palavras. Não é um plano fixo — é uma fotografia do ponto de partida, para um dia veres quanto cresceste.",
      steps: [
        "Divide uma folha em 3 colunas: 'Já sei', 'Quero aprender', 'Ainda não sei o que é'",
        "Preenche cada coluna com pelo menos 3 coisas",
        "Pesquisa 5 minutos e junta 2 termos novos à última coluna",
        "Marca com uma estrela o que queres aprender primeiro",
      ],
      createPrompt: "Fotografa ou passa a limpo o teu mapa de {interest} e guarda-o para comparares daqui a uns meses.",
      reflectPrompt: "Sabias mais ou menos do que pensavas? O que te dá mais vontade de começar?",
      hints: [
        "Se a coluna 'Já sei' está vazia, pensa em experiências parecidas noutras áreas: há sempre algo que se transfere.",
        "Para a última coluna, procura um glossário ou o índice de um livro sobre {interest} e anota as palavras que não conheces.",
        "Pergunta a alguém que já pratica {interest} o que gostava de ter sabido no início. Onde encaixa essa resposta no teu mapa?",
      ],
      durationMin: 20,
    },
    {
      key: "universal.s0.first-tiny-thing",
      interestSlug: "universal",
      stageIndex: 0,
      title: "A coisa mais pequena possível",
      objective: "Criar o resultado mais pequeno e simples que consegues em {interest}, do início ao fim, numa só sessão.",
      learn:
        "O primeiro passo costuma parecer maior do que é. Fazer algo minúsculo mas completo — seja um primeiro resultado imperfeito, um teste ou um esboço — quebra a barreira do 'ainda não sei o suficiente'. Terminar algo pequeno dá-te uma referência: daqui para a frente, podes comparar e ver a tua evolução.",
      steps: [
        "Escolhe algo que consigas terminar em 20 minutos",
        "Junta só o material ou as ferramentas de que precisas mesmo",
        "Faz do início ao fim sem parar para corrigir",
        "Guarda uma fotografia ou registo do resultado",
      ],
      createPrompt: "Partilha a tua primeira coisa pequena em {interest} e conta o que aprendeste ao fazê-la.",
      reflectPrompt: "Qual foi o momento em que mais te apeteceu desistir? O que te fez continuar?",
      hints: [
        "Se não sabes o que fazer, a ideia pode ser grande demais. Corta-a até te parecer quase demasiado simples.",
        "Pensa no exercício mais básico que um principiante de {interest} faria no primeiro dia.",
        "Faz a mesma coisa pequena duas vezes seguidas. O que melhorou da primeira para a segunda?",
      ],
      durationMin: 20,
    },

    // ── Etapa 1 · Fundamentos ────────────────────────────────────────────────
    {
      key: "universal.s1.deconstruct-work",
      interestSlug: "universal",
      stageIndex: 1,
      title: "Desmonta um trabalho que admiras",
      objective: "Analisar um bom exemplo de {interest} e identificar os fundamentos que o fazem funcionar.",
      learn:
        "Todas as áreas têm fundamentos — os princípios que aparecem em quase tudo o que é bem feito. Uma forma rápida de os descobrir é desmontar o trabalho de alguém que admiras: separar as partes, perguntar porque é que cada escolha foi feita e o que aconteceria se fosse diferente. Estás a treinar o olhar, que é metade da competência.",
      steps: [
        "Escolhe um exemplo de {interest} de que gostes muito",
        "Divide-o em partes ou etapas e descreve cada uma",
        "Para cada parte, escreve porque achas que foi feita assim",
        "Identifica 1 ou 2 princípios que se repetem",
      ],
      createPrompt: "Faz uma pequena ficha de análise (texto, esquema ou desenho) do exemplo que escolheste.",
      reflectPrompt: "Que fundamento descobriste que queres praticar já? Porquê esse?",
      hints: [
        "Se não sabes por onde começar, compara o exemplo com uma versão mais fraca da mesma coisa. O que muda?",
        "Procura o que se repete: padrões, proporções, sequências, escolhas que aparecem mais do que uma vez.",
        "Tenta descrever o exemplo a alguém em 3 frases sem o mostrar. Que palavras escolheste? Apontam para os fundamentos.",
      ],
      durationMin: 25,
    },
    {
      key: "universal.s1.deliberate-practice",
      interestSlug: "universal",
      stageIndex: 1,
      title: "Prática deliberada: uma só competência",
      objective: "Escolher um fundamento de {interest} e praticá-lo de forma focada, com repetição e atenção.",
      learn:
        "Praticar muito não é o mesmo que praticar bem. A prática deliberada concentra-se numa só competência, um pouco acima do teu nível, com repetições curtas e atenção ao que correu bem e mal em cada uma. Sessões de 15 a 25 minutos com foco valem mais do que horas distraídas.",
      steps: [
        "Escolhe uma competência específica e pequena",
        "Define o que é 'bem feito' para essa competência",
        "Faz 5 a 10 repetições, anotando uma melhoria depois de cada uma",
        "Compara a primeira repetição com a última",
      ],
      createPrompt: "Partilha a primeira e a última repetição lado a lado, e explica o que mudaste entre elas.",
      reflectPrompt: "Em que repetição sentiste mais progresso? O que estavas a fazer de diferente?",
      hints: [
        "Se não notas melhoria, a competência que escolheste pode ser grande demais. Divide-a em partes menores.",
        "Antes de cada repetição, escolhe uma única coisa para melhorar — só uma.",
        "Grava-te, fotografa ou regista cada tentativa e compara-as no fim. O que vês que não sentiste a fazer?",
      ],
      durationMin: 25,
    },

    // ── Etapa 2 · Primeiros projetos completos ───────────────────────────────
    {
      key: "universal.s2.small-project",
      interestSlug: "universal",
      stageIndex: 2,
      title: "Um projeto pequeno, terminado",
      objective: "Planear e terminar um projeto pequeno de {interest} com princípio, meio e fim.",
      learn:
        "Terminar é uma competência à parte, e treina-se. Um projeto pequeno ensina coisas que os exercícios isolados não ensinam: decidir quando algo está pronto, resolver problemas inesperados e juntar várias competências. Escolhe um âmbito que te pareça quase fácil demais — projetos crescem sempre durante o caminho.",
      steps: [
        "Descreve o projeto numa frase",
        "Divide-o em 3 a 5 passos e estima o tempo de cada um",
        "Faz um passo por sessão, sem saltar para o fim",
        "Declara-o terminado, mesmo que vejas coisas a melhorar",
      ],
      createPrompt: "Partilha o teu projeto terminado de {interest} e uma coisa que farias diferente na próxima vez.",
      reflectPrompt: "Como decidiste que estava terminado? Foi difícil largar?",
      hints: [
        "Se o projeto não avança, um dos passos pode ser grande demais. Divide-o até cada passo caber numa sessão.",
        "Define antes de começar o que significa 'terminado' — uma lista de 3 coisas que têm de estar feitas.",
        "Marca uma data e conta a alguém. Repara em como muda a forma como tomas decisões quando há um fim à vista.",
      ],
      durationMin: 60,
    },
    {
      key: "universal.s2.constraint-project",
      interestSlug: "universal",
      stageIndex: 2,
      title: "Criar com limites",
      objective: "Fazer algo em {interest} com uma regra apertada (tempo, material ou tamanho) e descobrir como os limites ajudam.",
      learn:
        "Parece contraditório, mas os limites estimulam a criatividade. Quando tens tudo à disposição, ficas paralisado com as escolhas; quando só tens 30 minutos, 3 materiais ou um tamanho fixo, a cabeça começa a inventar soluções. Muitos criadores usam regras artificiais de propósito para sair da zona de conforto.",
      steps: [
        "Escolhe uma regra: 30 minutos, só 3 materiais/ferramentas ou um tamanho mínimo",
        "Escreve a regra num papel à tua frente",
        "Cria algo completo respeitando a regra",
        "Anota uma solução que só encontraste por causa do limite",
      ],
      createPrompt: "Partilha o resultado e explica a regra que usaste.",
      reflectPrompt: "O limite fez-te sentir mais preso ou mais livre? Que regra gostavas de experimentar a seguir?",
      hints: [
        "Se a regra parece fácil, ela pode não estar a tirar-te nada de que dependes. Escolhe um limite que te incomode um pouco.",
        "Pensa no que usas sempre em {interest} e proíbe-te de o usar desta vez.",
        "Faz duas versões: uma com a regra e outra sem ela. Qual é mais interessante?",
      ],
      durationMin: 40,
    },

    // ── Etapa 3 · Desenvolver um estilo próprio ──────────────────────────────
    {
      key: "universal.s3.three-references",
      interestSlug: "universal",
      stageIndex: 3,
      title: "Três referências, uma mistura tua",
      objective: "Escolher 3 criadores ou trabalhos de {interest} que admiras e misturar uma característica de cada num trabalho teu.",
      learn:
        "O estilo próprio raramente nasce do nada: nasce da mistura das influências que escolhemos, filtradas pela nossa forma de ver. Copiar uma só pessoa é imitação; juntar três e acrescentar a tua experiência começa a ser voz. Este exercício torna essa mistura consciente.",
      steps: [
        "Escolhe 3 referências de {interest} bem diferentes entre si",
        "Para cada uma, escreve uma característica que admiras",
        "Cria um trabalho que junte as 3 características",
        "Identifica o que acrescentaste que não vinha de nenhuma delas",
      ],
      createPrompt: "Partilha o teu trabalho com as 3 referências e explica o que levaste de cada uma.",
      reflectPrompt: "O que acrescentaste que é só teu? Como o descreverias?",
      hints: [
        "Se o resultado parece uma colagem, as 3 características podem estar a competir em vez de se misturarem.",
        "Escolhe uma característica principal e usa as outras duas de forma mais discreta.",
        "Troca uma das referências por algo de fora de {interest} (um filme, um lugar, uma música). O que muda?",
      ],
      durationMin: 45,
      minExperience: "some",
    },
    {
      key: "universal.s3.same-theme-three-ways",
      interestSlug: "universal",
      stageIndex: 3,
      title: "O mesmo tema de 3 maneiras",
      objective: "Criar 3 versões muito diferentes do mesmo tema para descobrir as tuas preferências naturais.",
      learn:
        "Quando fazes a mesma coisa de formas diferentes, percebes quais as escolhas que te saem naturalmente e quais te custam. As tuas preferências — o que repetes sem pensar, o que te diverte — são pistas para o teu estilo. Não há versão certa: há a que te diz mais sobre ti.",
      steps: [
        "Escolhe um tema simples",
        "Faz uma versão o mais clássica possível",
        "Faz uma versão o mais livre ou estranha possível",
        "Faz uma terceira que misture o que gostaste nas duas",
      ],
      createPrompt: "Partilha as 3 versões e pede à comunidade que diga qual lhe parece mais 'tu'.",
      reflectPrompt: "Qual das versões te deu mais prazer fazer? Coincide com a que achas melhor?",
      hints: [
        "Se as 3 versões parecem iguais, estás a mudar pormenores em vez de mudar a abordagem.",
        "Para cada versão, muda pelo menos uma decisão grande: o material, a escala, o ritmo ou o ponto de partida.",
        "Mostra as 3 a alguém sem dizer qual preferes. A escolha dessa pessoa surpreende-te?",
      ],
      durationMin: 45,
    },

    // ── Etapa 4 · Um projeto mais ambicioso ──────────────────────────────────
    {
      key: "universal.s4.ambitious-plan",
      interestSlug: "universal",
      stageIndex: 4,
      title: "Planear um projeto que te desafie",
      objective: "Escolher um projeto de {interest} maior do que tudo o que fizeste e planeá-lo com um âmbito realista.",
      learn:
        "Um projeto ambicioso junta tudo o que aprendeste e obriga-te a crescer nas partes que ainda evitavas. O risco é ficar grande demais e nunca acabar. Divide as ideias em 3 listas — essencial, importante e extra — e define uma primeira versão que só tem o essencial. Se correr bem, há sempre tempo para acrescentar.",
      steps: [
        "Descreve o projeto e porque é importante para ti",
        "Lista tudo o que gostavas que tivesse e divide em essencial, importante e extra",
        "Define marcos: o que tem de estar feito a ¼, a ½ e no fim",
        "Escolhe a primeira tarefa e faz já uma parte",
      ],
      createPrompt: "Partilha o plano do teu projeto na comunidade e pede a alguém para te dizer o que cortaria.",
      reflectPrompt: "O que foi mais difícil pôr na lista 'extra'? O que te diz isso sobre as tuas prioridades?",
      hints: [
        "Se a lista essencial é longa, há coisas importantes disfarçadas de essenciais.",
        "Para cada item, pergunta: o projeto ainda existe sem isto? Se sim, não é essencial.",
        "Imagina que só tens metade do tempo. O que cortarias primeiro? Talvez deva sair já.",
      ],
      durationMin: 40,
    },
    {
      key: "universal.s4.midway-feedback",
      interestSlug: "universal",
      stageIndex: 4,
      title: "Mostrar a meio do caminho",
      objective: "Partilhar o projeto inacabado, pedir opiniões concretas e decidir o que mudar.",
      learn:
        "Mostrar trabalho a meio custa, mas é quando as opiniões são mais úteis: ainda dá para mudar sem desfazer tudo. Pergunta coisas concretas ('O que te chama primeiro a atenção?', 'Onde é que perdeste o interesse?') em vez de 'Gostas?'. Ouve sem te defenderes e decide depois — nem todas as sugestões têm de ser seguidas.",
      steps: [
        "Escolhe a parte do projeto que mais dúvidas te levanta",
        "Escreve 2 ou 3 perguntas concretas sobre ela",
        "Partilha-a com a comunidade ou com alguém de confiança",
        "Escolhe 1 ou 2 sugestões para aplicar e regista a mudança",
      ],
      createPrompt: "Partilha o antes e o depois da parte que alteraste com base nas opiniões que recebeste.",
      reflectPrompt: "Que comentário te ajudou mais? Houve algum que decidiste não seguir? Porquê?",
      hints: [
        "Se as respostas são vagas, as perguntas podem estar demasiado abertas.",
        "Pede às pessoas que apontem um sítio concreto: 'aqui funcionou', 'aqui perdi-me'.",
        "Se duas pessoas apontarem o mesmo sítio, começa por aí — é quase sempre o mais valioso.",
      ],
      durationMin: 40,
    },
  ],
  activities: [
    {
      key: "universal.a.observe",
      interestSlug: "universal",
      title: "Observa e anota 5 detalhes",
      shortTitle: "Observa 5 detalhes em 5 min",
      description: "Treina o olhar. Não precisa de ficar bonito.",
      emojis: "👀 📝 ✨",
      minutes: 5,
    },
    {
      key: "universal.a.tiny-creation",
      interestSlug: "universal",
      title: "Faz a coisa mais pequena possível em {interest}",
      shortTitle: "Uma mini criação em 10 min",
      description: "Um esboço, um teste, uma primeira tentativa. Pequeno e completo vale mais do que grande e por começar.",
      emojis: "🌱 ✋ ✨",
      minutes: 10,
    },
    {
      key: "universal.a.reference-hunt",
      interestSlug: "universal",
      title: "Guarda 3 exemplos de {interest} que te inspirem",
      shortTitle: "3 inspirações em 5 min",
      description: "Fotografias, vídeos, trabalhos de outras pessoas. Junta-os numa pasta para quando precisares de ideias.",
      emojis: "🔍 💡 📌",
      minutes: 5,
    },
    {
      key: "universal.a.one-question",
      interestSlug: "universal",
      title: "Escreve uma dúvida que tens sobre {interest}",
      shortTitle: "Escreve uma dúvida tua",
      description: "Uma boa pergunta é meio caminho andado. Se quiseres, partilha-a na comunidade: alguém já passou por isso.",
      emojis: "❓ 💭 🤝",
      minutes: 5,
    },
    {
      key: "universal.a.learning-note",
      interestSlug: "universal",
      title: "Anota uma coisa que aprendeste esta semana",
      shortTitle: "Uma aprendizagem da semana",
      description: "Duas linhas chegam. Daqui a uns meses vais gostar de ver quanto caminho fizeste.",
      emojis: "📓 🌿 ✍️",
      minutes: 5,
    },
    {
      key: "universal.a.tidy-space",
      interestSlug: "universal",
      title: "Prepara o teu espaço para a próxima sessão",
      shortTitle: "Prepara o teu espaço",
      description: "Arruma, separa o material, deixa tudo à mão. Da próxima vez, começar vai ser muito mais fácil.",
      emojis: "🧺 ✨ 🛠️",
      minutes: 8,
    },
  ],
};

export default content;
