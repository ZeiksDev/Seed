import type { InterestContent } from "../types";

// Produção Musical — percurso de ~1 ano baseado na visão (§3, pilar 01).
// Ferramentas gratuitas/acessíveis: LMMS, BandLab (navegador), GarageBand, Cakewalk, Vital/Surge XT;
// Ableton Live e FL Studio também funcionam com os mesmos conceitos.
const content: InterestContent = {
  roadmap: {
    interestSlug: "music-production",
    estimatedMonths: 12,
    stages: [
      {
        title: "Conhecer o software de produção musical",
        description: "Explorar o DAW, o piano roll e os samples até te sentires em casa.",
      },
      {
        title: "Aprender composição, ritmo e arranjo",
        description: "Acordes, linhas de baixo, groove e como transformar um loop numa estrutura.",
      },
      {
        title: "Experimentar sound design",
        description: "Criar os teus próprios sons com sintetizadores, gravações e efeitos.",
      },
      {
        title: "Criar as primeiras músicas completas",
        description: "Terminar faixas curtas do início ao fim, mesmo que não fiquem perfeitas.",
      },
      {
        title: "Aprender técnicas de mistura e masterização",
        description: "Dar espaço a cada som e preparar a música para soar bem em qualquer lado.",
      },
      {
        title: "Desenvolver um estilo próprio",
        description: "Misturar influências e encontrar os sons e as escolhas que são teus.",
      },
      {
        title: "Criar um projeto musical mais ambicioso",
        description: "Um EP, uma banda sonora ou uma colaboração de que te orgulhes.",
      },
    ],
  },
  exercises: [
    // ── Etapa 0 · Conhecer o software de produção musical ────────────────────
    {
      key: "music-production.s0.first-loop",
      interestSlug: "music-production",
      stageIndex: 0,
      title: "O teu primeiro loop de 4 compassos",
      objective: "Programar um ritmo simples de bateria e pô-lo a tocar em ciclo no teu DAW.",
      learn:
        "Um DAW (Digital Audio Workstation) organiza a música em compassos e tempos. Em 4/4, cada compasso tem 4 tempos, e o tempo da música mede-se em BPM (batidas por minuto). Um padrão clássico de house a 120–124 BPM põe o bombo em todos os tempos, a palma nos tempos 2 e 4 e o hi-hat fechado entre os tempos (no 'e').",
      steps: [
        "Cria um projeto novo a 120 BPM e abre o sequenciador de passos ou o piano roll",
        "Coloca o bombo nos 4 tempos do compasso",
        "Acrescenta a palma (ou tarola) nos tempos 2 e 4",
        "Põe o hi-hat fechado nos contratempos e ativa o loop de 4 compassos",
      ],
      createPrompt: "Muda o padrão no 4.º compasso (tira um bombo, acrescenta um hi-hat aberto) para criar uma pequena variação.",
      reflectPrompt: "O que mudou na sensação do ritmo quando alteraste o 4.º compasso?",
      hints: [
        "Se o ritmo soa 'desencontrado', as notas podem não estar alinhadas com a grelha.",
        "Confirma que a quantização (snap) está ligada e definida para 1/16. Depois arrasta as notas até encaixarem.",
        "Silencia todos os sons menos o bombo e ouve. Depois junta a palma, e só no fim o hi-hat. Em que momento algo deixa de soar certo?",
      ],
      durationMin: 20,
    },
    {
      key: "music-production.s0.piano-roll-melody",
      interestSlug: "music-production",
      stageIndex: 0,
      title: "Uma melodia só com as teclas brancas",
      objective: "Usar o piano roll para escrever uma melodia curta sem precisares de saber teoria.",
      learn:
        "As teclas brancas do piano formam a escala de Dó maior (Dó, Ré, Mi, Fá, Sol, Lá, Si). Se usares só essas notas, quase tudo soa 'certo' junto. Se a melodia começar e acabar em Lá, a mesma escala ganha um ar mais melancólico: é a escala de Lá menor. Melodias memoráveis costumam repetir uma pequena ideia com variações.",
      steps: [
        "Abre um instrumento (piano ou sintetizador) e o piano roll",
        "Escreve uma ideia de 4 a 6 notas usando só as teclas brancas",
        "Repete a ideia, mudando apenas a última nota",
        "Experimenta terminar a frase em Dó e depois em Lá e compara a sensação",
      ],
      createPrompt: "Junta a tua melodia ao loop de bateria e cria 8 compassos com pergunta (4) e resposta (4).",
      reflectPrompt: "A melodia ficou-te na cabeça? Que parte achas que a torna fácil (ou difícil) de lembrar?",
      hints: [
        "Se a melodia parece aleatória, pode ser por não ter repetição: o ouvido precisa de reconhecer padrões.",
        "Limita-te a 3 notas diferentes nos primeiros 2 compassos e repete-as com ritmos diferentes.",
        "Canta (ou trauteia) a melodia sem a música. Se não consegues, simplifica até conseguires e volta a comparar.",
      ],
      durationMin: 20,
    },
    {
      key: "music-production.s0.sample-chop",
      interestSlug: "music-production",
      stageIndex: 0,
      title: "Cortar e reorganizar um sample",
      objective: "Importar um áudio, cortá-lo em pedaços e criar uma frase nova a partir deles.",
      learn:
        "Um sample é um pedaço de áudio que reutilizas. Cortar (chop) um sample e reorganizar os pedaços é a base de muito hip-hop e música eletrónica. Para evitar 'cliques', os cortes devem ficar em pontos onde a onda passa pelo zero, ou ter um pequeno fade de alguns milissegundos.",
      steps: [
        "Grava 10 segundos da tua voz a falar ou a cantar, ou usa um sample livre de direitos",
        "Importa-o para o DAW e corta-o em 6 a 8 pedaços curtos",
        "Aplica pequenos fades no início e no fim de cada pedaço",
        "Reorganiza os pedaços por cima do teu loop de bateria",
      ],
      createPrompt: "Cria um loop de 4 compassos só com pedaços do sample e bateria. Experimenta inverter um dos pedaços.",
      reflectPrompt: "O sample ainda é reconhecível? Preferes quando se percebe a origem ou quando se torna noutra coisa?",
      hints: [
        "Se ouves estalidos entre os pedaços, os cortes podem estar a meio de uma onda.",
        "Faz zoom à forma de onda e corta num ponto onde ela cruza a linha do meio, ou aplica fades de 5–10 ms.",
        "Duplica um pedaço: num aplica fade, no outro não. Ouve os dois em solo e compara.",
      ],
      durationMin: 25,
    },
    {
      key: "music-production.s0.organise-export",
      interestSlug: "music-production",
      stageIndex: 0,
      title: "Arrumar o projeto e exportar a primeira ideia",
      objective: "Nomear pistas, usar cores e exportar um ficheiro de áudio que possas partilhar.",
      learn:
        "Projetos desarrumados atrasam-te mais à medida que crescem. Dar nomes e cores às pistas (ex.: bateria a vermelho, baixo a azul) ajuda-te a orientar-te. Para partilhar, exportas (render/bounce) para WAV, que mantém a qualidade, ou MP3, que é mais leve. Deixa alguma margem: o pico do master não deve tocar nos 0 dBFS.",
      steps: [
        "Dá um nome claro a cada pista e agrupa-as por cores",
        "Confirma no medidor do master que os picos ficam abaixo de 0 dBFS (sem vermelho)",
        "Seleciona a zona a exportar com um compasso extra no fim para as caudas de reverb",
        "Exporta em WAV e em MP3 e compara o tamanho dos ficheiros",
      ],
      createPrompt: "Exporta a tua ideia mais recente e partilha-a na comunidade com uma frase sobre o que querias criar.",
      reflectPrompt: "Ouvir a música fora do DAW (no telemóvel, por exemplo) mudou a tua opinião sobre ela?",
      hints: [
        "Se o ficheiro exportado soa distorcido, o master pode estar a passar dos 0 dBFS.",
        "Baixa todos os faders das pistas por igual (ex.: −6 dB) em vez de baixar só o master.",
        "Exporta duas versões, com e sem o ajuste de volume, e ouve-as no telemóvel. Onde está a diferença?",
      ],
      durationMin: 15,
    },

    // ── Etapa 1 · Aprender composição, ritmo e arranjo ───────────────────────
    {
      key: "music-production.s1.four-chords",
      interestSlug: "music-production",
      stageIndex: 1,
      title: "Quatro acordes que mudam tudo",
      objective: "Construir acordes a partir da escala e criar uma progressão de 4 acordes.",
      learn:
        "Um acorde básico (tríade) forma-se tocando uma nota, saltando uma, tocando a seguinte, saltando outra e tocando a terceira: Dó–Mi–Sol é Dó maior. Na escala de Dó maior, a progressão Dó–Sol–Lá menor–Fá (I–V–vi–IV) aparece em milhares de músicas. Mudar a ordem ou começar no Lá menor muda completamente a emoção.",
      steps: [
        "No piano roll, constrói os acordes Dó (Dó-Mi-Sol), Sol (Sol-Si-Ré), Lá menor (Lá-Dó-Mi) e Fá (Fá-Lá-Dó)",
        "Dá um compasso a cada acorde e ouve a progressão em loop",
        "Reordena para Lá menor–Fá–Dó–Sol e compara a sensação",
        "Experimenta tocar os acordes noutros ritmos (curtos, longos, em arpejo)",
      ],
      createPrompt: "Escolhe a ordem de que mais gostaste e escreve uma melodia por cima usando notas dos acordes.",
      reflectPrompt: "Que emoção associas a cada ordem? Porque achas que a mesma sequência pode soar alegre ou triste?",
      hints: [
        "Se os acordes 'saltam' muito, as notas podem estar a mudar de oitava sem necessidade.",
        "Experimenta inversões: tocar o mesmo acorde com outra nota em baixo (ex.: Sol como Si-Ré-Sol) para que as notas se movam pouco.",
        "Escreve a progressão duas vezes, uma com acordes todos na posição base e outra com inversões. Ouve as duas e repara no movimento.",
      ],
      durationMin: 25,
    },
    {
      key: "music-production.s1.bassline",
      interestSlug: "music-production",
      stageIndex: 1,
      title: "Uma linha de baixo que segue os acordes",
      objective: "Criar um baixo que dá chão à harmonia e encaixa com o bombo.",
      learn:
        "A forma mais simples de escrever um baixo é tocar a nota fundamental (raiz) de cada acorde, uma ou duas oitavas abaixo. Depois, o ritmo do baixo é o que lhe dá personalidade. Quando o baixo e o bombo tocam ao mesmo tempo, somam-se nas frequências graves; quando se alternam, criam groove.",
      steps: [
        "Usa a tua progressão de acordes e escreve a raiz de cada um numa oitava grave",
        "Toca as notas em semínimas (uma por tempo) e ouve com a bateria",
        "Muda o ritmo para tocar nos contratempos, entre os bombos",
        "Acrescenta uma nota de passagem antes de cada mudança de acorde",
      ],
      createPrompt: "Cria 8 compassos com bateria, acordes e baixo, em que o baixo tenha pelo menos uma variação rítmica.",
      reflectPrompt: "Que versão do baixo te fez abanar mais a cabeça? O que tinha de diferente?",
      hints: [
        "Se o grave soa embrulhado, o baixo e o bombo podem estar a ocupar o mesmo espaço ao mesmo tempo.",
        "Olha para a grelha: em quantos tempos o baixo e o bombo coincidem? Experimenta tirar o baixo desses tempos.",
        "Faz duas versões — baixo colado ao bombo e baixo nos contratempos — e ouve-as em colunas pequenas ou no telemóvel.",
      ],
      durationMin: 25,
    },
    {
      key: "music-production.s1.groove-swing",
      interestSlug: "music-production",
      stageIndex: 1,
      title: "Groove: velocity e swing nos hi-hats",
      objective: "Dar vida a um ritmo programado variando a intensidade e o tempo das notas.",
      learn:
        "Ritmos perfeitamente quantizados e com a mesma intensidade soam mecânicos. A velocity é a força com que cada nota é tocada; variá-la nos hi-hats cria movimento. O swing atrasa ligeiramente a segunda semicolcheia de cada par, dando aquele balanço que se ouve no hip-hop e no funk.",
      steps: [
        "Programa 16 hi-hats por compasso (semicolcheias), todos com a mesma velocity",
        "Varia a velocity: mais forte nos tempos, mais fraca entre eles",
        "Aplica swing (entre 55% e 62%) e ouve a diferença",
        "Desloca manualmente uma ou duas notas alguns milissegundos fora da grelha",
      ],
      createPrompt: "Faz um ritmo de hip-hop a 90 BPM (bombo no 1 e no 'e' do 2, tarola no 2 e no 4) com hi-hats humanizados.",
      reflectPrompt: "A partir de que valor de swing o ritmo deixou de soar natural para ti?",
      hints: [
        "Se não ouves diferença, as variações de velocity podem ser pequenas de mais — ou o som não responde à velocity.",
        "Confirma no instrumento/sampler que a velocity está ligada ao volume. Depois experimenta diferenças maiores (ex.: 127 vs. 70).",
        "Duplica o padrão: um sem swing e outro com 60%. Alterna entre os dois a cada 2 compassos e escuta com atenção.",
      ],
      durationMin: 20,
    },
    {
      key: "music-production.s1.loop-to-structure",
      interestSlug: "music-production",
      stageIndex: 1,
      title: "De loop a estrutura: o arranjo por subtração",
      objective: "Transformar um loop de 8 compassos numa estrutura com intro, desenvolvimento e final.",
      learn:
        "Muita gente fica presa num loop de 8 compassos. Um truque é copiar o loop completo para ocupar 2–3 minutos e depois ir retirando elementos para criar secções: a intro tem poucos instrumentos, o refrão tem tudo, a ponte tira a bateria. O contraste entre secções é o que mantém o interesse.",
      steps: [
        "Copia o teu loop mais completo até ocupar 64 compassos",
        "Marca secções no DAW: intro, verso, refrão, ponte, refrão, final",
        "Em cada secção, silencia ou apaga instrumentos para criar contraste",
        "Acrescenta uma transição (um prato, um corte de 1 tempo, um riser) antes do refrão",
      ],
      createPrompt: "Exporta a estrutura completa e escreve por baixo, em texto, o que acontece em cada secção.",
      reflectPrompt: "Que momento da estrutura te dá mais energia? E onde sentes que a música se arrasta?",
      hints: [
        "Se a música parece sempre igual, pode faltar contraste de densidade entre as secções.",
        "Tenta que a secção antes do refrão tenha menos elementos — o refrão vai parecer maior por comparação.",
        "Tira o bombo nos 2 compassos antes do refrão e compara com a versão sem corte. Qual cria mais expectativa?",
      ],
      durationMin: 35,
    },

    // ── Etapa 2 · Experimentar sound design ──────────────────────────────────
    {
      key: "music-production.s2.subtractive-pad",
      interestSlug: "music-production",
      stageIndex: 2,
      title: "Do zero a um pad: síntese subtrativa",
      objective: "Criar um som de pad a partir de um oscilador básico, usando filtro e envolvente.",
      learn:
        "Na síntese subtrativa começas com uma onda rica em harmónicos (dente de serra) e retiras frequências com um filtro passa-baixo. A frequência de corte (cutoff) decide quanto brilho passa, e a ressonância realça a zona do corte. A envolvente ADSR (ataque, decaimento, sustentação, libertação) define como o som evolui no tempo: um ataque lento e uma libertação longa dão um pad suave.",
      steps: [
        "Num sintetizador (Vital, Surge XT ou o do teu DAW), começa com uma onda dente de serra",
        "Liga um filtro passa-baixo e baixa o cutoff até o som ficar mais escuro",
        "Na envolvente de volume, aumenta o ataque e a libertação",
        "Desafina ligeiramente um segundo oscilador (alguns cents) para o som ficar mais largo",
      ],
      createPrompt: "Usa o teu pad para tocar a progressão de acordes que escreveste e acrescenta um LFO lento ao cutoff.",
      reflectPrompt: "Que parâmetro teve mais impacto no carácter do som? Foi o que esperavas?",
      hints: [
        "Se o pad entra 'de repente', a envolvente que estás a mexer pode ser a do filtro e não a do volume.",
        "Procura a envolvente ligada à amplitude (amp/volume) e aumenta o ataque para 300–800 ms.",
        "Grava 3 versões com ataques diferentes (10 ms, 300 ms, 1 s) a tocar os mesmos acordes e compara.",
      ],
      durationMin: 30,
    },
    {
      key: "music-production.s2.recreate-sound",
      interestSlug: "music-production",
      stageIndex: 2,
      title: "Recria um som que conheces",
      objective: "Treinar o ouvido a decompor um som em forma de onda, filtro e envolvente.",
      learn:
        "Recriar sons é um dos melhores treinos de sound design. Pergunta-te sempre: o som é brilhante ou escuro (filtro)? Começa de repente ou devagar (ataque)? Fica a soar ou desaparece logo (sustentação e libertação)? Tem altura definida ou é ruído? Com estas perguntas consegues aproximar-te de quase tudo, mesmo sem ser igual.",
      steps: [
        "Escolhe um som curto que conheças bem: um toque de notificação, um pluck de uma música ou um sino",
        "Ouve-o várias vezes e anota: brilho, ataque, duração e se tem altura definida",
        "Num sintetizador, escolhe a forma de onda mais parecida e ajusta a envolvente",
        "Afina o filtro até o brilho se aproximar do original",
      ],
      createPrompt: "Grava o som original e a tua recriação, um a seguir ao outro, e partilha os dois.",
      reflectPrompt: "Que característica foi mais difícil de reproduzir? Que pergunta podias ter feito ao som que te ajudasse?",
      hints: [
        "Se o som parece 'certo' mas sem vida, pode faltar movimento: muitos sons mudam de brilho ao longo do tempo.",
        "Liga a envolvente do filtro ao cutoff com um decaimento curto: o som começa brilhante e escurece.",
        "Faz duas versões, uma com envolvente no filtro e outra sem, e compara-as com o original em loop.",
      ],
      durationMin: 25,
    },
    {
      key: "music-production.s2.found-sound-kit",
      interestSlug: "music-production",
      stageIndex: 2,
      title: "Um kit de bateria com sons da tua casa",
      objective: "Gravar objetos do dia a dia e transformá-los em bombo, tarola e hi-hat.",
      learn:
        "Qualquer som pode tornar-se percussão. Um bombo precisa de energia grave e ataque curto; uma tarola tem corpo médio e ruído; um hi-hat é sobretudo agudo. Com afinação (pitch), EQ e envolvente podes empurrar um som de cozinha para qualquer um destes papéis.",
      steps: [
        "Grava com o telemóvel 8 sons: bater numa mesa, fechar uma gaveta, agitar chaves, um estalar de dedos",
        "Importa-os e corta o silêncio antes de cada som",
        "Baixa a afinação do som mais grave para o tornar bombo e corta-lhe os agudos com EQ",
        "Usa um som com ruído (chaves, papel) como hi-hat, cortando os graves",
      ],
      createPrompt: "Faz um ritmo de 8 compassos usando só o teu kit caseiro.",
      reflectPrompt: "Que objeto deu o som mais surpreendente? Em que papel acabou por funcionar melhor?",
      hints: [
        "Se o bombo caseiro não tem peso, falta-lhe energia abaixo dos 100 Hz.",
        "Experimenta baixar a afinação 12 semitons e encurtar a cauda. Também podes juntar-lhe uma onda sinusoidal curta a ~55 Hz.",
        "Coloca o teu bombo ao lado de um bombo de uma biblioteca e compara num analisador de espectro: onde está a diferença?",
      ],
      durationMin: 35,
    },

    // ── Etapa 3 · Criar as primeiras músicas completas ───────────────────────
    {
      key: "music-production.s3.first-full-track",
      interestSlug: "music-production",
      stageIndex: 3,
      title: "Uma música completa de 90 segundos",
      objective: "Terminar uma faixa curta, com princípio, meio e fim, num tempo limitado.",
      learn:
        "Terminar é uma competência em si. Músicas curtas permitem-te praticar todo o processo — ideia, arranjo, transições e final — sem te perderes. Um bom final pode ser simples: tirar elementos um a um, repetir a última frase com menos instrumentos ou parar de repente num tempo forte.",
      steps: [
        "Dá-te um limite: 90 segundos de música e 2 sessões de trabalho",
        "Começa com uma ideia de 8 compassos (bateria, harmonia, melodia)",
        "Estrutura-a em intro, secção A, secção B e final",
        "Exporta mesmo que haja coisas de que não gostas",
      ],
      createPrompt: "Partilha a faixa na comunidade com uma frase sobre a parte de que mais gostas.",
      reflectPrompt: "O que te fez querer voltar atrás e mudar coisas? Conseguiste resistir? Porquê?",
      hints: [
        "Se não consegues terminar, talvez estejas a corrigir a mistura enquanto ainda compões.",
        "Separa as fases: primeiro compõe e arranja com sons razoáveis; só depois afinas os sons e a mistura.",
        "Faz um esboço completo da estrutura em 20 minutos com blocos simples. Depois compara com a forma como costumas trabalhar.",
      ],
      durationMin: 60,
    },
    {
      key: "music-production.s3.reference-map",
      interestSlug: "music-production",
      stageIndex: 3,
      title: "Mapeia a estrutura de uma música de referência",
      objective: "Analisar uma música de que gostas e usar a sua estrutura como molde para a tua.",
      learn:
        "Produtores experientes usam músicas de referência para tomar decisões de arranjo e mistura. Mapear quantos compassos tem cada secção, quando entram e saem os instrumentos e onde estão as transições revela uma 'planta' que podes reutilizar. Não copias a música — copias a arquitetura.",
      steps: [
        "Importa para o DAW uma música de que gostes e acerta o BPM do projeto com ela",
        "Marca o início de cada secção (intro, verso, refrão…) e conta os compassos",
        "Anota quando entram e saem a bateria, o baixo e a melodia principal",
        "Silencia a referência e usa os marcadores como guia para a tua faixa",
      ],
      createPrompt: "Cria uma faixa tua que siga a mesma planta de secções, com os teus próprios sons e ideias.",
      reflectPrompt: "O que aprendeste sobre a música de referência que não tinhas reparado só a ouvir?",
      hints: [
        "Se as secções não encaixam na grelha, o BPM do projeto pode não coincidir com o da música.",
        "Usa a função de deteção de tempo (tap tempo ou warp) ou conta as batidas em 15 segundos e multiplica por 4.",
        "Coloca um marcador onde achas que começa o refrão e verifica se a distância desde o início é múltipla de 4 ou 8 compassos.",
      ],
      durationMin: 45,
    },

    // ── Etapa 4 · Aprender técnicas de mistura e masterização ────────────────
    {
      key: "music-production.s4.faders-pan",
      interestSlug: "music-production",
      stageIndex: 4,
      title: "Mistura só com volume e panorâmica",
      objective: "Equilibrar uma faixa usando apenas faders e pan, antes de qualquer efeito.",
      learn:
        "A maior parte de uma boa mistura vem do equilíbrio de volumes. Começa com todos os faders em baixo, sobe primeiro o elemento mais importante (muitas vezes o bombo ou a voz) e vai juntando o resto à volta. A panorâmica (pan) abre espaço: graves e elemento principal ao centro, sons de apoio distribuídos para os lados.",
      steps: [
        "Põe todos os faders em −∞ e desliga temporariamente os efeitos",
        "Sobe o bombo até o master marcar cerca de −10 dBFS de pico",
        "Junta um a um os outros elementos, ajustando o volume à volta do bombo",
        "Abre 2 ou 3 elementos para a esquerda e para a direita",
      ],
      createPrompt: "Exporta esta mistura 'só faders' e compara-a com a tua mistura anterior.",
      reflectPrompt: "Que elemento estava mais alto (ou mais baixo) do que pensavas antes deste exercício?",
      hints: [
        "Se tudo parece alto, pode ser que tenhas subido cada elemento sozinho em vez de o ouvires no contexto.",
        "Sobe o fader até ouvires o som com clareza e depois baixa-o 2–3 dB. Muitas vezes é ali que ele pertence.",
        "Ouve a mistura muito baixinho: o que continuas a ouvir são os elementos mais altos. Corresponde ao que querias?",
      ],
      durationMin: 30,
    },
    {
      key: "music-production.s4.eq-mud",
      interestSlug: "music-production",
      stageIndex: 4,
      title: "Porque é que a minha música soa confusa?",
      objective: "Usar o equalizador para identificar e resolver frequências que competem entre si.",
      learn:
        "Uma mistura soa confusa quando vários sons ocupam as mesmas frequências. A zona entre cerca de 200 e 500 Hz acumula 'lama' facilmente, porque quase todos os instrumentos têm energia ali. A equalização subtrativa — cortar em vez de reforçar — e um filtro passa-alto nos sons que não precisam de graves libertam espaço para o baixo e o bombo.",
      steps: [
        "Escolhe dois sons que parecem embrulhar-se (ex.: pad e baixo)",
        "No EQ do pad, cria um pico estreito e alto e varre as frequências até encontrares a zona que soa pior",
        "Transforma esse pico num corte de 3–6 dB",
        "Aplica um filtro passa-alto nos sons que não precisam de graves (hi-hats, pads, vozes)",
      ],
      createPrompt: "Partilha um antes/depois de 8 compassos e explica que frequência cortaste e em que som.",
      reflectPrompt: "Como descreverias por palavras a diferença entre o antes e o depois?",
      hints: [
        "Uma causa comum é haver demasiados instrumentos a tocar na mesma oitava ao mesmo tempo.",
        "Olha para as frequências entre 200 e 500 Hz: que instrumentos têm mais energia aí? Precisam todos dela?",
        "Silencia um instrumento de cada vez durante o refrão. Quando a mistura ficar mais clara, encontraste um suspeito.",
      ],
      durationMin: 35,
      minExperience: "some",
    },
    {
      key: "music-production.s4.sidechain",
      interestSlug: "music-production",
      stageIndex: 4,
      title: "Sidechain: dar espaço ao bombo",
      objective: "Usar compressão com sidechain para o baixo 'respirar' com o bombo.",
      learn:
        "Um compressor reduz o volume quando o sinal passa de um limiar (threshold). Com sidechain, o compressor do baixo escuta o bombo: sempre que o bombo toca, o baixo baixa por instantes. Isto evita que os dois se somem nos graves e cria o efeito de 'bombear' típico da música eletrónica. O tempo de libertação (release) define quão depressa o baixo volta.",
      steps: [
        "Coloca um compressor na pista do baixo e escolhe o bombo como fonte de sidechain",
        "Baixa o threshold até o baixo reduzir 3–6 dB quando o bombo toca",
        "Ajusta o release para o baixo voltar antes do próximo bombo",
        "Experimenta aplicar o mesmo ao pad e exagera para ouvir o efeito",
      ],
      createPrompt: "Faz duas versões do mesmo refrão, uma com sidechain subtil e outra exagerada, e partilha ambas.",
      reflectPrompt: "Em que tipo de música farias o efeito notar-se e em que tipo preferes que seja invisível?",
      hints: [
        "Se o compressor não reage, a fonte de sidechain pode não estar a receber o sinal do bombo.",
        "Confirma o encaminhamento: o bombo tem de ser enviado para a entrada de sidechain do compressor do baixo (cada DAW faz isto de forma diferente).",
        "Põe o release muito curto e depois muito longo, com o mesmo threshold. Ouve como muda o 'balanço' do baixo.",
      ],
      durationMin: 30,
      minExperience: "some",
    },
    {
      key: "music-production.s4.light-master",
      interestSlug: "music-production",
      stageIndex: 4,
      title: "Uma masterização leve, comparada com referências",
      objective: "Preparar uma faixa para partilhar com volume adequado, sem a esmagar.",
      learn:
        "A masterização é o último passo: pequenos ajustes de EQ e compressão e um limitador para controlar os picos. As plataformas de streaming normalizam o volume (o Spotify ronda os −14 LUFS integrados), por isso esmagar a música só lhe tira dinâmica. Um teto (ceiling) de cerca de −1 dBTP evita distorção na conversão para MP3/AAC.",
      steps: [
        "Exporta a mistura com picos à volta de −6 dBFS e importa-a para um projeto novo",
        "Coloca um medidor de loudness (ex.: Youlean Loudness Meter, gratuito) e um limitador no master",
        "Ajusta o ganho do limitador até ficares perto de −14 LUFS integrados, com o teto a −1 dB",
        "Compara, ao mesmo volume percebido, com uma música de referência do mesmo género",
      ],
      createPrompt: "Partilha a versão masterizada e escreve os valores finais de LUFS e de pico.",
      reflectPrompt: "Quando igualaste o volume com a referência, o que se destacou como diferente na tua mistura?",
      hints: [
        "Se a música soa achatada depois do limitador, pode estar a haver redução de ganho a mais.",
        "Olha para o medidor de redução do limitador: se passa frequentemente dos 3–4 dB, a mistura tem picos que deviam ser tratados antes.",
        "Exporta 3 versões (−16, −14 e −10 LUFS), iguala-as em volume ao ouvir e escolhe sem olhar para os nomes.",
      ],
      durationMin: 40,
      minExperience: "some",
    },

    // ── Etapa 5 · Desenvolver um estilo próprio ──────────────────────────────
    {
      key: "music-production.s5.genre-swap",
      interestSlug: "music-production",
      stageIndex: 5,
      title: "A mesma ideia em dois géneros",
      objective: "Reinterpretar uma melodia tua em dois estilos para perceber o que te atrai em cada um.",
      learn:
        "Os géneros definem-se por combinações de BPM, padrões de bateria, sons e espaço. Lo-fi hip-hop vive à volta dos 70–90 BPM com swing e sons gastos; house fica nos 120–128 com bombo em todos os tempos. Passar a mesma melodia por géneros diferentes mostra-te que escolhas são tuas e quais vêm do género.",
      steps: [
        "Escolhe uma melodia ou progressão tua",
        "Versão A: lo-fi a 80 BPM, com swing, piano elétrico e ruído de vinil",
        "Versão B: house a 124 BPM, com bombo em todos os tempos e baixo nos contratempos",
        "Anota o que mantiveste igual nas duas versões",
      ],
      createPrompt: "Faz uma terceira versão que misture algo de cada uma e partilha as três.",
      reflectPrompt: "O que mantiveste igual nas versões? Isso pode ser parte do teu estilo?",
      hints: [
        "Se as versões parecem iguais, pode ser que só tenhas mudado o BPM e não o padrão de bateria e os sons.",
        "Ouve uma referência de cada género durante 30 segundos e anota 3 elementos característicos de cada uma.",
        "Mantém só a melodia e troca todos os outros sons. Depois troca também o ritmo da melodia. Em que ponto deixa de ser 'tua'?",
      ],
      durationMin: 50,
    },
    {
      key: "music-production.s5.signature-sounds",
      interestSlug: "music-production",
      stageIndex: 5,
      title: "A tua biblioteca de sons de assinatura",
      objective: "Criar e guardar 5 sons teus que possas reutilizar e que te identifiquem.",
      learn:
        "Muitos produtores reconhecem-se por sons recorrentes: uma tarola com um certo reverb, um pad com textura, uma voz cortada. Guardar presets e samples teus com nomes claros acelera o trabalho e dá coerência entre faixas. A tua assinatura também está nos sons que decides não usar.",
      steps: [
        "Revê as tuas últimas faixas e identifica os sons de que mais gostas",
        "Guarda cada um como preset ou exporta-o como sample",
        "Cria uma pasta 'assinatura' com nomes descritivos (ex.: 'tarola_quente_sala.wav')",
        "Faz um loop de 8 compassos usando só sons dessa pasta",
      ],
      createPrompt: "Partilha o loop e descreve o teu som em 3 palavras.",
      reflectPrompt: "Estes sons dizem algo sobre ti? O que gostarias de juntar a esta biblioteca no futuro?",
      hints: [
        "Se nenhum som parece 'teu', pode ser por estares a usar presets sem alterações.",
        "Pega num preset de que gostas e altera 3 parâmetros (filtro, envolvente, efeito) até soar diferente do original.",
        "Mostra o loop a alguém que conheça as tuas músicas e pergunta se reconhece que é teu. O que lhe deu a pista?",
      ],
      durationMin: 40,
    },

    // ── Etapa 6 · Criar um projeto musical mais ambicioso ────────────────────
    {
      key: "music-production.s6.ep-plan",
      interestSlug: "music-production",
      stageIndex: 6,
      title: "Planear um EP de 3 faixas",
      objective: "Definir um conceito, um calendário realista e uma ligação sonora entre 3 faixas.",
      learn:
        "Um EP é um conjunto curto de faixas com uma identidade comum: um tema, uma paleta de sons ou uma história. Planear o conceito antes ajuda a tomar decisões. Dividir o trabalho em fases (ideias, arranjos, mistura, master) e trabalhar as 3 faixas em paralelo em cada fase dá coerência ao resultado.",
      steps: [
        "Escreve o conceito do EP numa frase e escolhe um nome provisório",
        "Define a paleta: 3–4 sons ou instrumentos comuns às 3 faixas",
        "Cria esboços de 8 compassos para cada faixa",
        "Faz um calendário por fases, com sessões curtas e realistas",
      ],
      createPrompt: "Cria um projeto na Seed com o conceito, os 3 esboços e o calendário.",
      reflectPrompt: "O que liga as 3 faixas? Alguém que as ouça sem saber perceberia que são do mesmo EP?",
      hints: [
        "Se as faixas parecem desligadas, pode faltar um elemento comum suficientemente presente.",
        "Usa a mesma tonalidade ou BPMs próximos, ou um som que apareça nas 3 faixas.",
        "Ouve os 3 esboços seguidos, sem pausas. Em que transição sentes uma quebra? Muda só um elemento nessa faixa e volta a ouvir.",
      ],
      durationMin: 45,
    },
    {
      key: "music-production.s6.collab-stems",
      interestSlug: "music-production",
      stageIndex: 6,
      title: "Colaborar através de stems",
      objective: "Trocar faixas separadas (stems) com outra pessoa e construir algo em conjunto.",
      learn:
        "Stems são exportações separadas de grupos de sons (bateria, baixo, harmonia, melodia), todas com o mesmo início e o mesmo BPM. É assim que produtores colaboram à distância. Com o BPM, a tonalidade e uma nota sobre a ideia, a outra pessoa consegue continuar o trabalho sem precisar do teu DAW.",
      steps: [
        "Escolhe um esboço teu e exporta 4 stems a começar todos no compasso 1",
        "Escreve um ficheiro de texto com BPM, tonalidade e o que imaginas para a música",
        "Procura na comunidade alguém que queira colaborar e troca stems",
        "Acrescenta um elemento ao trabalho da outra pessoa e devolve-o",
      ],
      createPrompt: "Publica o resultado da colaboração e dá crédito à outra pessoa.",
      reflectPrompt: "Que ideia da outra pessoa nunca te teria ocorrido? O que aprendeste com a forma como ela trabalha?",
      hints: [
        "Se os stems chegam desalinhados, podem não ter sido todos exportados a partir do mesmo ponto.",
        "Exporta todos a partir do compasso 1, incluindo silêncio no início, e confirma que têm a mesma duração.",
        "Importa os teus próprios stems num projeto vazio antes de os enviares e confirma que soam iguais à mistura original.",
      ],
      durationMin: 50,
      minExperience: "some",
    },
  ],
  activities: [
    {
      key: "music-production.a.recreate-sound",
      interestSlug: "music-production",
      title: "Recria o som de notificação do teu telemóvel",
      shortTitle: "Recria um som em 5 min",
      description: "Abre um sintetizador e tenta aproximar-te. Não precisa de ficar igual — é um treino de ouvido.",
      emojis: "🎧 🔔 🎛️",
      minutes: 5,
    },
    {
      key: "music-production.a.quick-beat",
      interestSlug: "music-production",
      title: "Faz um ritmo de 4 compassos no BandLab ou no LMMS",
      shortTitle: "Um beat em 8 minutos",
      description: "Bombo, tarola e hi-hat. Quando o tempo acabar, guarda e deixa estar — amanhã pode virar música.",
      emojis: "🥁 🎹 ⏱️",
      minutes: 8,
    },
    {
      key: "music-production.a.field-recording",
      interestSlug: "music-production",
      title: "Grava 5 sons à tua volta com o telemóvel",
      shortTitle: "Caça 5 sons à tua volta",
      description: "Uma porta, uma colher, a chuva, passos. Fica com material único para usares como percussão ou textura.",
      emojis: "🎙️ 🚪 🌧️",
      minutes: 7,
    },
    {
      key: "music-production.a.hum-melody",
      interestSlug: "music-production",
      title: "Trauteia uma melodia e grava-a numa nota de voz",
      shortTitle: "Guarda uma melodia trauteada",
      description: "As ideias aparecem quando querem. Guardá-las já é compor.",
      emojis: "🎶 📱 💭",
      minutes: 5,
    },
    {
      key: "music-production.a.active-listening",
      interestSlug: "music-production",
      title: "Ouve uma música e anota cada instrumento que entra",
      shortTitle: "Escuta ativa de uma música",
      description: "Com auscultadores, repara quando entra e sai cada som. Vais ouvir a estrutura de outra forma.",
      emojis: "🎧 📝 🎼",
      minutes: 6,
    },
    {
      key: "music-production.a.filter-sweep",
      interestSlug: "music-production",
      title: "Mexe só no filtro de um sintetizador durante 5 minutos",
      shortTitle: "Brinca com um filtro",
      description: "Cutoff e ressonância, mais nada. Percebe como um só botão muda o carácter do som.",
      emojis: "🎛️ 🌊 ✨",
      minutes: 5,
    },
  ],
};

export default content;
