import type { HobbySeed } from "@/lib/exercises/schema";

// Modelação 3D — percurso inicial: navegar e transformar, modelação de base, materiais, luz e render.
// Os atalhos são os do Blender 4.x (gratuito), mas tudo se resolve dentro da app: não é preciso abrir o Blender.
const hobby: HobbySeed = {
  slug: "3d-modelling",
  name: "Modelação 3D",
  emoji: "🧊",
  tint: "teal",
  tagline: "Formas, materiais e cenas em 3D.",
  description:
    "Aprende os fundamentos da modelação 3D com desafios curtos: como te orientas no espaço 3D, como se constroem objetos a partir de formas simples e como materiais, luz e câmara transformam um modelo numa imagem. Usamos os nomes e atalhos do Blender, que é gratuito, mas os conceitos servem para qualquer programa.",
  position: 40,
  status: "published",
  lessons: [
    {
      key: "3d-modelling-l1",
      title: "Orientar-te no espaço 3D",
      summary: "Os três eixos, os atalhos para mover, rodar e escalar e a diferença entre modo objeto e modo edição.",
      intro:
        "Uma cena 3D tem três eixos: no Blender, o X (vermelho) vai para os lados, o Y (verde) vai para a frente e para trás e o Z (azul) aponta para cima. Para transformar um objeto usas três atalhos: G para mover (grab), R para rodar e S para escalar. Depois de carregares num deles, podes premir X, Y ou Z para prender o movimento a esse eixo e escrever um número para teres um valor exato. A tecla Tab alterna entre o modo objeto, onde mexes no objeto inteiro, e o modo edição, onde mexes nos seus vértices, arestas e faces.",
      estimatedMinutes: 6,
      status: "published",
      exercises: [
        {
          key: "3d-modelling-l1-e1",
          type: "multiple_choice",
          status: "published",
          title: "Qual é o eixo para cima?",
          prompt:
            "Tens uma caixa pousada no chão da cena e queres levantá-la na vertical, sem a deslocar para os lados. No Blender, a que eixo deves prender o movimento?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["c"],
            options: [
              {
                id: "a",
                text: "Eixo X (vermelho)",
                feedback: "O X move a caixa para a esquerda ou para a direita, ao longo do chão.",
              },
              {
                id: "b",
                text: "Eixo Y (verde)",
                feedback: "O Y move a caixa para a frente ou para trás, também ao longo do chão.",
              },
              {
                id: "c",
                text: "Eixo Z (azul)",
                feedback: "Certo! No Blender, o Z é o eixo vertical: valores positivos sobem.",
              },
              {
                id: "d",
                text: "Não é preciso eixo: basta arrastar com o rato.",
                feedback: "Arrastar livremente move a caixa no plano do ecrã e quase sempre a desloca também para os lados.",
              },
            ],
          },
          explanation:
            "No Blender, o eixo Z (azul) é o vertical. Prender o movimento a um eixo garante que a caixa sobe a direito, sem escorregar para os lados, o que é muito difícil de conseguir só a arrastar com o rato.",
          hints: [
            "Os três eixos têm cores diferentes: vermelho, verde e azul.",
            "Dois dos eixos ficam deitados ao longo do chão da cena.",
          ],
        },
        {
          key: "3d-modelling-l1-e2",
          type: "fill_blank",
          status: "published",
          title: "Os três atalhos de base",
          prompt:
            "No Blender, a tecla G move o objeto selecionado, a tecla ___ roda-o e a tecla ___ muda o seu tamanho (escala).",
          presentation: "plain",
          data: {
            caseSensitive: false,
            blanks: [{ accepted: ["R"] }, { accepted: ["S"] }],
          },
          explanation:
            "G, R e S vêm das palavras inglesas Grab (agarrar), Rotate (rodar) e Scale (escalar). São os atalhos que vais usar mais vezes, por isso compensa decorá-los cedo: tornam o trabalho muito mais rápido do que procurar as ferramentas nos menus.",
          hints: [
            "Cada atalho é a primeira letra de uma palavra em inglês.",
            "G vem de Grab (agarrar). As outras duas seguem a mesma lógica, com o verbo inglês de cada ação.",
          ],
        },
        {
          key: "3d-modelling-l1-e3",
          type: "order_steps",
          status: "published",
          title: "Subir exatamente 2 metros",
          prompt:
            "Queres que um candeeiro suba exatamente 2 metros na vertical. Ordena as ações pela ordem mais habitual no Blender, da primeira à última.",
          presentation: "plain",
          data: {
            steps: [
              { id: "selecionar", text: "Clicar no candeeiro para o selecionar" },
              { id: "g", text: "Carregar em G para começar a mover" },
              { id: "z", text: "Carregar em Z para prender o movimento ao eixo vertical" },
              { id: "numero", text: "Escrever 2" },
              { id: "enter", text: "Carregar em Enter para confirmar" },
            ],
          },
          explanation:
            "Primeiro escolhes o objeto, depois a ação (G), depois a restrição de eixo (Z) e só então o valor exato. O Enter confirma a transformação; se carregares em Esc ou no botão direito do rato, ela é cancelada.",
          hints: [
            "O programa precisa de saber o quê antes de saber como.",
            "O valor numérico só faz sentido depois de escolheres a ação e o eixo.",
          ],
        },
        {
          key: "3d-modelling-l1-e4",
          type: "multiple_choice",
          status: "published",
          title: "Mexer só num canto",
          prompt:
            "Queres puxar só um dos cantos de um cubo para cima, para fazer uma rampa torta. Mas sempre que carregas em G, o cubo inteiro sobe. O que te falta fazer?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["b"],
            options: [
              {
                id: "a",
                text: "Aplicar a escala com Ctrl+A.",
                feedback: "Aplicar a escala é útil noutras situações, mas não te deixa mexer num canto isolado.",
              },
              {
                id: "b",
                text: "Entrar no modo edição com Tab e selecionar só esse vértice.",
                feedback: "Isso mesmo! No modo edição podes selecionar e mover vértices, arestas ou faces individuais.",
              },
              {
                id: "c",
                text: "Carregar em S em vez de G.",
                feedback: "O S escala o objeto inteiro no modo objeto; continuarias a mexer no cubo todo.",
              },
              {
                id: "d",
                text: "Apagar o cubo e criar um novo.",
                feedback: "Um cubo novo teria o mesmo comportamento. O problema está no modo em que estás.",
              },
            ],
          },
          explanation:
            "No modo objeto, qualquer transformação afeta o objeto inteiro. Para mexer na forma em si (vértices, arestas e faces) tens de entrar no modo edição com Tab, selecionar o que queres e só depois usar G, R ou S.",
          hints: [
            "Há dois modos principais de trabalho e uma tecla para alternar entre eles.",
            "Um canto de um cubo é um vértice.",
          ],
        },
      ],
    },
    {
      key: "3d-modelling-l2",
      title: "Modelar a partir de formas simples",
      summary: "Vértices, arestas e faces, extrusões, cortes e o modificador que suaviza as formas.",
      intro:
        "Qualquer modelo 3D é feito de vértices (pontos), arestas (linhas entre pontos) e faces (as superfícies entre arestas). Modelar é, quase sempre, partir de uma forma simples e transformá-la: a extrusão (E) puxa uma face para fora e cria geometria nova, e o corte em anel (Ctrl+R) acrescenta uma linha de arestas à volta do objeto. O modificador Subdivision Surface arredonda tudo de forma suave; quanto mais perto estiverem as arestas umas das outras, mais vincado fica o canto. Prefere faces de quatro lados (quads), que se subdividem de forma previsível. E lembra-te: se escalares no modo objeto, aplica a escala (Ctrl+A) antes de usares ferramentas como o bisel.",
      estimatedMinutes: 7,
      status: "published",
      exercises: [
        {
          key: "3d-modelling-l2-e1",
          type: "fill_blank",
          status: "published",
          title: "Anatomia de um cubo",
          prompt: "Conta as partes do cubo inicial: tem ___ vértices, ___ arestas e ___ faces.",
          presentation: "plain",
          data: {
            caseSensitive: false,
            blanks: [{ accepted: ["8", "oito"] }, { accepted: ["12", "doze"] }, { accepted: ["6", "seis"] }],
          },
          explanation:
            "Um cubo tem 8 vértices (os cantos), 12 arestas (4 em cima, 4 em baixo e 4 verticais) e 6 faces quadradas. Saber contar estas partes ajuda-te a perceber o que cada ferramenta acrescenta quando modelas.",
          hints: [
            "Pensa num dado: quantas faces tem?",
            "As arestas são as linhas: conta as de cima, as de baixo e as que as ligam.",
          ],
        },
        {
          key: "3d-modelling-l2-e2",
          type: "multiple_choice",
          status: "published",
          title: "Fazer crescer um braço",
          prompt:
            "Estás a modelar um robô simples a partir de um cubo. Selecionaste a face lateral do corpo e queres que dela saia um braço, com geometria nova. Que ferramenta usas?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["a"],
            options: [
              {
                id: "a",
                text: "Extrusão (E)",
                feedback: "Exato! A extrusão cria uma nova secção a partir da face selecionada e puxa-a para fora.",
              },
              {
                id: "b",
                text: "Escala (S)",
                feedback: "Escalar só aumenta ou diminui a face que já existe; não cria geometria nova.",
              },
              {
                id: "c",
                text: "Corte em anel (Ctrl+R)",
                feedback: "O corte em anel divide o objeto com uma linha de arestas, mas não puxa nada para fora.",
              },
              {
                id: "d",
                text: "Apagar a face (X)",
                feedback: "Apagar a face deixaria um buraco no corpo do robô.",
              },
            ],
          },
          explanation:
            "A extrusão é uma das ferramentas mais usadas na modelação: duplica a face selecionada, liga-a à original com faces novas e deixa-te puxá-la. Repetindo extrusões, constróis braços, pernas ou ramos a partir de uma forma simples.",
          hints: [
            "Precisas de uma ferramenta que acrescente faces, não de uma que mude as existentes.",
            "Em inglês, a ferramenta chama-se Extrude.",
          ],
        },
        {
          key: "3d-modelling-l2-e3",
          type: "multiple_choice",
          status: "published",
          title: "O cubo virou bolha",
          prompt:
            "Puseste o modificador Subdivision Surface num cubo para lhe arredondar os cantos, mas o cubo ficou quase uma esfera. Queres cantos arredondados mas ainda com ar de caixa. O que fazes?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["c"],
            options: [
              {
                id: "a",
                text: "Aumentar muito o número de níveis de subdivisão.",
                feedback: "Mais níveis tornam a superfície mais lisa, mas não a tornam mais quadrada.",
              },
              {
                id: "b",
                text: "Escalar o cubo para o dobro do tamanho.",
                feedback: "O tamanho não muda a proporção do arredondamento: continua a parecer uma bolha, só que maior.",
              },
              {
                id: "c",
                text: "Acrescentar cortes em anel (Ctrl+R) perto das arestas do cubo.",
                feedback: "Isso mesmo! Arestas de apoio perto dos cantos fazem a subdivisão arredondar só um pouco.",
              },
              {
                id: "d",
                text: "Trocar o cubo por uma esfera.",
                feedback: "Uma esfera é precisamente o oposto do que queres: precisas de mais controlo sobre os cantos.",
              },
            ],
          },
          explanation:
            "A subdivisão arredonda cada canto conforme a distância entre as arestas vizinhas. Com arestas de apoio perto dos cantos (feitas com cortes em anel ou com um bisel), o arredondamento fica concentrado numa faixa estreita e o objeto mantém a forma de caixa.",
          hints: [
            "O arredondamento depende de quão perto as arestas estão umas das outras.",
            "Precisas de acrescentar geometria junto aos cantos.",
          ],
        },
        {
          key: "3d-modelling-l2-e4",
          type: "multiple_choice",
          status: "published",
          title: "Bisel torto",
          prompt:
            "Esticaste um cubo para o dobro do comprimento com S e X no modo objeto. Agora, ao aplicar um bisel, os cantos ficam mais largos de um lado do que do outro. Qual é a solução mais adequada?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["b"],
            options: [
              {
                id: "a",
                text: "Fazer o bisel duas vezes.",
                feedback: "Repetir o bisel mantém o mesmo desequilíbrio, porque a causa continua lá.",
              },
              {
                id: "b",
                text: "Aplicar a escala com Ctrl+A › Scale e refazer o bisel.",
                feedback: "Certo! Assim a escala passa para a geometria e o objeto volta a ter escala 1 em todos os eixos.",
              },
              {
                id: "c",
                text: "Mudar a cor do material.",
                feedback: "O material só muda o aspeto da superfície, não a geometria do bisel.",
              },
              {
                id: "d",
                text: "Rodar o cubo 90 graus.",
                feedback: "Rodar o cubo não muda a escala desigual que está a distorcer o bisel.",
              },
            ],
          },
          explanation:
            "Quando escalas no modo objeto, o Blender guarda essa escala à parte e a geometria por dentro continua a ser a de um cubo normal. Ferramentas como o bisel trabalham com essa geometria e ficam distorcidas. Aplicar a escala (Ctrl+A › Scale) passa a deformação para os vértices e repõe a escala a 1.",
          hints: [
            "O problema começou quando esticaste o cubo no modo objeto.",
            "Há um atalho que torna permanente uma transformação feita no modo objeto.",
          ],
        },
      ],
    },
    {
      key: "3d-modelling-l3",
      title: "Materiais, luz e a primeira imagem",
      summary: "Como afinar um material, iluminar com três luzes e transformar a cena numa imagem final.",
      intro:
        "No Blender, a maior parte dos materiais começa no Principled BSDF: o Metallic diz se a superfície é metal (1) ou não (0) e o Roughness controla se os reflexos são nítidos como num espelho (perto de 0) ou difusos como num plástico baço (perto de 1). Uma forma clássica de iluminar é a iluminação de três pontos: uma luz principal, uma luz de enchimento mais fraca para suavizar sombras e uma luz de contorno por trás, que separa o objeto do fundo. A imagem final (render) é vista pela câmara da cena: o 0 do teclado numérico mostra essa vista e o F12 renderiza.",
      estimatedMinutes: 7,
      status: "published",
      exercises: [
        {
          key: "3d-modelling-l3-e1",
          type: "multiple_choice",
          status: "published",
          title: "Cromado de espelho",
          prompt:
            "Queres que a torneira da tua cena pareça cromada, com reflexos nítidos como um espelho. Que valores escolhes no Principled BSDF?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["d"],
            options: [
              {
                id: "a",
                text: "Metallic 0 e Roughness 1",
                feedback: "Isto dá um material não metálico e baço, como plástico mate ou gesso.",
              },
              {
                id: "b",
                text: "Metallic 0 e Roughness 0",
                feedback: "Ficaria brilhante, mas com aspeto de plástico envernizado, não de metal.",
              },
              {
                id: "c",
                text: "Metallic 1 e Roughness 1",
                feedback: "É metal, mas escovado e muito difuso, sem reflexos nítidos.",
              },
              {
                id: "d",
                text: "Metallic 1 e Roughness perto de 0",
                feedback: "Exato! Metal com rugosidade baixa dá reflexos nítidos, como o cromado.",
              },
            ],
          },
          explanation:
            "O cromado é um metal muito polido: por isso precisa de Metallic 1 e de uma rugosidade muito baixa. Subir o Roughness espalha os reflexos e o metal passa a parecer escovado ou fosco.",
          hints: [
            "Há dois valores para decidir: é metal ou não, e quão polido é.",
            "Um espelho tem a superfície muito lisa.",
          ],
        },
        {
          key: "3d-modelling-l3-e2",
          type: "fill_blank",
          status: "published",
          title: "Iluminação de três pontos",
          prompt:
            "Na iluminação de três pontos há a luz principal (key), a luz de ___ (fill), mais fraca, que suaviza as sombras, e a luz de ___ (rim), colocada atrás do objeto para o separar do fundo.",
          presentation: "plain",
          data: {
            caseSensitive: false,
            blanks: [{ accepted: ["enchimento", "preenchimento"] }, { accepted: ["contorno", "recorte"] }],
          },
          explanation:
            "A luz principal define a forma e a direção das sombras; a luz de enchimento, do lado oposto e mais fraca, impede que as sombras fiquem totalmente pretas; a luz de contorno, por trás, desenha uma linha clara à volta do objeto e destaca-o do fundo. É um esquema que vem da fotografia e do cinema.",
          hints: [
            "Pensa em como se traduzem 'fill' e 'rim' quando se fala de luz.",
            "A segunda luz ocupa as zonas que ficaram escuras; a terceira desenha uma linha clara à volta da silhueta.",
          ],
        },
        {
          key: "3d-modelling-l3-e3",
          type: "order_steps",
          status: "published",
          title: "Da cena à imagem guardada",
          prompt:
            "A tua cena já tem modelos, materiais e luzes. Ordena os passos para obteres uma imagem final guardada no computador.",
          presentation: "plain",
          data: {
            steps: [
              { id: "camara", text: "Adicionar uma câmara à cena, se ainda não houver" },
              { id: "vista", text: "Ver pela câmara (0 no teclado numérico) e ajustar o enquadramento" },
              { id: "render", text: "Carregar em F12 para renderizar a imagem" },
              { id: "guardar", text: "Guardar a imagem com Image › Save As" },
            ],
          },
          explanation:
            "O render é sempre feito do ponto de vista da câmara, por isso ela tem de existir e estar bem enquadrada antes de carregares em F12. A imagem renderizada não é guardada automaticamente: tens de a gravar na janela de render.",
          hints: [
            "O F12 mostra o que a câmara vê.",
            "Só podes guardar uma imagem que já existe.",
          ],
        },
        {
          key: "3d-modelling-l3-e4",
          type: "multiple_choice",
          status: "published",
          title: "Render com grão",
          prompt:
            "Renderizaste uma cena com o motor Cycles e a imagem está cheia de pontinhos (ruído), sobretudo nas sombras. Que opções ajudam a resolver isto?",
          presentation: "plain",
          data: {
            multiple: true,
            correct: ["a", "b"],
            options: [
              {
                id: "a",
                text: "Aumentar o número de amostras (samples) do render.",
                feedback: "Certo: com mais amostras, o Cycles calcula mais raios de luz por píxel e o ruído diminui.",
              },
              {
                id: "b",
                text: "Ativar a redução de ruído (Denoise).",
                feedback: "Certo: o denoiser limpa o grão restante, sobretudo útil quando não tens tempo para muitas amostras.",
              },
              {
                id: "c",
                text: "Mudar a cor do fundo do mundo para preto.",
                feedback: "Tirar luz à cena costuma até aumentar o ruído nas zonas escuras.",
              },
              {
                id: "d",
                text: "Afastar a câmara do objeto.",
                feedback: "O ruído continuaria lá, só que mais pequeno. A causa está nas definições do render.",
              },
            ],
          },
          explanation:
            "O Cycles simula raios de luz e cada píxel começa com uma estimativa imperfeita, que aparece como ruído. Mais amostras tornam a estimativa mais precisa (mas o render demora mais), e o denoiser remove o grão que sobra. Juntar os dois costuma ser o melhor equilíbrio.",
          hints: [
            "Há mais do que uma resposta certa.",
            "O ruído vem de o programa não ter calculado luz suficiente por píxel.",
          ],
        },
      ],
    },
  ],
  examples: [
    {
      key: "3d-modelling-ex-shortcuts",
      title: "Folha de atalhos essenciais do Blender",
      body:
        "Uma referência curta com os atalhos usados neste percurso. Quase todos seguem o mesmo padrão: ação (G, R ou S), depois eixo (X, Y ou Z), depois valor e Enter. Esc ou o botão direito do rato cancelam a transformação em curso.",
      code:
        "G            mover (grab)\nR            rodar\nS            escalar\nX / Y / Z    prender ao eixo (depois de G, R ou S)\nTab          alternar modo objeto / modo edição\nE            extrusão (modo edição)\nCtrl+R       corte em anel (modo edição)\nCtrl+A       aplicar transformações (ex.: Scale)\nNumpad 0     ver pela câmara\nF12          renderizar\n\nExemplo: G  Z  2  Enter  →  sobe o objeto 2 m",
      language: "text",
      exerciseKey: "3d-modelling-l1-e3",
      status: "published",
    },
  ],
};

export default hobby;
