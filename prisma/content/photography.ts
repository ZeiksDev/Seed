import type { HobbySeed } from "@/lib/exercises/schema";

// Fotografia — percurso inicial: exposição, composição e luz, foco e edição.
// Tudo se resolve dentro da app, com cenários concretos: não é preciso pegar na câmara para responder.
const hobby: HobbySeed = {
  slug: "photography",
  name: "Fotografia",
  emoji: "📷",
  tint: "yellow",
  tagline: "Luz, composição e olhar.",
  description:
    "Aprende os fundamentos da fotografia com desafios curtos: como a abertura, a velocidade e o ISO controlam a luz, como compor uma imagem que guia o olhar e como afinar a foto na edição. Os conceitos servem para uma câmara ou para o modo manual do telemóvel.",
  position: 50,
  status: "published",
  lessons: [
    {
      key: "photography-l1",
      title: "O triângulo da exposição",
      summary: "Como a abertura, a velocidade do obturador e o ISO decidem a quantidade de luz e o aspeto da foto.",
      intro:
        "A exposição é a quantidade de luz que chega ao sensor, e podes controlá-la com três definições. A abertura (f/número) é o tamanho do buraco da objetiva: um número f pequeno, como f/1.8, é uma abertura grande que deixa entrar muita luz. A velocidade do obturador é o tempo durante o qual o sensor recebe luz: 1/1000 s congela o movimento, 1/15 s arrasta-o. O ISO é a sensibilidade do sensor: subir o ISO ajuda com pouca luz, mas acrescenta ruído (grão).",
      estimatedMinutes: 6,
      status: "published",
      exercises: [
        {
          key: "photography-l1-e1",
          type: "multiple_choice",
          status: "published",
          title: "Que abertura deixa entrar mais luz?",
          prompt:
            "Estás num café com pouca luz e queres deixar entrar o máximo de luz pela objetiva. Que abertura escolhes?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["a"],
            options: [
              {
                id: "a",
                text: "f/1.8",
                feedback: "Certo! O número f é uma fração: quanto mais pequeno, maior é a abertura.",
              },
              {
                id: "b",
                text: "f/8",
                feedback: "f/8 é uma abertura média, ótima para paisagens com luz, mas deixa entrar bastante menos luz do que f/1.8.",
              },
              {
                id: "c",
                text: "f/16",
                feedback: "f/16 é uma abertura muito pequena: deixa entrar pouca luz. O número maior engana!",
              },
              {
                id: "d",
                text: "A abertura não muda a luz, só a cor.",
                feedback: "A abertura é precisamente o tamanho do buraco por onde a luz passa.",
              },
            ],
          },
          explanation:
            "O número f é a distância focal a dividir pelo diâmetro da abertura, por isso f/1.8 corresponde a um buraco muito maior do que f/16. Números f pequenos deixam entrar mais luz e números grandes deixam entrar menos.",
          hints: [
            "O número f funciona como o denominador de uma fração.",
            "1/2 de uma pizza é mais do que 1/16.",
          ],
        },
        {
          key: "photography-l1-e2",
          type: "order_steps",
          status: "published",
          title: "Da mais aberta à mais fechada",
          prompt: "Ordena estas aberturas da que deixa entrar MAIS luz para a que deixa entrar MENOS luz.",
          presentation: "plain",
          data: {
            steps: [
              { id: "f2", text: "f/2" },
              { id: "f4", text: "f/4" },
              { id: "f8", text: "f/8" },
              { id: "f16", text: "f/16" },
            ],
          },
          explanation:
            "Quanto maior o número f, mais pequena é a abertura e menos luz entra. Cada passo desta lista (f/2 → f/4 → f/8 → f/16) corresponde a dois 'stops': a luz que entra fica reduzida a um quarto em cada passo.",
          hints: [
            "Lembra-te: número f pequeno, abertura grande.",
            "Começa pelo número mais pequeno.",
          ],
        },
        {
          key: "photography-l1-e3",
          type: "multiple_choice",
          status: "published",
          title: "Congelar um ciclista",
          prompt:
            "Queres fotografar um ciclista a passar depressa à tua frente, completamente nítido, sem rasto de movimento. Que velocidade de obturador escolhes?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["c"],
            options: [
              {
                id: "a",
                text: "1 s",
                feedback: "Com um segundo inteiro, o ciclista seria apenas um borrão a atravessar a imagem.",
              },
              {
                id: "b",
                text: "1/30 s",
                feedback: "1/30 s chega para coisas paradas, mas um ciclista rápido ficaria arrastado.",
              },
              {
                id: "c",
                text: "1/1000 s",
                feedback: "Exato! Um tempo tão curto congela até movimentos rápidos.",
              },
              {
                id: "d",
                text: "Qualquer uma, desde que o ISO esteja baixo.",
                feedback: "O ISO muda a sensibilidade, não o tempo de exposição. É a velocidade que decide se o movimento congela.",
              },
            ],
          },
          explanation:
            "A velocidade do obturador é o tempo durante o qual o sensor regista a cena. Se o assunto se mexer durante esse tempo, fica arrastado. Tempos muito curtos, como 1/1000 s, congelam a ação; tempos longos são úteis para efeitos criativos, como água sedosa.",
          hints: [
            "Pensa no tempo que o ciclista tem para se mexer enquanto a foto é tirada.",
            "Precisas do tempo mais curto possível.",
          ],
        },
        {
          key: "photography-l1-e4",
          type: "fill_blank",
          status: "published",
          title: "O terceiro vértice",
          prompt:
            "A abertura, a velocidade do obturador e o ___ formam o triângulo da exposição. Subir este último ajuda com pouca luz, mas acrescenta ___ à imagem, uma textura parecida com areia fina.",
          presentation: "plain",
          data: {
            caseSensitive: false,
            blanks: [{ accepted: ["ISO"] }, { accepted: ["ruído", "ruido", "grão", "grao", "granulado", "granulação", "granulacao"] }],
          },
          explanation:
            "O ISO amplifica o sinal do sensor: torna a foto mais clara sem mudar a abertura nem a velocidade, mas também amplifica o ruído. Por isso a regra prática é usar o ISO mais baixo que a luz te permite e só o subir quando não há outra forma.",
          hints: [
            "São três letras e aparecem em qualquer câmara.",
            "O efeito secundário é o mesmo 'chiado' que aparece nas fotos tiradas à noite com o telemóvel.",
          ],
        },
      ],
    },
    {
      key: "photography-l2",
      title: "Composição e luz",
      summary: "Regra dos terços, linhas que guiam o olhar, a hora dourada e como lidar com contraluz.",
      intro:
        "Compor é decidir o que entra na imagem e onde. A regra dos terços divide o enquadramento em três partes na horizontal e na vertical; pôr o horizonte ou o assunto principal sobre essas linhas costuma dar mais equilíbrio do que centrar tudo. Linhas como estradas, muros ou rios levam o olhar até ao assunto. A luz também conta: na hora dourada, logo depois do nascer e antes do pôr do sol, a luz é baixa, quente e suave. Em contraluz, o fundo é muito mais claro do que a pessoa, e a câmara tende a escurecer o rosto.",
      estimatedMinutes: 7,
      status: "published",
      exercises: [
        {
          key: "photography-l2-e1",
          type: "multiple_choice",
          status: "published",
          title: "Onde fica o horizonte?",
          prompt:
            "Numa paisagem, o céu está cheio de nuvens dramáticas e o chão é um campo liso sem nada de especial. Segundo a regra dos terços, onde colocas a linha do horizonte?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["b"],
            options: [
              {
                id: "a",
                text: "Na linha do terço superior, com dois terços de chão.",
                feedback: "Assim darias mais espaço ao campo, que é a parte menos interessante.",
              },
              {
                id: "b",
                text: "Na linha do terço inferior, com dois terços de céu.",
                feedback: "Certo! Dás mais espaço ao céu, que é a estrela da foto.",
              },
              {
                id: "c",
                text: "Exatamente a meio da imagem.",
                feedback: "Pode funcionar em reflexos simétricos, mas aqui divide a atenção igualmente entre o céu e um chão sem interesse.",
              },
              {
                id: "d",
                text: "Inclinado, para dar dinamismo.",
                feedback: "Um horizonte torto costuma parecer um erro, não uma escolha. Mantém-no direito.",
              },
            ],
          },
          explanation:
            "A regra dos terços ajuda a decidir o que tem mais protagonismo. Se o céu é o mais interessante, o horizonte vai para o terço inferior e o céu ocupa dois terços da imagem; se fosse o contrário, o horizonte iria para o terço superior.",
          hints: [
            "Dá mais espaço à parte mais interessante da cena.",
            "O horizonte nunca precisa de ficar ao centro.",
          ],
        },
        {
          key: "photography-l2-e2",
          type: "multiple_choice",
          status: "published",
          title: "Porquê a hora dourada?",
          prompt:
            "Muitos fotógrafos preferem fotografar ao fim da tarde, pouco antes do pôr do sol. Qual é a principal razão?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["a"],
            options: [
              {
                id: "a",
                text: "A luz é baixa, quente e suave, com sombras longas que dão volume.",
                feedback: "Exato! O sol baixo atravessa mais atmosfera e a luz fica mais suave e dourada.",
              },
              {
                id: "b",
                text: "Há mais luz do que ao meio-dia.",
                feedback: "Na verdade há menos luz. A vantagem está na qualidade da luz, não na quantidade.",
              },
              {
                id: "c",
                text: "O sensor da câmara funciona melhor quando está fresco.",
                feedback: "A temperatura do ar não é o motivo. O que muda é a luz do sol.",
              },
              {
                id: "d",
                text: "Não há sombras nenhumas.",
                feedback: "Há sombras, e até mais compridas. Só são mais suaves do que ao meio-dia.",
              },
            ],
          },
          explanation:
            "Ao meio-dia o sol está alto e cria sombras duras e curtas, por baixo dos olhos e do nariz. Na hora dourada, o sol baixo dá uma luz lateral, quente e suave, que modela os volumes e favorece rostos e paisagens.",
          hints: [
            "Compara a posição do sol ao meio-dia e ao fim da tarde.",
            "Pensa na cor e na dureza das sombras.",
          ],
        },
        {
          key: "photography-l2-e3",
          type: "multiple_choice",
          status: "published",
          title: "Rosto escuro em contraluz",
          prompt:
            "Estás a fotografar uma amiga de costas para uma janela muito luminosa. Na foto, a janela está bonita mas o rosto dela ficou quase preto. O que podes fazer?",
          presentation: "plain",
          data: {
            multiple: true,
            correct: ["a", "c"],
            options: [
              {
                id: "a",
                text: "Usar compensação de exposição positiva (por exemplo +1) ou medir a luz no rosto.",
                feedback: "Certo: assim a câmara expõe para o rosto, mesmo que a janela fique mais clara.",
              },
              {
                id: "b",
                text: "Fechar a abertura para f/16.",
                feedback: "Isso deixaria entrar ainda menos luz e o rosto ficaria mais escuro.",
              },
              {
                id: "c",
                text: "Mudar de posição (ou pedir-lhe que se vire) para a luz da janela lhe bater de frente ou de lado.",
                feedback: "Certo: mudar a posição em relação à luz resolve o problema na origem.",
              },
              {
                id: "d",
                text: "Usar uma velocidade mais rápida, como 1/2000 s.",
                feedback: "Uma velocidade mais rápida também reduz a luz: o rosto ficaria ainda mais escuro.",
              },
            ],
          },
          explanation:
            "Em contraluz, a câmara vê sobretudo a janela muito clara e escurece a imagem para a compensar, deixando o rosto na sombra. Podes dizer-lhe para expor para o rosto (compensação positiva ou medição pontual) ou mudar a posição da pessoa para a luz lhe iluminar a cara.",
          hints: [
            "Há mais do que uma resposta certa.",
            "Algumas opções tiram ainda mais luz à foto: evita-as.",
          ],
        },
        {
          key: "photography-l2-e4",
          type: "fill_blank",
          status: "published",
          title: "Linhas que guiam o olhar",
          prompt:
            "Uma estrada, um muro ou a margem de um rio que levam o olhar até ao assunto principal chamam-se linhas ___.",
          presentation: "plain",
          data: {
            caseSensitive: false,
            blanks: [{ accepted: ["condutoras", "guia", "de condução", "de conducao", "orientadoras", "direcionais"] }],
          },
          explanation:
            "O olhar tende a seguir as linhas de uma imagem. Quando uma linha começa perto da borda e termina no assunto, conduz quem olha até ele. Por isso as linhas condutoras são uma das ferramentas de composição mais eficazes.",
          hints: [
            "O nome descreve o que as linhas fazem ao olhar de quem vê a foto.",
            "O nome vem de um verbo que significa levar alguém até um sítio.",
          ],
        },
      ],
    },
    {
      key: "photography-l3",
      title: "Foco, histograma e edição",
      summary: "Como desfocar o fundo, ler o histograma e editar uma foto por uma ordem que funciona.",
      intro:
        "A profundidade de campo é a zona da foto que aparece nítida. Uma abertura grande (f/1.8), estar perto do assunto e ter o fundo longe dão um fundo desfocado, ótimo para retratos. O histograma mostra quantos píxeis há de cada tom, do preto (à esquerda) ao branco (à direita): um pico encostado à direita indica zonas brancas sem detalhe. Na edição, começa pelo geral (endireitar, exposição) e deixa os retoques locais para o fim. O equilíbrio de brancos corrige a cor da luz: lâmpadas incandescentes deixam tudo alaranjado.",
      estimatedMinutes: 7,
      status: "published",
      exercises: [
        {
          key: "photography-l3-e1",
          type: "multiple_choice",
          status: "published",
          title: "Fundo desfocado",
          prompt:
            "Queres um retrato com a pessoa nítida e o fundo bem desfocado. Que combinação te dá mais desfoque no fundo?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["b"],
            options: [
              {
                id: "a",
                text: "f/16, longe da pessoa, com a pessoa encostada à parede.",
                feedback: "Esta combinação dá precisamente o contrário: quase tudo nítido.",
              },
              {
                id: "b",
                text: "f/1.8, perto da pessoa, com o fundo bem afastado dela.",
                feedback: "Exato! Abertura grande, assunto perto e fundo longe somam desfoque.",
              },
              {
                id: "c",
                text: "f/8, com ISO alto.",
                feedback: "O ISO não muda a profundidade de campo e f/8 ainda deixa bastante coisa nítida.",
              },
              {
                id: "d",
                text: "Qualquer abertura, desde que a velocidade seja rápida.",
                feedback: "A velocidade controla o movimento, não a zona nítida.",
              },
            ],
          },
          explanation:
            "A profundidade de campo diminui com uma abertura maior (número f pequeno) e quando te aproximas do assunto. Afastar o fundo da pessoa faz com que ele fique ainda mais fora da zona nítida. Juntar estes três fatores dá o efeito de fundo desfocado típico dos retratos.",
          hints: [
            "Há três fatores em jogo: abertura, distância ao assunto e distância do assunto ao fundo.",
            "Pensa na abertura que deixa entrar mais luz.",
          ],
        },
        {
          key: "photography-l3-e2",
          type: "multiple_choice",
          status: "published",
          title: "Ler o histograma",
          prompt:
            "Fotografaste uma praia ao meio-dia. O histograma tem um pico alto completamente encostado à borda direita. O que significa?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["c"],
            options: [
              {
                id: "a",
                text: "A foto está escura demais.",
                feedback: "Uma foto escura acumula píxeis do lado esquerdo do histograma, não do direito.",
              },
              {
                id: "b",
                text: "A foto está desfocada.",
                feedback: "O histograma mostra tons de claro e escuro, não a nitidez.",
              },
              {
                id: "c",
                text: "Há zonas brancas 'queimadas', sem detalhe, como a areia ou o céu.",
                feedback: "Certo! Tons encostados à direita ficaram brancos puros e esse detalhe perdeu-se.",
              },
              {
                id: "d",
                text: "A exposição está perfeita.",
                feedback: "Um pico cortado na borda é sinal de que há informação perdida, não de equilíbrio.",
              },
            ],
          },
          explanation:
            "O histograma vai do preto puro (esquerda) ao branco puro (direita). Quando muitos píxeis estão encostados à borda direita, essas zonas ficaram totalmente brancas e não há detalhe para recuperar. Na foto seguinte, baixar um pouco a exposição costuma resolver.",
          hints: [
            "O lado esquerdo do histograma são as sombras; o direito, as zonas claras.",
            "Um pico encostado a uma borda significa que alguns tons foram cortados.",
          ],
        },
        {
          key: "photography-l3-e3",
          type: "order_steps",
          status: "published",
          title: "Um fluxo de edição que funciona",
          prompt: "Ordena os passos de uma edição básica, do primeiro ao último.",
          presentation: "plain",
          data: {
            steps: [
              { id: "escolher", text: "Escolher a melhor foto entre as que tiraste" },
              { id: "endireitar", text: "Endireitar o horizonte e recortar" },
              { id: "globais", text: "Fazer os ajustes globais: exposição, contraste e equilíbrio de brancos" },
              { id: "locais", text: "Fazer retoques locais, como clarear só o assunto" },
              { id: "exportar", text: "Exportar a versão final" },
            ],
          },
          explanation:
            "Edita do geral para o particular. Só vale a pena editar depois de escolheres a foto; o recorte muda o que entra na imagem e, por isso, vem a seguir; os ajustes globais afetam a foto inteira; os retoques locais afinam zonas específicas e só fazem sentido quando o resto está acertado. Exportar é sempre o último passo.",
          hints: [
            "Antes de mexer em qualquer definição, precisas de saber que foto vais editar.",
            "Os ajustes que afetam só uma zona vêm depois dos que afetam a foto inteira.",
          ],
        },
        {
          key: "photography-l3-e4",
          type: "multiple_choice",
          status: "published",
          title: "Tudo cor de laranja",
          prompt:
            "Fotografaste um jantar em casa, com lâmpadas de luz quente, e a toalha branca saiu cor de laranja. Como corriges isto na edição?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["d"],
            options: [
              {
                id: "a",
                text: "Subir a saturação.",
                feedback: "A saturação tornaria o laranja ainda mais forte.",
              },
              {
                id: "b",
                text: "Subir a exposição.",
                feedback: "A foto ficaria mais clara, mas continuaria alaranjada.",
              },
              {
                id: "c",
                text: "Mover a temperatura para o lado amarelo.",
                feedback: "Isso aqueceria ainda mais a imagem. Precisas do sentido oposto.",
              },
              {
                id: "d",
                text: "Mover a temperatura para o lado azul, ou usar o conta-gotas numa zona que devia ser branca.",
                feedback: "Exato! Compensar com azul neutraliza o laranja e a toalha volta a parecer branca.",
              },
            ],
          },
          explanation:
            "Cada fonte de luz tem uma cor: lâmpadas incandescentes são quentes (cerca de 2700 a 3000 K). O equilíbrio de brancos compensa essa cor; para tirar um tom alaranjado, move-se a temperatura para o lado azul, ou usa-se o conta-gotas numa zona que devia ser branca ou cinzenta.",
          hints: [
            "Laranja e azul são cores opostas.",
            "Procura o controlo de temperatura ou de equilíbrio de brancos.",
          ],
        },
      ],
    },
  ],
  examples: [
    {
      key: "photography-ex-exposure-triangle",
      title: "O triângulo da exposição numa tabela",
      body:
        "Uma referência rápida para escolher definições. Cada lado do triângulo controla a luz e tem um efeito secundário: a abertura mexe na zona nítida, a velocidade no movimento e o ISO no ruído. Quando mudas um, ajusta outro para manter a mesma exposição.",
      code:
        "Definição     Mais clara      Mais escura     Efeito secundário\nAbertura      f/1.8           f/16            fundo desfocado ↔ tudo nítido\nVelocidade    1/30 s          1/1000 s        movimento arrastado ↔ congelado\nISO           3200            100             mais ruído ↔ imagem limpa\n\nExemplo (retrato ao fim da tarde): f/2 · 1/250 s · ISO 200",
      language: "text",
      exerciseKey: "photography-l1-e1",
      status: "published",
    },
  ],
};

export default hobby;
