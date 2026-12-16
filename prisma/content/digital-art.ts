import type { HobbySeed } from "@/lib/exercises/schema";

// Arte Digital — percurso inicial: camadas e fluxo de trabalho, luz e valor, cor e composição.
// Tudo se resolve dentro da app: não é preciso abrir nenhum programa de desenho.
const hobby: HobbySeed = {
  slug: "digital-art",
  name: "Arte Digital",
  emoji: "🎨",
  tint: "peach",
  tagline: "Desenho, ilustração e pintura digital.",
  description:
    "Aprende os fundamentos da ilustração digital com desafios curtos: como organizar camadas, como a luz dá volume às formas e como a cor e a composição guiam o olhar. Os conceitos servem para Krita, GIMP, Procreate ou qualquer outro programa.",
  position: 10,
  status: "published",
  lessons: [
    {
      key: "digital-art-l1",
      title: "Camadas e fluxo de trabalho",
      summary: "Porque é que se separa esboço, linha e cor, e por que ordem se costuma trabalhar.",
      intro:
        "Na pintura digital, as camadas funcionam como folhas transparentes empilhadas: podes apagar ou recolorir uma sem estragar as outras. O fluxo habitual vai do geral para o particular: primeiro o esboço solto, depois a linha limpa, as cores base e, só no fim, as sombras e os detalhes. Os pincéis digitais reagem à pressão da caneta, variando a espessura ou a opacidade do traço. E a imagem que vês no ecrã é feita de luz, por isso trabalha num modo de cor pensado para ecrãs.",
      estimatedMinutes: 6,
      status: "published",
      exercises: [
        {
          key: "digital-art-l1-e1",
          type: "multiple_choice",
          status: "published",
          title: "Porquê várias camadas?",
          prompt:
            "Desenhaste o esboço, a linha final e as cores todas na mesma camada. Agora queres mudar a cor do casaco da personagem. Qual é a principal vantagem que terias se tivesses usado camadas separadas?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["b"],
            options: [
              {
                id: "a",
                text: "O ficheiro ficaria mais pequeno.",
                feedback: "Na verdade, mais camadas costumam ocupar mais espaço. A vantagem está noutro lado.",
              },
              {
                id: "b",
                text: "Podias mudar a cor sem apagar nem estragar a linha e o esboço.",
                feedback: "Exato! Cada camada pode ser editada, escondida ou apagada sem tocar nas outras.",
              },
              {
                id: "c",
                text: "As cores ficariam automaticamente mais vivas.",
                feedback: "As camadas não alteram a cor por si só; servem para organizar e isolar partes do desenho.",
              },
              {
                id: "d",
                text: "O programa desenharia a linha por ti.",
                feedback: "Nenhuma camada desenha por ti: a linha continua a ser feita à mão.",
              },
            ],
          },
          explanation:
            "Separar esboço, linha e cor em camadas diferentes permite corrigir uma parte sem destruir as outras. Se a cor estiver na sua própria camada, podes recolori-la ou apagá-la e a linha fica intacta por cima.",
          hints: [
            "Pensa no que acontece à linha quando pintas por cima dela na mesma camada.",
            "As camadas são como folhas transparentes empilhadas.",
          ],
        },
        {
          key: "digital-art-l1-e2",
          type: "order_steps",
          status: "published",
          title: "Do esboço ao acabamento",
          prompt: "Ordena os passos de uma ilustração simples, do primeiro ao último.",
          presentation: "plain",
          data: {
            steps: [
              { id: "esboco", text: "Fazer um esboço solto com as formas principais" },
              { id: "linha", text: "Desenhar a linha limpa numa camada nova por cima do esboço" },
              { id: "base", text: "Pintar as cores base (planas) numa camada por baixo da linha" },
              { id: "sombras", text: "Acrescentar sombras e luzes sobre as cores base" },
              { id: "detalhes", text: "Rever e juntar os detalhes finais e brilhos" },
            ],
          },
          explanation:
            "O fluxo vai do geral para o particular: as formas grandes primeiro, os detalhes no fim. Assim não gastas tempo a afinar pormenores numa zona que ainda pode mudar de sítio.",
          hints: [
            "Começa pelo que é mais solto e rápido de mudar.",
            "As sombras precisam de uma cor por baixo para fazerem sentido.",
          ],
        },
        {
          key: "digital-art-l1-e3",
          type: "multiple_choice",
          status: "published",
          title: "O traço não varia",
          prompt:
            "Estás a usar um pincel de tinta que devia fazer traços finos com pouca força e grossos com mais força, mas todas as linhas saem com a mesma espessura. Qual é a causa mais provável?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["c"],
            options: [
              {
                id: "a",
                text: "A imagem tem demasiados píxeis.",
                feedback: "A resolução muda o tamanho relativo do pincel, mas não faz desaparecer a variação de espessura.",
              },
              {
                id: "b",
                text: "Estás a desenhar numa camada nova.",
                feedback: "A camada onde desenhas não interfere na resposta do pincel à pressão.",
              },
              {
                id: "c",
                text: "Estás a usar o rato, ou a sensibilidade à pressão está desligada no pincel.",
                feedback: "Isso mesmo! O rato não tem pressão, e sem a opção de pressão ligada o pincel ignora a força da caneta.",
              },
              {
                id: "d",
                text: "A cor escolhida é demasiado escura.",
                feedback: "A cor não afeta a espessura do traço.",
              },
            ],
          },
          explanation:
            "A variação de espessura depende da pressão da caneta. Um rato não envia pressão, e muitos pincéis têm a ligação entre pressão e tamanho configurável nas definições. Confirmar estes dois pontos resolve a maioria dos casos.",
          hints: ["Pergunta-te: o que é que o programa usa para saber quanta força estás a fazer?"],
        },
        {
          key: "digital-art-l1-e4",
          type: "fill_blank",
          status: "published",
          title: "Cor para ecrãs",
          prompt:
            "Uma ilustração pensada para ser vista num ecrã (redes sociais, sites) costuma usar o modo de cor ___, porque os ecrãs criam a cor com luz vermelha, verde e azul.",
          presentation: "plain",
          data: {
            caseSensitive: false,
            blanks: [{ accepted: ["RGB", "sRGB"] }],
          },
          explanation:
            "Os ecrãs misturam luz vermelha (R), verde (G) e azul (B), por isso o modo RGB é o adequado para imagens digitais. O modo CMYK (ciano, magenta, amarelo e preto) é usado para impressão com tinta.",
          hints: [
            "São três letras, uma para cada cor de luz.",
            "Junta as iniciais, em inglês, das três cores de luz referidas no enunciado.",
          ],
        },
      ],
    },
    {
      key: "digital-art-l2",
      title: "Luz, sombra e valor",
      summary: "Como a luz dá volume às formas e porque é que o contraste de claro e escuro é tão importante.",
      intro:
        "Uma forma parece tridimensional quando a luz e a sombra seguem uma lógica: o lado virado para a fonte de luz é mais claro e o lado oposto mais escuro. Numa esfera iluminada, vês o brilho, a zona iluminada, o meio-tom, a sombra própria, a luz refletida e a sombra projetada no chão. O valor é o quão claro ou escuro é um tom, independentemente da cor. Uma imagem com bons valores continua legível mesmo em tons de cinzento.",
      estimatedMinutes: 7,
      status: "published",
      exercises: [
        {
          key: "digital-art-l2-e1",
          type: "multiple_choice",
          status: "published",
          title: "Para onde vai a sombra?",
          prompt:
            "Uma maçã está pousada numa mesa e a única luz vem de cima e da esquerda. Para que lado fica a sombra projetada da maçã sobre a mesa?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["b"],
            options: [
              {
                id: "a",
                text: "Para a esquerda, do lado da luz.",
                feedback: "A sombra nunca fica do lado da fonte de luz: a luz ilumina esse lado.",
              },
              {
                id: "b",
                text: "Para a direita, do lado oposto à luz.",
                feedback: "Certo! A sombra estende-se no sentido contrário ao da luz.",
              },
              {
                id: "c",
                text: "Por cima da maçã.",
                feedback: "A sombra projetada cai sobre a superfície onde o objeto está pousado, não por cima dele.",
              },
              {
                id: "d",
                text: "Não há sombra quando a luz vem de cima.",
                feedback: "Com a luz em cima e à esquerda há sempre sombra; fica mais curta, mas existe.",
              },
            ],
          },
          explanation:
            "A sombra projetada aparece no lado oposto à fonte de luz, porque o objeto bloqueia a luz que seguiria nessa direção. Com a luz em cima e à esquerda, a sombra cai sobre a mesa à direita da maçã.",
          hints: ["Imagina uma linha reta que sai da luz, passa pela maçã e continua até à mesa."],
        },
        {
          key: "digital-art-l2-e2",
          type: "order_steps",
          status: "published",
          title: "As zonas de luz de uma esfera",
          prompt:
            "Uma esfera está iluminada por uma única luz. Ordena as zonas que vês, desde a mais próxima da fonte de luz até à que fica no chão, do lado oposto.",
          presentation: "plain",
          data: {
            steps: [
              { id: "brilho", text: "Brilho (o ponto mais claro)" },
              { id: "luz", text: "Zona iluminada" },
              { id: "meio-tom", text: "Meio-tom" },
              { id: "sombra-propria", text: "Sombra própria (a parte mais escura da esfera)" },
              { id: "luz-refletida", text: "Luz refletida (ressalto suave vindo do chão)" },
              { id: "sombra-projetada", text: "Sombra projetada no chão" },
            ],
          },
          explanation:
            "A luz vai perdendo força à medida que a superfície se afasta da fonte: brilho, zona iluminada, meio-tom e sombra própria. Junto à base, a luz que ressalta no chão clareia ligeiramente a esfera (luz refletida), e por fim vem a sombra projetada no chão.",
          hints: [
            "Começa pelo ponto que recebe a luz de frente.",
            "A luz refletida é mais clara do que a sombra própria, mas nunca tão clara como a zona iluminada.",
          ],
        },
        {
          key: "digital-art-l2-e3",
          type: "multiple_choice",
          status: "published",
          title: "Testar os valores",
          prompt:
            "Terminaste uma ilustração colorida, mas sentes que a personagem não se destaca do fundo. Qual é a forma mais rápida de verificar se o problema é de valores (claro e escuro)?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["a"],
            options: [
              {
                id: "a",
                text: "Ver a imagem em tons de cinzento, por exemplo com uma camada de ajuste que tira a saturação.",
                feedback: "Exato! Sem cor, só sobram os valores, e percebes logo se a personagem e o fundo têm tons demasiado parecidos.",
              },
              {
                id: "b",
                text: "Aumentar a saturação de todas as cores.",
                feedback: "Cores mais saturadas não resolvem valores parecidos; podem até tornar a imagem mais confusa.",
              },
              {
                id: "c",
                text: "Exportar a imagem num tamanho maior.",
                feedback: "O tamanho não muda a relação entre claros e escuros.",
              },
              {
                id: "d",
                text: "Trocar todas as cores por cores complementares.",
                feedback: "Mudar a cor sem olhar para os valores pode deixar o problema exatamente igual.",
              },
            ],
          },
          explanation:
            "O valor é a luminosidade de um tom, separada da cor. Quando vês a imagem a preto e branco, notas imediatamente se a personagem tem tons parecidos com os do fundo. Se tiver, aumenta o contraste de valor entre os dois.",
          hints: ["Tenta isolar só o claro e o escuro, esquecendo a cor por um momento."],
        },
        {
          key: "digital-art-l2-e4",
          type: "fill_blank",
          status: "published",
          title: "Cores opostas",
          prompt:
            "Cores que ficam em lados opostos do círculo cromático, como o azul e o laranja, chamam-se cores ___. Lado a lado, criam um contraste forte.",
          presentation: "plain",
          data: {
            caseSensitive: false,
            blanks: [{ accepted: ["complementares", "complementar"] }],
          },
          explanation:
            "Cores complementares estão em posições opostas no círculo cromático, como azul e laranja. Colocadas lado a lado, reforçam-se uma à outra e chamam a atenção, por isso são úteis para destacar o ponto principal de uma imagem.",
          hints: ["A palavra significa que uma 'completa' a outra."],
        },
      ],
    },
    {
      key: "digital-art-l3",
      title: "Cor e composição",
      summary: "Onde colocar o ponto de interesse, como usar cores quentes e frias e como guiar o olhar.",
      intro:
        "A composição decide para onde o olhar vai primeiro. A regra dos terços divide a imagem com duas linhas horizontais e duas verticais; os pontos onde se cruzam são bons sítios para o ponto de interesse. A cor também tem temperatura: tons alaranjados parecem quentes e tons azulados parecem frios, e alternar entre os dois dá vida à luz e às sombras. Contraste, detalhe e linhas que apontam para um sítio ajudam a guiar quem olha.",
      estimatedMinutes: 7,
      status: "published",
      exercises: [
        {
          key: "digital-art-l3-e1",
          type: "multiple_choice",
          status: "published",
          title: "A regra dos terços",
          prompt:
            "Vais ilustrar uma paisagem com uma pequena casa isolada. Segundo a regra dos terços, onde é que a casa ganha mais destaque de forma equilibrada?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["c"],
            options: [
              {
                id: "a",
                text: "Exatamente no centro da imagem.",
                feedback: "O centro funciona em composições simétricas, mas tende a ficar estático. A regra dos terços sugere outra posição.",
              },
              {
                id: "b",
                text: "Encostada a um canto, a tocar na margem.",
                feedback: "Demasiado perto da margem, a casa parece cortada e puxa o olhar para fora da imagem.",
              },
              {
                id: "c",
                text: "Num dos pontos onde se cruzam as linhas que dividem a imagem em terços.",
                feedback: "Isso mesmo! Esses cruzamentos criam uma composição equilibrada e com mais movimento do que o centro.",
              },
              {
                id: "d",
                text: "Tanto faz, a posição não muda a leitura da imagem.",
                feedback: "A posição muda muito a forma como lemos a imagem; é precisamente isso que a composição estuda.",
              },
            ],
          },
          explanation:
            "A regra dos terços divide a imagem numa grelha de 3 por 3. Colocar o ponto de interesse num dos quatro cruzamentos dá-lhe destaque sem deixar a composição parada como no centro.",
          hints: ["Imagina o jogo do galo desenhado por cima da imagem."],
        },
        {
          key: "digital-art-l3-e2",
          type: "multiple_choice",
          status: "published",
          title: "Luz quente, sombra…",
          prompt:
            "Estás a pintar uma cena ao pôr do sol, iluminada por uma luz quente e alaranjada. Que temperatura de cor costuma funcionar melhor nas sombras para dar contraste e vida à cena?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["b"],
            options: [
              {
                id: "a",
                text: "Sombras do mesmo laranja, apenas mais escuro.",
                feedback: "Funciona, mas a cena tende a ficar monótona. Há uma escolha que cria mais contraste.",
              },
              {
                id: "b",
                text: "Sombras mais frias, puxadas para o azul ou o violeta.",
                feedback: "Exato! Luz quente com sombras frias cria contraste de temperatura e torna a luz mais convincente.",
              },
              {
                id: "c",
                text: "Sombras pintadas a preto puro.",
                feedback: "O preto puro costuma 'apagar' a cor e deixar as sombras sem vida.",
              },
              {
                id: "d",
                text: "Sombras cinzentas, sem qualquer cor.",
                feedback: "Cinzento neutro ao lado de luz quente tende a parecer sujo. As sombras também têm cor.",
              },
            ],
          },
          explanation:
            "Quando a luz principal é quente, as sombras parecem mais naturais com um toque frio, em parte porque recebem a luz azulada do céu. Este contraste entre quente e frio é um dos truques mais usados para dar vida a uma ilustração.",
          hints: ["Pensa na cor da luz do céu, que é a que chega às zonas onde o sol direto não bate."],
        },
        {
          key: "digital-art-l3-e3",
          type: "multiple_choice",
          status: "published",
          title: "Guiar o olhar",
          prompt:
            "Queres que quem vê a tua ilustração olhe primeiro para a personagem principal. Escolhe todas as opções que ajudam a guiar o olhar até ela.",
          presentation: "plain",
          data: {
            multiple: true,
            correct: ["a", "b", "c"],
            options: [
              {
                id: "a",
                text: "Dar à personagem o maior contraste de claro e escuro da imagem.",
                feedback: "Sim: o olho é atraído pelas zonas de maior contraste.",
              },
              {
                id: "b",
                text: "Concentrar mais detalhe na personagem e simplificar o fundo.",
                feedback: "Sim: o detalhe atrai atenção, por isso reservá-lo para o foco ajuda.",
              },
              {
                id: "c",
                text: "Usar linhas do cenário (um caminho, uma vedação) que apontam para ela.",
                feedback: "Sim: linhas que convergem levam o olhar como uma seta.",
              },
              {
                id: "d",
                text: "Usar o mesmo nível de detalhe e de saturação em toda a imagem.",
                feedback: "Quando tudo tem a mesma importância, nada se destaca. Esta opção não ajuda.",
              },
            ],
          },
          explanation:
            "O olhar segue o contraste, o detalhe e as linhas. Quando estes três elementos se concentram na personagem, ela torna-se o ponto de interesse; se toda a imagem tiver o mesmo tratamento, o olhar não sabe para onde ir.",
          hints: ["Há mais do que uma resposta certa.", "Pergunta-te, para cada opção: isto faz a personagem destacar-se do resto?"],
        },
        {
          key: "digital-art-l3-e4",
          type: "fill_blank",
          status: "published",
          title: "Matiz, saturação e valor",
          prompt:
            "No seletor de cor HSV, o H é o matiz (a cor em si), o S é a ___ (o quão intensa ou acinzentada é a cor) e o V é o valor (o quão clara ou escura é).",
          presentation: "plain",
          data: {
            caseSensitive: false,
            blanks: [{ accepted: ["saturação", "saturacao"] }],
          },
          explanation:
            "HSV quer dizer Hue (matiz), Saturation (saturação) e Value (valor). Separar estes três controlos ajuda a ajustar a intensidade de uma cor sem mudar o seu tom nem a sua luminosidade.",
          hints: ["Quando uma imagem fica a preto e branco, foi esta propriedade que se retirou por completo às cores."],
        },
      ],
    },
  ],
  examples: [
    {
      key: "digital-art-ex-layers",
      title: "Uma pilha de camadas organizada",
      body:
        "Uma forma simples e comum de organizar as camadas de uma ilustração, de cima para baixo. As sombras usam uma máscara de recorte (clipping) sobre as cores base, para nunca pintarem fora dos contornos. O esboço fica escondido ou com pouca opacidade quando já não é preciso.",
      code:
        "Detalhes e brilhos\nLinha final\nSombras (máscara de recorte sobre as cores base)\nCores base\nEsboço (opacidade 20%, escondido no fim)\nFundo",
      language: "text",
      exerciseKey: "digital-art-l1-e2",
      status: "published",
    },
  ],
};

export default hobby;
