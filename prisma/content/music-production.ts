import type { HobbySeed } from "@/lib/exercises/schema";

// Produção Musical — percurso inicial: ritmo e grelha, harmonia básica, primeiros passos na mistura.
// Tudo se resolve dentro da app: não é preciso abrir nenhum DAW.
const hobby: HobbySeed = {
  slug: "music-production",
  name: "Produção Musical",
  emoji: "🎧",
  tint: "purple",
  tagline: "Beats, composição, mistura e som.",
  description:
    "Aprende as bases da produção musical com desafios curtos: tempo e compassos, padrões de bateria, acordes e progressões, e os primeiros cuidados na mistura. Os conceitos servem para LMMS, BandLab, GarageBand, Ableton Live, FL Studio ou qualquer outro DAW.",
  position: 20,
  status: "published",
  lessons: [
    {
      key: "music-production-l1",
      title: "Ritmo, tempo e grelha",
      summary: "Compassos, BPM e as subdivisões que usas para programar uma batida.",
      intro:
        "Um DAW (Digital Audio Workstation) organiza a música em compassos e tempos. Em 4/4, cada compasso tem 4 tempos, e a velocidade mede-se em BPM (batidas por minuto): a 60 BPM cada tempo dura um segundo. Cada tempo pode ser dividido em notas mais curtas, e a grelha (snap) do piano roll mostra essas divisões. Num padrão 'four-on-the-floor', típico do house e do disco, o bombo toca em todos os tempos.",
      estimatedMinutes: 6,
      status: "published",
      exercises: [
        {
          key: "music-production-l1-e1",
          type: "multiple_choice",
          status: "published",
          title: "Quanto dura um tempo?",
          prompt: "Um projeto está a 120 BPM, em 4/4. Quanto tempo dura cada tempo (cada batida)?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["b"],
            options: [
              {
                id: "a",
                text: "1 segundo",
                feedback: "1 segundo por tempo corresponde a 60 BPM. A 120 BPM há o dobro das batidas por minuto.",
              },
              {
                id: "b",
                text: "0,5 segundos",
                feedback: "Certo! 60 segundos a dividir por 120 batidas dá meio segundo por batida.",
              },
              {
                id: "c",
                text: "2 segundos",
                feedback: "2 segundos por tempo seria apenas 30 BPM, muito lento.",
              },
              {
                id: "d",
                text: "0,25 segundos",
                feedback: "0,25 segundos por tempo corresponderia a 240 BPM.",
              },
            ],
          },
          explanation:
            "BPM significa batidas por minuto. Para saber quanto dura um tempo, divides 60 segundos pelo número de batidas: 60 ÷ 120 = 0,5 segundos.",
          hints: ["Um minuto tem 60 segundos. Quantas batidas cabem nesse minuto?"],
        },
        {
          key: "music-production-l1-e2",
          type: "order_steps",
          status: "published",
          title: "Das notas longas às curtas",
          prompt: "Ordena estas figuras rítmicas da mais longa para a mais curta.",
          presentation: "plain",
          data: {
            steps: [
              { id: "semibreve", text: "Semibreve (1/1, ocupa um compasso inteiro de 4/4)" },
              { id: "minima", text: "Mínima (1/2)" },
              { id: "seminima", text: "Semínima (1/4, um tempo)" },
              { id: "colcheia", text: "Colcheia (1/8)" },
              { id: "semicolcheia", text: "Semicolcheia (1/16)" },
            ],
          },
          explanation:
            "Cada figura dura metade da anterior: uma semibreve vale duas mínimas, uma mínima vale duas semínimas, e assim por diante. Num DAW, estas divisões aparecem como 1/1, 1/2, 1/4, 1/8 e 1/16 nas opções da grelha.",
          hints: ["Repara nas frações: quanto maior o número de baixo, mais curta é a nota."],
        },
        {
          key: "music-production-l1-e3",
          type: "multiple_choice",
          status: "published",
          title: "Four-on-the-floor",
          prompt: "Num compasso de 4/4 com um padrão 'four-on-the-floor', em que tempos toca o bombo?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["d"],
            options: [
              {
                id: "a",
                text: "Só no tempo 1.",
                feedback: "Um bombo só no primeiro tempo é um padrão muito mais vazio. 'Four' dá uma pista.",
              },
              {
                id: "b",
                text: "Nos tempos 2 e 4.",
                feedback: "Os tempos 2 e 4 são normalmente da tarola ou da palma, não do bombo.",
              },
              {
                id: "c",
                text: "Nos tempos 1 e 3.",
                feedback: "Bombo em 1 e 3 é comum no rock e no pop, mas não é four-on-the-floor.",
              },
              {
                id: "d",
                text: "Em todos os tempos: 1, 2, 3 e 4.",
                feedback: "Exato! O bombo marca todos os tempos, daí o nome.",
              },
            ],
          },
          explanation:
            "'Four-on-the-floor' quer dizer quatro batidas no chão: o bombo (tocado com o pé) marca os quatro tempos do compasso. É a base do house, do disco e de muita música de dança, normalmente com a palma ou tarola nos tempos 2 e 4.",
          hints: ["Traduz o nome do padrão à letra."],
        },
        {
          key: "music-production-l1-e4",
          type: "fill_blank",
          status: "published",
          title: "Quantas casas na grelha?",
          prompt:
            "Com a grelha do piano roll em 1/16, um compasso de 4/4 tem ___ posições onde podes colocar notas.",
          presentation: "plain",
          data: {
            caseSensitive: false,
            blanks: [{ accepted: ["16", "dezasseis", "dezesseis"] }],
          },
          explanation:
            "Um compasso de 4/4 tem 4 semínimas, e cada semínima divide-se em 4 semicolcheias: 4 × 4 = 16. É por isso que muitos sequenciadores de passos têm 16 botões por compasso.",
          hints: ["Cada tempo (1/4) divide-se em quantas semicolcheias (1/16)?"],
        },
      ],
    },
    {
      key: "music-production-l2",
      title: "Acordes e progressões",
      summary: "Como se forma um acorde maior, o que o torna menor e uma progressão que vais reconhecer em muitas músicas.",
      intro:
        "Um acorde maior forma-se com a fundamental, a terceira maior e a quinta: em Dó maior são as notas Dó, Mi e Sol. A escala de Dó maior usa só as teclas brancas do piano. Os acordes de uma escala numeram-se com algarismos romanos: maiúsculas para acordes maiores (I, IV, V) e minúsculas para menores (ii, iii, vi). Em Dó maior, o I é Dó, o IV é Fá, o V é Sol e o vi é Lá menor.",
      estimatedMinutes: 7,
      status: "published",
      exercises: [
        {
          key: "music-production-l2-e1",
          type: "multiple_choice",
          status: "published",
          title: "O acorde de Dó maior",
          prompt: "Que notas formam o acorde de Dó maior (C)?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["a"],
            options: [
              {
                id: "a",
                text: "Dó, Mi, Sol",
                feedback: "Certo! Fundamental (Dó), terceira maior (Mi) e quinta (Sol).",
              },
              {
                id: "b",
                text: "Dó, Mi♭, Sol",
                feedback: "Com Mi bemol a terceira fica menor: isso é Dó menor (Cm).",
              },
              {
                id: "c",
                text: "Dó, Fá, Sol",
                feedback: "Trocar a terceira pela quarta dá um acorde suspenso (Csus4), não um acorde maior.",
              },
              {
                id: "d",
                text: "Dó, Ré, Mi",
                feedback: "Notas seguidas da escala soam apertadas e não formam um acorde maior. Os acordes básicos saltam uma nota entre cada nota.",
              },
            ],
          },
          explanation:
            "Um acorde maior empilha a fundamental, a terceira maior (4 meios-tons acima) e a quinta perfeita (7 meios-tons acima). A partir de Dó, isso dá Dó, Mi e Sol: uma tecla branca sim, outra não.",
          hints: ["Começa em Dó e salta uma tecla branca de cada vez."],
        },
        {
          key: "music-production-l2-e2",
          type: "multiple_choice",
          status: "published",
          title: "Maior ou menor?",
          prompt: "O que muda entre um acorde maior e um acorde menor com a mesma fundamental (por exemplo, Lá maior e Lá menor)?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["c"],
            options: [
              {
                id: "a",
                text: "A fundamental sobe meio-tom.",
                feedback: "A fundamental mantém-se: senão passaria a ser outro acorde.",
              },
              {
                id: "b",
                text: "A quinta desce meio-tom.",
                feedback: "Baixar a quinta dá um acorde diminuto (se a terceira também for menor), não um acorde menor.",
              },
              {
                id: "c",
                text: "A terceira desce meio-tom.",
                feedback: "Exato! A terceira maior passa a terceira menor e o acorde ganha um carácter mais sombrio.",
              },
              {
                id: "d",
                text: "O acorde passa a ter quatro notas.",
                feedback: "Acordes de quatro notas (como os de sétima) são outra família. Um acorde menor continua a ter três.",
              },
            ],
          },
          explanation:
            "A diferença está só na terceira: num acorde maior fica 4 meios-tons acima da fundamental, num acorde menor fica 3. Lá maior é Lá, Dó♯ e Mi; Lá menor é Lá, Dó e Mi.",
          hints: ["Só uma das três notas muda."],
        },
        {
          key: "music-production-l2-e3",
          type: "fill_blank",
          status: "published",
          title: "A progressão I–V–vi–IV",
          prompt:
            "Em Dó maior, a progressão I–V–vi–IV, usada em muitas canções pop, é: Dó – Sol – ___ – Fá.",
          presentation: "plain",
          data: {
            caseSensitive: false,
            blanks: [{ accepted: ["Lá menor", "La menor", "Lám", "Lam", "Am", "Lá m", "La m"] }],
          },
          explanation:
            "Na escala de Dó maior, o sexto grau é Lá, e o acorde construído sobre ele só com notas da escala é Lá menor (Lá, Dó, Mi). Por isso o vi, em minúsculas, é Lá menor.",
          hints: [
            "Conta os graus da escala: Dó (1), Ré (2), Mi (3), Fá (4), Sol (5)…",
            "O numeral está em minúsculas, por isso o acorde é menor.",
          ],
        },
        {
          key: "music-production-l2-e4",
          type: "multiple_choice",
          status: "published",
          title: "Só teclas brancas",
          prompt: "Tocas uma escala no piano começando em Dó e usando apenas as teclas brancas, até ao Dó seguinte. Que escala tocaste?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["b"],
            options: [
              {
                id: "a",
                text: "Dó menor",
                feedback: "Dó menor precisa de teclas pretas (Mi♭, Lá♭ e Si♭).",
              },
              {
                id: "b",
                text: "Dó maior",
                feedback: "Certo! Dó, Ré, Mi, Fá, Sol, Lá, Si: a escala de Dó maior não tem sustenidos nem bemóis.",
              },
              {
                id: "c",
                text: "Escala cromática",
                feedback: "A escala cromática usa todas as teclas, brancas e pretas.",
              },
              {
                id: "d",
                text: "Escala pentatónica",
                feedback: "A pentatónica tem só cinco notas diferentes; aqui tocaste sete.",
              },
            ],
          },
          explanation:
            "A escala de Dó maior é a única escala maior sem sustenidos nem bemóis, por isso usa só as teclas brancas. Se começares em Lá e usares as mesmas teclas brancas, obténs Lá menor natural.",
          hints: ["Repara se tocaste algum sustenido ou bemol, e em que nota começaste."],
        },
      ],
    },
    {
      key: "music-production-l3",
      title: "Primeiros passos na mistura",
      summary: "Volumes sem distorção, espaço nos graves, posição no estéreo e o caminho do som numa gravação.",
      intro:
        "Misturar é dar a cada som o seu espaço. No digital, o nível nunca deve passar 0 dBFS no master: acima disso o som corta (clipping) e distorce. O equalizador (EQ) aumenta ou corta frequências; um filtro passa-altos remove os graves de que um som não precisa. O pan coloca o som mais à esquerda ou à direita, e ao gravar, o sinal passa por vários aparelhos antes de chegar ao DAW.",
      estimatedMinutes: 7,
      status: "published",
      exercises: [
        {
          key: "music-production-l3-e1",
          type: "multiple_choice",
          status: "published",
          title: "O medidor ficou vermelho",
          prompt:
            "Quando todas as pistas tocam ao mesmo tempo, o medidor do master fica vermelho e ouves estalidos e distorção. Qual é a solução mais adequada?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["a"],
            options: [
              {
                id: "a",
                text: "Baixar o volume das pistas (ou do grupo) até o master deixar de passar 0 dBFS.",
                feedback: "Exato! Dás margem ao master e a distorção desaparece sem mudar o equilíbrio entre as pistas.",
              },
              {
                id: "b",
                text: "Subir o volume das colunas ou dos auscultadores.",
                feedback: "Isso só aumenta o volume do que ouves; o sinal no master continua a cortar.",
              },
              {
                id: "c",
                text: "Acrescentar mais reverb a todas as pistas.",
                feedback: "O reverb acrescenta energia ao sinal e pode até piorar o corte.",
              },
              {
                id: "d",
                text: "Ignorar: a distorção desaparece quando exportares.",
                feedback: "O ficheiro exportado fica com a mesma distorção. O corte digital não se resolve sozinho.",
              },
            ],
          },
          explanation:
            "No áudio digital, 0 dBFS é o máximo possível. Se a soma das pistas passar esse limite, o sinal é cortado e distorce. Baixar as pistas por igual mantém a mistura e devolve margem ao master.",
          hints: ["O problema está no nível do sinal dentro do DAW, não no volume das colunas."],
        },
        {
          key: "music-production-l3-e2",
          type: "multiple_choice",
          status: "published",
          title: "Graves confusos",
          prompt:
            "O bombo e o baixo perdem definição porque a voz e um pad de sintetizador também têm muita energia nos graves. Qual é a primeira coisa a experimentar?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["c"],
            options: [
              {
                id: "a",
                text: "Aumentar os graves no baixo com o EQ.",
                feedback: "Mais graves num espaço já cheio costumam deixar tudo ainda mais confuso.",
              },
              {
                id: "b",
                text: "Pôr o bombo e o baixo totalmente à esquerda.",
                feedback: "Os graves costumam ficar ao centro; afastá-los desequilibra a mistura e não resolve a sobreposição.",
              },
              {
                id: "c",
                text: "Usar um filtro passa-altos na voz e no pad, para lhes tirar os graves que não fazem falta.",
                feedback: "Certo! Limpas a zona grave e deixas espaço para o bombo e o baixo.",
              },
              {
                id: "d",
                text: "Silenciar o bombo.",
                feedback: "Resolve a sobreposição, mas à custa de perderes uma parte essencial do ritmo.",
              },
            ],
          },
          explanation:
            "Muitos sons têm frequências graves de que não precisam para soar bem. Um filtro passa-altos (high-pass) nessas pistas remove esses graves e deixa a zona baixa livre para o bombo e o baixo, que são quem a deve ocupar.",
          hints: ["Em vez de dar mais a quem precisa, tira a quem não precisa."],
        },
        {
          key: "music-production-l3-e3",
          type: "order_steps",
          status: "published",
          title: "O caminho de uma voz gravada",
          prompt: "Ordena o caminho do som quando gravas uma voz com um microfone e uma interface de áudio.",
          presentation: "plain",
          data: {
            steps: [
              { id: "voz", text: "Cantas para o microfone" },
              { id: "micro", text: "O microfone transforma o som num sinal elétrico" },
              { id: "pre", text: "O pré-amplificador da interface aumenta o nível do sinal" },
              { id: "conversor", text: "O conversor da interface passa o sinal de analógico a digital" },
              { id: "daw", text: "O DAW grava o sinal numa pista" },
            ],
          },
          explanation:
            "O som começa como vibração no ar, o microfone converte-o num sinal elétrico fraco, o pré-amplificador sobe esse nível e o conversor transforma-o em dados digitais. Só então o DAW o pode gravar numa pista.",
          hints: ["Segue o som desde a tua boca até ao computador."],
        },
        {
          key: "music-production-l3-e4",
          type: "fill_blank",
          status: "published",
          title: "Esquerda ou direita",
          prompt:
            "Para que uma guitarra pareça vir mais do lado esquerdo e um shaker mais do lado direito, ajustas o ___ de cada pista.",
          presentation: "plain",
          data: {
            caseSensitive: false,
            blanks: [{ accepted: ["pan", "panning", "panorâmico", "panoramico", "panorama", "balance", "balanço", "balanco"] }],
          },
          explanation:
            "O pan (de panorâmico) controla a posição do som entre a coluna esquerda e a direita. Espalhar instrumentos no estéreo, mantendo os graves e a voz principal ao centro, dá espaço e clareza à mistura.",
          hints: [
            "É um botão curto, normalmente redondo, junto ao fader de cada pista.",
            "Tem o mesmo nome do movimento de câmara que roda da esquerda para a direita.",
          ],
        },
      ],
    },
  ],
  examples: [
    {
      key: "music-production-ex-four-on-the-floor",
      title: "Padrão four-on-the-floor numa grelha de 16 passos",
      body:
        "Um compasso de 4/4 em grelha 1/16: cada coluna é uma semicolcheia e os números marcam os tempos. O bombo toca nos quatro tempos, a palma nos tempos 2 e 4 e o hi-hat fechado nos contratempos (o 'e' entre os tempos). É um ponto de partida clássico para house a 120–124 BPM.",
      code:
        "         1 . . . 2 . . . 3 . . . 4 . . .\nBombo    X . . . X . . . X . . . X . . .\nPalma    . . . . X . . . . . . . X . . .\nHi-hat   . . X . . . X . . . X . . . X .",
      language: "text",
      exerciseKey: "music-production-l1-e3",
      status: "published",
    },
  ],
};

export default hobby;
