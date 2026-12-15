import type { InterestContent } from "../types";

// Arte Digital — percurso de ~1 ano, exercícios práticos (Aprender → Experimentar → Criar → Partilhar → Refletir)
// e atividades rápidas. Ferramentas gratuitas/acessíveis: Krita, GIMP, Procreate, ibisPaint, papel e lápis.
const content: InterestContent = {
  roadmap: {
    interestSlug: "digital-art",
    estimatedMonths: 12,
    stages: [
      {
        title: "Conhecer o software de desenho",
        description: "Explorar pincéis, camadas e atalhos até a ferramenta deixar de ser um obstáculo.",
      },
      {
        title: "Fundamentos: forma, luz e cor",
        description: "Perceber como formas simples, luz e cor dão volume e ambiente a qualquer desenho.",
      },
      {
        title: "Primeiras ilustrações completas",
        description: "Levar pequenas ilustrações do esboço ao acabamento, sem te prenderes à perfeição.",
      },
      {
        title: "Desenvolver um estilo próprio",
        description: "Estudar quem admiras, misturar influências e descobrir as escolhas que são tuas.",
      },
      {
        title: "Um projeto mais ambicioso",
        description: "Planear e terminar uma peça ou pequena série de que te orgulhes.",
      },
      {
        title: "Mostrar o teu trabalho ao mundo",
        description: "Organizar um portefólio e abrir a porta a colaborações e encomendas.",
      },
    ],
  },
  exercises: [
    // ── Etapa 0 · Conhecer o software de desenho ─────────────────────────────
    {
      key: "digital-art.s0.brush-playground",
      interestSlug: "digital-art",
      stageIndex: 0,
      title: "Recreio de pincéis: 9 traços diferentes",
      objective: "Descobrir como cada pincel reage à pressão e à velocidade, sem procurar um resultado bonito.",
      learn:
        "Os pincéis digitais simulam materiais reais, mas o que os torna úteis é a forma como respondem a ti. A maioria varia a espessura ou a opacidade com a pressão da caneta; outros mudam com a velocidade do traço. Conhecer 3 ou 4 pincéis a fundo vale muito mais do que ter 300 instalados.",
      steps: [
        "Cria uma tela de 2000×2000 px e divide-a em 9 quadrados com linhas finas",
        "Em cada quadrado, testa um pincel diferente: traços leves, fortes, rápidos e lentos",
        "Escreve por baixo de cada quadrado o nome do pincel e uma palavra que o descreva",
        "Marca com uma estrela os 3 pincéis com que te sentiste mais confortável",
      ],
      createPrompt: "Desenha uma pequena planta num vaso usando só os 3 pincéis que marcaste.",
      reflectPrompt: "Que pincel te surpreendeu? Houve algum que parecia difícil e afinal só precisava de outra pressão?",
      hints: [
        "Se todos os traços parecem iguais, a sensibilidade à pressão pode estar desligada — ou estás a usar o rato em vez da caneta.",
        "Procura nas definições do pincel as opções de 'tamanho' e 'opacidade' ligadas à pressão (no Krita, no editor de predefinições de pincéis).",
        "Faz a mesma linha 3 vezes: muito leve, média e com força. Se a espessura não muda, ajusta a curva de pressão e repete.",
      ],
      durationMin: 20,
    },
    {
      key: "digital-art.s0.layers-sandwich",
      interestSlug: "digital-art",
      stageIndex: 0,
      title: "A sanduíche de camadas",
      objective: "Usar camadas separadas para esboço, linha e cor, e perceber porque é que isso te dá liberdade.",
      learn:
        "As camadas funcionam como folhas de acetato empilhadas: podes mexer numa sem estragar as outras. O fluxo mais comum é esboço → linha final → cores base por baixo da linha. Baixar a opacidade do esboço para 20–30% ajuda-te a desenhar a linha limpa por cima. Dar nomes às camadas poupa-te muitos minutos à procura de coisas.",
      steps: [
        "Faz um esboço solto de uma caneca numa camada chamada 'esboço'",
        "Baixa a opacidade do esboço e cria por cima uma camada 'linha' para o traço limpo",
        "Cria uma camada 'cor' por BAIXO da linha e pinta as cores base",
        "Esconde e mostra cada camada para ver como se combinam",
      ],
      createPrompt: "Desenha um objeto da tua cozinha com pelo menos 3 camadas organizadas e com nome.",
      reflectPrompt: "Em que momento as camadas te pouparam trabalho? Houve alguma altura em que pintaste na camada errada?",
      hints: [
        "Se a cor está a tapar a linha, olha para a ordem das camadas no painel: o que está mais acima aparece à frente.",
        "Arrasta a camada de cor para baixo da camada de linha e vê o que muda.",
        "Experimenta ativar 'bloquear transparência' (alpha lock) na camada de cor e pintar por cima: o que acontece aos limites?",
      ],
      durationMin: 25,
    },
    {
      key: "digital-art.s0.shortcuts-flow",
      interestSlug: "digital-art",
      stageIndex: 0,
      title: "Desenhar sem tirar os olhos da tela",
      objective: "Aprender 5 atalhos essenciais para que a ferramenta deixe de interromper o teu fluxo.",
      learn:
        "Grande parte do tempo perdido em arte digital está em ir aos menus. Os atalhos mais úteis são: pincel (B), borracha (E), desfazer (Ctrl/Cmd+Z), alterar o tamanho do pincel e rodar ou espelhar a tela. Espelhar a tela (no Krita, tecla M) revela proporções tortas que os teus olhos já tinham deixado de ver.",
      steps: [
        "Escreve num post-it os 5 atalhos do teu programa: pincel, borracha, desfazer, tamanho do pincel e espelhar",
        "Desenha um rosto simples de perfil usando só os atalhos, sem tocar nos menus",
        "A meio, espelha a tela e repara no que parece estranho",
        "Corrige uma coisa que o espelho te revelou",
      ],
      createPrompt: "Desenha 3 rostos rápidos (5 minutos cada) espelhando a tela pelo menos uma vez em cada.",
      reflectPrompt: "O que o espelho te mostrou que não tinhas visto? Que atalho vais querer usar sempre?",
      hints: [
        "Se te esqueces dos atalhos, é normal: o objetivo é criar o hábito, não decorar.",
        "Procura no menu de configuração os atalhos de teclado — podes alterá-los para teclas que te dêem mais jeito.",
        "Durante 10 minutos, sempre que fores ao menu, para e faz a mesma ação pelo atalho. Nota quantas vezes repetiste até sair natural.",
      ],
      durationMin: 15,
    },
    {
      key: "digital-art.s0.selection-transform",
      interestSlug: "digital-art",
      stageIndex: 0,
      title: "Corrigir sem apagar: seleções e transformar",
      objective: "Usar seleções e a ferramenta de transformação para corrigir proporções em vez de redesenhar.",
      learn:
        "Uma das grandes vantagens do digital é poder mover e redimensionar partes de um desenho. Com o laço selecionas uma zona, e com transformar (Ctrl/Cmd+T) podes escalar, rodar ou deformar. Isto muda a tua relação com os erros: um olho demasiado alto corrige-se em segundos.",
      steps: [
        "Desenha um gato sentado sem te preocupares com proporções",
        "Seleciona a cabeça com o laço e muda-lhe o tamanho com transformar",
        "Experimenta a deformação 'liquify' ou 'warp' numa zona pequena",
        "Compara a versão inicial com a corrigida lado a lado",
      ],
      createPrompt: "Desenha um animal à tua escolha e corrige pelo menos duas proporções usando só seleções e transformar.",
      reflectPrompt: "Saber que podes corrigir depois mudou a forma como desenhaste o primeiro esboço?",
      hints: [
        "Se ao transformar move a camada inteira, provavelmente não há nada selecionado — ou estás na camada errada.",
        "Faz a seleção primeiro e só depois ativa transformar. Com o laço, fecha bem a forma.",
        "Duplica a camada antes de transformar e compara as duas versões, ligando e desligando a de cima.",
      ],
      durationMin: 20,
    },

    // ── Etapa 1 · Fundamentos: forma, luz e cor ──────────────────────────────
    {
      key: "digital-art.s1.light-sphere",
      interestSlug: "digital-art",
      stageIndex: 1,
      title: "Estudo de luz: esfera com 3 tons",
      objective: "Perceber como a luz cria volume. Usa apenas 3 tons: luz, meio-tom e sombra.",
      learn:
        "Um objeto parece ter volume quando a luz e a sombra seguem a sua forma. Na esfera, a luz vinda de um lado cria uma zona iluminada, uma transição (meio-tom) e uma sombra própria no lado oposto. No chão aparece a sombra projetada, mais escura junto ao objeto. A luz que ressalta do chão ilumina ligeiramente a base da esfera: é a luz refletida, e nunca deve ser tão clara como a zona iluminada.",
      steps: [
        "Escolhe a direção da luz",
        "Pinta a sombra própria e a projetada",
        "Testa uma luz refletida vinda do chão",
      ],
      createPrompt: "Pinta 3 esferas com a luz vinda de direções diferentes (cima, lado e contraluz), usando só 3 tons em cada.",
      reflectPrompt: "Em qual das esferas o volume ficou mais convincente? O que mudou nessa em relação às outras?",
      hints: [
        "Se a esfera parece plana, pode ser porque a passagem entre luz e sombra não segue a curvatura — está reta ou demasiado suave por toda a parte.",
        "Olha para onde termina a luz: a fronteira entre luz e sombra (o 'terminador') deve ser uma curva, como um quarto de lua.",
        "Pinta a mesma esfera duas vezes: uma com a sombra projetada colada à base e outra com um espaço entre ambas. Qual parece pousada no chão?",
      ],
      durationMin: 20,
    },
    {
      key: "digital-art.s1.basic-shapes",
      interestSlug: "digital-art",
      stageIndex: 1,
      title: "Tudo começa num cubo, numa esfera e num cilindro",
      objective: "Treinar o olhar para ver as formas simples escondidas dentro de objetos complexos.",
      learn:
        "Quase tudo pode ser construído com formas básicas: uma chaleira é uma esfera com um cilindro, uma cadeira é um conjunto de caixas. Quando desenhas primeiro as formas simples em 3D, a perspetiva e as proporções ficam certas antes de te preocupares com detalhes. É assim que muitos ilustradores constroem personagens e cenários.",
      steps: [
        "Escolhe 3 objetos à tua volta (ex.: garrafa, candeeiro, mochila)",
        "Desenha cada um só com cubos, esferas e cilindros, numa camada de construção",
        "Numa camada por cima, desenha o contorno real a partir dessas formas",
        "Esconde a camada de construção e repara no que ganhou solidez",
      ],
      createPrompt: "Inventa um pequeno robô construído só a partir de 5 formas básicas e depois dá-lhe detalhes.",
      reflectPrompt: "Que objeto foi mais difícil de reduzir a formas simples? Porquê?",
      hints: [
        "Se o objeto parece achatado, as elipses dos cilindros podem estar todas com a mesma abertura.",
        "As elipses ficam mais abertas quanto mais longe estão da linha dos teus olhos. Compara o topo e a base de uma garrafa.",
        "Desenha um cilindro transparente, com as duas elipses completas (mesmo a parte escondida). Repara se o eixo passa pelo centro de ambas.",
      ],
      durationMin: 25,
    },
    {
      key: "digital-art.s1.value-thumbnails",
      interestSlug: "digital-art",
      stageIndex: 1,
      title: "Miniaturas a preto, branco e cinzento",
      objective: "Perceber que a leitura de uma imagem depende do valor (claro/escuro) mais do que da cor.",
      learn:
        "O valor é quão claro ou escuro é um tom, independentemente da cor. Uma imagem com bons contrastes de valor lê-se bem até em ponto pequeno. Por isso muitos artistas começam com miniaturas (thumbnails) de 3 ou 4 cinzentos: decidem onde está o ponto mais claro e o mais escuro antes de pensar em cor.",
      steps: [
        "Cria 6 retângulos pequenos (ex.: 300×200 px) numa só tela",
        "Usa apenas 3 cinzentos: claro, médio e escuro",
        "Em cada retângulo, compõe a mesma ideia de paisagem de forma diferente",
        "Afasta-te do ecrã (ou reduz o zoom) e escolhe a que se lê melhor",
      ],
      createPrompt: "Pega na miniatura que escolheste e amplia-a para uma paisagem simples, ainda só com 3 a 4 valores.",
      reflectPrompt: "O que tinha a miniatura vencedora que as outras não tinham?",
      hints: [
        "Se todas parecem confusas, talvez estejas a usar valores demasiado próximos uns dos outros.",
        "Tenta que cada plano (frente, meio, fundo) tenha um valor diferente: por exemplo, frente escura, meio médio, céu claro.",
        "Inverte os valores numa cópia (frente clara, fundo escuro) e compara: qual das duas versões cria mais profundidade?",
      ],
      durationMin: 20,
    },
    {
      key: "digital-art.s1.limited-palette",
      interestSlug: "digital-art",
      stageIndex: 1,
      title: "Paleta limitada: 4 cores e nada mais",
      objective: "Descobrir como uma paleta pequena dá unidade e ambiente a uma imagem.",
      learn:
        "Cada cor tem matiz (que cor é), saturação (quão intensa) e valor (quão clara). Uma paleta limitada obriga-te a criar variação através de valor e saturação, e isso dá harmonia. Cores quentes tendem a avançar e cores frias a recuar, o que ajuda a criar profundidade.",
      steps: [
        "Escolhe 4 cores: uma clara, uma escura, uma quente e uma fria",
        "Guarda-as numa paleta e não uses o seletor de cor livre",
        "Pinta uma cena simples: uma janela com uma planta",
        "Converte uma cópia para escala de cinzentos e confirma se os valores ainda se leem",
      ],
      createPrompt: "Pinta a mesma cena duas vezes com paletas de 4 cores diferentes: uma para manhã e outra para noite.",
      reflectPrompt: "Que emoção transmite cada versão? Qual das 4 cores teve mais peso nessa sensação?",
      hints: [
        "Se a imagem parece 'suja', as cores podem estar todas com saturação e valor parecidos.",
        "Reserva a cor mais saturada para um ponto pequeno — o centro de interesse — e mantém o resto mais neutro.",
        "Troca só a cor mais escura (ex.: de preto para azul-escuro) e compara as duas versões. Qual tem mais vida?",
      ],
      durationMin: 25,
    },
    {
      key: "digital-art.s1.color-temperature",
      interestSlug: "digital-art",
      stageIndex: 1,
      title: "Luz quente, sombra fria",
      objective: "Usar a temperatura da cor para tornar a luz e a sombra mais credíveis.",
      learn:
        "Na natureza, a luz do sol é quente e as sombras recebem a luz azulada do céu, por isso parecem frias. Este contraste de temperatura é mais interessante do que simplesmente escurecer a cor base. Não é uma regra fixa: luz fria (de um ecrã ou de um dia nublado) cria sombras relativamente quentes.",
      steps: [
        "Pinta uma maçã com a sombra feita só a escurecer a cor base",
        "Pinta outra ao lado com a luz amarelada e a sombra a puxar para azul ou violeta",
        "Experimenta uma terceira com luz fria (azulada) e sombra mais quente",
        "Compara as três a alguma distância",
      ],
      createPrompt: "Pinta um objeto do teu dia a dia ao pôr do sol, com luz quente e sombras frias.",
      reflectPrompt: "Qual das maçãs parece mais 'viva'? Consegues explicar porquê por palavras tuas?",
      hints: [
        "Se a sombra fica cinzenta ou lamacenta, provavelmente escureceste-a com preto.",
        "Em vez de baixar só o valor, roda o matiz da sombra uns graus em direção ao azul no seletor de cor.",
        "Usa uma camada em modo 'Multiplicar' com um azul-violeta claro sobre as sombras e varia a opacidade. Em que ponto começa a parecer exagerado?",
      ],
      durationMin: 20,
    },

    // ── Etapa 2 · Primeiras ilustrações completas ────────────────────────────
    {
      key: "digital-art.s2.sketch-to-final",
      interestSlug: "digital-art",
      stageIndex: 2,
      title: "Do esboço ao acabamento: uma chávena de café",
      objective: "Completar uma ilustração pequena passando por todas as fases: esboço, linha, cor base, luz e detalhe.",
      learn:
        "Uma ilustração completa não é uma tarefa só, mas várias pequenas decisões por ordem. Separar as fases evita que te percas em detalhes antes de a base estar resolvida. Terminar coisas pequenas treina-te muito mais do que começar coisas grandes que ficam a meio.",
      steps: [
        "Esboço solto em 5 minutos — sem borracha",
        "Linha limpa numa camada nova",
        "Cores base numa camada por baixo da linha",
        "Luz e sombra numa camada com máscara de recorte (clipping)",
      ],
      createPrompt: "Termina a ilustração com um fundo simples e um pequeno detalhe que conte algo (vapor, uma mancha, uma colher).",
      reflectPrompt: "Em que fase demoraste mais? Foi por ser difícil ou por estares à procura da perfeição?",
      hints: [
        "Se não conseguiste sair do esboço, pode ser porque estás a tentar resolver detalhes cedo de mais.",
        "Define um tempo para cada fase (5–10 min) e avança quando acabar, mesmo que não esteja perfeito.",
        "Faz uma versão relâmpago da ilustração inteira em 15 minutos e depois compara com a versão lenta. O que ganhaste com cada uma?",
      ],
      durationMin: 45,
    },
    {
      key: "digital-art.s2.character-turnaround",
      interestSlug: "digital-art",
      stageIndex: 2,
      title: "Uma personagem em 3 poses",
      objective: "Criar uma personagem simples e mantê-la reconhecível em diferentes poses.",
      learn:
        "Uma personagem memorável lê-se pela silhueta: se a pintares toda de preto, devia continuar a ser reconhecível. Formas grandes e contrastantes (cabeça grande, corpo pequeno, um acessório marcante) ajudam muito. Manter as mesmas proporções em várias poses é o que dá credibilidade à personagem.",
      steps: [
        "Desenha 5 silhuetas pretas rápidas de personagens diferentes",
        "Escolhe a silhueta mais interessante e desenvolve-a",
        "Desenha-a de frente, de lado e numa pose de ação",
        "Usa linhas horizontais guia para manter as alturas iguais nas 3 poses",
      ],
      createPrompt: "Pinta a personagem nas 3 poses com a mesma paleta e dá-lhe um nome.",
      reflectPrompt: "O que faz a tua personagem ser reconhecível? Se tivesses de a simplificar, o que nunca tirarias?",
      hints: [
        "Se a personagem parece diferente em cada pose, as proporções (ex.: número de 'cabeças' de altura) podem estar a variar.",
        "Mede a altura total em cabeças na primeira pose e usa esse número como referência nas outras.",
        "Pinta as 3 poses a preto, só a silhueta. Se alguma não se reconhece, exagera o elemento mais marcante e compara.",
      ],
      durationMin: 50,
    },
    {
      key: "digital-art.s2.mini-scene",
      interestSlug: "digital-art",
      stageIndex: 2,
      title: "Um cantinho com história",
      objective: "Ilustrar um pequeno ambiente com primeiro plano, plano médio e fundo.",
      learn:
        "A profundidade numa ilustração vem de separar planos: o primeiro plano costuma ter mais contraste e detalhe, e o fundo é mais claro, menos saturado e mais simples (perspetiva atmosférica). Um centro de interesse claro — o sítio onde o olhar pousa primeiro — dá sentido à cena.",
      steps: [
        "Escolhe um cantinho real ou imaginário: uma secretária, uma varanda, uma paragem de autocarro",
        "Faz 3 miniaturas em valores e escolhe uma",
        "Separa primeiro plano, plano médio e fundo em camadas diferentes",
        "Decide o centro de interesse e dá-lhe o maior contraste da imagem",
      ],
      createPrompt: "Termina a cena e acrescenta um elemento que sugira que alguém esteve ali há pouco.",
      reflectPrompt: "Onde pousa primeiro o olhar de quem vê a tua cena? Era isso que querias?",
      hints: [
        "Se a cena parece plana, os planos podem ter todos o mesmo contraste e saturação.",
        "Clareia e dessatura ligeiramente a camada do fundo. Repara no que acontece à sensação de distância.",
        "Faz duas versões: uma com o centro de interesse no meio da imagem e outra num dos terços. Mostra a alguém e pergunta qual prefere.",
      ],
      durationMin: 60,
      minExperience: "some",
    },

    // ── Etapa 3 · Desenvolver um estilo próprio ──────────────────────────────
    {
      key: "digital-art.s3.master-study",
      interestSlug: "digital-art",
      stageIndex: 3,
      title: "Estudo de um artista que admiras",
      objective: "Analisar e recriar parte do trabalho de alguém para perceber as escolhas por trás do estilo.",
      learn:
        "Copiar para estudar (sem publicar como teu) é uma prática antiga e muito eficaz. O objetivo não é imitar, mas perceber decisões: como a pessoa usa a linha, que paleta escolhe, onde coloca detalhe e onde simplifica. O teu estilo nasce da mistura das coisas que aprendes com várias pessoas.",
      steps: [
        "Escolhe uma ilustração de alguém que admires",
        "Recria um recorte pequeno (ex.: uma mão ou um rosto) o mais fielmente possível",
        "Escreve 3 escolhas que identificaste: linha, cor e forma",
        "Aplica uma dessas escolhas a um desenho teu",
      ],
      createPrompt: "Desenha algo teu usando uma das 3 escolhas que identificaste, mas com o teu tema.",
      reflectPrompt: "Que escolha do artista te pareceu mais natural? Qual não tem nada a ver contigo?",
      hints: [
        "Se o estudo não fica parecido, pode estar no valor e não no desenho: compara ambos em escala de cinzentos.",
        "Coloca o original e o teu lado a lado e espelha os dois. As diferenças saltam à vista.",
        "Recria só a paleta do artista numa forma simples (uma esfera ou uma folha). A sensação mantém-se sem o desenho?",
      ],
      durationMin: 45,
    },
    {
      key: "digital-art.s3.same-subject-three-ways",
      interestSlug: "digital-art",
      stageIndex: 3,
      title: "O mesmo tema de 3 maneiras",
      objective: "Desenhar o mesmo motivo com 3 abordagens diferentes e perceber qual te representa melhor.",
      learn:
        "O estilo é um conjunto de decisões repetidas: linha ou sem linha, formas redondas ou angulosas, cores saturadas ou suaves, muito ou pouco detalhe. Experimentar extremos ajuda-te a perceber onde te sentes em casa. Não precisas de escolher já — basta notares o que te dá prazer.",
      steps: [
        "Escolhe um tema simples: um pássaro, uma bicicleta ou uma casa",
        "Versão 1: linha fina e cores suaves",
        "Versão 2: sem linha, só manchas de cor",
        "Versão 3: formas geométricas e paleta muito saturada",
      ],
      createPrompt: "Faz uma quarta versão que misture o que mais gostaste em cada uma das outras.",
      reflectPrompt: "Qual das versões te deu mais gozo a fazer? Isso coincide com a que achas mais bonita?",
      hints: [
        "Se as 3 versões parecem iguais, talvez as diferenças estejam a ser pequenas de mais. Exagera.",
        "Muda apenas uma variável de cada vez: primeiro a linha, depois a forma, depois a cor.",
        "Mostra as 3 versões a duas pessoas sem dizer qual preferes e compara a escolha delas com a tua.",
      ],
      durationMin: 45,
    },
    {
      key: "digital-art.s3.style-sheet",
      interestSlug: "digital-art",
      stageIndex: 3,
      title: "A tua folha de estilo",
      objective: "Juntar numa só página as tuas escolhas: pincéis, paleta, formas e temas que te representam.",
      learn:
        "Uma folha de estilo (style sheet) é uma referência que os estúdios usam para manter a coerência entre ilustrações. Fazer a tua ajuda-te a tomar decisões mais depressa e a perceber o que já é reconhecível no teu trabalho. Vai mudando com o tempo — e isso é bom.",
      steps: [
        "Escolhe 5 ilustrações tuas de que gostas e coloca-as numa tela",
        "Extrai de cada uma as cores mais usadas e cria uma paleta de 6 a 8 cores",
        "Anota os 2 ou 3 pincéis que mais usas",
        "Escreve 3 palavras que descrevam o teu trabalho",
      ],
      createPrompt: "Cria uma ilustração nova com base na tua folha de estilo do princípio ao fim.",
      reflectPrompt: "As 3 palavras que escreveste coincidem com o que outras pessoas dizem do teu trabalho?",
      hints: [
        "Se não encontras padrões, pode ser que ainda estejas numa fase de muita exploração — e isso também é informação útil.",
        "Usa o conta-gotas nas tuas ilustrações e compara as cores: há tons que se repetem sem dares por isso?",
        "Pede a alguém da comunidade 3 palavras sobre o teu trabalho e compara com as tuas.",
      ],
      durationMin: 40,
      minExperience: "some",
    },

    // ── Etapa 4 · Um projeto mais ambicioso ──────────────────────────────────
    {
      key: "digital-art.s4.project-plan",
      interestSlug: "digital-art",
      stageIndex: 4,
      title: "Planear uma série de 3 ilustrações",
      objective: "Definir um projeto com tema, âmbito e etapas realistas para conseguires terminá-lo.",
      learn:
        "Projetos grandes falham muitas vezes por falta de âmbito claro, não por falta de talento. Uma série de 3 ilustrações ligadas por um tema é ambiciosa o suficiente para te desafiar e pequena o suficiente para terminar. Planear com miniaturas e uma paleta comum antes de começar evita muitos recomeços.",
      steps: [
        "Escolhe um tema que te entusiasme (ex.: 'as estações da minha rua')",
        "Faz 3 miniaturas, uma para cada ilustração",
        "Define uma paleta comum e um formato igual para as 3",
        "Divide o trabalho em sessões curtas e escreve-as como pequenos passos",
      ],
      createPrompt: "Termina a primeira das 3 ilustrações e partilha-a com o plano das outras duas.",
      reflectPrompt: "O plano parece realista para o tempo que tens? O que podes simplificar sem perder a ideia?",
      hints: [
        "Se o plano te assusta, o âmbito pode estar grande de mais para o tempo que tens.",
        "Corta o detalhe antes de cortar ideias: fundos mais simples, menos personagens.",
        "Faz uma versão rápida (30 min) das 3 ilustrações lado a lado. Funcionam como série? Ajusta antes de investir horas.",
      ],
      durationMin: 40,
    },
    {
      key: "digital-art.s4.critique-iterate",
      interestSlug: "digital-art",
      stageIndex: 4,
      title: "Pedir feedback e fazer uma segunda versão",
      objective: "Usar a opinião de outras pessoas para melhorar uma peça, sem perder a tua intenção.",
      learn:
        "Feedback útil é específico: 'o olhar perde-se no canto direito' ajuda mais do que 'está fixe'. Quando pedes feedback, faz perguntas concretas. Depois, decide tu o que faz sentido aplicar — nem todas as sugestões servem a tua ideia.",
      steps: [
        "Escolhe uma ilustração do teu projeto",
        "Partilha-a na comunidade com 2 perguntas concretas (ex.: 'a luz parece credível?')",
        "Lista as sugestões recebidas e marca as que concordas",
        "Faz uma segunda versão aplicando 1 ou 2 mudanças",
      ],
      createPrompt: "Publica a versão antiga e a nova lado a lado, explicando o que mudaste e porquê.",
      reflectPrompt: "Que sugestão decidiste não seguir? Porquê?",
      hints: [
        "Se o feedback foi vago, as perguntas podem ter sido abertas de mais.",
        "Pergunta sobre uma zona ou um aspeto de cada vez: composição, cor ou leitura da personagem.",
        "Mostra a imagem durante 3 segundos a alguém e pergunta o que viu primeiro. Corresponde ao teu centro de interesse?",
      ],
      durationMin: 50,
    },

    // ── Etapa 5 · Mostrar o teu trabalho ao mundo ────────────────────────────
    {
      key: "digital-art.s5.portfolio-curation",
      interestSlug: "digital-art",
      stageIndex: 5,
      title: "O teu portefólio com 8 peças",
      objective: "Escolher e organizar as tuas melhores peças para mostrar quem és como artista.",
      learn:
        "Um bom portefólio é curto e coerente: é melhor ter 8 peças fortes do que 30 irregulares. Quem o vê forma uma opinião pela peça mais fraca, por isso cortar também é criar. Organiza por tema ou tipo de trabalho e começa e termina com as peças de que mais gostas.",
      steps: [
        "Junta todas as tuas ilustrações num só sítio",
        "Escolhe 12 e depois corta até ficarem 8",
        "Ordena-as: a mais forte primeiro, a segunda mais forte no fim",
        "Escreve uma frase curta sobre ti e o que gostas de desenhar",
      ],
      createPrompt: "Cria um projeto na Seed com as 8 peças e a tua frase de apresentação.",
      reflectPrompt: "Olhando para as 8 peças juntas, que tipo de trabalho gostarias de fazer mais?",
      hints: [
        "Se custa cortar peças, pode ser por apego ao esforço que deram e não à qualidade final.",
        "Pergunta-te: 'gostaria que me pedissem mais trabalhos como este?' Se não, talvez não deva estar no portefólio.",
        "Pede a alguém que escolha as 3 peças mais fracas sem explicar porquê e compara com a tua escolha.",
      ],
      durationMin: 40,
    },
    {
      key: "digital-art.s5.commission-brief",
      interestSlug: "digital-art",
      stageIndex: 5,
      title: "Uma encomenda a sério (ou quase)",
      objective: "Trabalhar a partir de um briefing de outra pessoa, como acontece num trabalho real.",
      learn:
        "Trabalhar por encomenda é diferente de criar para ti: há um objetivo, um prazo e alguém a quem prestar contas. Um bom briefing responde a: para quê, para quem, em que formato e até quando. Mostrar esboços cedo evita mudanças grandes no fim.",
      steps: [
        "Pede a um amigo ou a alguém da comunidade um pequeno briefing (ex.: um avatar ou um cartaz)",
        "Escreve o briefing em 4 linhas: objetivo, público, formato e prazo",
        "Envia 2 ou 3 esboços e pede uma escolha",
        "Finaliza a opção escolhida e entrega no formato combinado",
      ],
      createPrompt: "Entrega a peça final e partilha o processo: briefing, esboços e resultado.",
      reflectPrompt: "O que foi diferente de desenhar só para ti? Que parte gostaste mais?",
      hints: [
        "Se houve muitas alterações no fim, o briefing ou a aprovação dos esboços pode ter ficado pouco claro.",
        "Antes de finalizar, confirma por escrito qual dos esboços foi escolhido e o que deve mudar.",
        "Na próxima, envia um esboço com 2 variações de cor antes de pintar tudo e compara quanto tempo poupas.",
      ],
      durationMin: 60,
      minExperience: "some",
    },
  ],
  activities: [
    {
      key: "digital-art.a.desk-objects",
      interestSlug: "digital-art",
      title: "Desenha 10 objetos da tua secretária",
      shortTitle: "Desenha 10 objetos em 7 min",
      description: "Treina a observação e solta a mão. Não precisa de ficar bonito.",
      emojis: "✏️ ☕ 📐",
      minutes: 7,
    },
    {
      key: "digital-art.a.blind-contour",
      interestSlug: "digital-art",
      title: "Desenha a tua mão sem olhar para o papel",
      shortTitle: "Contorno às cegas em 5 min",
      description: "Desenho de contorno cego: os olhos seguem a mão, o lápis segue os olhos. O resultado é estranho e é esse o objetivo.",
      emojis: "✋ 👀 ✏️",
      minutes: 5,
    },
    {
      key: "digital-art.a.three-value-cup",
      interestSlug: "digital-art",
      title: "Pinta uma caneca só com 3 tons de cinzento",
      shortTitle: "Uma caneca em 3 tons",
      description: "Luz, meio-tom e sombra. Um mini estudo que ensina mais sobre volume do que muitos tutoriais.",
      emojis: "☕ 🌗 🖌️",
      minutes: 8,
    },
    {
      key: "digital-art.a.palette-from-photo",
      interestSlug: "digital-art",
      title: "Tira 5 cores de uma fotografia tua",
      shortTitle: "Rouba a paleta de uma foto",
      description: "Abre uma foto de que gostes, usa o conta-gotas e guarda 5 cores. Fica com uma paleta pronta para o próximo desenho.",
      emojis: "📷 🎨 🌈",
      minutes: 5,
    },
    {
      key: "digital-art.a.silhouette-creatures",
      interestSlug: "digital-art",
      title: "Inventa 6 criaturas só com silhuetas pretas",
      shortTitle: "6 criaturas em silhueta",
      description: "Manchas rápidas a preto, sem pormenores. Ótimo para soltar a imaginação e treinar formas fortes.",
      emojis: "🐉 🖤 ✨",
      minutes: 8,
    },
    {
      key: "digital-art.a.gesture-poses",
      interestSlug: "digital-art",
      title: "Faz 10 poses de gesto de 30 segundos",
      shortTitle: "10 gestos de 30 segundos",
      description: "Procura fotos de pessoas em movimento e capta só a linha de ação. Rápido, solto e muito bom para aquecer.",
      emojis: "🏃 💃 ⏱️",
      minutes: 6,
    },
  ],
};

export default content;
