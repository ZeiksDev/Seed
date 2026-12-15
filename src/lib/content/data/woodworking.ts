import type { InterestContent } from "../types";

// Marcenaria — percurso de ~1 ano, exercícios práticos (Aprender → Experimentar → Criar → Partilhar → Refletir)
// e atividades rápidas. Segurança primeiro e ferramentas manuais acessíveis: serrote, esquadro, formão, plaina de bloco,
// sargentos e lixa. Nada de máquinas elétricas obrigatórias.
const content: InterestContent = {
  roadmap: {
    interestSlug: "woodworking",
    estimatedMonths: 12,
    stages: [
      {
        title: "Uma oficina segura e as primeiras ferramentas",
        description: "Preparar um canto de trabalho seguro, conhecer a madeira e as ferramentas manuais essenciais.",
      },
      {
        title: "Medir, marcar e serrar",
        description: "Ganhar precisão: linhas em esquadro, medidas consistentes e cortes a direito.",
      },
      {
        title: "Preparar a madeira: afiar, lixar e colar",
        description: "Ferramentas afiadas, superfícies lisas e colagens bem feitas — a base de qualquer peça.",
      },
      {
        title: "Primeiras peças completas",
        description: "Terminar objetos simples e úteis do início ao fim, sem te prenderes à perfeição.",
      },
      {
        title: "Uniões de madeira",
        description: "Aprender a juntar peças com encaixes fortes: meia-madeira, cavilhas e espiga.",
      },
      {
        title: "Acabamentos e olhar próprio",
        description: "Proteger e realçar a madeira, e começar a perceber o que te atrai nas peças que fazes.",
      },
      {
        title: "Um móvel de que te orgulhes",
        description: "Desenhar, planear e construir uma peça maior, com as tuas medidas e as tuas escolhas.",
      },
    ],
  },
  exercises: [
    // ── Etapa 0 · Uma oficina segura e as primeiras ferramentas ──────────────
    {
      key: "woodworking.s0.safe-workspace",
      interestSlug: "woodworking",
      stageIndex: 0,
      title: "Prepara um canto de trabalho seguro",
      objective: "Montar um espaço de trabalho estável, iluminado e seguro, mesmo que seja só uma mesa velha na varanda.",
      learn:
        "A maior parte dos acidentes em marcenaria acontece por pressa, peças mal fixas ou ferramentas fora do sítio. Uma bancada que não abana, boa luz e a peça presa com sargentos libertam as tuas duas mãos e tiram-nas do caminho da ferramenta. Óculos de proteção são obrigatórios sempre que serras, aplainas ou bates; máscara contra pó (FFP2) quando lixas. Cabelo comprido preso e nada de roupa larga ou fios pendurados.",
      steps: [
        "Escolhe uma superfície firme e confirma que não abana nem desliza",
        "Garante luz direta sobre a zona de trabalho",
        "Junta óculos de proteção, máscara FFP2 e um pequeno estojo de primeiros socorros",
        "Prende um retalho de madeira à bancada com 2 sargentos e tenta mexê-lo",
      ],
      createPrompt: "Organiza o teu canto de trabalho e tira uma fotografia com o equipamento de proteção à vista.",
      reflectPrompt: "O que mudaste no espaço que não tinhas pensado antes? O que ainda te deixa inseguro?",
      hints: [
        "Se a peça ainda se mexe com os sargentos apertados, a superfície por baixo pode não estar plana ou o sargento está a apertar só numa aresta.",
        "Coloca um retalho entre o sargento e a peça: protege a madeira e distribui a pressão.",
        "Empurra a peça na direção em que a vais serrar ou aplainar. É nesse sentido que ela tem de aguentar sem se mover.",
      ],
      durationMin: 30,
    },
    {
      key: "woodworking.s0.read-the-grain",
      interestSlug: "woodworking",
      stageIndex: 0,
      title: "Conhece a madeira: veio, nós e espécies",
      objective: "Aprender a ler o veio de uma tábua e perceber porque é que a madeira se comporta de forma diferente em cada direção.",
      learn:
        "A madeira é feita de fibras alinhadas, como um molho de palhinhas: o veio (ou fio). Serrar, aplainar ou lixar a favor do veio deixa a superfície lisa; contra o veio, as fibras levantam e lascam. A madeira também 'mexe': incha e encolhe com a humidade, muito mais na largura do que no comprimento. Os nós são mais duros e quebradiços, e são zonas onde as fibras mudam de direção. Para começar, o pinho é barato e fácil de trabalhar; a faia e o carvalho são mais duros e resistentes.",
      steps: [
        "Arranja 2 ou 3 retalhos de madeiras diferentes (podes pedir sobras numa carpintaria ou loja de bricolage)",
        "Observa os topos e as faces e desenha a direção do veio com setas a lápis",
        "Passa a unha ou uma lixa nos dois sentidos e sente a diferença",
        "Encontra um nó e repara em como o veio se curva à volta dele",
      ],
      createPrompt: "Faz uma ficha com fotografias dos teus retalhos, o nome da madeira, a direção do veio e uma palavra sobre cada uma.",
      reflectPrompt: "Que madeira te pareceu mais agradável de tocar ou de cheirar? O que te surpreendeu?",
      hints: [
        "Se não vês o veio na face, olha para a aresta: as linhas inclinadas mostram para onde as fibras 'sobem'.",
        "Imagina que estás a fazer festas a um gato: a favor do pelo, liso; contra, eriçado. O veio funciona da mesma forma.",
        "Passa uma lixa fina 5 vezes num sentido e 5 no outro na mesma tábua. Ilumina de lado e compara as duas zonas.",
      ],
      durationMin: 20,
    },
    {
      key: "woodworking.s0.tool-tour",
      interestSlug: "woodworking",
      stageIndex: 0,
      title: "As primeiras ferramentas manuais",
      objective: "Conhecer e experimentar com segurança um kit inicial: fita métrica, esquadro, lápis, serrote, sargentos e lixa.",
      learn:
        "Não precisas de uma oficina cheia para começar. Com uma fita métrica, um esquadro, um lápis bem afiado (ou uma faca de marcar), um serrote — um de dentes japoneses, que corta ao puxar, é muito fácil de controlar —, dois sargentos e lixas de vários grãos já fazes peças bonitas. Cada ferramenta tem uma forma segura de ser usada: corta sempre com as mãos atrás ou ao lado do caminho da lâmina, nunca à frente.",
      steps: [
        "Dispõe as ferramentas na bancada e confirma que conheces o nome de cada uma",
        "Verifica se o esquadro está certo: risca uma linha, vira o esquadro e risca outra por cima",
        "Faz 3 cortes curtos num retalho bem preso, com o serrote",
        "Arruma tudo num sítio fixo, com as lâminas protegidas",
      ],
      createPrompt: "Fotografa o teu kit inicial arrumado e escreve, para cada ferramenta, uma regra de segurança.",
      reflectPrompt: "Que ferramenta te deu mais confiança? E qual te deixou com mais respeito?",
      hints: [
        "Se as duas linhas do teste do esquadro não coincidem, o esquadro não está a 90° — e todos os teus cortes vão herdar esse erro.",
        "Encosta bem a régua do esquadro à aresta da tábua antes de riscar; uma aresta irregular também cria erros.",
        "Repete o teste numa tábua com a aresta direita. Se o erro desaparecer, o problema era a tábua e não o esquadro.",
      ],
      durationMin: 25,
    },

    // ── Etapa 1 · Medir, marcar e serrar ─────────────────────────────────────
    {
      key: "woodworking.s1.square-lines",
      interestSlug: "woodworking",
      stageIndex: 1,
      title: "Linhas em esquadro à volta da tábua",
      objective: "Marcar uma linha que dá a volta às 4 faces de uma tábua e se fecha no mesmo ponto.",
      learn:
        "A precisão começa na marcação, não no corte. Escolhe uma face e uma aresta de referência (marca-as com um sinal) e encosta sempre o esquadro a essas duas. Uma faca de marcar deixa uma linha mais fina e precisa do que o lápis, e o sulco ajuda o serrote a entrar no sítio certo. Se a linha se fecha à volta da tábua, o teu corte tem tudo para sair a direito.",
      steps: [
        "Marca a face e a aresta de referência com um sinal a lápis",
        "Risca uma linha na face com o esquadro encostado à aresta de referência",
        "Continua a linha nas outras 3 faces, sempre a partir da referência",
        "Verifica se o fim da linha encontra o início",
      ],
      createPrompt: "Marca 5 linhas à volta de uma tábua e fotografa o canto onde elas se fecham.",
      reflectPrompt: "As linhas fecharam? Se não, em que face começou o desvio?",
      hints: [
        "Se a linha não fecha, uma das faces pode ter sido marcada a partir da aresta errada.",
        "Confirma que, em cada face, o esquadro encosta a uma face ou aresta com o sinal de referência.",
        "Começa a próxima linha pondo a ponta do lápis no sulco da anterior e encostando o esquadro só depois. A diferença diminui?",
      ],
      durationMin: 20,
    },
    {
      key: "woodworking.s1.straight-cuts",
      interestSlug: "woodworking",
      stageIndex: 1,
      title: "Serrar a direito: 10 cortes de treino",
      objective: "Treinar cortes transversais a direito e em esquadro, seguindo a linha marcada.",
      learn:
        "Serrar bem é mais postura do que força. Prende bem a peça, alinha o ombro, o braço e o serrote com a linha, e deixa a ferramenta trabalhar com movimentos longos e leves. Começa com uns traços curtos para abrir caminho, sempre do lado do desperdício da linha. Mantém a outra mão bem afastada do caminho da lâmina — nunca a uses para guiar o serrote à frente do corte.",
      steps: [
        "Prende um retalho comprido com sargentos, com a linha para fora da bancada",
        "Marca 10 linhas em esquadro com 3 cm de distância",
        "Serra cada uma do lado do desperdício, olhando para a linha na face e na aresta",
        "Verifica cada pedaço com o esquadro e anota o desvio",
      ],
      createPrompt: "Fotografa os 10 cortes por ordem e mostra a evolução do primeiro para o último.",
      reflectPrompt: "Em que corte sentiste que algo 'encaixou'? O que estavas a fazer de diferente?",
      hints: [
        "Se o corte se desvia sempre para o mesmo lado, o teu braço provavelmente não está alinhado com o serrote.",
        "Coloca-te de forma a ver os dois lados da lâmina ao mesmo tempo, com o cotovelo a mover-se num plano vertical.",
        "Prende um bloco direito e em esquadro junto à linha e usa-o como guia nos 3 primeiros traços. Depois tenta sem ele.",
      ],
      durationMin: 30,
    },
    {
      key: "woodworking.s1.three-equal-pieces",
      interestSlug: "woodworking",
      stageIndex: 1,
      title: "Mede duas vezes, corta uma: três peças iguais",
      objective: "Cortar 3 peças com exatamente o mesmo comprimento, sem acumular erros.",
      learn:
        "Medir cada peça a partir do corte anterior soma pequenos erros. A solução dos marceneiros é medir tudo a partir de uma só referência, ou usar uma peça como modelo para marcar as outras — assim nem precisas de ler números. Lembra-te também da largura do corte do serrote: se cortares em cima da linha, a peça fica mais curta.",
      steps: [
        "Decide o comprimento (por exemplo, 20 cm) e marca a primeira peça",
        "Corta-a do lado do desperdício e verifica a medida",
        "Usa essa peça como modelo para marcar as outras duas",
        "Junta as três de pé e compara as alturas",
      ],
      createPrompt: "Corta 3 peças iguais e fotografa-as de pé, lado a lado, numa superfície plana.",
      reflectPrompt: "Foi mais fácil confiar nos números ou na peça modelo? Porquê?",
      hints: [
        "Se as peças ficam todas um pouco curtas, provavelmente estás a cortar em cima da linha em vez de ao lado.",
        "Desenha um X no lado do desperdício antes de cortar, para nunca te enganares.",
        "Encosta as três peças e passa a unha pelo topo. Onde sentes o degrau, mede-o: é aproximadamente a espessura do teu corte?",
      ],
      durationMin: 25,
    },

    // ── Etapa 2 · Preparar a madeira: afiar, lixar e colar ───────────────────
    {
      key: "woodworking.s2.sharpen-chisel",
      interestSlug: "woodworking",
      stageIndex: 2,
      title: "Afiar um formão até cortar papel",
      objective: "Afiar um formão com lixa sobre vidro (ou pedras) e perceber porque é que ferramentas afiadas são mais seguras.",
      learn:
        "Uma lâmina romba obriga-te a fazer força, e a força é o que a faz escorregar. Afiar tem 3 partes: aplanar e polir as costas (a face plana), afiar o bisel (cerca de 25°) até sentires uma pequena rebarba do outro lado, e retirar essa rebarba nas costas. Lixa de água colada num vidro grosso ou numa tijoleira plana, de grão 220 até 1000 ou mais, é uma forma barata de começar. Trabalha sempre com os dedos atrás do fio.",
      steps: [
        "Cola tiras de lixa de vários grãos numa superfície bem plana",
        "Passa as costas do formão nos grãos crescentes até brilharem junto ao fio",
        "Afia o bisel com um ângulo constante até sentires a rebarba",
        "Retira a rebarba passando as costas no grão mais fino",
      ],
      createPrompt: "Afia um formão e mostra-o a tirar uma apara fina num retalho de pinho. Fotografa a apara e a superfície.",
      reflectPrompt: "Que diferença sentiste entre o formão antes e depois? Que parte do processo foi mais difícil manter constante?",
      hints: [
        "Se não sentes rebarba, provavelmente o ângulo está a variar a cada passagem e não estás a chegar ao fio.",
        "Pinta o bisel com marcador antes de afiar: onde a tinta sai primeiro mostra onde estás realmente a afiar.",
        "Experimenta uma guia de afiar simples (ou um bloco de madeira cortado no ângulo) e compara o resultado com o que fazes à mão livre.",
      ],
      durationMin: 40,
    },
    {
      key: "woodworking.s2.sanding-sequence",
      interestSlug: "woodworking",
      stageIndex: 2,
      title: "Lixar com método: 80, 120, 180",
      objective: "Deixar uma tábua lisa ao toque seguindo uma sequência de grãos, sem saltar passos.",
      learn:
        "Cada grão de lixa apaga os riscos do grão anterior. Se saltares de 80 para 240, os riscos grossos continuam lá — só ficam mais brilhantes. Lixa sempre a favor do veio, com um taco para manter a superfície plana e as arestas vivas. Um truque: risca levemente a lápis toda a superfície antes de cada grão; quando as marcas desaparecem, passaste para o seguinte. Usa máscara contra pó: o pó fino de madeira faz mal aos pulmões.",
      steps: [
        "Põe a máscara FFP2 e enrola a lixa num taco de madeira ou cortiça",
        "Risca a superfície a lápis e lixa com grão 80 até as marcas desaparecerem",
        "Repete com 120 e depois com 180",
        "Limpa o pó e passa um pano húmido para ver os riscos que sobram",
      ],
      createPrompt: "Lixa metade de uma tábua com método e metade à pressa, e fotografa as duas com luz rasante.",
      reflectPrompt: "A diferença entre as duas metades foi maior ou menor do que esperavas?",
      hints: [
        "Se vês riscos circulares ou atravessados, lixaste contra o veio ou num movimento circular.",
        "Volta ao grão anterior só nessa zona e lixa apenas no sentido das fibras.",
        "Passa um pano húmido: a água levanta as fibras e mostra os riscos escondidos. Depois de seco, uma passagem leve com o último grão.",
      ],
      durationMin: 30,
    },
    {
      key: "woodworking.s2.glue-up",
      interestSlug: "woodworking",
      stageIndex: 2,
      title: "A primeira colagem: duas tábuas numa só",
      objective: "Colar duas tábuas pela aresta e obter uma superfície mais larga, plana e sem frestas.",
      learn:
        "A cola de madeira (PVA, a 'cola branca' de carpintaria) é mais forte do que a própria madeira quando as superfícies encostam bem. O segredo está na montagem a seco: aperta tudo sem cola primeiro para ver se há frestas. Usa cola suficiente para que saia um pouco ao apertar, alterna os sargentos por cima e por baixo para a peça não arquear, e não apertes demasiado — se espremeres toda a cola, a união enfraquece.",
      steps: [
        "Escolhe duas tábuas com arestas direitas e encosta-as a seco",
        "Prepara os sargentos já abertos na medida certa",
        "Espalha uma camada fina de cola numa aresta e aperta alternando os sargentos",
        "Retira o excesso de cola e deixa secar pelo menos o tempo indicado na embalagem",
      ],
      createPrompt: "Faz uma colagem de duas ou três tábuas e fotografa a união depois de lixada.",
      reflectPrompt: "O que preparaste antes que te poupou stress durante a colagem? O que faltou?",
      hints: [
        "Se a peça arqueou, provavelmente todos os sargentos estavam do mesmo lado.",
        "Alterna um sargento por cima e o seguinte por baixo, e põe tacos atravessados para manter as tábuas alinhadas.",
        "Faz uma montagem a seco cronometrada: quanto tempo demoras do primeiro ao último sargento? Agora já sabes se a cola te dá tempo.",
      ],
      durationMin: 30,
    },

    // ── Etapa 3 · Primeiras peças completas ──────────────────────────────────
    {
      key: "woodworking.s3.serving-board",
      interestSlug: "woodworking",
      stageIndex: 3,
      title: "Uma tábua de servir",
      objective: "Fazer uma peça útil do início ao fim: cortar, dar forma, lixar e aplicar um acabamento seguro para alimentos.",
      learn:
        "Uma tábua de servir é o primeiro projeto clássico porque junta tudo o que aprendeste numa peça que vais usar. Para contacto com alimentos, escolhe uma madeira dura e de poro fechado, como faia, ácer ou cerejeira, e um acabamento próprio para uso alimentar — óleo mineral alimentar ou uma mistura de óleo e cera de abelha. Arredondar ligeiramente as arestas torna-a mais agradável e mais resistente a lascar.",
      steps: [
        "Desenha a forma em papel e transfere-a para a madeira",
        "Corta a forma com o serrote (ou serra de recortes) com a peça bem presa",
        "Arredonda as arestas com lima ou lixa e lixa até ao grão 180 ou 220",
        "Aplica o óleo alimentar, espera 20 minutos e retira o excesso",
      ],
      createPrompt: "Termina a tua tábua de servir e fotografa-a a ser usada, com algo em cima.",
      reflectPrompt: "Em que fase do projeto te sentiste mais confiante? E onde é que farias diferente na próxima?",
      hints: [
        "Se as curvas ficam aos 'dentes', o corte está a avançar depressa demais ou com a lâmina inclinada.",
        "Corta um pouco por fora da linha e acerta a forma final com uma grosa ou lima, do exterior para dentro.",
        "Faz alguns cortes de alívio perpendiculares à curva antes de serrar: o desperdício sai em pedaços pequenos. Como fica a curva?",
      ],
      durationMin: 120,
    },
    {
      key: "woodworking.s3.simple-box",
      interestSlug: "woodworking",
      stageIndex: 3,
      title: "Uma caixa simples, colada e pregada",
      objective: "Construir uma caixa com 4 lados e fundo, em esquadro, usando uniões de topo com cola e pregos finos.",
      learn:
        "A caixa é o exercício perfeito para ver se as medições e os cortes estão certos: qualquer erro aparece nos cantos. As uniões de topo (uma tábua encostada à outra) não são muito fortes só com cola, por isso reforçam-se com pregos finos. Faz um pré-furo um pouco mais fino do que o prego para a madeira não rachar. Para verificar o esquadro, mede as duas diagonais: se forem iguais, a caixa está direita.",
      steps: [
        "Corta os 4 lados aos pares com o mesmo comprimento",
        "Faz uma montagem a seco e mede as diagonais",
        "Cola e prega os cantos, fazendo pré-furos junto às extremidades",
        "Corta o fundo à medida e cola-o ou prega-o por baixo",
      ],
      createPrompt: "Constrói a tua caixa e mostra-a a guardar alguma coisa que te é especial.",
      reflectPrompt: "As diagonais ficaram iguais à primeira? O que te ensinou a montagem a seco?",
      hints: [
        "Se as diagonais são diferentes, a caixa está em paralelogramo — ainda dá para corrigir antes de a cola secar.",
        "Aperta um sargento na diagonal mais comprida, devagar, e volta a medir.",
        "Antes de colar, corta o fundo à medida exata: encaixado, ele empurra a caixa para o esquadro sozinho. Experimenta a seco.",
      ],
      durationMin: 120,
    },

    // ── Etapa 4 · Uniões de madeira ──────────────────────────────────────────
    {
      key: "woodworking.s4.half-lap",
      interestSlug: "woodworking",
      stageIndex: 4,
      title: "União a meia-madeira",
      objective: "Fazer duas peças que se cruzam e ficam niveladas, retirando metade da espessura de cada uma.",
      learn:
        "Na união a meia-madeira, cada peça perde metade da espessura no sítio onde se cruzam, e o resultado fica plano e forte, sobretudo com cola. É usada em molduras, estruturas e bases de mesa. Marca a largura com a outra peça (não com a fita métrica) e a profundidade com um graminho, a partir da mesma face de referência nas duas peças. Faz vários cortes de serrote até à profundidade e retira o desperdício com o formão, sempre com as mãos atrás do fio.",
      steps: [
        "Marca a largura do encaixe usando a outra peça como medida",
        "Marca a meia espessura com o graminho a partir da face de referência",
        "Serra as duas paredes e alguns cortes intermédios até à linha",
        "Retira o desperdício com o formão e ajusta até encaixar com pressão leve",
      ],
      createPrompt: "Faz uma pequena moldura ou cruz com 2 a 4 uniões a meia-madeira e fotografa um encaixe de perto.",
      reflectPrompt: "O encaixe ficou largo, justo ou apertado? Em que passo nasceu a diferença?",
      hints: [
        "Se as peças não ficam niveladas, a profundidade foi marcada a partir de faces diferentes nas duas peças.",
        "Usa o graminho com a mesma regulação em ambas, sempre encostado à face com o sinal de referência.",
        "Se ficou largo, faz o próximo cortando por dentro da linha da largura e ajusta aos poucos com o formão até entrar.",
      ],
      durationMin: 60,
    },
    {
      key: "woodworking.s4.dowel-joint",
      interestSlug: "woodworking",
      stageIndex: 4,
      title: "Unir com cavilhas",
      objective: "Juntar duas peças com cavilhas de madeira, com os furos bem alinhados e à profundidade certa.",
      learn:
        "As cavilhas são pequenos cilindros de madeira que entram em furos nas duas peças, reforçando a união e alinhando-as. O desafio é o alinhamento: furos desencontrados meio milímetro já se notam. Marcadores de cavilha (pequenos pinos com ponta) ou um gabarito resolvem isso. Usa uma broca do diâmetro da cavilha (8 mm é comum) e marca a profundidade com fita-cola na broca. Prende sempre a peça antes de furar.",
      steps: [
        "Marca e fura 2 furos na primeira peça, com fita-cola a indicar a profundidade",
        "Usa marcadores de cavilha para transferir a posição para a segunda peça",
        "Fura a segunda peça, faz a montagem a seco e verifica o alinhamento",
        "Cola com uma pequena quantidade de cola nos furos e aperta",
      ],
      createPrompt: "Une duas tábuas em L ou em T com cavilhas e mostra o alinhamento das faces.",
      reflectPrompt: "Como garantiste que os furos ficavam a direito? O que farias para ganhar mais precisão?",
      hints: [
        "Se as peças ficam desalinhadas, um dos furos provavelmente saiu inclinado.",
        "Faz o furo num bloco de madeira grosso primeiro, a direito, e usa esse bloco como guia encostado à peça.",
        "Fura dois furos de teste num retalho, um à mão livre e outro com guia, e mete uma cavilha em cada. Qual fica mais perpendicular?",
      ],
      durationMin: 45,
    },
    {
      key: "woodworking.s4.mortise-tenon",
      interestSlug: "woodworking",
      stageIndex: 4,
      title: "Espiga e encaixe à mão",
      objective: "Fazer uma união de espiga (tenon) e encaixe (mortise), a base de cadeiras, mesas e bancos.",
      learn:
        "Nesta união, uma peça termina numa espiga — uma língua retangular — que entra num encaixe aberto na outra peça. É uma das uniões mais fortes e antigas. Faz primeiro o encaixe, com um formão da largura certa (cerca de um terço da espessura da peça), e só depois ajusta a espiga a ele: é muito mais fácil afinar a espiga do que alargar um encaixe. Prende sempre a peça, e corta para longe do corpo.",
      steps: [
        "Marca o encaixe com o graminho, centrado na espessura da peça",
        "Abre o encaixe com o formão em pequenos passos, com a peça presa",
        "Marca a espiga com o mesmo graminho e serra os ombros e as faces",
        "Ajusta a espiga até entrar com pressão de mão, sem precisar de martelo",
      ],
      createPrompt: "Faz uma união de espiga e encaixe e mostra-a montada e desmontada.",
      reflectPrompt: "O que foi mais exigente: o encaixe ou a espiga? Que ferramenta precisava de estar mais afiada?",
      hints: [
        "Se as paredes do encaixe ficam rasgadas, o formão pode estar rombo ou estás a tirar demasiado de cada vez.",
        "Começa ao centro do encaixe e trabalha para as pontas, deixando as paredes finais para o fim.",
        "Se a espiga fica larga, cola uma lâmina fina de madeira na face e volta a ajustar. Repara em como reage a união com a folga corrigida.",
      ],
      durationMin: 90,
      minExperience: "some",
    },

    // ── Etapa 5 · Acabamentos e olhar próprio ────────────────────────────────
    {
      key: "woodworking.s5.finish-samples",
      interestSlug: "woodworking",
      stageIndex: 5,
      title: "Painel de acabamentos",
      objective: "Comparar 3 acabamentos no mesmo tipo de madeira antes de os usares numa peça a sério.",
      learn:
        "O acabamento protege a madeira e muda a sua cor e brilho. Óleos (como o de linhaça) entram nas fibras e dão um aspeto natural; a cera dá um toque suave e pouca proteção; vernizes criam uma película mais resistente. Testa sempre num retalho da mesma madeira, lixado da mesma forma. Atenção: panos com óleo de linhaça podem aquecer e incendiar-se sozinhos ao secar — estende-os ao ar livre ou guarda-os num recipiente metálico com água. Trabalha com boa ventilação.",
      steps: [
        "Lixa um retalho até ao grão 180 e divide-o em 4 zonas com fita-cola",
        "Deixa uma zona sem nada e aplica um acabamento diferente em cada uma das outras",
        "Segue o tempo de secagem e as instruções de cada produto",
        "Compara cor, brilho e toque, e deixa cair uma gota de água em cada zona",
      ],
      createPrompt: "Fotografa o teu painel com etiquetas e partilha qual escolherias para que tipo de peça.",
      reflectPrompt: "Qual dos acabamentos combina mais contigo? Porquê?",
      hints: [
        "Se o acabamento ficou peganhento, é provável que tenha ficado demasiado produto à superfície.",
        "Com óleos, aplica, espera uns minutos e retira todo o excesso com um pano limpo — o que conta é o que fica dentro da madeira.",
        "Repete numa zona nova com duas camadas finas em vez de uma grossa, com tempo de secagem entre elas. Compara o toque.",
      ],
      durationMin: 45,
    },
    {
      key: "woodworking.s5.study-a-piece",
      interestSlug: "woodworking",
      stageIndex: 5,
      title: "Estuda uma peça que admiras",
      objective: "Analisar um móvel ou objeto de madeira para perceber as decisões que o tornam especial.",
      learn:
        "Os marceneiros aprendem muito a olhar para peças feitas por outras pessoas: proporções, uniões, espessuras, a forma como as arestas são tratadas. Escolhe uma peça real (de casa, de uma loja, de um museu) e faz-lhe perguntas: porque é que esta perna é mais fina em baixo? Porque é que o veio vai neste sentido? É assim que começas a construir o teu próprio gosto.",
      steps: [
        "Escolhe uma peça e fotografa-a de vários ângulos",
        "Mede e desenha as proporções principais",
        "Identifica as uniões e o acabamento, se conseguires",
        "Escreve 3 decisões do autor de que gostas e uma que mudavas",
      ],
      createPrompt: "Partilha o teu estudo com fotografias e desenhos, e diz o que levavas para uma peça tua.",
      reflectPrompt: "Que detalhe nunca tinhas notado antes deste estudo?",
      hints: [
        "Se não sabes que união foi usada, procura por baixo, por trás ou nos cantos: é aí que as peças se revelam.",
        "Compara as espessuras das partes: onde é que o autor tirou material para a peça parecer mais leve?",
        "Redesenha a peça mudando só uma proporção (pernas mais finas, tampo mais grosso). Que sensação transmite agora?",
      ],
      durationMin: 30,
    },

    // ── Etapa 6 · Um móvel de que te orgulhes ────────────────────────────────
    {
      key: "woodworking.s6.design-and-cut-list",
      interestSlug: "woodworking",
      stageIndex: 6,
      title: "Desenha a tua peça e faz a lista de corte",
      objective: "Planear um banco, uma estante de parede ou uma mesa de apoio com desenho cotado e lista de corte.",
      learn:
        "Um bom plano poupa madeira, dinheiro e frustração. Começa pelo uso: um banco tem normalmente 40 a 45 cm de altura, uma mesa 72 a 76 cm. Faz um desenho com 3 vistas (frente, lado e cima) e as medidas. Depois, cria a lista de corte: cada peça com comprimento, largura, espessura, quantidade e direção do veio. Lembra-te de que as uniões precisam de comprimento extra (a espiga, por exemplo).",
      steps: [
        "Define para que vai servir a peça e onde vai ficar",
        "Faz um esboço e depois um desenho com as 3 vistas e medidas",
        "Escolhe as uniões para cada ligação",
        "Escreve a lista de corte e calcula a madeira a comprar com 15% de margem",
      ],
      createPrompt: "Partilha o teu desenho e a lista de corte e pede à comunidade uma opinião sobre as uniões.",
      reflectPrompt: "O que decidiste mudar ao passar do esboço para o desenho com medidas?",
      hints: [
        "Se a lista de corte não bate com o desenho, é quase sempre por causa das uniões: esqueceste o comprimento das espigas ou dos encaixes.",
        "Percorre cada ligação do desenho e pergunta: esta peça entra na outra? Quanto?",
        "Faz uma maquete à escala com cartão ou palitos. Os problemas de estrutura aparecem logo nas mãos.",
      ],
      durationMin: 60,
      minExperience: "some",
    },
    {
      key: "woodworking.s6.build-the-piece",
      interestSlug: "woodworking",
      stageIndex: 6,
      title: "Constrói o teu móvel por fases",
      objective: "Executar o projeto planeado em sessões curtas e seguras, documentando cada fase.",
      learn:
        "Um projeto grande faz-se em fases: preparar a madeira, marcar tudo, cortar, fazer uniões, montar a seco, colar por subconjuntos e acabar. Colar tudo de uma vez é uma receita para stress; colar primeiro as partes laterais e depois juntá-las dá-te tempo e controlo. Trabalha em sessões que acabam antes do cansaço — é quando estamos cansados que a segurança falha.",
      steps: [
        "Prepara e marca todas as peças com letras de identificação",
        "Faz todas as uniões e uma montagem a seco completa",
        "Cola por subconjuntos, verificando o esquadro em cada um",
        "Lixa, aplica o acabamento e fotografa cada fase",
      ],
      createPrompt: "Partilha o teu móvel terminado com 4 fotografias do processo e conta uma decisão de que te orgulhas.",
      reflectPrompt: "Comparando com a tua primeira peça neste percurso, o que mudou nas tuas mãos e na tua forma de pensar?",
      hints: [
        "Se a montagem a seco não fecha, não forces: identifica a ligação que está a empurrar as outras.",
        "Monta as peças uma ligação de cada vez e verifica o esquadro depois de cada uma.",
        "Se uma estrutura abana, mede as diagonais de cada lado. A ligação com a diagonal diferente é a que precisa de ajuste.",
      ],
      durationMin: 240,
      minExperience: "some",
    },
  ],
  activities: [
    {
      key: "woodworking.a.grain-hunt",
      interestSlug: "woodworking",
      title: "Encontra 5 objetos de madeira em casa e observa o veio",
      shortTitle: "Caça ao veio em 5 min",
      description: "Mesas, colheres, molduras… Repara em como o veio segue a forma de cada objeto. Treina o olhar sem precisar de ferramentas.",
      emojis: "🪵 🔍 🏠",
      minutes: 5,
    },
    {
      key: "woodworking.a.measure-furniture",
      interestSlug: "woodworking",
      title: "Mede e desenha um móvel da tua casa",
      shortTitle: "Desenha um móvel com medidas",
      description: "Altura, largura e espessuras. Vais começar a perceber porque é que algumas peças parecem tão bem proporcionadas.",
      emojis: "📏 🪑 ✏️",
      minutes: 10,
    },
    {
      key: "woodworking.a.practice-cuts",
      interestSlug: "woodworking",
      title: "Faz 5 cortes de treino num retalho bem preso",
      shortTitle: "5 cortes de treino",
      description: "Óculos postos, peça presa com sargentos, e só treino. A mão aprende a direção com a repetição.",
      emojis: "🪚 🥽 🪵",
      minutes: 10,
    },
    {
      key: "woodworking.a.tidy-bench",
      interestSlug: "woodworking",
      title: "Arruma a bancada e dá um sítio a cada ferramenta",
      shortTitle: "Arruma a bancada em 10 min",
      description: "Uma bancada arrumada é uma bancada mais segura — e da próxima vez começas logo a trabalhar.",
      emojis: "🧰 ✨ 🛠️",
      minutes: 10,
    },
    {
      key: "woodworking.a.sanding-block",
      interestSlug: "woodworking",
      title: "Faz um taco de lixar com um retalho",
      shortTitle: "Um taco de lixar caseiro",
      description: "Um pedaço de madeira direito e um pouco de cortiça colada. Uma pequena ferramenta tua que vais usar em quase todas as peças.",
      emojis: "🧱 🪵 🤲",
      minutes: 10,
    },
    {
      key: "woodworking.a.sketch-an-idea",
      interestSlug: "woodworking",
      title: "Desenha 3 ideias de pequenos objetos para fazer",
      shortTitle: "3 ideias de peças em 5 min",
      description: "Um suporte, uma caixa, um gancho… Esboços rápidos, sem medidas. Guardar ideias torna mais fácil começar.",
      emojis: "💡 📝 🪵",
      minutes: 5,
    },
  ],
};

export default content;
