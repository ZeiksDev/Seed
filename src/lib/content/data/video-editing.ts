import type { InterestContent } from "../types";

// Edição de Vídeo — percurso de ~1 ano, exercícios práticos (Aprender → Experimentar → Criar → Partilhar → Refletir)
// e atividades rápidas. Editores gratuitos: DaVinci Resolve, Shotcut (computador) e CapCut (telemóvel/computador).
// Filmagens com o telemóvel chegam perfeitamente.
const content: InterestContent = {
  roadmap: {
    interestSlug: "video-editing",
    estimatedMonths: 12,
    stages: [
      {
        title: "Conhecer o editor",
        description: "Importar, cortar, organizar a timeline e exportar sem te perderes nos menus.",
      },
      {
        title: "Fundamentos do corte e do ritmo",
        description: "Perceber onde e porquê cortar, e como os planos se ligam uns aos outros.",
      },
      {
        title: "Som: metade do vídeo",
        description: "Voz limpa, música no sítio certo e níveis que não magoam os ouvidos.",
      },
      {
        title: "Os primeiros vídeos completos",
        description: "Contar pequenas histórias do início ao fim, com estrutura e intenção.",
      },
      {
        title: "Cor, texto e acabamento",
        description: "Corrigir e dar cor, acrescentar títulos e legendas e exportar bem.",
      },
      {
        title: "Desenvolver um estilo próprio",
        description: "Descobrir o ritmo, as transições e o tom que tornam os teus vídeos reconhecíveis.",
      },
      {
        title: "Um projeto mais ambicioso",
        description: "Planear, filmar e editar uma curta ou um documentário, e montar o teu showreel.",
      },
    ],
  },
  exercises: [
    // ── Etapa 0 · Conhecer o editor ─────────────────────────────────────────
    {
      key: "video-editing.s0.first-timeline",
      interestSlug: "video-editing",
      stageIndex: 0,
      title: "A tua primeira timeline",
      objective: "Importar clips, cortá-los e ordená-los na timeline sem medo de estragar nada.",
      learn:
        "Os editores de vídeo não estragam os teus ficheiros: trabalham com referências aos clips originais, por isso podes cortar à vontade. A timeline lê-se da esquerda para a direita, e as faixas de cima tapam as de baixo. As duas ações que mais vais usar são dividir um clip no cursor (Ctrl/Cmd+B no DaVinci Resolve e no CapCut; S no Shotcut) e apagar o espaço vazio que fica a seguir.",
      steps: [
        "Grava 6 a 8 clips curtos com o telemóvel, de 5 a 10 segundos cada (a tua manhã, o caminho para algum lado)",
        "Cria um projeto novo e importa os clips",
        "Arrasta-os para a timeline e corta o início e o fim de cada um",
        "Muda a ordem até a sequência fazer sentido e exporta",
      ],
      createPrompt: "Edita um vídeo de 30 segundos sobre 'a minha manhã' só com cortes, sem transições nem efeitos.",
      reflectPrompt: "O que te pareceu mais natural? E qual foi a parte da interface que mais te confundiu?",
      hints: [
        "Se ficam espaços pretos entre os clips, cortaste mas não fechaste o espaço vazio que sobrou.",
        "Procura o 'ripple delete' (no Resolve, Shift+Delete; no CapCut, o espaço fecha-se sozinho na faixa principal) para cortar e fechar ao mesmo tempo.",
        "Faz a mesma montagem com metade dos clips. Ficou pior ou mais clara?",
      ],
      durationMin: 25,
    },
    {
      key: "video-editing.s0.jkl-and-marks",
      interestSlug: "video-editing",
      stageIndex: 0,
      title: "Editar com o teclado: J, K, L, I e O",
      objective: "Navegar e escolher partes de clips com atalhos em vez de arrastar com o rato.",
      learn:
        "Editores profissionais quase não usam o rato para navegar. J recua, K pausa e L avança — carregar duas vezes em L ou J acelera. I marca o ponto de entrada e O o ponto de saída, para escolheres só a parte de um clip que te interessa antes de o pôr na timeline. Funciona no DaVinci Resolve e no Shotcut (no CapCut para computador há atalhos semelhantes).",
      steps: [
        "Abre um clip longo no visualizador de origem (source viewer)",
        "Navega com J, K e L até encontrares o melhor momento",
        "Marca a entrada com I e a saída com O",
        "Envia esse excerto para a timeline e repete com mais 4 clips",
      ],
      createPrompt: "Faz uma montagem de 20 segundos a partir de um único vídeo longo (por exemplo, 3 minutos de um passeio), escolhendo os momentos só com J, K, L, I e O.",
      reflectPrompt: "Notaste diferença na velocidade ou na concentração ao usar o teclado?",
      hints: [
        "Se o clip inteiro vai para a timeline, os pontos de entrada e saída foram marcados na timeline e não no visualizador de origem.",
        "Clica duas vezes no clip no painel de média para o abrir no visualizador de origem antes de marcar.",
        "Usa K+L juntos (em algumas aplicações) para avançar frame a frame e encontra o frame exato para cortar.",
      ],
      durationMin: 20,
    },
    {
      key: "video-editing.s0.project-settings-export",
      interestSlug: "video-editing",
      stageIndex: 0,
      title: "Formato, frame rate e exportação",
      objective: "Configurar o projeto certo para o sítio onde o vídeo vai ser visto e exportá-lo bem.",
      learn:
        "Antes de editar, decide para onde vai o vídeo: horizontal 16:9 (1920×1080) para YouTube ou ecrãs, vertical 9:16 (1080×1920) para redes sociais no telemóvel. O frame rate (25 fps é o padrão europeu; 24 fps dá um aspeto de cinema; 30 fps é comum em telemóveis) deve ser igual ao das tuas filmagens. Para exportar, o H.264 em MP4 funciona em quase todo o lado.",
      steps: [
        "Verifica nas propriedades de um clip teu qual é a resolução e o frame rate",
        "Cria um projeto com essas definições, em 16:9",
        "Duplica o projeto (ou a timeline) e muda-o para 9:16; reenquadra os clips",
        "Exporta as duas versões em H.264 e vê-as no telemóvel",
      ],
      createPrompt: "Exporta a tua montagem anterior em versão horizontal e vertical, reenquadrando cada plano com intenção.",
      reflectPrompt: "Que planos funcionaram melhor na vertical? Que planos perderam força?",
      hints: [
        "Se o vídeo aparece com barras pretas ou esticado, o formato da timeline não coincide com o dos clips.",
        "Em vez de esticar, usa a escala e a posição do clip para reenquadrar dentro do formato novo.",
        "Pergunta-te em cada plano: onde está o assunto? Põe-no no centro da versão vertical e compara.",
      ],
      durationMin: 25,
    },

    // ── Etapa 1 · Fundamentos do corte e do ritmo ───────────────────────────
    {
      key: "video-editing.s1.cut-on-action",
      interestSlug: "video-editing",
      stageIndex: 1,
      title: "Cortar na ação",
      objective: "Esconder cortes juntando dois planos a meio de um movimento.",
      learn:
        "Quando cortas a meio de um movimento — uma mão a abrir uma porta, alguém a sentar-se — o olho segue a ação e não repara no corte. É uma das técnicas mais antigas da montagem. Para funcionar, filma o mesmo movimento de dois ângulos diferentes (por exemplo, plano geral e plano aproximado) e repete a ação em cada um.",
      steps: [
        "Filma uma ação simples (abrir uma garrafa, sentar-te, abrir uma porta) em plano geral",
        "Repete exatamente a mesma ação filmada de perto",
        "Na timeline, corta do plano geral para o aproximado a meio do movimento",
        "Ajusta o corte frame a frame até a ação parecer contínua",
      ],
      createPrompt: "Edita uma sequência de 15 segundos com pelo menos 3 cortes na ação que quase não se notem.",
      reflectPrompt: "Que corte ficou mais invisível? O que tinha de especial?",
      hints: [
        "Se a ação parece repetir-se ou saltar, os dois planos não estão no mesmo ponto do movimento.",
        "Procura um frame-chave fácil de reconhecer nos dois planos (a mão a tocar no puxador) e corta à volta dele.",
        "Experimenta cortar 2 a 3 frames mais cedo no segundo plano. Às vezes uma pequena sobreposição parece mais natural.",
      ],
      durationMin: 30,
    },
    {
      key: "video-editing.s1.j-and-l-cuts",
      interestSlug: "video-editing",
      stageIndex: 1,
      title: "J-cuts e L-cuts",
      objective: "Desfasar som e imagem nos cortes para tornar uma conversa mais fluida.",
      learn:
        "Num corte normal, som e imagem mudam ao mesmo tempo. Num J-cut, ouves o som do plano seguinte antes de o veres; num L-cut, o som do plano anterior continua enquanto já vês o seguinte. É assim que funcionam as conversas reais — olhamos para quem ouve, não só para quem fala — e é o que faz as entrevistas e os diálogos parecerem naturais.",
      steps: [
        "Grava uma conversa curta com alguém, com 2 planos (um para cada pessoa) ou um plano e imagens de apoio",
        "Monta primeiro com cortes simples, som e imagem juntos",
        "Desliga a ligação entre áudio e vídeo (unlink) e estende o som de alguns planos para trás (J) ou para a frente (L)",
        "Compara a versão simples com a versão com J e L-cuts",
      ],
      createPrompt: "Edita 30 segundos de conversa com pelo menos 2 J-cuts e 2 L-cuts.",
      reflectPrompt: "Em que momento o desfasamento ajudou mais a sentir a conversa?",
      hints: [
        "Se não consegues mover o áudio sozinho, o áudio e o vídeo estão ligados (linked).",
        "No Resolve, desliga o 'Linked Selection' (Ctrl/Cmd+Shift+L); no CapCut, separa o áudio do clip; no Shotcut, o áudio pode ir para uma faixa própria.",
        "Experimenta cortar para a reação de quem ouve 1 segundo antes de a frase acabar. Muda a emoção da cena?",
      ],
      durationMin: 35,
    },
    {
      key: "video-editing.s1.broll-sequence",
      interestSlug: "video-editing",
      stageIndex: 1,
      title: "Sequência de 5 planos",
      objective: "Contar uma ação simples com uma sequência de planos variados (geral, médio, pormenor).",
      learn:
        "Uma das formas mais eficazes de filmar e montar uma ação é a sequência de 5 planos: pormenor das mãos, pormenor da cara, plano geral, plano por cima do ombro e um plano criativo. Variar o tamanho dos planos dá ritmo e evita os 'jump cuts' acidentais, que acontecem quando juntas dois planos quase iguais. Mudar o ângulo pelo menos uns 30° entre planos ajuda o corte a parecer intencional.",
      steps: [
        "Escolhe uma ação do dia a dia: fazer café, apertar sapatos, regar plantas",
        "Filma-a 5 vezes: pormenor das mãos, cara, plano geral, por cima do ombro e um ângulo invulgar",
        "Monta uma sequência de 15 a 20 segundos usando os 5 planos",
        "Experimenta duas ordens diferentes e escolhe a mais clara",
      ],
      createPrompt: "Partilha a tua sequência de 5 planos com uma música calma ou com o som ambiente.",
      reflectPrompt: "Qual dos 5 planos foi mais útil na montagem? Qual quase não usaste?",
      hints: [
        "Se a sequência parece aos saltos, há planos seguidos com o mesmo tamanho e ângulo parecido.",
        "Entre dois planos do mesmo tamanho, mete um de tamanho diferente (por exemplo, um pormenor).",
        "Monta a sequência sem som e depois com som. O ritmo dos cortes muda quando ouves o ambiente?",
      ],
      durationMin: 35,
    },

    // ── Etapa 2 · Som ────────────────────────────────────────────────────────
    {
      key: "video-editing.s2.clean-voice-levels",
      interestSlug: "video-editing",
      stageIndex: 2,
      title: "Voz limpa e níveis certos",
      objective: "Gravar e ajustar uma voz para que se ouça bem, sem distorção nem saltos de volume.",
      learn:
        "O público perdoa uma imagem imperfeita, mas não perdoa um som mau. Grava a voz perto da boca (o microfone do telemóvel a um palmo funciona melhor do que um bom microfone longe) e num espaço com tecidos, que absorvem o eco. Nos medidores do editor, a voz deve andar à volta de -12 a -6 dB nos picos e nunca chegar a 0 dB, onde distorce.",
      steps: [
        "Grava a mesma frase em 3 sítios: casa de banho, sala, e dentro de um armário com roupa",
        "Importa as 3 gravações e ouve-as com auscultadores",
        "Ajusta o ganho (volume do clip) até os picos ficarem entre -12 e -6 dB",
        "Aplica uma redução de ruído leve (Resolve: Noise Reduction; CapCut: Reduzir ruído) e compara",
      ],
      createPrompt: "Grava e edita uma narração de 30 segundos sobre algo de que gostas, com níveis estáveis e pouco eco.",
      reflectPrompt: "Que gravação te surpreendeu mais? O que vais mudar na forma como gravas voz?",
      hints: [
        "Se a voz soa distante e cheia de eco, o problema está na gravação e dificilmente se resolve só no editor.",
        "Aproxima o microfone e grava num espaço pequeno com tecidos (sofá, cortinas, roupa).",
        "Grava a mesma frase a 10 cm, 30 cm e 1 m do telemóvel e compara. A partir de que distância perdes clareza?",
      ],
      durationMin: 30,
    },
    {
      key: "video-editing.s2.music-ducking",
      interestSlug: "video-editing",
      stageIndex: 2,
      title: "Música por baixo da voz",
      objective: "Equilibrar música e voz para que a música apoie sem tapar o que se diz.",
      learn:
        "Quando há voz, a música deve ficar claramente por baixo — muitas vezes uns 15 a 20 dB abaixo da voz — e subir nas pausas. Esta técnica chama-se 'ducking' e pode fazer-se à mão com keyframes de volume ou automaticamente (no Resolve, com o compressor em sidechain no Fairlight; no CapCut, com a função de redução automática). Usa música livre de direitos para poderes publicar sem problemas.",
      steps: [
        "Usa a narração do exercício anterior e escolhe uma música livre de direitos",
        "Baixa a música até a voz se perceber sem esforço",
        "Com keyframes de volume, sobe a música nas pausas e baixa-a quando a voz volta",
        "Faz um fade-in no início e um fade-out no fim da música",
      ],
      createPrompt: "Partilha a tua narração com música, em que a música respira nas pausas.",
      reflectPrompt: "Notaste a música a ajudar a emoção ou só a encher espaço?",
      hints: [
        "Se a voz continua difícil de perceber, a música pode ter muitos instrumentos na mesma zona de frequências da voz.",
        "Escolhe uma versão instrumental ou mais calma, ou baixa um pouco os médios da música com um equalizador.",
        "Ouve a mistura no altifalante do telemóvel e depois com auscultadores. Funciona nos dois?",
      ],
      durationMin: 30,
    },
    {
      key: "video-editing.s2.sound-design-foley",
      interestSlug: "video-editing",
      stageIndex: 2,
      title: "Sons que dão vida: ambiente e foley",
      objective: "Acrescentar som ambiente e efeitos gravados por ti para tornar uma cena mais real.",
      learn:
        "Grande parte do som que ouves em filmes foi acrescentado depois: passos, portas, roupa a roçar. Chama-se foley. Junta-lhe uma camada de som ambiente (room tone, rua, pássaros) e a cena ganha espaço e realidade. Uma cena muda sem ambiente parece vazia, mesmo que ninguém saiba dizer porquê.",
      steps: [
        "Pega na tua sequência de 5 planos e tira-lhe todo o som",
        "Grava 30 segundos de som ambiente do sítio onde filmaste",
        "Grava 4 a 6 sons de foley para a ação (chávena a pousar, passos, porta)",
        "Sincroniza os sons com a imagem e equilibra os níveis",
      ],
      createPrompt: "Partilha a sequência sem som original, só com ambiente e foley gravados por ti.",
      reflectPrompt: "Que som teve mais impacto? Houve algum que gravaste de uma forma inesperada?",
      hints: [
        "Se os sons parecem colados por cima, podem estar demasiado altos ou demasiado 'limpos' para o espaço.",
        "Baixa os efeitos e põe o ambiente por baixo de tudo, a correr do início ao fim.",
        "Grava o mesmo som (por exemplo, passos) em 2 sítios diferentes e vê qual encaixa melhor na imagem.",
      ],
      durationMin: 40,
    },

    // ── Etapa 3 · Os primeiros vídeos completos ─────────────────────────────
    {
      key: "video-editing.s3.one-minute-story",
      interestSlug: "video-editing",
      stageIndex: 3,
      title: "Uma história em 60 segundos",
      objective: "Montar um vídeo curto com princípio, meio e fim claros.",
      learn:
        "Mesmo um vídeo de 1 minuto precisa de estrutura: um início que situa e prende (os primeiros 3 a 5 segundos contam muito), um meio que desenvolve e um fim que fecha ou surpreende. Planear com um guião simples ou uma lista de planos antes de filmar poupa-te horas na edição. Edita primeiro a estrutura, depois o ritmo e só no fim os pormenores.",
      steps: [
        "Escolhe uma história pequena: preparar um prato, um passeio, um antes e depois",
        "Escreve 3 linhas: início, meio e fim, e uma lista de 8 a 12 planos",
        "Filma e monta primeiro uma versão longa só com a estrutura",
        "Corta até ficar com 60 segundos, sem perder a história",
      ],
      createPrompt: "Partilha a tua história de 60 segundos e escreve numa frase o que querias que as pessoas sentissem.",
      reflectPrompt: "Que plano foi mais difícil de cortar? A história ficou mais forte sem ele?",
      hints: [
        "Se não consegues chegar aos 60 segundos, estás a tentar manter planos de que gostas mas que não servem a história.",
        "Para cada plano, pergunta: se o tirar, a história continua a perceber-se? Se sim, é candidato a sair.",
        "Mostra a versão longa a alguém e pergunta-lhe em que momento se distraiu. Começa a cortar por aí.",
      ],
      durationMin: 60,
    },
    {
      key: "video-editing.s3.music-montage",
      interestSlug: "video-editing",
      stageIndex: 3,
      title: "Montagem ao ritmo da música",
      objective: "Sincronizar cortes com o ritmo e a energia de uma música.",
      learn:
        "Cortar ao ritmo da música dá energia, mas cortar em todas as batidas cansa. Marca as batidas fortes e as mudanças de secção (verso, refrão) e usa-as para decidir onde cortar — cortes mais longos em partes calmas, mais rápidos no refrão. Quase todos os editores deixam pôr marcadores na timeline enquanto ouves (M no Resolve).",
      steps: [
        "Escolhe uma música livre de direitos de 30 a 60 segundos",
        "Ouve-a e põe marcadores nas batidas fortes e nas mudanças de secção",
        "Monta os teus clips cortando nesses marcadores",
        "Ajusta a energia: planos calmos nas partes calmas, movimento nas partes intensas",
      ],
      createPrompt: "Faz uma montagem musical de 30 a 60 segundos de um dia, uma viagem ou um passatempo teu.",
      reflectPrompt: "Em que momento o corte e a música encaixaram tão bem que te arrepiou um bocadinho?",
      hints: [
        "Se a montagem parece mecânica, provavelmente cortaste em todas as batidas com a mesma regularidade.",
        "Corta só em algumas batidas e deixa outros cortes coincidirem com movimentos dentro dos planos.",
        "Experimenta pôr o corte 1 a 2 frames antes da batida. O olho e o ouvido sentem-no de forma diferente?",
      ],
      durationMin: 45,
    },

    // ── Etapa 4 · Cor, texto e acabamento ────────────────────────────────────
    {
      key: "video-editing.s4.color-correction-scopes",
      interestSlug: "video-editing",
      stageIndex: 4,
      title: "Correção de cor com scopes",
      objective: "Igualar a exposição e o equilíbrio de brancos entre planos usando os scopes.",
      learn:
        "Corrigir a cor vem antes de dar 'look': primeiro tornas os planos corretos e coerentes entre si, depois estilizas. Os scopes são mais fiáveis do que os teus olhos e o teu ecrã: a waveform mostra a luminosidade (pretos perto de 0, brancos abaixo de 100) e o parade RGB mostra se há uma cor dominante. Num cinzento ou branco neutro, as três cores devem estar ao mesmo nível.",
      steps: [
        "Escolhe 3 planos da mesma cena filmados com luz diferente",
        "Abre a waveform e acerta pretos e brancos de cada plano (Lift/Gamma/Gain no Resolve, ou Ajustar no CapCut)",
        "Usa o parade RGB para neutralizar uma cor dominante num objeto branco ou cinzento",
        "Põe os 3 planos lado a lado e afina até parecerem filmados ao mesmo tempo",
      ],
      createPrompt: "Partilha um antes e depois de uma cena de 3 planos com cor igualada.",
      reflectPrompt: "O teu olho concordava com os scopes ou foste surpreendido pelo que eles mostraram?",
      hints: [
        "Se um plano continua 'diferente' apesar de exposição igual, a diferença está provavelmente na temperatura de cor.",
        "No parade, compara a altura das 3 cores numa zona que devia ser neutra e mexe só no equilíbrio de brancos.",
        "Começa pelo plano mais bem filmado como referência e iguala os outros a ele, um de cada vez.",
      ],
      durationMin: 40,
      minExperience: "some",
    },
    {
      key: "video-editing.s4.titles-captions",
      interestSlug: "video-editing",
      stageIndex: 4,
      title: "Títulos e legendas legíveis",
      objective: "Criar títulos e legendas que se leem bem em qualquer ecrã.",
      learn:
        "Muitas pessoas veem vídeos sem som, por isso as legendas são essenciais — e ajudam a acessibilidade. Uma boa legenda tem no máximo 2 linhas, cerca de 35 a 42 caracteres por linha, fica tempo suficiente no ecrã para ser lida e tem contraste com o fundo (contorno, sombra ou caixa). Nos vídeos verticais, deixa as legendas acima da zona inferior, onde as aplicações põem botões e texto.",
      steps: [
        "Usa a tua história de 60 segundos e cria legendas para toda a fala (o CapCut e o Resolve têm legendagem automática — revê sempre o texto)",
        "Divide as legendas em frases curtas que respeitem as pausas naturais",
        "Escolhe uma fonte simples e acrescenta contorno ou caixa para contraste",
        "Cria um título de abertura com animação discreta",
      ],
      createPrompt: "Partilha a versão legendada do teu vídeo, pensada para ser vista sem som no telemóvel.",
      reflectPrompt: "Viste o vídeo sem som? O que percebeste que faltava ou sobrava?",
      hints: [
        "Se as legendas são difíceis de ler, o problema costuma ser contraste, tamanho ou demasiado texto de uma vez.",
        "Vê o vídeo no telemóvel, à distância normal do braço, e aumenta o tamanho até leres sem esforço.",
        "Corta cada legenda para metade das palavras e vê se a ideia continua a passar.",
      ],
      durationMin: 35,
    },

    // ── Etapa 5 · Desenvolver um estilo próprio ──────────────────────────────
    {
      key: "video-editing.s5.editor-study",
      interestSlug: "video-editing",
      stageIndex: 5,
      title: "Desmontar a edição de alguém que admiras",
      objective: "Analisar plano a plano o trabalho de outro editor e experimentar as suas escolhas.",
      learn:
        "Uma das melhores formas de aprender montagem é desmontar a de outros. Escolhe 30 segundos de um vídeo que admiras — um videoclip, um trailer, um vlog — e conta os cortes, mede a duração dos planos e repara nas transições e no som. Vais descobrir regras escondidas e escolhas que podes levar para o teu trabalho.",
      steps: [
        "Escolhe 30 segundos de um vídeo que admiras e vê-o 3 vezes",
        "Conta os cortes e anota a duração aproximada de cada plano",
        "Anota 3 escolhas que se repetem (ritmo, tipo de transição, uso do som, cor)",
        "Aplica essas 3 escolhas numa montagem tua",
      ],
      createPrompt: "Partilha uma montagem tua de 30 segundos inspirada nas escolhas que descobriste, e diz quais foram.",
      reflectPrompt: "Que escolha encaixou naturalmente em ti? Qual percebeste que não combina contigo?",
      hints: [
        "Se não consegues ver os cortes, estás a ver a história e não a montagem.",
        "Vê o excerto sem som e depois só com som, sem olhar. Cada versão revela coisas diferentes.",
        "Importa o vídeo de referência para o teu editor, põe marcadores em cada corte e compara o ritmo com o teu.",
      ],
      durationMin: 45,
      minExperience: "some",
    },
    {
      key: "video-editing.s5.signature-look",
      interestSlug: "video-editing",
      stageIndex: 5,
      title: "O teu look de cor",
      objective: "Criar um estilo de cor coerente que possas reutilizar nos teus vídeos.",
      learn:
        "Um look de cor é uma escolha de estilo: contraste, saturação e o tom que dás às sombras, aos meios-tons e às altas luzes. Por exemplo, sombras ligeiramente azuladas e altas luzes quentes dão um aspeto cinematográfico clássico. Construir o teu look em cima de uma boa correção — e guardá-lo como LUT ou predefinição — dá identidade visual a todos os teus vídeos. Cuidado com os tons de pele: devem continuar naturais.",
      steps: [
        "Escolhe 3 imagens (filmes, fotos, pinturas) cujas cores adoras e descreve-as em palavras",
        "Corrige primeiro um plano teu e só depois começa a dar o look",
        "Ajusta contraste, saturação e a cor das sombras e altas luzes até chegares ao ambiente que descreveste",
        "Guarda o look (LUT, predefinição ou 'still' no Resolve) e aplica-o a 3 planos diferentes",
      ],
      createPrompt: "Partilha o mesmo plano em versão corrigida e com o teu look, e dá um nome ao teu look.",
      reflectPrompt: "O look funcionou em todos os planos ou teve de ser ajustado? O que isso te ensinou?",
      hints: [
        "Se as pessoas parecem doentes ou alaranjadas, o look está a mexer demasiado nos tons de pele.",
        "No vectorscope do Resolve, confirma que a pele fica perto da linha de tons de pele; reduz o look só nessa zona se for preciso.",
        "Baixa a intensidade do look para 50% e compara. Às vezes menos é mais reconhecível.",
      ],
      durationMin: 45,
      minExperience: "some",
    },

    // ── Etapa 6 · Um projeto mais ambicioso ─────────────────────────────────
    {
      key: "video-editing.s6.short-film-plan",
      interestSlug: "video-editing",
      stageIndex: 6,
      title: "Planear uma curta ou um mini-documentário",
      objective: "Transformar uma ideia num plano de filmagem e de edição realista.",
      learn:
        "Projetos maiores precisam de mais preparação: uma ideia clara numa frase, um guião ou um esboço de estrutura, uma lista de planos e um plano de som. Num documentário, a estrutura muitas vezes nasce na edição — por isso, filma com generosidade: entrevistas, imagens de apoio, ambientes. Organizar os ficheiros em pastas (vídeo, áudio, música, gráficos) desde o primeiro dia poupa-te muitas dores de cabeça.",
      steps: [
        "Escreve numa frase o que o teu filme quer contar (3 a 5 minutos é um ótimo tamanho)",
        "Faz um esboço da estrutura em 5 a 8 blocos",
        "Cria uma lista de planos e de sons necessários para cada bloco",
        "Organiza a pasta do projeto e o painel de média em categorias antes de filmar",
      ],
      createPrompt: "Partilha a frase do teu projeto, a estrutura em blocos e a lista de planos.",
      reflectPrompt: "O que te entusiasma mais neste projeto? Onde achas que vais precisar de ajuda?",
      hints: [
        "Se o plano parece enorme, provavelmente o filme tenta contar demasiadas coisas.",
        "Escolhe um protagonista, um lugar ou um momento, e corta os blocos que não servem essa escolha.",
        "Faz uma 'versão de 30 segundos' do filme em texto. O que sobrevive é o coração do projeto.",
      ],
      durationMin: 45,
      minExperience: "some",
    },
    {
      key: "video-editing.s6.showreel",
      interestSlug: "video-editing",
      stageIndex: 6,
      title: "O teu showreel",
      objective: "Montar um vídeo curto com os teus melhores momentos de edição.",
      learn:
        "Um showreel é a tua montra: 60 a 90 segundos com os melhores momentos do teu trabalho. Começa e acaba com o que tens de mais forte, mostra variedade (ritmo, cor, som, histórias) e corta sem piedade — quem vê decide em poucos segundos. É também uma ótima forma de veres quanto cresceste.",
      steps: [
        "Revê os vídeos que fizeste neste percurso e marca os melhores 10 a 20 momentos",
        "Escolhe uma música que combine com o teu estilo",
        "Monta 60 a 90 segundos, com o momento mais forte nos primeiros 5 segundos",
        "Acaba com o teu nome e uma forma de te contactarem",
      ],
      createPrompt: "Partilha o teu showreel e pede à comunidade feedback sobre o ritmo e a escolha dos momentos.",
      reflectPrompt: "Olhando para o teu primeiro vídeo neste percurso, o que mudou na forma como pensas a edição?",
      hints: [
        "Se o showreel parece longo, há momentos parecidos entre si — mesmo tipo de plano ou mesma energia.",
        "Para cada momento, pergunta: o que mostra que os outros não mostram? Se nada, sai.",
        "Mostra os primeiros 10 segundos a alguém e pergunta se queria ver mais. Ajusta a abertura até a resposta ser 'sim'.",
      ],
      durationMin: 60,
      minExperience: "some",
    },
  ],
  activities: [
    {
      key: "video-editing.a.five-shots-one-action",
      interestSlug: "video-editing",
      title: "Filma uma ação simples em 5 planos diferentes",
      shortTitle: "Uma ação em 5 planos",
      description: "Abrir uma janela, fazer chá, atar os sapatos. Treina o olhar para variar planos sem pensar muito.",
      emojis: "🎥 ☕ 🎬",
      minutes: 7,
    },
    {
      key: "video-editing.a.ten-second-edit",
      interestSlug: "video-editing",
      title: "Edita um vídeo de 10 segundos com 5 cortes",
      shortTitle: "10 segundos, 5 cortes",
      description: "Pouco tempo, muitas decisões. Ótimo para praticar o ritmo sem pressão.",
      emojis: "✂️ ⏱️ 📱",
      minutes: 8,
    },
    {
      key: "video-editing.a.sound-hunt",
      interestSlug: "video-editing",
      title: "Grava 6 sons à tua volta para a tua biblioteca",
      shortTitle: "Caça a 6 sons",
      description: "Uma porta, passos, água, chaves. Daqui a uns meses vais agradecer ter estes sons à mão.",
      emojis: "🎙️ 🔑 💧",
      minutes: 6,
    },
    {
      key: "video-editing.a.mute-watch",
      interestSlug: "video-editing",
      title: "Vê 1 minuto de um filme sem som e conta os cortes",
      shortTitle: "Conta os cortes de 1 minuto",
      description: "Sem som, a montagem fica à vista. Repara no ritmo e na duração dos planos.",
      emojis: "🔇 🎞️ 👀",
      minutes: 5,
    },
    {
      key: "video-editing.a.same-clip-three-moods",
      interestSlug: "video-editing",
      title: "Põe 3 músicas diferentes no mesmo clip",
      shortTitle: "1 clip, 3 ambientes",
      description: "Alegre, tensa e nostálgica. Vais ver como a música muda completamente o que sentes.",
      emojis: "🎵 🎭 🎬",
      minutes: 7,
    },
    {
      key: "video-editing.a.hold-still-shot",
      interestSlug: "video-editing",
      title: "Filma 3 planos fixos de 10 segundos cada",
      shortTitle: "3 planos parados",
      description: "Câmara apoiada, nada de movimentos. Ensina-te a compor e a deixar a cena respirar.",
      emojis: "📱 🧘 🌿",
      minutes: 6,
    },
  ],
};

export default content;
