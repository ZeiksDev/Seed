import type { InterestContent } from "../types";

// Fotografia — percurso de ~1 ano, exercícios práticos (Aprender → Experimentar → Criar → Partilhar → Refletir)
// e atividades rápidas. Funciona com a câmara do telemóvel ou qualquer câmara; edição em Snapseed, Lightroom
// (versão gratuita para telemóvel) ou Darktable (gratuito, para computador).
const content: InterestContent = {
  roadmap: {
    interestSlug: "photography",
    estimatedMonths: 12,
    stages: [
      {
        title: "Conhecer a tua câmara",
        description: "Descobrir o que a câmara que já tens consegue fazer: foco, exposição e grelha.",
      },
      {
        title: "Fundamentos: luz e composição",
        description: "Aprender a ver a luz e a organizar o enquadramento para guiar o olhar.",
      },
      {
        title: "Exposição e controlo manual",
        description: "Abertura, velocidade e ISO: perceber o que cada um faz e escolher com intenção.",
      },
      {
        title: "Edição e revelação",
        description: "Dar às tuas fotos o acabamento que imaginaste, sem exagerar.",
      },
      {
        title: "Retrato, rua e os primeiros projetos",
        description: "Fotografar pessoas e lugares com respeito e terminar pequenas séries.",
      },
      {
        title: "Desenvolver um olhar próprio",
        description: "Descobrir os temas, a luz e as cores que fazem uma foto ser tua.",
      },
      {
        title: "Um projeto fotográfico ambicioso",
        description: "Construir uma série com sentido, editá-la com cuidado e mostrá-la ao mundo.",
      },
    ],
  },
  exercises: [
    // ── Etapa 0 · Conhecer a tua câmara ──────────────────────────────────────
    {
      key: "photography.s0.focus-and-exposure-lock",
      interestSlug: "photography",
      stageIndex: 0,
      title: "Tu decides onde está o foco",
      objective: "Escolher o ponto de foco e a luminosidade da foto em vez de deixares a câmara decidir.",
      learn:
        "A câmara tenta adivinhar o que é importante, mas nem sempre acerta. No telemóvel, tocar no ecrã define o ponto de foco e de exposição; manter o dedo carregado bloqueia-os (AE/AF Lock) e depois podes arrastar o ícone do sol para clarear ou escurecer. Numa câmara, o mesmo faz-se escolhendo o ponto de foco e usando a compensação de exposição (+/-).",
      steps: [
        "Coloca um objeto perto de ti e outro mais longe, os dois no enquadramento",
        "Tira uma foto com foco no objeto da frente e outra com foco no de trás",
        "Bloqueia o foco e a exposição carregando no ecrã e arrasta a luminosidade para cima e para baixo",
        "Compara as 4 fotos e repara no que muda em cada uma",
      ],
      createPrompt: "Fotografa a mesma cena 3 vezes, mudando só o ponto de foco, e escolhe a versão que conta a melhor história.",
      reflectPrompt: "A foto que escolheste foi a que a câmara teria escolhido sozinha? Porquê?",
      hints: [
        "Se a foto fica sempre igual, a câmara pode estar demasiado longe dos objetos — a diferença de foco nota-se mais de perto.",
        "Aproxima-te do objeto da frente (a cerca de 20–30 cm) e deixa o outro a 2 metros ou mais.",
        "Experimenta fotografar contra uma janela: toca primeiro na janela e depois numa zona escura da sala. O que acontece à foto inteira?",
      ],
      durationMin: 15,
    },
    {
      key: "photography.s0.grid-and-horizon",
      interestSlug: "photography",
      stageIndex: 0,
      title: "Liga a grelha e endireita o mundo",
      objective: "Usar a grelha da câmara para alinhar horizontes e linhas verticais.",
      learn:
        "Um horizonte torto é das coisas que mais distrai numa foto — a não ser que seja claramente intencional. A grelha (3×3) ajuda-te a alinhar o horizonte e as linhas verticais de edifícios ou portas. Liga-a nas definições da câmara do telemóvel (normalmente 'Grelha') ou no menu da tua câmara.",
      steps: [
        "Liga a grelha nas definições da câmara",
        "Fotografa um horizonte (mar, campo, telhados) bem alinhado com uma linha da grelha",
        "Fotografa uma porta ou uma janela com as verticais paralelas às linhas da grelha",
        "Tira uma foto deliberadamente inclinada e compara a sensação",
      ],
      createPrompt: "Faz 5 fotos de linhas na tua rua ou em casa — horizontais, verticais e uma diagonal intencional.",
      reflectPrompt: "Em que foto a inclinação ajudou? E em qual só pareceu um erro?",
      hints: [
        "Se as verticais parecem cair para dentro, a câmara está inclinada para cima ou para baixo, não para o lado.",
        "Mantém o telemóvel bem na vertical, paralelo à parede — às vezes ajuda recuar um passo em vez de inclinar.",
        "Fotografa o mesmo edifício de perto a apontar para cima e de longe com a câmara direita. Qual te parece mais calmo?",
      ],
      durationMin: 15,
    },
    {
      key: "photography.s0.one-object-twenty-photos",
      interestSlug: "photography",
      stageIndex: 0,
      title: "Um objeto, 20 fotografias",
      objective: "Explorar ângulos, distâncias e enquadramentos até sair da primeira ideia.",
      learn:
        "A primeira foto que nos ocorre costuma ser a mais óbvia: à altura dos olhos, de frente, a meia distância. Quando te obrigas a fazer muitas fotos do mesmo tema, esgotas o óbvio e começas a ver de novo. Mexer os pés — aproximar, afastar, baixar, subir — é a forma mais poderosa de mudar uma foto.",
      steps: [
        "Escolhe um objeto banal (uma chávena, uma chave, uma planta)",
        "Tira 20 fotos sem repetir ângulo: de cima, rente ao chão, muito perto, de longe, através de algo",
        "Muda a luz pelo menos uma vez (perto de uma janela, com o candeeiro, à sombra)",
        "Escolhe as 3 melhores e repara em que número da sequência estavam",
      ],
      createPrompt: "Partilha as tuas 3 favoritas das 20 fotos e indica em que posição da sequência apareceram.",
      reflectPrompt: "As melhores fotos apareceram no início ou no fim? O que isso te diz sobre o teu processo?",
      hints: [
        "Se as fotos parecem todas iguais, estás provavelmente a fotografar sempre do mesmo sítio — só a rodar a câmara.",
        "Obriga-te a mudar a posição do corpo em cada foto: senta-te, deita-te, sobe a uma cadeira.",
        "Faz as últimas 5 fotos tão perto que o objeto deixe de ser reconhecível. O que descobres?",
      ],
      durationMin: 20,
    },

    // ── Etapa 1 · Fundamentos: luz e composição ──────────────────────────────
    {
      key: "photography.s1.window-light-study",
      interestSlug: "photography",
      stageIndex: 1,
      title: "Estudo de luz de janela",
      objective: "Perceber a diferença entre luz dura e luz suave e como a direção da luz muda o volume.",
      learn:
        "A luz dura (sol direto, lâmpada nua) cria sombras nítidas e muito contraste; a luz suave (dia nublado, janela sem sol direto) envolve o objeto com sombras graduais. Quanto maior a fonte de luz em relação ao objeto, mais suave a luz. A direção também conta: luz de frente achata, luz de lado revela textura e volume, luz por trás recorta silhuetas.",
      steps: [
        "Coloca uma fruta ou uma caneca perto de uma janela",
        "Fotografa com a luz a vir de frente, de lado e por trás (move-te tu ou move o objeto)",
        "Coloca uma folha branca do lado oposto à janela, como refletor, e fotografa de novo",
        "Se houver sol direto, compara com uma foto à sombra",
      ],
      createPrompt: "Faz uma foto de um objeto com luz lateral suave que mostre bem a sua textura.",
      reflectPrompt: "Que direção de luz preferiste? Consegues descrever porquê com uma palavra (calma, dramática, honesta…)?",
      hints: [
        "Se a sombra do lado escuro está demasiado preta, a luz vem só de um lado e nada a devolve.",
        "Aproxima a folha branca do objeto, do lado da sombra, e vê a sombra a abrir.",
        "Pendura um lençol fino na janela quando houver sol direto e compara as sombras com e sem ele.",
      ],
      durationMin: 25,
    },
    {
      key: "photography.s1.composition-toolkit",
      interestSlug: "photography",
      stageIndex: 1,
      title: "Caixa de ferramentas de composição",
      objective: "Usar regra dos terços, linhas guia, enquadramento natural e espaço negativo.",
      learn:
        "A composição é a forma como organizas os elementos na foto para guiar o olhar. A regra dos terços sugere colocar o assunto num dos cruzamentos da grelha; as linhas guia (estradas, corrimãos, sombras) levam o olhar até ao assunto; um enquadramento natural (porta, janela, ramos) cria profundidade; e o espaço negativo dá respiração e destaque. São ferramentas, não leis: usa-as quando servem a ideia.",
      steps: [
        "Sai à rua ou anda pela casa com a grelha ligada",
        "Faz uma foto para cada ferramenta: terços, linha guia, enquadramento e espaço negativo",
        "Para cada uma, faz também uma versão com o assunto bem ao centro",
        "Compara os pares e escolhe a versão que funciona melhor em cada caso",
      ],
      createPrompt: "Partilha as 4 melhores fotos, uma por ferramenta de composição, e diz qual sentes mais natural em ti.",
      reflectPrompt: "Houve algum caso em que o centro funcionou melhor do que a regra dos terços? Porquê?",
      hints: [
        "Se não encontras linhas guia, procura coisas que se repetem: azulejos, passadeiras, sombras de grades.",
        "Baixa a câmara quase até ao chão — muitas linhas guia só aparecem quando mudas a altura.",
        "Fotografa a mesma pessoa ou objeto a ocupar 10% do enquadramento e depois 80%. O que sentes em cada uma?",
      ],
      durationMin: 30,
    },
    {
      key: "photography.s1.golden-blue-hour",
      interestSlug: "photography",
      stageIndex: 1,
      title: "Hora dourada e hora azul",
      objective: "Ver como a cor e a direção da luz mudam ao longo do dia num mesmo lugar.",
      learn:
        "Perto do nascer e do pôr do sol, a luz atravessa mais atmosfera: fica mais quente, mais baixa e mais suave — é a hora dourada. Logo depois do pôr do sol (ou antes do nascer), o céu ganha um azul profundo e as luzes da cidade acendem-se: é a hora azul. A mesma rua pode parecer três sítios diferentes ao longo do dia.",
      steps: [
        "Escolhe um sítio perto de casa com vista aberta (rua, janela, jardim)",
        "Fotografa-o a meio do dia com o mesmo enquadramento",
        "Volta na hora antes do pôr do sol e fotografa de novo",
        "Fica até cerca de 20–30 minutos depois do pôr do sol para a hora azul",
      ],
      createPrompt: "Partilha o mesmo enquadramento em 3 momentos do dia, lado a lado.",
      reflectPrompt: "Qual dos momentos combina mais com o ambiente que queres nas tuas fotos?",
      hints: [
        "Se as fotos da hora azul saem tremidas, há pouca luz e a câmara está a usar velocidades lentas.",
        "Apoia o telemóvel num muro ou corrimão e usa o temporizador para não tremer ao carregar.",
        "Toca no céu e depois num candeeiro aceso na hora azul. Qual das duas exposições preferes?",
      ],
      durationMin: 40,
    },

    // ── Etapa 2 · Exposição e controlo manual ────────────────────────────────
    {
      key: "photography.s2.shutter-speed-motion",
      interestSlug: "photography",
      stageIndex: 2,
      title: "Congelar e arrastar o movimento",
      objective: "Usar a velocidade do obturador para congelar ou arrastar movimento de forma intencional.",
      learn:
        "A velocidade do obturador é o tempo durante o qual a luz entra. Velocidades rápidas (1/500 s ou mais) congelam movimento; velocidades lentas (1/15 s ou menos) arrastam-no em rastos. Na mão, abaixo de cerca de 1/60 s o tremor começa a notar-se. No telemóvel, usa o modo Pro/Manual ou uma app gratuita com controlo manual; algumas câmaras de telemóvel também têm modo de exposição longa.",
      steps: [
        "Ativa o modo Pro/Manual (ou o modo S/Tv na câmara) e encontra a velocidade do obturador",
        "Fotografa água a correr (torneira, fonte) a 1/1000 s e depois a 1/15 s",
        "Fotografa alguém a passar de bicicleta ou a andar, primeiro congelado e depois arrastado",
        "Tenta um 'panning': acompanha o movimento com a câmara a 1/30 s",
      ],
      createPrompt: "Partilha um par de fotos do mesmo movimento: uma congelada e uma com rasto intencional.",
      reflectPrompt: "Qual das versões transmite melhor a sensação real do movimento?",
      hints: [
        "Se a foto rápida sai muito escura, a velocidade alta deixa entrar pouca luz — o resto da exposição tem de compensar.",
        "Sobe o ISO ou procura mais luz quando usas velocidades rápidas; nas lentas, desce o ISO.",
        "No panning, começa a acompanhar o movimento antes de carregar e continua depois do clique. Faz 10 tentativas e compara.",
      ],
      durationMin: 30,
    },
    {
      key: "photography.s2.aperture-depth-of-field",
      interestSlug: "photography",
      stageIndex: 2,
      title: "Profundidade de campo: tudo nítido ou fundo desfocado",
      objective: "Perceber como a abertura e a distância controlam a zona nítida da foto.",
      learn:
        "A abertura (o número f) controla o tamanho do buraco por onde entra a luz. Números pequenos (f/1.8, f/2.8) abrem muito: entra mais luz e o fundo desfoca. Números grandes (f/8, f/11) fecham: entra menos luz e mais coisas ficam nítidas. A profundidade de campo também diminui quando te aproximas do assunto e aumenta quando te afastas — no telemóvel, onde a abertura é fixa, a distância é a tua principal ferramenta (e o modo retrato simula o desfoque).",
      steps: [
        "Coloca um objeto à tua frente e um fundo com detalhe a 2 metros ou mais",
        "Na câmara, fotografa em modo A/Av a f/2.8 (ou a mais aberta) e a f/11; no telemóvel, aproxima-te e afasta-te",
        "Compara o fundo nas duas fotos",
        "Se tiveres modo retrato no telemóvel, compara-o com o desfoque real de estares perto",
      ],
      createPrompt: "Faz duas fotos do mesmo assunto: uma em que o fundo conta a história e outra em que o fundo desaparece.",
      reflectPrompt: "Em que situações vais querer o fundo nítido? E desfocado?",
      hints: [
        "Se o fundo não desfoca, o fundo está demasiado perto do assunto ou tu estás demasiado longe.",
        "Afasta o assunto do fundo e aproxima-te tu do assunto. A diferença é maior do que parece.",
        "Fotografa o mesmo objeto a 20 cm, 1 m e 3 m de distância sem mudar mais nada e compara o fundo.",
      ],
      durationMin: 30,
    },
    {
      key: "photography.s2.histogram-exposure",
      interestSlug: "photography",
      stageIndex: 2,
      title: "Ler o histograma",
      objective: "Usar o histograma para saber se a foto está bem exposta, em vez de confiar só no ecrã.",
      learn:
        "O histograma é um gráfico com os tons da foto: sombras à esquerda, meios-tons ao meio e altas luzes à direita. Se o gráfico bate na parede da direita, há zonas brancas sem detalhe (queimadas); se bate na da esquerda, há pretos sem detalhe. O ecrã engana com o brilho e o reflexo do sol, mas o histograma não. Lembra-te também do triângulo de exposição: abertura, velocidade e ISO equilibram-se — se mexes num, compensas com outro.",
      steps: [
        "Ativa o histograma na câmara ou no modo Pro do telemóvel",
        "Fotografa uma cena com céu claro e sombras fortes e observa onde o gráfico toca",
        "Ajusta a exposição até as altas luzes deixarem de bater na direita",
        "Fotografa uma cena escura de propósito e repara como o gráfico muda",
      ],
      createPrompt: "Faz uma foto de alto contraste (sol e sombra) onde manténs detalhe nas zonas claras, e partilha-a com uma captura do histograma.",
      reflectPrompt: "O que preferiste sacrificar: detalhe no céu ou nas sombras? Porquê?",
      hints: [
        "Se o céu fica sempre branco, a câmara está a expor para as zonas escuras da cena.",
        "Toca no céu para medir a luz aí, ou usa a compensação de exposição em -1.",
        "Faz 3 fotos seguidas a -1, 0 e +1 de exposição e compara os histogramas. Qual guarda mais informação?",
      ],
      durationMin: 25,
    },

    // ── Etapa 3 · Edição e revelação ─────────────────────────────────────────
    {
      key: "photography.s3.basic-edit-workflow",
      interestSlug: "photography",
      stageIndex: 3,
      title: "Um fluxo de edição em 5 passos",
      objective: "Editar com uma ordem que funciona: endireitar, expor, contraste, cor e só depois detalhes.",
      learn:
        "Uma boa edição começa pelo básico: endireitar e recortar, acertar a exposição, recuperar altas luzes e abrir sombras, ajustar o contraste e acertar o equilíbrio de brancos (temperatura). Só depois vêm os ajustes de cor e os retoques locais. Em Snapseed, Lightroom ou Darktable os nomes mudam um pouco, mas a ordem é a mesma. Se fotografares em RAW, tens muito mais margem para recuperar zonas claras e escuras.",
      steps: [
        "Escolhe uma foto tua que gostes mas que pareça 'apagada'",
        "Endireita e recorta; depois acerta exposição, altas luzes e sombras",
        "Ajusta o contraste e a temperatura até as cores parecerem naturais",
        "Compara antes e depois (no Snapseed, carrega no ícone de comparação; no Lightroom, mantém o dedo na foto)",
      ],
      createPrompt: "Partilha um antes e depois de uma foto editada com estes 5 passos, sem filtros prontos.",
      reflectPrompt: "Que passo fez mais diferença? Houve algum em que exageraste e tiveste de voltar atrás?",
      hints: [
        "Se a foto ficou artificial, provavelmente subiste demasiado a saturação, a nitidez ou a clareza.",
        "Leva cada controlo até ao exagero e depois volta para metade desse valor.",
        "Deixa a foto editada de lado 10 minutos e volta a olhar. O que mudarias agora com olhos frescos?",
      ],
      durationMin: 30,
    },
    {
      key: "photography.s3.white-balance-mood",
      interestSlug: "photography",
      stageIndex: 3,
      title: "Equilíbrio de brancos e ambiente",
      objective: "Usar a temperatura de cor para corrigir uma foto e também para criar ambiente.",
      learn:
        "Cada fonte de luz tem uma cor: lâmpadas incandescentes são quentes (cerca de 3000 K), o sol do meio-dia é neutro (cerca de 5500 K) e a sombra num dia de céu limpo é fria (7000 K ou mais). O equilíbrio de brancos compensa isso para que um papel branco pareça branco. Mas também podes usá-lo de forma criativa: um pouco mais quente para aconchego, um pouco mais frio para calma ou melancolia.",
      steps: [
        "Escolhe uma foto tirada com luz artificial ou à sombra",
        "Usa o conta-gotas de equilíbrio de brancos numa zona que devia ser branca ou cinzenta",
        "Faz uma segunda versão mais quente e uma terceira mais fria",
        "Compara as 3 e descreve o ambiente de cada uma",
      ],
      createPrompt: "Edita a mesma foto em versão 'manhã acolhedora' e 'noite fria' só com temperatura, tonalidade e exposição.",
      reflectPrompt: "A versão 'correta' foi a de que mais gostaste? O que isso te diz sobre o teu gosto?",
      hints: [
        "Se a pele das pessoas fica estranha, o equilíbrio de brancos pode ter sido corrigido a mais ou na tonalidade errada.",
        "Mexe primeiro na temperatura (azul–amarelo) e só depois, com cuidado, na tonalidade (verde–magenta).",
        "Fotografa uma folha branca com 3 luzes diferentes de tua casa e corrige as 3. Ficam iguais?",
      ],
      durationMin: 25,
    },
    {
      key: "photography.s3.local-adjustments",
      interestSlug: "photography",
      stageIndex: 3,
      title: "Guiar o olhar com ajustes locais",
      objective: "Clarear, escurecer ou aquecer só partes da foto para dirigir a atenção.",
      learn:
        "O olho vai primeiro para as zonas mais claras, mais nítidas e com mais contraste. Com ajustes locais (no Snapseed, 'Pincel' ou 'Seletivo'; no Lightroom, 'Máscaras'; no Darktable, máscaras desenhadas) podes reforçar isso: clarear ligeiramente o assunto e escurecer as bordas. É a versão digital do 'dodge and burn' das câmaras escuras.",
      steps: [
        "Escolhe uma foto com um assunto claro e um fundo com distrações",
        "Clareia ligeiramente o assunto com um ajuste local",
        "Escurece suavemente as zonas que distraem e as bordas da foto",
        "Compara com a versão sem ajustes locais e pede a alguém que diga para onde olhou primeiro",
      ],
      createPrompt: "Partilha uma foto antes e depois de ajustes locais, explicando para onde querias levar o olhar.",
      reflectPrompt: "A pessoa a quem mostraste olhou para onde querias? O que te surpreendeu?",
      hints: [
        "Se os ajustes se notam como manchas, os valores estão fortes demais ou as bordas da máscara são duras.",
        "Usa valores pequenos (+10 a +20) e repete o ajuste em vez de um único valor forte.",
        "Faz uma versão com o ajuste exagerado e outra subtil. A subtil ainda muda o percurso do olhar?",
      ],
      durationMin: 30,
      minExperience: "some",
    },

    // ── Etapa 4 · Retrato, rua e os primeiros projetos ──────────────────────
    {
      key: "photography.s4.natural-light-portrait",
      interestSlug: "photography",
      stageIndex: 4,
      title: "Retrato com luz natural",
      objective: "Fotografar alguém de forma natural, com foco nos olhos e luz que favoreça o rosto.",
      learn:
        "Num retrato, o foco deve estar nos olhos — sobretudo no mais próximo da câmara. Uma janela grande ao lado da pessoa dá uma luz suave e bonita, e o reflexo da janela nos olhos (o brilho que lhes dá vida) aparece quando a pessoa está virada para a luz. Distâncias focais um pouco longas (50 a 85 mm, ou o 2× no telemóvel) evitam deformar o rosto. Mais importante que a técnica: conversa, deixa a pessoa à vontade e pede sempre autorização para partilhar.",
      steps: [
        "Convida alguém de confiança e senta-o perto de uma janela, de lado para a luz",
        "Usa o 2× do telemóvel ou uma distância focal de 50–85 mm e foca nos olhos",
        "Conversa enquanto fotografas e faz várias fotos entre as poses",
        "Experimenta rodar a pessoa ligeiramente para a janela até aparecer brilho nos olhos",
      ],
      createPrompt: "Faz um retrato de alguém próximo que mostre algo da sua personalidade, com autorização para o partilhar.",
      reflectPrompt: "A melhor foto foi uma pose ou um momento entre poses? O que aprendeste sobre deixar alguém à vontade?",
      hints: [
        "Se a pessoa parece tensa, provavelmente está à espera do clique — e tu também.",
        "Faz uma pergunta que a faça rir ou pensar, e fotografa durante a resposta.",
        "Fotografa a mesma pessoa a 50 cm com grande-angular e a 2 metros com 2×. Compara o nariz e as orelhas.",
      ],
      durationMin: 40,
    },
    {
      key: "photography.s4.street-respectful",
      interestSlug: "photography",
      stageIndex: 4,
      title: "Fotografia de rua com respeito",
      objective: "Captar momentos do dia a dia no espaço público, com sensibilidade e respeito pelas pessoas.",
      learn:
        "A fotografia de rua é sobre paciência: encontrar um bom cenário (luz, fundo, linhas) e esperar que algo aconteça nele. Fotografar pessoas exige respeito — em Portugal, como no resto da Europa, as pessoas têm direito à sua imagem. Prefere cenas em que as pessoas não sejam identificáveis ou pede autorização, e nunca publiques fotos de crianças ou de pessoas em situações vulneráveis sem consentimento.",
      steps: [
        "Escolhe um cenário com boa luz ou um fundo interessante (uma parede colorida, uma sombra forte)",
        "Fica nesse sítio 15 a 20 minutos, com a câmara pronta",
        "Fotografa pessoas como parte da cena: silhuetas, de costas, pequenas no enquadramento",
        "Se uma pessoa for o centro da foto, mostra-lha e pede autorização",
      ],
      createPrompt: "Partilha uma foto de rua em que o cenário e um momento humano se encontram, sem expor ninguém.",
      reflectPrompt: "O que viste durante a espera que não terias visto se estivesses sempre a andar?",
      hints: [
        "Se as fotos parecem aleatórias, estás a fotografar pessoas em vez de cenas.",
        "Escolhe primeiro o enquadramento e só depois espera pelo elemento que falta.",
        "Volta ao mesmo cenário a outra hora do dia e repete. A história da foto mudou?",
      ],
      durationMin: 45,
    },
    {
      key: "photography.s4.mini-series",
      interestSlug: "photography",
      stageIndex: 4,
      title: "A tua primeira mini-série",
      objective: "Criar uma série coerente de 5 fotos à volta de um tema.",
      learn:
        "Uma série é mais do que 5 fotos boas: é um conjunto em que as imagens conversam umas com as outras. A coerência vem de repetir algo — o tema, a luz, a paleta, o tipo de enquadramento — e a variedade vem de mudar o resto. Mostrar menos fotos, mas mais escolhidas, torna a série mais forte.",
      steps: [
        "Escolhe um tema pequeno e próximo (o caminho para o trabalho, mãos, objetos azuis, a tua cozinha)",
        "Fotografa pelo menos 30 imagens ao longo de alguns dias",
        "Seleciona 5 que funcionem juntas, mesmo que não sejam as 5 'melhores'",
        "Edita-as com o mesmo estilo e decide a ordem",
      ],
      createPrompt: "Partilha a tua mini-série de 5 fotos com um título e uma frase sobre o tema.",
      reflectPrompt: "Que foto bonita tiveste de deixar de fora para a série funcionar? Como foi essa decisão?",
      hints: [
        "Se a série parece desarrumada, há fotos com edições, luzes ou cores muito diferentes.",
        "Põe as 5 fotos lado a lado em miniatura: a que salta à vista por ser diferente pode ser a que sai.",
        "Troca a ordem das fotos 3 vezes. Muda a história que a série conta?",
      ],
      durationMin: 50,
      minExperience: "some",
    },

    // ── Etapa 5 · Desenvolver um olhar próprio ──────────────────────────────
    {
      key: "photography.s5.your-best-twenty",
      interestSlug: "photography",
      stageIndex: 5,
      title: "As tuas 20 melhores dizem quem és",
      objective: "Descobrir padrões no teu próprio trabalho: temas, luz e cores a que voltas sempre.",
      learn:
        "Muitas vezes o teu estilo já está nas tuas fotos antes de o conseguires descrever. Olhar para as fotos de que mais gostas, em conjunto, revela padrões: gostas de sombras fortes? De cores suaves? De pessoas pequenas em espaços grandes? Reconhecer esses padrões ajuda-te a fotografar com mais intenção.",
      steps: [
        "Junta numa pasta as 20 fotos tuas de que mais gostas, de qualquer época",
        "Vê-as em grelha e anota tudo o que se repete: luz, cor, distância, temas",
        "Escreve 3 frases que comecem por 'Eu fotografo…'",
        "Escolhe uma dessas frases como guia para a próxima saída",
      ],
      createPrompt: "Faz uma saída fotográfica guiada pela tua frase e partilha as 3 fotos que melhor a representam.",
      reflectPrompt: "Alguma frase te surpreendeu? Há alguma coisa nas tuas fotos que queres mudar daqui para a frente?",
      hints: [
        "Se não encontras padrões, as 20 fotos podem ser 'as mais bonitas' e não as de que realmente gostas.",
        "Escolhe pela emoção: que fotos guardarias se só pudesses ficar com 20?",
        "Pede a um amigo que olhe para as 20 e diga 3 palavras sobre elas. Coincidem com as tuas?",
      ],
      durationMin: 40,
      minExperience: "some",
    },
    {
      key: "photography.s5.photographer-study",
      interestSlug: "photography",
      stageIndex: 5,
      title: "Aprender com um fotógrafo que admiras",
      objective: "Analisar as escolhas de outro fotógrafo e experimentá-las no teu contexto.",
      learn:
        "Estudar fotógrafos que admiras é uma das formas mais rápidas de crescer — desde que olhes para as escolhas e não só para o resultado. Onde estava a câmara? Que luz escolheu? O que deixou fora do enquadramento? Experimentar essas escolhas no teu bairro, com as tuas pessoas, dá-te ferramentas novas sem perderes a tua voz.",
      steps: [
        "Escolhe um fotógrafo (pode ser clássico ou atual) e observa 10 das suas fotos",
        "Anota 3 escolhas que se repetem (altura da câmara, tipo de luz, distância, cor)",
        "Sai a fotografar aplicando essas 3 escolhas a temas do teu dia a dia",
        "Escolhe a foto em que sentes que a escolha dele se misturou com o teu olhar",
      ],
      createPrompt: "Partilha 3 fotos inspiradas nas escolhas desse fotógrafo e diz que escolhas experimentaste.",
      reflectPrompt: "Que escolha vais levar contigo? E qual percebeste que não é para ti?",
      hints: [
        "Se as fotos parecem uma imitação, estás a copiar o tema em vez das decisões.",
        "Mantém os teus temas de sempre e muda só a altura da câmara ou o tipo de luz.",
        "Faz a mesma cena com a tua forma habitual e com a escolha do fotógrafo, lado a lado. O que mudou?",
      ],
      durationMin: 45,
      minExperience: "some",
    },

    // ── Etapa 6 · Um projeto fotográfico ambicioso ──────────────────────────
    {
      key: "photography.s6.photo-essay-plan",
      interestSlug: "photography",
      stageIndex: 6,
      title: "Planear um ensaio fotográfico",
      objective: "Definir o tema, o âmbito e o plano de um projeto fotográfico de várias semanas.",
      learn:
        "Um ensaio fotográfico conta uma história ou explora uma ideia ao longo de várias imagens. Os melhores projetos costumam ser sobre algo a que tens acesso e que te interessa de verdade: o teu bairro, uma tradição da tua terra, o ofício de alguém. Definir o âmbito (onde, quem, durante quanto tempo) evita que o projeto se perca.",
      steps: [
        "Escreve 3 ideias de projeto sobre coisas a que tens acesso frequente",
        "Escolhe uma e escreve numa frase o que queres que as pessoas sintam ou percebam",
        "Faz uma lista de 10 imagens que imaginas (planos gerais, pormenores, retratos, ambientes)",
        "Marca 4 a 6 saídas fotográficas no calendário, ao teu ritmo",
      ],
      createPrompt: "Partilha a frase do teu ensaio, a lista de imagens que imaginas e as primeiras 3 fotos da primeira saída.",
      reflectPrompt: "Porque é que este tema é importante para ti? O que podes mostrar que mais ninguém consegue?",
      hints: [
        "Se o tema parece grande demais, provavelmente é — 'Lisboa' é um tema enorme, 'o mercado do meu bairro ao sábado' cabe numa série.",
        "Reduz o tema a um sítio, um grupo de pessoas ou um momento do dia.",
        "Faz uma saída de teste de 30 minutos. O tema rende mais imagens do que esperavas ou menos?",
      ],
      durationMin: 45,
      minExperience: "some",
    },
    {
      key: "photography.s6.edit-and-sequence",
      interestSlug: "photography",
      stageIndex: 6,
      title: "Editar, sequenciar e apresentar",
      objective: "Transformar dezenas de fotos num ensaio final de 10 a 15 imagens bem ordenadas.",
      learn:
        "Na fotografia, 'editar' também significa escolher. Passar de 200 fotos para 12 é difícil, mas é aí que o projeto ganha força. A sequência importa: uma imagem de abertura forte, um ritmo que alterna planos gerais e pormenores, e um final que deixa algo no ar. Imprimir as fotos pequenas e arrumá-las numa mesa ajuda muito a ver o conjunto.",
      steps: [
        "Faz uma primeira seleção rápida, marcando só as fotos que te fazem parar",
        "Reduz para 20 e depois para 10 a 15, pensando no conjunto",
        "Ordena-as: abertura, desenvolvimento e final",
        "Edita todas com um estilo coerente e escreve um pequeno texto de apresentação",
      ],
      createPrompt: "Partilha o teu ensaio final com título, texto curto e as fotos na ordem que escolheste.",
      reflectPrompt: "Comparando com a tua primeira foto neste percurso, o que mudou na forma como vês o mundo?",
      hints: [
        "Se a sequência parece monótona, há demasiadas fotos parecidas seguidas — mesma distância ou mesma luz.",
        "Alterna planos gerais, médios e pormenores, como numa conversa que muda de ritmo.",
        "Mostra a sequência a alguém sem explicares nada e pergunta-lhe o que percebeu. Coincide com a tua frase?",
      ],
      durationMin: 60,
      minExperience: "some",
    },
  ],
  activities: [
    {
      key: "photography.a.five-shapes",
      interestSlug: "photography",
      title: "Encontra e fotografa 5 formas geométricas à tua volta",
      shortTitle: "5 formas em 5 minutos",
      description: "Círculos, triângulos, linhas, quadrados e espirais estão por todo o lado. Treina o olho para composição.",
      emojis: "🔺 ⭕ 📷",
      minutes: 5,
    },
    {
      key: "photography.a.one-color-hunt",
      interestSlug: "photography",
      title: "Caça a uma só cor: 8 fotos do mesmo tom",
      shortTitle: "Caça à cor em 8 fotos",
      description: "Escolhe uma cor e procura-a na rua ou em casa. No fim tens uma pequena série sem dares por isso.",
      emojis: "🟡 🔍 📸",
      minutes: 8,
    },
    {
      key: "photography.a.shadow-play",
      interestSlug: "photography",
      title: "Fotografa só sombras durante 7 minutos",
      shortTitle: "Só sombras em 7 min",
      description: "Esquece os objetos e olha para as sombras que fazem. Ótimo para perceber a direção da luz.",
      emojis: "🌗 🪟 🖤",
      minutes: 7,
    },
    {
      key: "photography.a.ten-steps",
      interestSlug: "photography",
      title: "Dá 10 passos e tira uma foto em cada um",
      shortTitle: "10 passos, 10 fotos",
      description: "Um exercício para quando não sabes o que fotografar. Obriga-te a ver o que está mesmo à tua frente.",
      emojis: "👣 🔟 📷",
      minutes: 6,
    },
    {
      key: "photography.a.textures-macro",
      interestSlug: "photography",
      title: "Fotografa 6 texturas o mais perto que conseguires",
      shortTitle: "6 texturas de perto",
      description: "Madeira, tecido, pele de laranja, pedra. Aproxima-te até a textura se tornar abstrata.",
      emojis: "🍊 🧶 🔎",
      minutes: 8,
    },
    {
      key: "photography.a.quick-edit",
      interestSlug: "photography",
      title: "Edita uma foto antiga em 3 ajustes",
      shortTitle: "Uma edição em 3 ajustes",
      description: "Só três controlos à tua escolha. Limitar as opções ajuda-te a perceber o que realmente importa.",
      emojis: "🎚️ ✨ 🖼️",
      minutes: 5,
    },
  ],
};

export default content;
