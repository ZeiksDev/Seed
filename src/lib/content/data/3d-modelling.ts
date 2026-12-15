import type { InterestContent } from "../types";

// Modelação 3D — percurso de ~1 ano, exercícios práticos (Aprender → Experimentar → Criar → Partilhar → Refletir)
// e atividades rápidas. Ferramenta principal: Blender (gratuito e livre). Os atalhos indicados são os do Blender 4.x.
const content: InterestContent = {
  roadmap: {
    interestSlug: "3d-modelling",
    estimatedMonths: 12,
    stages: [
      {
        title: "Conhecer o Blender",
        description: "Navegar no espaço 3D, mover objetos e perder o medo da interface cheia de botões.",
      },
      {
        title: "Modelação de base: formas e topologia",
        description: "Construir objetos a partir de formas simples com extrusões, cortes e modificadores.",
      },
      {
        title: "Materiais, luz e as primeiras renderizações",
        description: "Dar cor, textura e ambiente às tuas peças e terminar as primeiras cenas completas.",
      },
      {
        title: "Formas orgânicas e escultura",
        description: "Sair das caixas: superfícies suaves, personagens simples e escultura digital.",
      },
      {
        title: "UVs, texturas e detalhe",
        description: "Desdobrar modelos, pintar texturas e acrescentar o detalhe que conta uma história.",
      },
      {
        title: "Desenvolver um estilo próprio",
        description: "Explorar estilos — low poly, estilizado, realista — e descobrir o que é teu.",
      },
      {
        title: "Um projeto ambicioso e o teu portefólio",
        description: "Planear e terminar uma cena de que te orgulhes e mostrá-la da melhor forma.",
      },
    ],
  },
  exercises: [
    // ── Etapa 0 · Conhecer o Blender ─────────────────────────────────────────
    {
      key: "3d-modelling.s0.viewport-navigation",
      interestSlug: "3d-modelling",
      stageIndex: 0,
      title: "Passear pela cena: navegar no viewport",
      objective: "Conseguir olhar para qualquer objeto de qualquer ângulo sem te perderes no espaço 3D.",
      learn:
        "No Blender, a vista 3D (viewport) é a tua janela para a cena. Com o botão do meio do rato rodas à volta, com Shift + botão do meio deslocas a vista e com a roda aproximas ou afastas. O teclado numérico dá-te vistas exatas: 1 frente, 3 lado, 7 topo, e a tecla . (ponto) enquadra o objeto selecionado. Se usas um portátil sem botão do meio, ativa 'Emulate 3 Button Mouse' em Preferences › Input.",
      steps: [
        "Abre um ficheiro novo (General) e roda à volta do cubo com o botão do meio do rato",
        "Usa as vistas de frente, lado e topo (1, 3 e 7 no teclado numérico, ou a tecla ` para o menu de vistas)",
        "Adiciona 3 objetos com Shift+A, espalha-os pela cena e enquadra cada um com a tecla . (ponto)",
        "Alterna entre vista em perspetiva e ortográfica (5 no teclado numérico) e repara no que muda",
      ],
      createPrompt: "Monta uma 'mesa' só com cubos e cilindros e tira 3 capturas de ecrã: frente, lado e uma vista em perspetiva à tua escolha.",
      reflectPrompt: "Em que momento te sentiste perdido no espaço 3D? O que fizeste para te reencontrares?",
      hints: [
        "Se a vista roda à volta de um ponto estranho, o Blender está a orbitar em torno do centro da vista, não do teu objeto.",
        "Seleciona o objeto e carrega em . (ponto) no teclado numérico — ou View › Frame Selected — para o trazer para o centro.",
        "Experimenta ativar 'Orbit Around Selection' em Preferences › Navigation e compara a sensação durante 2 minutos.",
      ],
      durationMin: 15,
    },
    {
      key: "3d-modelling.s0.grab-rotate-scale",
      interestSlug: "3d-modelling",
      stageIndex: 0,
      title: "G, R, S: mover, rodar e escalar",
      objective: "Transformar objetos com precisão usando atalhos e restrições de eixo.",
      learn:
        "Quase tudo no Blender começa com três teclas: G (mover), R (rodar) e S (escalar). Depois de carregares numa delas, podes escrever X, Y ou Z para restringir a um eixo e até um número para um valor exato — por exemplo, R Z 45 roda 45° no eixo vertical. Clicar com o botão direito ou Esc cancela a transformação, por isso podes experimentar sem medo.",
      steps: [
        "Seleciona o cubo e carrega em G, depois em Z, e move-o só para cima",
        "Roda-o 45° no eixo vertical escrevendo R, Z, 45 e Enter",
        "Escala-o para metade com S, 0.5 e Enter, e depois só no eixo X com S, X",
        "Duplica-o com Shift+D e afasta a cópia ao longo de um eixo",
      ],
      createPrompt: "Constrói uma pequena torre ou escadaria só com cubos transformados por G, R e S, usando valores exatos pelo menos 3 vezes.",
      reflectPrompt: "Que atalho já te sai sem pensar? Qual ainda te obriga a parar?",
      hints: [
        "Se o objeto foge para longe ao mover, o rato está a arrastar no plano da vista e não num eixo.",
        "Depois de G, carrega em X, Y ou Z: aparece uma linha colorida que mostra o eixo a que estás preso.",
        "Repete a mesma rotação com o rato e com um valor escrito. Qual das duas te deu o resultado que querias?",
      ],
      durationMin: 15,
    },
    {
      key: "3d-modelling.s0.edit-mode-basics",
      interestSlug: "3d-modelling",
      stageIndex: 0,
      title: "Por dentro da malha: modo de edição",
      objective: "Perceber a diferença entre mexer no objeto e mexer nos vértices, arestas e faces.",
      learn:
        "Um modelo 3D é uma malha feita de vértices (pontos), arestas (linhas) e faces (superfícies). No modo de objeto mexes na peça inteira; com Tab entras no modo de edição e podes mexer em cada parte. Nas teclas 1, 2 e 3 (fila de cima) escolhes selecionar vértices, arestas ou faces. A ferramenta mais importante aqui é extrudir (E): puxa uma face para fora e cria geometria nova.",
      steps: [
        "Com o cubo selecionado, carrega em Tab para entrar no modo de edição",
        "Alterna entre vértices, arestas e faces com 1, 2 e 3 e move uma de cada com G",
        "Seleciona a face de cima e extrude-a com E para criar uma 'chaminé'",
        "Volta ao modo de objeto com Tab e move a peça inteira",
      ],
      createPrompt: "Transforma o cubo inicial numa casinha simples (paredes, telhado e chaminé) só com extrusões e movimentos no modo de edição.",
      reflectPrompt: "Quando é que fez mais sentido trabalhar com vértices, com arestas ou com faces?",
      hints: [
        "Se a extrusão parece não ter feito nada, pode ter sido cancelada: o Blender criou geometria nova no mesmo sítio.",
        "Depois de E, mexe o rato antes de clicar. Se ficou geometria duplicada, Ctrl+Z desfaz e evita faces escondidas umas dentro das outras.",
        "Experimenta selecionar 2 faces lado a lado e extrudi-las juntas. E se usares Alt+E e 'Extrude Faces Along Normals'?",
      ],
      durationMin: 20,
    },

    // ── Etapa 1 · Modelação de base ──────────────────────────────────────────
    {
      key: "3d-modelling.s1.mug-from-cylinder",
      interestSlug: "3d-modelling",
      stageIndex: 1,
      title: "Uma caneca a partir de um cilindro",
      objective: "Usar inset, extrusão e loop cuts para modelar um objeto do dia a dia.",
      learn:
        "Muitos objetos nascem de uma forma primitiva. Com inset (I) crias uma face mais pequena dentro de outra, ideal para a borda de uma caneca. Com loop cut (Ctrl+R) acrescentas anéis de arestas que te deixam dar forma ao corpo ou preparar a zona da asa. Trabalhar com poucas faces no início torna tudo mais fácil de controlar.",
      steps: [
        "Adiciona um cilindro com 16 a 24 vértices e apaga a face de cima",
        "Seleciona a borda de cima, extrude para dentro com E e S e depois para baixo para criar a espessura da parede",
        "Acrescenta 2 loop cuts no corpo com Ctrl+R e seleciona duas faces laterais para a asa",
        "Extrude essas faces em pequenos passos para desenhar a asa em arco até voltar ao corpo",
      ],
      createPrompt: "Modela a caneca que mais usas em casa, com atenção à espessura da parede e à forma da asa.",
      reflectPrompt: "Que parte da caneca te deu mais luta? Se começasses de novo, por onde pegavas?",
      hints: [
        "Se a asa fica deformada, as faces de onde partiu e onde chega podem não estar alinhadas ou ter tamanhos muito diferentes.",
        "Faz a asa com 4 a 6 extrusões curtas, rodando um pouco em cada uma (E, depois R), em vez de uma extrusão longa.",
        "Faz a asa numa vista lateral ortográfica (3 no teclado numérico) e compara com uma foto da tua caneca de lado.",
      ],
      durationMin: 35,
    },
    {
      key: "3d-modelling.s1.subdivision-holding-edges",
      interestSlug: "3d-modelling",
      stageIndex: 1,
      title: "Suave mas firme: subdivisão e arestas de apoio",
      objective: "Controlar quão arredondado fica um modelo com o modificador Subdivision Surface.",
      learn:
        "O modificador Subdivision Surface (Ctrl+1 ou Ctrl+2) divide a malha e arredonda-a, como se a amaciasse. Sozinho, transforma um cubo numa espécie de bola. Para manter cantos mais definidos, acrescentas arestas de apoio (holding edges) perto das bordas: quanto mais próximas, mais firme fica o canto. Malhas feitas de quadriláteros (faces de 4 lados) subdividem-se de forma muito mais previsível.",
      steps: [
        "Adiciona um cubo, aplica Subdivision Surface com Ctrl+2 e repara como fica redondo",
        "Acrescenta um loop cut (Ctrl+R) perto de uma das arestas e desliza-o para junto do canto",
        "Repete nos outros eixos e observa o canto a ficar mais firme",
        "Clica com o botão direito no objeto e escolhe 'Shade Smooth' para uma superfície lisa",
      ],
      createPrompt: "Modela um comando de consola ou um rato de computador com subdivisão, usando arestas de apoio para definir as zonas mais firmes.",
      reflectPrompt: "Como decidiste onde pôr arestas de apoio? Houve algum sítio onde puseste a mais?",
      hints: [
        "Se aparecem ondulações ou pontas estranhas, procura faces de 3 ou de 5+ lados (n-gons) na zona problemática.",
        "Em vez de mais loop cuts, experimenta Bevel (Ctrl+B) numa aresta com 2 segmentos — faz o mesmo papel de forma rápida.",
        "Duplica o objeto e afasta as arestas de apoio na cópia. Compara as duas lado a lado com a subdivisão ligada.",
      ],
      durationMin: 30,
    },
    {
      key: "3d-modelling.s1.mirror-array-chair",
      interestSlug: "3d-modelling",
      stageIndex: 1,
      title: "Trabalhar menos: Mirror e Array",
      objective: "Usar modificadores para não repetires trabalho em peças simétricas ou repetidas.",
      learn:
        "Os modificadores aplicam operações a um objeto sem estragar a malha original. O Mirror espelha a metade que modelas — tudo o que fazes de um lado aparece do outro. O Array repete o objeto em linha, ótimo para degraus, ripas ou correntes. Antes de usares modificadores, aplica a escala com Ctrl+A › Scale para que se comportem como esperas.",
      steps: [
        "Modela metade de uma cadeira simples (uma perna, metade do assento e das costas)",
        "Adiciona um modificador Mirror e ativa 'Clipping' para as duas metades ficarem coladas ao centro",
        "Cria uma ripa separada para as costas e usa Array para a repetir 5 vezes",
        "Ajusta 'Relative Offset' no Array até o espaço entre as ripas parecer natural",
      ],
      createPrompt: "Modela um banco de jardim ou uma estante usando pelo menos um Mirror e um Array.",
      reflectPrompt: "Quanto tempo achas que os modificadores te pouparam? Em que outro objeto os usarias?",
      hints: [
        "Se a metade espelhada aparece longe ou sobreposta, o espelho usa a origem do objeto (o pontinho laranja) como centro.",
        "Põe a origem no centro do mundo (Shift+S › Cursor to World Origin, depois Object › Set Origin › Origin to 3D Cursor).",
        "Muda a ordem dos modificadores na lista (Mirror antes ou depois do Array) e observa como o resultado muda.",
      ],
      durationMin: 30,
    },
    {
      key: "3d-modelling.s1.reference-blockout",
      interestSlug: "3d-modelling",
      stageIndex: 1,
      title: "Blockout com imagem de referência",
      objective: "Modelar com proporções certas a partir de uma referência, começando por formas grosseiras.",
      learn:
        "Um blockout é a versão em blocos de um modelo: só as formas grandes, sem detalhe. Serve para acertar proporções antes de investires tempo. No Blender podes arrastar uma imagem para a vista ortográfica e ela fica como referência. Trabalhar em unidades reais (metros) ajuda a que tudo encaixe quando juntares objetos numa cena.",
      steps: [
        "Escolhe um objeto simples (torradeira, candeeiro, rádio) e procura uma foto de frente e outra de lado",
        "Na vista de frente (1), arrasta a foto para o viewport e baixa a opacidade",
        "Constrói as formas grandes só com cubos e cilindros, sem detalhes",
        "Confirma as proporções na vista lateral (3) com a segunda foto",
      ],
      createPrompt: "Faz o blockout completo de um eletrodoméstico, com medidas aproximadas em metros, em menos de 30 minutos.",
      reflectPrompt: "Que proporção estava errada quando comparaste com a vista lateral?",
      hints: [
        "Se a referência não aparece, verifica se estás numa vista ortográfica: as imagens de referência alinham-se com essas vistas.",
        "Ativa a medição (ferramenta Measure, na barra da esquerda) e compara uma medida conhecida, como a altura total.",
        "Esconde a referência (H) durante 5 minutos e olha só para o blockout. Parece-se com o objeto real?",
      ],
      durationMin: 30,
    },

    // ── Etapa 2 · Materiais, luz e render ────────────────────────────────────
    {
      key: "3d-modelling.s2.principled-materials",
      interestSlug: "3d-modelling",
      stageIndex: 2,
      title: "Plástico, metal e cerâmica",
      objective: "Criar materiais credíveis mexendo só em cor, rugosidade e metalicidade.",
      learn:
        "O Principled BSDF é o material base do Blender e consegue imitar quase tudo. Os três valores mais importantes são Base Color (a cor), Roughness (rugosidade: 0 é um espelho, 1 é totalmente baço) e Metallic (0 para materiais não metálicos, 1 para metais). Na vida real, quase nada é perfeitamente liso: valores de rugosidade entre 0.2 e 0.6 parecem muito mais naturais.",
      steps: [
        "Adiciona 3 esferas com Shade Smooth e muda para o modo de vista Material Preview (Z › Material Preview)",
        "Na primeira, cria um plástico: cor viva, Metallic 0, Roughness 0.4",
        "Na segunda, um metal: cor cinzenta ou dourada, Metallic 1, Roughness 0.25",
        "Na terceira, uma cerâmica brilhante: cor clara, Metallic 0, Roughness 0.1",
      ],
      createPrompt: "Dá materiais à caneca ou ao objeto que modelaste antes, com pelo menos 2 materiais diferentes no mesmo modelo.",
      reflectPrompt: "Que material foi mais difícil de tornar credível? O que achas que faltava?",
      hints: [
        "Se o metal parece cinzento e sem vida, falta-lhe algo para refletir: metais vivem do ambiente à volta.",
        "Na aba World, liga um HDRI ou usa o Material Preview, que já traz um. Repara como o metal muda.",
        "Faz 5 versões do mesmo metal só a mudar a Roughness (0, 0.2, 0.4, 0.6, 0.8) e escolhe a mais credível.",
      ],
      durationMin: 25,
    },
    {
      key: "3d-modelling.s2.three-point-lighting",
      interestSlug: "3d-modelling",
      stageIndex: 2,
      title: "Luz de três pontos",
      objective: "Iluminar um objeto com luz principal, de preenchimento e de recorte.",
      learn:
        "A iluminação de três pontos vem da fotografia e do cinema. A luz principal (key) dá a forma e as sombras; a de preenchimento (fill), mais fraca, suaviza as sombras do lado oposto; e a de recorte (rim), por trás, separa o objeto do fundo com um contorno de luz. Luzes de área maiores dão sombras mais suaves; luzes pequenas dão sombras mais duras.",
      steps: [
        "Coloca o teu objeto sobre um plano e põe a câmara a olhar para ele (Ctrl+Alt+0 no teclado numérico alinha a câmara à vista)",
        "Adiciona uma Area Light a 45° de um dos lados como luz principal",
        "Adiciona uma segunda luz do lado oposto com cerca de um terço da potência",
        "Põe uma terceira luz por trás e por cima, até aparecer um contorno brilhante",
      ],
      createPrompt: "Renderiza (F12) o mesmo objeto com 2 iluminações diferentes: uma calma e suave, outra dramática.",
      reflectPrompt: "Que luz teve mais impacto no ambiente da imagem? O que mudarias se fosse para uma fotografia de produto?",
      hints: [
        "Se a imagem está queimada ou muito escura, o problema costuma estar na potência das luzes, não na quantidade.",
        "Liga uma luz de cada vez (esconde as outras) e ajusta a potência de cada uma em separado.",
        "Aumenta o tamanho (Size) da luz principal de 0.5 m para 3 m e observa o que acontece às sombras.",
      ],
      durationMin: 30,
    },
    {
      key: "3d-modelling.s2.first-still-life",
      interestSlug: "3d-modelling",
      stageIndex: 2,
      title: "A tua primeira natureza-morta",
      objective: "Terminar uma pequena cena do início ao fim: modelos, materiais, luz, câmara e render.",
      learn:
        "Uma cena simples bem terminada ensina mais do que dez modelos a meio. Pensa como um fotógrafo: escolhe um ângulo, enquadra com intenção e usa a luz para guiar o olhar. Em Eevee o render é quase instantâneo e ótimo para experimentar; em Cycles é mais lento, mas a luz comporta-se de forma mais realista.",
      steps: [
        "Junta 3 a 5 objetos simples numa mesa (fruta, caneca, livro, vaso)",
        "Dá-lhes materiais e ilumina a cena com 1 a 3 luzes",
        "Escolhe a distância focal da câmara (50 mm é natural; 85 mm achata e aproxima)",
        "Renderiza em Eevee e depois em Cycles e compara",
      ],
      createPrompt: "Cria uma natureza-morta com um tema (pequeno-almoço, secretária, mesa de cabeceira) e renderiza a 1920×1080.",
      reflectPrompt: "Se tivesses mais uma hora, onde a investirias: modelos, materiais ou luz? Porquê?",
      hints: [
        "Se a cena parece 'de computador', muitas vezes é porque tudo está perfeitamente alinhado e limpo.",
        "Roda ligeiramente alguns objetos, encosta-os uns aos outros e põe um pequeno bevel nas arestas mais vivas.",
        "Faz um render só com a luz principal e outro com todas. Qual conta melhor a história da cena?",
      ],
      durationMin: 50,
    },

    // ── Etapa 3 · Formas orgânicas e escultura ───────────────────────────────
    {
      key: "3d-modelling.s3.sculpt-pebble-creature",
      interestSlug: "3d-modelling",
      stageIndex: 3,
      title: "Esculpir uma criatura de seixo",
      objective: "Experimentar os pincéis de escultura básicos sem pensar em topologia.",
      learn:
        "No modo Sculpt trabalhas a malha como se fosse barro. Os pincéis essenciais são Draw (acrescenta volume), Clay Strips (constrói camadas), Grab (puxa áreas grandes) e Smooth (Shift, alisa). Para teres resolução suficiente, usa o Remesh por voxels (R para escolher o tamanho, Ctrl+R para aplicar) — quanto mais pequeno o voxel, mais detalhe.",
      steps: [
        "Começa com uma esfera, entra no modo Sculpt e aplica um Remesh com voxel de 0.03",
        "Com Grab, puxa a forma geral de uma pequena criatura arredondada",
        "Com Clay Strips, constrói sobrancelhas, bochechas ou orelhas; alisa com Shift",
        "Ativa a simetria em X (ícone da borboleta no topo) e repara como poupa trabalho",
      ],
      createPrompt: "Esculpe uma criatura que caiba na palma da mão, com uma expressão clara (curiosa, sonolenta, zangada).",
      reflectPrompt: "Esculpir pareceu-te mais natural ou mais estranho do que modelar com vértices? Porquê?",
      hints: [
        "Se os pincéis criam picos e buracos, a malha pode não ter vértices suficientes nessa zona.",
        "Faz um novo Remesh com um voxel mais pequeno depois de teres a forma geral — trabalha do grande para o pequeno.",
        "Esculpe durante 5 minutos só com Grab e Smooth, sem detalhes. A expressão já se lê?",
      ],
      durationMin: 40,
    },
    {
      key: "3d-modelling.s3.stylized-character-base",
      interestSlug: "3d-modelling",
      stageIndex: 3,
      title: "Personagem simples com subdivisão",
      objective: "Modelar o corpo de uma personagem estilizada com poucas faces e Mirror.",
      learn:
        "Personagens estilizadas (pensa em bonecos de animação) costumam ter formas simples e silhuetas fortes. Começar com poucas faces e o Mirror ligado deixa-te ajustar a forma geral com facilidade antes de acrescentar detalhe. Estudar a silhueta — a forma a preto contra o fundo — diz-te se a personagem se lê bem.",
      steps: [
        "Começa com um cubo, liga Mirror e Subdivision Surface e molda o tronco",
        "Extrude faces para braços e pernas com 2 a 3 segmentos cada",
        "Extrude o pescoço e uma cabeça grande (as proporções estilizadas permitem exagerar)",
        "Olha para a silhueta num material preto sobre fundo branco",
      ],
      createPrompt: "Modela uma personagem estilizada em pose neutra (pose em T ou em A) com uma silhueta que se reconheça.",
      reflectPrompt: "Que parte da silhueta mais diz quem é esta personagem?",
      hints: [
        "Se braços ou pernas parecem tubos rígidos, faltam loops nas articulações para lhes dar forma.",
        "Acrescenta 2 a 3 loop cuts nos cotovelos e joelhos e ajusta a largura de cada um com S.",
        "Desenha num papel 3 silhuetas diferentes para a mesma personagem antes de modelar e escolhe a mais clara.",
      ],
      durationMin: 50,
      minExperience: "some",
    },

    // ── Etapa 4 · UVs, texturas e detalhe ────────────────────────────────────
    {
      key: "3d-modelling.s4.uv-unwrap-crate",
      interestSlug: "3d-modelling",
      stageIndex: 4,
      title: "Desdobrar uma caixa de madeira",
      objective: "Marcar costuras e desdobrar UVs para aplicar uma textura sem esticões.",
      learn:
        "As UVs dizem ao Blender como 'planificar' o teu modelo para lhe colar uma imagem, como abrir uma caixa de cartão. Marcas costuras (Mark Seam) onde o modelo pode ser cortado e depois desdobras com U › Unwrap. Uma textura de xadrez (UV Grid) mostra-te logo onde há esticões: os quadrados devem ficar quadrados e todos do mesmo tamanho.",
      steps: [
        "Modela uma caixa simples com tábuas ou cantoneiras e abre o espaço de trabalho UV Editing",
        "Em modo de arestas, seleciona as arestas onde cortarias a caixa e escolhe Mark Seam",
        "Seleciona tudo e faz U › Unwrap; aplica uma imagem UV Grid como textura",
        "Corrige zonas esticadas acrescentando ou mudando costuras",
      ],
      createPrompt: "Aplica uma textura de madeira (fotografia ou procedural) à caixa, com os veios na direção certa em cada tábua.",
      reflectPrompt: "Onde escondeste as costuras? Porque é que esse sítio funciona?",
      hints: [
        "Se a textura aparece esticada ou com quadrados de tamanhos diferentes, as ilhas de UV não respeitam as proporções do modelo.",
        "Aplica a escala do objeto (Ctrl+A › Scale) antes de desdobrar e volta a fazer Unwrap.",
        "Põe costuras em arestas viradas para o chão ou para trás e compara com costuras na frente. Qual se nota menos?",
      ],
      durationMin: 40,
      minExperience: "some",
    },
    {
      key: "3d-modelling.s4.wear-and-story",
      interestSlug: "3d-modelling",
      stageIndex: 4,
      title: "Desgaste que conta uma história",
      objective: "Acrescentar sujidade, riscos e desgaste para que um objeto pareça usado.",
      learn:
        "Objetos reais têm história: arestas gastas, pó nos cantos, marcas onde se pega mais vezes. No Blender podes misturar dois materiais com um Mix Shader controlado por uma máscara — pintada à mão em Texture Paint ou gerada com o nó Ambient Occlusion ou com ruído. O desgaste convence quando faz sentido: aparece onde a vida toca no objeto.",
      steps: [
        "Escolhe um objeto teu (caneca, caixa, cadeira) e pensa onde seria mais tocado ou batido",
        "Cria dois materiais (novo e gasto) e liga-os a um Mix Shader",
        "Usa uma máscara (pintada ou com Noise Texture e ColorRamp) para controlar a mistura",
        "Ajusta o ColorRamp até o desgaste aparecer só nos sítios que fazem sentido",
      ],
      createPrompt: "Renderiza o mesmo objeto 'acabado de sair da loja' e 'com 10 anos de uso', lado a lado.",
      reflectPrompt: "Que detalhe de desgaste mais contribuiu para a história do objeto?",
      hints: [
        "Se o desgaste parece uniforme e artificial, a máscara está a ignorar a forma do objeto.",
        "Junta ao ruído uma informação da geometria — por exemplo o nó Geometry › Pointiness (Cycles) ou o Ambient Occlusion — para afetar mais arestas e cantos.",
        "Observa um objeto real gasto em tua casa durante 2 minutos e anota 3 sítios com marcas. Coincidem com os teus?",
      ],
      durationMin: 45,
      minExperience: "some",
    },

    // ── Etapa 5 · Desenvolver um estilo próprio ──────────────────────────────
    {
      key: "3d-modelling.s5.low-poly-diorama",
      interestSlug: "3d-modelling",
      stageIndex: 5,
      title: "Diorama low poly",
      objective: "Explorar um estilo com limites claros: poucas faces, cores lisas e muita intenção.",
      learn:
        "O low poly vive das limitações: poucas faces, cores sólidas e sombreamento plano (Shade Flat). Sem texturas para esconder nada, a composição e a paleta tornam-se tudo. Um diorama — uma pequena cena num bloco de terreno — é um ótimo formato para experimentar estilos porque é contido e fácil de terminar.",
      steps: [
        "Define uma paleta de 5 a 6 cores antes de começar",
        "Modela um bloco de terreno e 4 a 6 elementos (árvores, pedras, uma casa) com o mínimo de faces",
        "Usa só cores lisas e Shade Flat",
        "Ilumina com uma luz de sol e uma câmara ortográfica em vista isométrica",
      ],
      createPrompt: "Cria um diorama low poly de um sítio que conheças bem — a tua rua, uma praia, um parque.",
      reflectPrompt: "O que ganhaste por teres limites tão claros? Que escolha sentes que é mesmo tua?",
      hints: [
        "Se a cena parece confusa, há demasiados elementos a competir com tamanhos e cores parecidos.",
        "Escolhe um elemento como protagonista e torna-o maior ou mais saturado do que tudo à volta.",
        "Faz uma versão a preto e branco do render. O protagonista continua a destacar-se?",
      ],
      durationMin: 60,
      minExperience: "some",
    },
    {
      key: "3d-modelling.s5.style-study",
      interestSlug: "3d-modelling",
      stageIndex: 5,
      title: "Estudo de estilo de um artista que admiras",
      objective: "Analisar as escolhas de outro artista 3D e misturá-las com as tuas.",
      learn:
        "O estilo não aparece do nada: nasce de influências que misturas de uma forma só tua. Estudar um artista não é copiar o resultado, é perceber as escolhas — proporções, paleta, materiais, tipo de luz, nível de detalhe. Quando juntas escolhas de duas ou três pessoas diferentes, começas a encontrar o teu caminho.",
      steps: [
        "Escolhe 2 artistas 3D que admiras e guarda 3 imagens de cada",
        "Para cada um, escreve 3 escolhas que se repetem (ex.: cores pastel, arestas muito arredondadas, luz suave)",
        "Escolhe uma escolha de cada artista e junta-as num pequeno objeto",
        "Acrescenta uma escolha que seja tua",
      ],
      createPrompt: "Modela e renderiza um objeto simples (candeeiro, planta, robô) que misture as escolhas dos dois artistas com uma tua.",
      reflectPrompt: "Que escolha tua acrescentaste? Sentes que já a usavas antes sem dar por isso?",
      hints: [
        "Se o resultado parece uma cópia, provavelmente tiraste demasiadas escolhas de um só artista.",
        "Limita-te a uma escolha por artista e deixa as restantes decisões para ti.",
        "Faz 2 versões do mesmo objeto, trocando apenas a paleta. Qual delas te parece mais tua?",
      ],
      durationMin: 50,
      minExperience: "some",
    },

    // ── Etapa 6 · Projeto ambicioso e portefólio ─────────────────────────────
    {
      key: "3d-modelling.s6.scene-plan",
      interestSlug: "3d-modelling",
      stageIndex: 6,
      title: "Planear uma cena maior",
      objective: "Transformar uma ideia grande num plano realista, com fases e uma lista de peças.",
      learn:
        "Projetos grandes ficam a meio quando parecem uma montanha. O segredo é dividi-los: história da cena, esboço de composição, blockout, modelos principais, materiais, luz e render final. Uma lista de peças (asset list) com prioridades ajuda-te a decidir o que merece detalhe e o que pode ficar simples, longe da câmara.",
      steps: [
        "Escreve numa frase o que a cena deve fazer sentir (ex.: 'uma oficina acolhedora numa tarde de chuva')",
        "Faz um esboço rápido em papel com o enquadramento da câmara",
        "Faz o blockout da cena inteira com formas simples e fixa a câmara",
        "Cria uma lista de peças com 3 níveis: protagonista, apoio e fundo",
      ],
      createPrompt: "Partilha o blockout da tua cena com a câmara definida e a lista de peças por prioridade.",
      reflectPrompt: "O que te entusiasma mais nesta cena? E o que te assusta um bocadinho?",
      hints: [
        "Se a lista de peças parece interminável, estás a dar a mesma importância a tudo.",
        "Olha pela câmara: o que fica pequeno ou desfocado pode ser muito simples. Só o protagonista precisa de todo o detalhe.",
        "Corta 30% das peças da lista e vê se a cena continua a contar a mesma história.",
      ],
      durationMin: 45,
      minExperience: "some",
    },
    {
      key: "3d-modelling.s6.turntable-portfolio",
      interestSlug: "3d-modelling",
      stageIndex: 6,
      title: "Turntable e apresentação para portefólio",
      objective: "Apresentar um modelo de forma profissional com uma animação a rodar e imagens limpas.",
      learn:
        "Um turntable é uma animação curta em que o modelo (ou a câmara) dá uma volta completa — mostra tudo de forma honesta. A maneira mais simples é pôr a câmara como filha de um Empty no centro e animar a rotação do Empty de 0° a 360°, com interpolação linear para a velocidade ser constante. Junta-lhe 2 a 3 imagens fixas: uma de herói, uma de pormenor e uma em wireframe ou sem materiais.",
      steps: [
        "Adiciona um Empty no centro do modelo e torna a câmara filha dele (Ctrl+P)",
        "Põe keyframes na rotação Z do Empty: 0° no frame 1 e 360° no último frame",
        "Seleciona as keyframes no Dope Sheet e muda a interpolação para Linear (T › Linear)",
        "Renderiza a animação em vídeo e 3 imagens fixas para acompanhar",
      ],
      createPrompt: "Partilha o turntable do teu melhor modelo e as 3 imagens de apresentação, como se fossem para o teu portefólio.",
      reflectPrompt: "Olhando para o teu primeiro exercício neste percurso, o que mudou na forma como pensas em 3D?",
      hints: [
        "Se a rotação abranda no início e no fim, a interpolação ainda está em Bezier.",
        "Se há um pequeno 'salto' a cada volta, o primeiro e o último frame mostram a mesma posição — termina um frame antes.",
        "Experimenta renderizar o turntable com fundo neutro e depois com o fundo da tua cena. Qual mostra melhor o modelo?",
      ],
      durationMin: 50,
      minExperience: "some",
    },
  ],
  activities: [
    {
      key: "3d-modelling.a.five-primitive-objects",
      interestSlug: "3d-modelling",
      title: "Faz 5 objetos só com formas primitivas",
      shortTitle: "5 objetos com primitivas",
      description: "Cubos, cilindros e esferas chegam para fazer um candeeiro, um copo ou um robô. Ótimo para aquecer.",
      emojis: "🧊 🔵 🤖",
      minutes: 10,
    },
    {
      key: "3d-modelling.a.shortcut-warmup",
      interestSlug: "3d-modelling",
      title: "Monta uma pilha de cubos só com atalhos",
      shortTitle: "Pilha de cubos sem rato nos menus",
      description: "Shift+D, G, R, S e nada de menus. Treina a memória das mãos sem pressão.",
      emojis: "⌨️ 🧱 ⚡",
      minutes: 5,
    },
    {
      key: "3d-modelling.a.material-swatches",
      interestSlug: "3d-modelling",
      title: "Cria 4 materiais a partir de objetos da tua casa",
      shortTitle: "4 materiais da tua casa",
      description: "Olha à tua volta, escolhe 4 superfícies e tenta recriá-las em esferas. Treina o olho para cor e rugosidade.",
      emojis: "🔮 🪵 🥄",
      minutes: 10,
    },
    {
      key: "3d-modelling.a.silhouette-check",
      interestSlug: "3d-modelling",
      title: "Desenha 6 silhuetas de objetos antes de os modelar",
      shortTitle: "6 silhuetas em papel",
      description: "Papel, caneta e formas a preto. Uma boa silhueta é meio caminho para um bom modelo.",
      emojis: "✏️ 🖤 📐",
      minutes: 7,
    },
    {
      key: "3d-modelling.a.light-swap",
      interestSlug: "3d-modelling",
      title: "Renderiza o mesmo objeto com 3 cores de luz",
      shortTitle: "Mesmo objeto, 3 luzes",
      description: "Quente, fria e colorida. Repara como a luz muda o ambiente sem tocares no modelo.",
      emojis: "💡 🌅 🌌",
      minutes: 8,
    },
    {
      key: "3d-modelling.a.sculpt-face",
      interestSlug: "3d-modelling",
      title: "Esculpe uma cara expressiva numa esfera",
      shortTitle: "Uma cara em 10 min",
      description: "Grab, Draw e Smooth. Não precisa de ficar bonita — só tem de mostrar uma emoção.",
      emojis: "🗿 😮 👐",
      minutes: 10,
    },
  ],
};

export default content;
