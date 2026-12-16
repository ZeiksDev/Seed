import type { HobbySeed } from "@/lib/exercises/schema";

// Edição de Vídeo — percurso inicial: conhecer o editor, corte e ritmo, som, cor e acabamento.
// Os conceitos servem para DaVinci Resolve, CapCut, Premiere ou qualquer outro editor, e tudo se resolve dentro da app.
const hobby: HobbySeed = {
  slug: "video-editing",
  name: "Edição de Vídeo",
  emoji: "🎬",
  tint: "pink",
  tagline: "Ritmo, cortes e histórias em vídeo.",
  description:
    "Aprende os fundamentos da edição de vídeo com desafios curtos: como funciona uma timeline, onde e porquê cortar, como equilibrar voz e música e como dar acabamento à cor e às legendas. Os conceitos servem para DaVinci Resolve, CapCut, Premiere ou qualquer outro editor.",
  position: 60,
  status: "published",
  lessons: [
    {
      key: "video-editing-l1",
      title: "Conhecer o editor",
      summary: "Formato, frame rate, os atalhos J, K, L, I e O e o fluxo de trabalho de uma edição.",
      intro:
        "Antes de cortar, decide o formato: 16:9 (horizontal) para YouTube e televisão, 9:16 (vertical) para Reels, TikTok e Shorts. O frame rate é o número de imagens por segundo: em Portugal é comum filmar a 25 fps, e filmar ao dobro (50 fps) permite câmara lenta suave a metade da velocidade. Na maioria dos editores, J, K e L controlam a reprodução (recuar, pausa, avançar) e I e O marcam o início e o fim do pedaço de clip que queres usar. Uma edição costuma ir do geral para o particular: primeiro a ordem dos planos, depois os cortes finos, o som e a cor.",
      estimatedMinutes: 6,
      status: "published",
      exercises: [
        {
          key: "video-editing-l1-e1",
          type: "multiple_choice",
          status: "published",
          title: "Formato para Reels",
          prompt:
            "Vais editar um vídeo curto para publicar nos Reels do Instagram e no TikTok, para ser visto no telemóvel na vertical. Que formato escolhes para o projeto?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["b"],
            options: [
              {
                id: "a",
                text: "16:9, 1920×1080",
                feedback: "É o formato horizontal do YouTube e da televisão. Na vertical ficaria com grandes barras pretas.",
              },
              {
                id: "b",
                text: "9:16, 1080×1920",
                feedback: "Certo! É o formato vertical que ocupa o ecrã inteiro do telemóvel.",
              },
              {
                id: "c",
                text: "4:3, 1440×1080",
                feedback: "O 4:3 é um formato antigo e quase quadrado; não aproveita o ecrã vertical.",
              },
              {
                id: "d",
                text: "21:9, cinemascope",
                feedback: "É um formato muito largo, pensado para cinema, não para ver na vertical.",
              },
            ],
          },
          explanation:
            "Reels, TikTok e Shorts são pensados para o telemóvel na vertical, por isso usam 9:16 (por exemplo 1080 píxeis de largura por 1920 de altura). Escolher o formato logo no início evita ter de reenquadrar todos os planos no fim.",
          hints: [
            "O primeiro número é a largura e o segundo a altura.",
            "Na vertical, a altura é maior do que a largura.",
          ],
        },
        {
          key: "video-editing-l1-e2",
          type: "fill_blank",
          status: "published",
          title: "Editar com o teclado",
          prompt:
            "Na timeline, a tecla J recua, a tecla K faz ___ e a tecla L avança. Para usar só um pedaço de um clip, marcas o ponto de entrada com I e o ponto de ___ com O.",
          presentation: "plain",
          data: {
            caseSensitive: false,
            blanks: [
              { accepted: ["pausa", "pausar", "parar", "stop"] },
              { accepted: ["saída", "saida"] },
            ],
          },
          explanation:
            "J, K e L ficam lado a lado no teclado para controlares a reprodução sem largar a mão: recuar, pausar, avançar (carregar duas vezes acelera). I e O vêm de In e Out e definem o pedaço do clip que entra na timeline. Juntos, poupam muito tempo em relação a arrastar com o rato.",
          hints: [
            "A tecla do meio fica entre recuar e avançar.",
            "I vem de In, a entrada. O O vem da palavra inglesa com o sentido oposto.",
          ],
        },
        {
          key: "video-editing-l1-e3",
          type: "multiple_choice",
          status: "published",
          title: "Câmara lenta suave",
          prompt:
            "O teu projeto está a 25 fps e queres mostrar um salto para a piscina a metade da velocidade, sem que o movimento fique aos soluços. A que frame rate devias ter filmado?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["c"],
            options: [
              {
                id: "a",
                text: "12 fps",
                feedback: "Com menos imagens por segundo, a câmara lenta ficaria ainda mais aos soluços.",
              },
              {
                id: "b",
                text: "25 fps",
                feedback: "A 25 fps, abrandar para metade obriga o editor a repetir ou inventar imagens, e nota-se.",
              },
              {
                id: "c",
                text: "50 fps",
                feedback: "Exato! 50 imagens reproduzidas a 25 por segundo dão exatamente metade da velocidade, sem falhas.",
              },
              {
                id: "d",
                text: "Tanto faz: o editor resolve sempre.",
                feedback: "O editor pode tentar criar imagens intermédias, mas o resultado raramente é tão limpo como filmar com mais fps.",
              },
            ],
          },
          explanation:
            "Para abrandar um plano sem perder fluidez, precisas de mais imagens do que as que o projeto mostra por segundo. Filmado a 50 fps e reproduzido a 25 fps, cada segundo real dura dois segundos no ecrã e todas as imagens são reais.",
          hints: [
            "Metade da velocidade significa que cada segundo filmado vai durar dois.",
            "Precisas do dobro das imagens do projeto.",
          ],
        },
        {
          key: "video-editing-l1-e4",
          type: "order_steps",
          status: "published",
          title: "Do material bruto ao vídeo final",
          prompt: "Ordena as fases de uma edição, da primeira à última.",
          presentation: "plain",
          data: {
            steps: [
              { id: "importar", text: "Importar e organizar os clips em pastas" },
              { id: "escolher", text: "Ver o material e marcar os melhores takes" },
              { id: "montar", text: "Montar os planos pela ordem da história na timeline" },
              { id: "afinar", text: "Afinar os pontos de corte e o ritmo" },
              { id: "acabamento", text: "Tratar o som e a cor" },
              { id: "exportar", text: "Exportar o vídeo final" },
            ],
          },
          explanation:
            "Uma boa edição vai do geral para o particular. Primeiro organizas e escolhes o material, depois montas a história, afinas o ritmo e só no fim tratas do som e da cor. Fazer a cor antes de decidires que planos ficam seria trabalho perdido.",
          hints: [
            "Não podes escolher takes antes de os teres no editor.",
            "O acabamento só compensa quando já sabes que planos ficam no vídeo.",
          ],
        },
      ],
    },
    {
      key: "video-editing-l2",
      title: "Corte e ritmo",
      summary: "Cortar na ação, J-cuts e L-cuts, evitar saltos e a regra dos 30 graus.",
      intro:
        "Um bom corte quase não se nota. Cortar a meio de um movimento (corte na ação) faz com que o olhar acompanhe a ação e não repare na mudança de plano. O som também ajuda: num J-cut ouves o plano seguinte antes de o veres; num L-cut o som do plano anterior continua por cima da imagem seguinte. Quando juntas dois planos muito parecidos do mesmo assunto, a imagem parece dar um salto (jump cut). Para o evitar, muda o tamanho do plano ou o ângulo da câmara em pelo menos 30 graus, ou intercala um plano de corte (B-roll).",
      estimatedMinutes: 7,
      status: "published",
      exercises: [
        {
          key: "video-editing-l2-e1",
          type: "multiple_choice",
          status: "published",
          title: "Onde cortar?",
          prompt:
            "Tens dois planos de uma pessoa a abrir uma porta: um plano geral e um grande plano da mão na maçaneta. Em que momento cortas de um para o outro para a transição ser natural?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["b"],
            options: [
              {
                id: "a",
                text: "Antes de a pessoa se mexer, com ela ainda parada.",
                feedback: "Assim o corte nota-se mais: não há movimento para o olhar seguir.",
              },
              {
                id: "b",
                text: "A meio do gesto, enquanto a mão roda a maçaneta.",
                feedback: "Exato! O movimento continua de um plano para o outro e o corte quase desaparece.",
              },
              {
                id: "c",
                text: "Depois de a porta estar aberta e a pessoa ter saído.",
                feedback: "O grande plano da mão já não faria sentido depois de a ação terminar.",
              },
              {
                id: "d",
                text: "Em qualquer momento, com uma transição de dissolver.",
                feedback: "Uma dissolução sugere passagem de tempo, o que aqui seria estranho num gesto contínuo.",
              },
            ],
          },
          explanation:
            "O corte na ação aproveita o movimento: o olhar está ocupado a seguir o gesto e aceita a mudança de plano sem dar por ela. Para funcionar, a ação tem de continuar exatamente do mesmo ponto no plano seguinte.",
          hints: [
            "O olhar segue o movimento.",
            "O gesto deve continuar de um plano para o outro.",
          ],
        },
        {
          key: "video-editing-l2-e2",
          type: "multiple_choice",
          status: "published",
          title: "Ouvir antes de ver",
          prompt:
            "Num vlog, ainda estás a ver a pessoa a falar na sala e já se ouve o barulho das ondas da cena seguinte, na praia. Só depois a imagem muda para a praia. Como se chama esta técnica?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["a"],
            options: [
              {
                id: "a",
                text: "J-cut",
                feedback: "Certo! O som do plano seguinte começa antes da imagem, como a forma de um J na timeline.",
              },
              {
                id: "b",
                text: "L-cut",
                feedback: "No L-cut é ao contrário: o som do plano anterior continua por cima da imagem nova.",
              },
              {
                id: "c",
                text: "Jump cut",
                feedback: "Um jump cut é um salto visual entre dois planos parecidos; não tem a ver com antecipar o som.",
              },
              {
                id: "d",
                text: "Fade a preto",
                feedback: "Um fade escurece a imagem até ao preto; aqui a imagem não escurece.",
              },
            ],
          },
          explanation:
            "No J-cut, o áudio do plano seguinte entra antes da imagem; na timeline, o som desce à frente do vídeo e desenha um J. Prepara o espectador para a mudança e torna a transição mais suave. O L-cut é o inverso: o som de um plano prolonga-se por cima do seguinte.",
          hints: [
            "Pensa na forma que o som e a imagem desenham na timeline.",
            "Aqui o som chega primeiro.",
          ],
        },
        {
          key: "video-editing-l2-e3",
          type: "multiple_choice",
          status: "published",
          title: "A cabeça que salta",
          prompt:
            "Cortaste uma pausa longa a meio de uma entrevista filmada com a câmara fixa. Agora, no ponto de corte, a cabeça da pessoa parece dar um pequeno salto. Como podes disfarçar o corte?",
          presentation: "plain",
          data: {
            multiple: true,
            correct: ["a", "b"],
            options: [
              {
                id: "a",
                text: "Pôr um plano de corte (B-roll) por cima do momento do corte, mantendo o som da entrevista.",
                feedback: "Certo: o espectador vê outra imagem enquanto ouve a voz e o salto deixa de se ver.",
              },
              {
                id: "b",
                text: "Fazer zoom digital num dos lados do corte, para mudar visivelmente o tamanho do plano.",
                feedback: "Certo: uma mudança clara de enquadramento parece um corte intencional e não um salto.",
              },
              {
                id: "c",
                text: "Aumentar o volume da voz nesse momento.",
                feedback: "O problema é visual. O volume não muda o salto da imagem.",
              },
              {
                id: "d",
                text: "Fazer um zoom de 2% para mudar o plano.",
                feedback: "Uma mudança tão pequena parece precisamente um salto. A diferença tem de ser clara.",
              },
            ],
          },
          explanation:
            "Um jump cut acontece quando dois planos muito parecidos se juntam e o assunto parece saltar. Para o evitar, ou escondes o corte com outra imagem (B-roll) ou mudas o enquadramento de forma clara, para o olhar o ler como um novo plano.",
          hints: [
            "Há mais do que uma resposta certa.",
            "O salto nota-se porque os dois planos são quase iguais.",
          ],
        },
        {
          key: "video-editing-l2-e4",
          type: "fill_blank",
          status: "published",
          title: "A regra dos graus",
          prompt:
            "A regra dos ___ graus diz que, entre dois planos seguidos do mesmo assunto, a câmara deve mudar de ângulo pelo menos essa quantidade, para o corte não parecer um salto.",
          presentation: "plain",
          data: {
            caseSensitive: false,
            blanks: [{ accepted: ["30", "trinta"] }],
          },
          explanation:
            "Com uma mudança de ângulo de pelo menos 30 graus (ou uma mudança clara de tamanho do plano), os dois planos são diferentes o suficiente para o corte parecer intencional. Não confundas com a regra dos 180 graus, que trata de manter as personagens do mesmo lado do ecrã.",
          hints: [
            "É um número mais pequeno do que 45.",
            "Há outra regra famosa, a dos 180 graus, mas esta é sobre outra coisa.",
          ],
        },
      ],
    },
    {
      key: "video-editing-l3",
      title: "Som, cor e acabamento",
      summary: "Níveis de voz, música por baixo da voz, a ordem do tratamento de cor e legendas legíveis.",
      intro:
        "O som é metade do vídeo: as pessoas perdoam uma imagem imperfeita, mas não uma voz distorcida. No áudio digital, 0 dB é o máximo; se a voz lá chegar, distorce. Por isso os picos da voz costumam ficar à volta de -6 dB, e a música desce quando alguém fala (ducking). Na cor, primeiro corriges (exposição e equilíbrio de brancos) e igualas os planos entre si, e só depois aplicas um look criativo. Nas legendas, texto claro com contorno ou fundo escuro e no máximo duas linhas por legenda tornam tudo fácil de ler.",
      estimatedMinutes: 7,
      status: "published",
      exercises: [
        {
          key: "video-editing-l3-e1",
          type: "multiple_choice",
          status: "published",
          title: "O medidor ficou vermelho",
          prompt:
            "Ao reproduzir a narração, o medidor de áudio chega aos 0 dB e acende a vermelho, e a voz soa estalada nas palavras mais fortes. O que fazes?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["c"],
            options: [
              {
                id: "a",
                text: "Subir o volume geral para a voz se ouvir melhor.",
                feedback: "Isso empurraria a voz ainda mais acima do limite e a distorção aumentaria.",
              },
              {
                id: "b",
                text: "Nada: o vermelho só indica que a voz está bem alta.",
                feedback: "O vermelho indica que o sinal passou do máximo e está a ser cortado, o que se ouve como distorção.",
              },
              {
                id: "c",
                text: "Baixar o ganho do clip para os picos ficarem à volta de -6 dB.",
                feedback: "Exato! Com margem abaixo de 0 dB, a voz deixa de ser cortada.",
              },
              {
                id: "d",
                text: "Pôr música alta por cima para disfarçar.",
                feedback: "A música não esconde a distorção e ainda tapa a voz.",
              },
            ],
          },
          explanation:
            "No áudio digital, 0 dB é o teto: tudo o que passa daí é cortado e soa estalado. Baixar o ganho para os picos ficarem à volta de -6 dB deixa margem de segurança. Se a gravação original já estiver cortada, baixar o volume depois não recupera o som estragado, por isso vale a pena vigiar os níveis ao gravar.",
          hints: [
            "O vermelho é um aviso, não um elogio.",
            "Precisas de dar margem entre os picos e o máximo.",
          ],
        },
        {
          key: "video-editing-l3-e2",
          type: "multiple_choice",
          status: "published",
          title: "Música por baixo da voz",
          prompt:
            "O teu vídeo tem narração e música de fundo. A música soa bem sozinha, mas quando a narradora fala é difícil perceber as palavras. Qual é a técnica habitual?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["b"],
            options: [
              {
                id: "a",
                text: "Tirar a música do vídeo todo.",
                feedback: "Resolve o problema, mas perdes o ambiente que a música dá ao vídeo.",
              },
              {
                id: "b",
                text: "Baixar a música enquanto há voz e voltar a subi-la nas pausas (ducking).",
                feedback: "Certo! A música continua presente, mas dá espaço à voz quando ela aparece.",
              },
              {
                id: "c",
                text: "Subir a música para ficar ao nível da voz.",
                feedback: "Assim as duas competem e a voz fica ainda mais difícil de perceber.",
              },
              {
                id: "d",
                text: "Acelerar a narração.",
                feedback: "Falar mais depressa torna a voz ainda mais difícil de perceber.",
              },
            ],
          },
          explanation:
            "No ducking, a música desce alguns decibéis enquanto alguém fala e volta ao nível normal nas pausas. Podes fazê-lo à mão com pontos de volume (keyframes) ou com uma função automática do editor. A voz fica clara e o vídeo mantém a energia da música.",
          hints: [
            "A música não tem de ter sempre o mesmo volume.",
            "Pensa em dar prioridade à voz só quando ela existe.",
          ],
        },
        {
          key: "video-editing-l3-e3",
          type: "order_steps",
          status: "published",
          title: "A ordem da cor",
          prompt: "Ordena os passos do tratamento de cor de uma cena com vários planos, do primeiro ao último.",
          presentation: "plain",
          data: {
            steps: [
              { id: "corrigir", text: "Corrigir a exposição e o equilíbrio de brancos de cada plano" },
              { id: "igualar", text: "Igualar os planos da mesma cena entre si" },
              { id: "look", text: "Aplicar o look criativo (color grading)" },
              { id: "verificar", text: "Exportar e rever o resultado noutro ecrã, como o telemóvel" },
            ],
          },
          explanation:
            "Primeiro corriges, depois crias. Um look aplicado sobre planos com exposições e cores diferentes fica diferente em cada plano; partindo de uma base neutra e igual, o look fica consistente na cena inteira. Rever noutro ecrã mostra como o vídeo vai ser visto pelas outras pessoas.",
          hints: [
            "O look criativo resulta melhor sobre uma base neutra.",
            "A revisão final faz-se com o vídeo já exportado.",
          ],
        },
        {
          key: "video-editing-l3-e4",
          type: "fill_blank",
          status: "published",
          title: "Legendas legíveis",
          prompt:
            "Para as legendas serem fáceis de ler, usa texto claro com contorno ou fundo escuro e no máximo ___ linhas de texto por legenda.",
          presentation: "plain",
          data: {
            caseSensitive: false,
            blanks: [{ accepted: ["2", "duas"] }],
          },
          explanation:
            "Com mais de duas linhas, a legenda tapa uma grande parte da imagem e não dá tempo para a ler antes de mudar. Por isso, nas normas habituais de legendagem, cada legenda tem no máximo duas linhas curtas, e uma frase longa divide-se por várias legendas seguidas.",
          hints: [
            "Pensa nas legendas de um filme na televisão.",
            "Uma legenda deve ler-se de relance, sem tapar grande parte da imagem.",
          ],
        },
      ],
    },
  ],
  examples: [
    {
      key: "video-editing-ex-j-l-cuts",
      title: "J-cut e L-cut vistos na timeline",
      body:
        "Uma representação simples das duas faixas (vídeo em cima, áudio em baixo) para perceber de onde vêm os nomes. No J-cut, o áudio do plano B começa antes da imagem do plano B. No L-cut, o áudio do plano A continua depois de a imagem já ter mudado para o plano B.",
      code:
        "J-cut (ouves B antes de o veres)\nVídeo  | A A A A A A | B B B B B B |\nÁudio  | A A A A | B B B B B B B B |\n\nL-cut (continuas a ouvir A já a ver B)\nVídeo  | A A A A A A | B B B B B B |\nÁudio  | A A A A A A A A | B B B B |",
      language: "text",
      exerciseKey: "video-editing-l2-e2",
      status: "published",
    },
  ],
};

export default hobby;
