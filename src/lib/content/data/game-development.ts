import type { InterestContent } from "../types";

// Desenvolvimento de Jogos — percurso de ~1 ano, exercícios práticos (Aprender → Experimentar → Criar → Partilhar → Refletir)
// e atividades rápidas. Ferramentas gratuitas/acessíveis: Godot, Scratch, PICO-8 (ou TIC-80), papel e lápis.
const content: InterestContent = {
  roadmap: {
    interestSlug: "game-development",
    estimatedMonths: 12,
    stages: [
      {
        title: "Conhecer o motor de jogo",
        description: "Explorar o Godot, o Scratch ou o PICO-8 até perceberes onde vivem as cenas, os objetos e o código.",
      },
      {
        title: "Fundamentos: movimento, input e colisões",
        description: "Perceber o ciclo de jogo e pôr uma personagem a mexer-se, a saltar e a tocar no mundo.",
      },
      {
        title: "Primeiros jogos completos",
        description: "Terminar jogos pequeninos com início, objetivo e fim — mais vale um jogo simples acabado do que um grande a meio.",
      },
      {
        title: "Sensação de jogo e design de níveis",
        description: "Dar peso e resposta aos controlos, e desenhar níveis que ensinam sem precisar de texto.",
      },
      {
        title: "Arte, som e identidade",
        description: "Escolher uma paleta, criar efeitos sonoros e dar ao teu jogo uma personalidade própria.",
      },
      {
        title: "Um projeto mais ambicioso",
        description: "Planear com âmbito realista, testar com outras pessoas e levar um jogo maior até ao fim.",
      },
      {
        title: "Publicar e partilhar",
        description: "Pôr o teu jogo nas mãos de outras pessoas, numa página bonita, e aprender com quem joga.",
      },
    ],
  },
  exercises: [
    // ── Etapa 0 · Conhecer o motor de jogo ───────────────────────────────────
    {
      key: "game-development.s0.engine-tour",
      interestSlug: "game-development",
      stageIndex: 0,
      title: "Visita guiada ao motor: uma cena vazia",
      objective: "Criar um projeto, perceber onde estão a cena, os objetos e o código, e correr o jogo pela primeira vez.",
      learn:
        "Todos os motores organizam um jogo em peças que se encaixam. No Godot, tudo são nós (nodes) dentro de cenas; no Scratch, são atores (sprites) com os seus blocos; no PICO-8, há um editor de código, um de sprites e um de mapa. Antes de fazer um jogo, vale a pena saber onde está cada coisa e como se carrega no 'play'. Não precisas de perceber tudo: basta saberes encontrar o caminho de volta.",
      steps: [
        "Instala ou abre o motor que escolheste e cria um projeto novo",
        "Adiciona um objeto visível ao ecrã (um sprite, um ícone, um quadrado)",
        "Corre o jogo e confirma que o objeto aparece",
        "Escreve num papel o nome de 3 painéis e para que servem",
      ],
      createPrompt: "Faz uma 'cena' com 3 objetos colocados à tua escolha e corre-a. Tira uma captura de ecrã do editor e do jogo a correr.",
      reflectPrompt: "Que parte do motor te pareceu mais confusa? E qual te deu vontade de explorar mais?",
      hints: [
        "Se carregas no 'play' e o ecrã aparece vazio, o motor pode não saber qual é a cena principal a abrir.",
        "No Godot, procura nas definições do projeto a opção 'cena principal' (Main Scene); no Scratch, confirma que o ator não está escondido.",
        "Move o objeto para o centro da área visível (a moldura da câmara ou do palco) e corre outra vez. O que muda?",
      ],
      durationMin: 20,
    },
    {
      key: "game-development.s0.first-script",
      interestSlug: "game-development",
      stageIndex: 0,
      title: "O primeiro código: algo que mexe sozinho",
      objective: "Escrever o teu primeiro script e ver um objeto a mover-se continuamente pelo ecrã.",
      learn:
        "Um jogo é um ciclo que se repete muitas vezes por segundo: lê o que aconteceu, atualiza o estado e desenha. No Godot isso vive em _process(delta); no PICO-8, em _update() e _draw(); no Scratch, num bloco 'para sempre'. Se somares um pouco à posição de um objeto em cada volta do ciclo, ele anda. O delta é o tempo desde a última volta: multiplicar a velocidade por ele faz o movimento ser igual em computadores rápidos e lentos.",
      steps: [
        "Junta um script (ou blocos) ao objeto que criaste",
        "Em cada volta do ciclo, soma um valor pequeno à posição horizontal",
        "Corre e observa o objeto a deslocar-se",
        "Muda o valor da velocidade 3 vezes e vê o efeito",
      ],
      createPrompt: "Faz um objeto atravessar o ecrã e reaparecer do outro lado quando sai pela borda.",
      reflectPrompt: "O que aconteceu da primeira vez que correste o código? O erro (se houve) ensinou-te alguma coisa?",
      hints: [
        "Se o objeto não se mexe, o código pode não estar dentro do ciclo que corre todas as vezes — ou o script não está ligado ao objeto.",
        "Compara a posição atual com a largura do ecrã: o que deve acontecer quando a passa?",
        "Imprime a posição na consola (print, printh ou 'diz') durante uns segundos. Os números mostram o que o objeto está a fazer.",
      ],
      durationMin: 25,
    },
    {
      key: "game-development.s0.remix-example",
      interestSlug: "game-development",
      stageIndex: 0,
      title: "Remistura um jogo de exemplo",
      objective: "Abrir um jogo feito por outra pessoa e mudar 3 coisas para perceber como funciona por dentro.",
      learn:
        "Ler o código de outra pessoa é uma das formas mais rápidas de aprender. O Scratch deixa ver o interior de qualquer projeto partilhado, o PICO-8 tem os cartuchos abertos no SPLORE, e o Godot tem projetos de demonstração oficiais na Asset Library. Mudar um número e ver o que acontece é investigação a sério: estás a fazer perguntas ao jogo.",
      steps: [
        "Escolhe um jogo de exemplo simples e corre-o tal como está",
        "Encontra o valor que controla a velocidade ou o salto e altera-o",
        "Troca uma imagem ou uma cor por outra tua",
        "Muda uma regra (pontos, vidas, tempo) e testa",
      ],
      createPrompt: "Cria a tua versão do exemplo com 3 alterações que o tornam diferente, e descreve-as numa frase cada.",
      reflectPrompt: "Que parte do código conseguiste perceber só por experimentar? O que ainda é um mistério?",
      hints: [
        "Se não encontras o valor certo, procura por números isolados no código ou por nomes como speed, jump ou gravity.",
        "Usa a pesquisa do editor (Ctrl/Cmd+F) e muda um número de cada vez — mudar vários ao mesmo tempo esconde a causa.",
        "Põe um valor exagerado (dez vezes maior) para ver claramente o que ele controla, e depois volta a um valor razoável.",
      ],
      durationMin: 30,
    },

    // ── Etapa 1 · Fundamentos: movimento, input e colisões ────────────────────
    {
      key: "game-development.s1.player-movement",
      interestSlug: "game-development",
      stageIndex: 1,
      title: "Uma personagem que responde ao teclado",
      objective: "Mover uma personagem em 4 direções com o teclado ou o comando, à mesma velocidade em todas.",
      learn:
        "O input é a ligação entre a pessoa e o jogo. Em vez de verificares cada tecla em separado, é útil calcular uma direção: horizontal = direita − esquerda, vertical = baixo − cima. No Godot, Input.get_vector() faz isto por ti; no PICO-8, usas btn(0) a btn(3). Um detalhe clássico: na diagonal, somar as duas direções faz a personagem andar mais depressa — normalizar o vetor resolve.",
      steps: [
        "Lê as 4 direções e guarda-as numa direção (x, y)",
        "Multiplica a direção pela velocidade e move a personagem",
        "Testa andar na diagonal e repara na velocidade",
        "Impede a personagem de sair do ecrã",
      ],
      createPrompt: "Faz uma pequena sala onde a personagem anda livremente sem sair dos limites, com movimento igual em todas as direções.",
      reflectPrompt: "A personagem parece pesada ou leve? Que número mudarias para ela parecer diferente?",
      hints: [
        "Se na diagonal anda mais rápido, é porque o vetor (1, 1) é mais comprido do que (1, 0).",
        "Procura como normalizar um vetor no teu motor (no Godot, .normalized(); o get_vector já o limita por ti).",
        "Imprime o comprimento do vetor de direção enquanto andas na diagonal. Qual é o valor? E depois de normalizado?",
      ],
      durationMin: 25,
    },
    {
      key: "game-development.s1.gravity-jump",
      interestSlug: "game-development",
      stageIndex: 1,
      title: "Gravidade e salto",
      objective: "Fazer uma personagem cair, aterrar numa plataforma e saltar só quando está no chão.",
      learn:
        "A gravidade é uma aceleração: em cada volta do ciclo, a velocidade vertical aumenta um pouco, e a posição muda com essa velocidade. Saltar é dar de repente uma velocidade para cima, que a gravidade vai travando. No Godot, um CharacterBody2D com move_and_slide() trata das colisões e is_on_floor() diz-te se podes saltar. Separar velocidade de posição é o que faz o movimento parecer natural.",
      steps: [
        "Cria um chão com colisão e uma personagem por cima",
        "Soma a gravidade à velocidade vertical em cada volta",
        "Ao carregar no botão de salto, dá uma velocidade para cima",
        "Permite saltar apenas quando a personagem está no chão",
      ],
      createPrompt: "Monta um pequeno percurso com 3 plataformas a alturas diferentes que dá para atravessar a saltar.",
      reflectPrompt: "O salto parece flutuante ou seco? Experimentaste mudar a gravidade ou a força do salto?",
      hints: [
        "Se a personagem cai através do chão, uma das duas peças pode não ter forma de colisão — ou estão em camadas de colisão diferentes.",
        "Confirma que o chão tem uma CollisionShape (ou equivalente) e que estás a usar a função de mover com colisões, não a mudar a posição diretamente.",
        "Experimenta uma gravidade maior quando a personagem está a descer do que quando está a subir. Como se sente o salto?",
      ],
      durationMin: 30,
    },
    {
      key: "game-development.s1.collect-and-score",
      interestSlug: "game-development",
      stageIndex: 1,
      title: "Apanhar moedas e contar pontos",
      objective: "Detetar quando a personagem toca num objeto, fazê-lo desaparecer e mostrar a pontuação.",
      learn:
        "Nem todas as colisões servem para bloquear: algumas só servem para avisar. No Godot, uma Area2D emite o sinal body_entered quando algo entra nela; no Scratch, usas 'se estiver a tocar em'. É assim que se fazem moedas, armadilhas e portas. A pontuação é só uma variável que aumenta e um texto no ecrã que a mostra.",
      steps: [
        "Cria uma moeda que deteta quando a personagem lhe toca",
        "Quando isso acontece, soma 1 aos pontos e remove a moeda",
        "Mostra a pontuação num texto no canto do ecrã",
        "Espalha 5 moedas pelo nível",
      ],
      createPrompt: "Faz um nível onde apanhar todas as moedas mostra a mensagem 'Conseguiste!'.",
      reflectPrompt: "Como decidiste onde colocar as moedas? Alguma ficou demasiado fácil ou impossível?",
      hints: [
        "Se a moeda não reage, verifica se o sinal (ou o bloco 'se tocar') está mesmo ligado ao código que corre.",
        "Põe um print dentro da função que trata o contacto: se não aparece nada na consola, o problema está antes do código dos pontos.",
        "Conta quantas moedas existem no início e compara com os pontos. Quando os dois valores forem iguais, o que deve acontecer?",
      ],
      durationMin: 30,
    },
    {
      key: "game-development.s1.game-states",
      interestSlug: "game-development",
      stageIndex: 1,
      title: "Ecrã inicial, jogo e fim",
      objective: "Organizar o jogo em estados (início, a jogar, fim) e passar de um para o outro.",
      learn:
        "Quase todos os jogos têm o mesmo esqueleto: um ecrã de início, o jogo em si e um ecrã de fim que permite recomeçar. Podes fazer isto com uma variável de estado (\"inicio\", \"jogo\", \"fim\") e decidir o que atualizar e desenhar consoante o valor. No Godot, também podes ter cenas diferentes e trocar com get_tree().change_scene_to_file().",
      steps: [
        "Cria uma variável que guarda o estado atual",
        "No início, mostra o título e espera por uma tecla",
        "Quando a pessoa perde ou ganha, muda para o estado de fim",
        "No fim, permite recomeçar com uma tecla",
      ],
      createPrompt: "Junta estados ao teu nível das moedas: título, jogo com tempo limite e ecrã final com a pontuação.",
      reflectPrompt: "Recomeçar o jogo repôs tudo como devia? O que ficou 'preso' do jogo anterior?",
      hints: [
        "Se ao recomeçar a pontuação continua igual, há valores que não estão a ser repostos.",
        "Junta numa só função (por exemplo, reiniciar()) tudo o que tem de voltar ao valor inicial.",
        "Joga duas partidas seguidas e anota cada coisa que está diferente na segunda. Cada uma é uma linha que falta na função.",
      ],
      durationMin: 35,
    },

    // ── Etapa 2 · Primeiros jogos completos ──────────────────────────────────
    {
      key: "game-development.s2.pong-remake",
      interestSlug: "game-development",
      stageIndex: 2,
      title: "Recria o Pong do início ao fim",
      objective: "Fazer um jogo clássico completo: duas raquetes, uma bola, pontuação e vencedor.",
      learn:
        "Recriar clássicos é um treino usado por muitos criadores de jogos, porque as regras já estão resolvidas e podes concentrar-te em construir. O Pong tem tudo o que importa: input, movimento, colisões, pontuação e condição de vitória. A bola ressalta invertendo a velocidade num dos eixos; fazer o ângulo depender do sítio onde bate na raquete torna o jogo muito mais interessante.",
      steps: [
        "Cria as duas raquetes e controla-as com teclas diferentes",
        "Faz a bola mover-se e ressaltar nas paredes e raquetes",
        "Conta um ponto quando a bola passa uma raquete e repõe-na no centro",
        "Termina a partida quando alguém chega a 5 pontos",
      ],
      createPrompt: "Termina o teu Pong e acrescenta uma regra tua (a bola acelera, as raquetes encolhem, aparecem obstáculos…).",
      reflectPrompt: "Qual foi a parte que mais demorou? A tua regra nova tornou o jogo mais divertido ou só diferente?",
      hints: [
        "Se a bola fica 'colada' à raquete, ela pode estar a colidir várias vezes seguidas e a inverter a direção de cada vez.",
        "Depois de ressaltar, empurra a bola para fora da raquete ou só inverte a direção se ela se estiver a aproximar.",
        "Calcula a distância entre o centro da raquete e o ponto de contacto, e usa esse valor para mudar o ângulo. O que sentes ao jogar?",
      ],
      durationMin: 60,
    },
    {
      key: "game-development.s2.one-screen-game",
      interestSlug: "game-development",
      stageIndex: 2,
      title: "Um jogo de um só ecrã",
      objective: "Desenhar e terminar um jogo original que cabe num único ecrã, com uma só mecânica principal.",
      learn:
        "Limitar o espaço é a melhor forma de terminar. Um jogo de um ecrã obriga-te a escolher uma mecânica e a explorá-la a fundo: fugir de inimigos, apanhar objetos a cair, defender um ponto. Escreve a ideia numa frase com verbo ('Desvia-te de meteoros enquanto apanhas estrelas'). Se não cabe numa frase, ainda é grande demais.",
      steps: [
        "Escreve a ideia do jogo numa só frase com um verbo",
        "Faz o protótipo mais feio possível que já se possa jogar",
        "Junta uma forma de perder e uma forma de ganhar pontos",
        "Pede a alguém para jogar 2 minutos sem lhe explicares nada",
      ],
      createPrompt: "Termina o jogo com título, ecrã de fim e pelo menos uma forma de ficar mais difícil com o tempo.",
      reflectPrompt: "O que a pessoa que jogou fez de diferente do que esperavas?",
      hints: [
        "Se o jogo não tem graça, muitas vezes falta tensão: uma ameaça, um limite de tempo ou uma escolha.",
        "Pergunta-te: o que obriga o jogador a mexer-se? E o que o recompensa por arriscar?",
        "Duplica a velocidade dos inimigos durante 5 minutos de teste, e depois reduz para metade. Qual destes extremos é mais divertido, e porquê?",
      ],
      durationMin: 90,
    },
    {
      key: "game-development.s2.finish-checklist",
      interestSlug: "game-development",
      stageIndex: 2,
      title: "A lista do 'terminado'",
      objective: "Pegar num jogo inacabado e levá-lo ao ponto em que outra pessoa o consegue jogar sozinha.",
      learn:
        "Um jogo 'terminado' não é um jogo perfeito: é um jogo que alguém consegue abrir, perceber, jogar e fechar sem a tua ajuda. Isso exige coisas que raramente são divertidas de fazer — menu, instruções, recomeçar, sair — mas que fazem toda a diferença. Terminar pequenos jogos é a competência que mais separa quem faz jogos de quem quer fazer jogos.",
      steps: [
        "Escolhe um dos teus jogos a meio (ou o jogo das moedas)",
        "Faz uma lista: título, instruções, recomeçar, fim, exportar",
        "Risca um item de cada vez, do mais simples para o mais difícil",
        "Exporta uma versão que corre fora do editor",
      ],
      createPrompt: "Exporta o jogo (executável, HTML5 ou cartucho) e partilha-o com uma pessoa para jogar sem ti.",
      reflectPrompt: "Qual dos itens da lista adiavas mais? Como te sentiste ao ver o jogo a correr fora do editor?",
      hints: [
        "Se a exportação falha, normalmente faltam os modelos de exportação (export templates) ou uma definição da plataforma.",
        "No Godot, abre Projeto → Exportar e lê a mensagem a vermelho; no PICO-8, experimenta EXPORT com o nome do ficheiro .html.",
        "Exporta primeiro um projeto vazio. Se esse funcionar, o problema está no teu jogo; se não, está na configuração.",
      ],
      durationMin: 45,
    },

    // ── Etapa 3 · Sensação de jogo e design de níveis ────────────────────────
    {
      key: "game-development.s3.juice-it",
      interestSlug: "game-development",
      stageIndex: 3,
      title: "Dá sumo ao teu jogo",
      objective: "Tornar uma ação simples (saltar, apanhar, bater) mais satisfatória sem mudar as regras.",
      learn:
        "Chama-se 'game feel' (ou 'juice') à sensação de que o jogo responde a ti. Pequenos efeitos fazem uma grande diferença: esticar e achatar a personagem ao saltar e aterrar, partículas ao apanhar algo, um tremor de ecrã curto num impacto, uma pausa de poucos centésimos de segundo quando algo bate (hit stop) e, claro, som. O segredo é a moderação: demasiado efeito cansa.",
      steps: [
        "Escolhe uma única ação do teu jogo",
        "Junta-lhe 3 efeitos: visual, movimento e som",
        "Grava 10 segundos antes e depois",
        "Retira o efeito que menos acrescenta",
      ],
      createPrompt: "Faz uma versão 'com sumo' do teu jogo de um ecrã e partilha um vídeo curto antes/depois.",
      reflectPrompt: "Que efeito fez mais diferença do que esperavas? Algum tornou o jogo mais confuso?",
      hints: [
        "Se os efeitos parecem exagerados, provavelmente duram demasiado: a maioria funciona melhor com 0,1 a 0,2 segundos.",
        "Usa interpolações (Tween no Godot) para escalar a personagem e voltar ao tamanho normal rapidamente.",
        "Liga e desliga cada efeito com uma tecla durante o teste. Joga 30 segundos com cada um e decide qual fica.",
      ],
      durationMin: 45,
    },
    {
      key: "game-development.s3.teach-without-text",
      interestSlug: "game-development",
      stageIndex: 3,
      title: "Um nível que ensina sem palavras",
      objective: "Desenhar um nível que apresenta uma mecânica, deixa praticá-la em segurança e depois a desafia.",
      learn:
        "Os bons níveis ensinam pelo espaço. Uma estrutura clássica tem 4 momentos: apresentar a mecânica num sítio seguro, praticá-la com um pequeno risco, combiná-la com algo já conhecido e, por fim, uma reviravolta que testa o que se aprendeu. Se a pessoa precisa de ler instruções para avançar, o nível ainda não está a fazer o trabalho todo.",
      steps: [
        "Escolhe uma mecânica (um salto duplo, uma plataforma que cai…)",
        "Desenha o nível em papel nos 4 momentos: apresentar, praticar, combinar, surpreender",
        "Constrói-o no motor sem nenhum texto de ajuda",
        "Observa alguém a jogar sem dizer nada",
      ],
      createPrompt: "Constrói um nível curto (1 a 3 minutos) que ensina uma mecânica só através do espaço.",
      reflectPrompt: "Onde é que a pessoa hesitou? Isso foi bom desafio ou falta de clareza?",
      hints: [
        "Se a pessoa falha logo no início, o primeiro encontro com a mecânica pode ter consequências a mais.",
        "Na primeira vez que a mecânica aparece, garante que falhar não custa quase nada (cai num sítio seguro, recomeça perto).",
        "Coloca uma recompensa visível (uma moeda, uma porta) do outro lado do obstáculo. A pessoa experimenta mais sozinha?",
      ],
      durationMin: 60,
    },
    {
      key: "game-development.s3.forgiving-controls",
      interestSlug: "game-development",
      stageIndex: 3,
      title: "Controlos generosos: coyote time e buffer de salto",
      objective: "Tornar o salto mais justo com duas técnicas invisíveis que quase todos os bons jogos de plataformas usam.",
      learn:
        "Às vezes a pessoa carrega em 'saltar' uns milissegundos depois de sair da plataforma, ou um pouco antes de aterrar. Para ela, carregou a tempo. O 'coyote time' deixa saltar durante uma fração de segundo depois de sair do chão; o 'jump buffer' guarda o pedido de salto durante um instante e executa-o quando a personagem aterra. Ninguém repara que existem, mas toda a gente repara quando faltam.",
      steps: [
        "Guarda há quanto tempo a personagem tocou no chão pela última vez",
        "Permite saltar se isso foi há menos de ~0,1 s",
        "Guarda há quanto tempo foi carregado o botão de salto",
        "Se aterrar pouco depois desse pedido, salta automaticamente",
      ],
      createPrompt: "Faz um percurso de saltos exigentes e compara-o com e sem estas técnicas.",
      reflectPrompt: "Notaste diferença ao jogar? Que valor de tempo pareceu mais natural?",
      hints: [
        "Se a personagem consegue saltar no ar várias vezes, o temporizador do chão não está a ser anulado depois do salto.",
        "Depois de saltar, põe o temporizador de 'tempo desde o chão' num valor que já não permita saltar outra vez.",
        "Experimenta 0,05 s, 0,1 s e 0,2 s. A partir de que valor começa a parecer batota?",
      ],
      durationMin: 40,
      minExperience: "some",
    },

    // ── Etapa 4 · Arte, som e identidade ─────────────────────────────────────
    {
      key: "game-development.s4.limited-palette",
      interestSlug: "game-development",
      stageIndex: 4,
      title: "Arte com paleta limitada",
      objective: "Dar coerência visual ao teu jogo usando no máximo 8 a 16 cores e sprites pequenos.",
      learn:
        "Uma paleta limitada é o atalho mais rápido para um jogo parecer coerente. O PICO-8 só tem 16 cores, e é por isso que tantos jogos feitos nele parecem bonitos. Escolhe cores com papéis claros: fundo (calmo, pouco contraste), elementos do cenário, personagem (a mais legível) e perigos (a que mais salta à vista). O jogador deve perceber o que é perigoso só pela cor.",
      steps: [
        "Escolhe uma paleta pronta (por exemplo, no Lospec) ou define 8 cores tuas",
        "Atribui um papel a cada grupo de cores: fundo, cenário, jogador, perigo",
        "Redesenha a personagem e um inimigo em 16×16 píxeis",
        "Vê o jogo em tons de cinzento para testar o contraste",
      ],
      createPrompt: "Aplica a paleta a todo o teu jogo de um ecrã e partilha uma captura antes e depois.",
      reflectPrompt: "O que a paleta te obrigou a decidir que antes deixavas ao acaso?",
      hints: [
        "Se a personagem se perde no cenário, as duas devem estar com valores de luminosidade parecidos.",
        "Tira uma captura e converte-a para preto e branco: o jogador continua a destacar-se?",
        "Escurece o fundo um passo e clareia a personagem um passo. Compara as duas capturas lado a lado.",
      ],
      durationMin: 45,
    },
    {
      key: "game-development.s4.sound-effects",
      interestSlug: "game-development",
      stageIndex: 4,
      title: "Efeitos sonoros feitos por ti",
      objective: "Criar 5 efeitos sonoros para as ações principais e perceber como o som muda a sensação de jogo.",
      learn:
        "O som é metade do 'feedback' de um jogo. Ferramentas gratuitas como o sfxr/jsfxr ou o editor de som do PICO-8 geram efeitos retro em segundos. Também podes gravar sons reais com o telemóvel (um estalar de dedos, uma colher a bater num copo) e editá-los no Audacity. Sons curtos e com um ataque rápido parecem mais responsivos.",
      steps: [
        "Lista as 5 ações mais importantes do teu jogo",
        "Cria ou grava um som para cada uma",
        "Liga cada som à ação no código",
        "Ajusta os volumes para nenhum som abafar os outros",
      ],
      createPrompt: "Junta os 5 sons ao teu jogo e grava um clipe curto a mostrá-los.",
      reflectPrompt: "Que ação ganhou mais vida com o som? Algum som ficou irritante ao fim de várias repetições?",
      hints: [
        "Se um som se torna irritante, é provável que se repita sempre exatamente igual.",
        "Varia ligeiramente o tom (pitch) de cada vez que o som toca — no Godot, pitch_scale num AudioStreamPlayer.",
        "Toca o mesmo som 20 vezes seguidas com e sem variação de tom. Qual aguentas melhor?",
      ],
      durationMin: 40,
    },
    {
      key: "game-development.s4.game-identity",
      interestSlug: "game-development",
      stageIndex: 4,
      title: "A ficha de identidade do teu jogo",
      objective: "Definir em poucas linhas a emoção, o tom e as referências do teu jogo, e usá-las para decidir.",
      learn:
        "Os jogos memoráveis têm uma identidade clara: sabes o que vais sentir antes de jogar. Uma ficha de identidade simples (emoção principal, 3 palavras de tom, 3 referências e o que o jogo nunca fará) ajuda-te a decidir tudo o resto — cores, música, nome, até a mecânica. Quando estiveres indeciso, volta à ficha.",
      steps: [
        "Escreve a emoção principal que queres provocar",
        "Escolhe 3 palavras de tom e 3 jogos, filmes ou livros de referência",
        "Escreve uma regra: o que o teu jogo nunca vai fazer",
        "Revê o teu jogo e marca o que não encaixa na ficha",
      ],
      createPrompt: "Faz um pequeno painel visual (moodboard) com a ficha, cores e referências e partilha-o.",
      reflectPrompt: "Houve alguma coisa no teu jogo de que gostavas mas que não encaixava na identidade? O que decidiste?",
      hints: [
        "Se a ficha parece genérica ('divertido', 'bonito'), procura emoções mais específicas.",
        "Pensa num momento concreto do jogo e descreve o que o jogador sente nesse segundo.",
        "Muda apenas a música ou a paleta para combinar com outra emoção. O jogo parece outro?",
      ],
      durationMin: 30,
    },

    // ── Etapa 5 · Um projeto mais ambicioso ──────────────────────────────────
    {
      key: "game-development.s5.scope-plan",
      interestSlug: "game-development",
      stageIndex: 5,
      title: "Planear com âmbito realista",
      objective: "Transformar uma ideia grande num plano que consegues mesmo terminar.",
      learn:
        "Quase todos os projetos de jogos demoram mais do que o previsto. Uma técnica útil é dividir as funcionalidades em 3 listas: essencial (sem isto não há jogo), importante (torna-o bom) e extra (se houver tempo). Começa por uma 'vertical slice': um único nível completo, com arte, som e menus, que mostra como o jogo final vai ser. Se essa fatia te parecer grande demais, o jogo inteiro é.",
      steps: [
        "Escreve todas as funcionalidades que imaginas para o jogo",
        "Distribui-as pelas listas essencial, importante e extra",
        "Define a tua vertical slice: um nível do início ao fim",
        "Estima o tempo de cada item essencial e multiplica por 2",
      ],
      createPrompt: "Partilha o teu plano (listas e vertical slice) e pede a alguém que te diga o que cortaria.",
      reflectPrompt: "O que foi mais difícil de pôr na lista 'extra'? Porquê?",
      hints: [
        "Se a lista essencial tem mais de 6 ou 7 itens, provavelmente há lá coisas importantes disfarçadas de essenciais.",
        "Para cada item, pergunta: o jogo ainda se joga sem isto? Se sim, não é essencial.",
        "Imagina que só tens metade do tempo. O que cortarias primeiro? Talvez seja isso que deve sair já.",
      ],
      durationMin: 40,
      minExperience: "some",
    },
    {
      key: "game-development.s5.playtest-loop",
      interestSlug: "game-development",
      stageIndex: 5,
      title: "Ciclo de testes com jogadores",
      objective: "Fazer uma sessão de testes estruturada e transformar o que observas em mudanças concretas.",
      learn:
        "Quem fez o jogo é a pior pessoa para o testar: já sabe tudo. Num teste com jogadores, o teu trabalho é observar em silêncio, sem explicar nem defender. Anota onde a pessoa hesita, se perde ou se diverte. No fim, faz perguntas abertas ('O que achaste que tinhas de fazer ali?'). Os comentários dizem-te que algo está mal; o comportamento diz-te o quê.",
      steps: [
        "Prepara uma versão jogável da tua vertical slice",
        "Pede a 2 ou 3 pessoas que joguem enquanto tu só observas",
        "Anota cada momento de hesitação, confusão ou riso",
        "Escolhe as 3 mudanças com mais impacto e aplica-as",
      ],
      createPrompt: "Partilha as tuas notas do teste e as 3 mudanças que fizeste, com uma captura antes e depois de cada uma.",
      reflectPrompt: "Qual foi a coisa mais surpreendente que viste alguém fazer no teu jogo?",
      hints: [
        "Se te custa ficar calado, escreve num papel 'só observar' e põe-no à tua frente.",
        "Separa o que viste ('saltou 4 vezes no mesmo sítio') do que interpretas ('não percebeu o salto').",
        "Se duas pessoas tropeçaram no mesmo ponto, começa por aí — é quase sempre o problema mais valioso.",
      ],
      durationMin: 60,
      minExperience: "some",
    },
    {
      key: "game-development.s5.mini-jam",
      interestSlug: "game-development",
      stageIndex: 5,
      title: "Uma mini game jam de fim de semana",
      objective: "Criar um jogo completo a partir de um tema num tempo limitado, por tua conta ou com alguém.",
      learn:
        "As game jams (como as que aparecem todas as semanas no itch.io) são eventos em que se faz um jogo sobre um tema em 48 a 72 horas. O tempo curto obriga a decisões rápidas e corta o perfeccionismo. Muitos jogos conhecidos nasceram assim. Não tens de passar noites em claro: um fim de semana tranquilo com horas definidas chega.",
      steps: [
        "Escolhe um tema (de uma jam real ou sorteado por ti)",
        "Passa 30 minutos só a gerar ideias em papel e escolhe a mais pequena",
        "Tem algo jogável ao fim do primeiro dia",
        "No último dia, só corriges, polis e publicas",
      ],
      createPrompt: "Publica o teu jogo da jam e partilha-o na comunidade com o tema e o tempo que demoraste.",
      reflectPrompt: "O limite de tempo ajudou-te ou bloqueou-te? O que farias de diferente na próxima?",
      hints: [
        "Se ao fim do primeiro dia ainda não há nada jogável, a ideia provavelmente é grande demais.",
        "Corta a ideia até caber numa só mecânica e num só ecrã — podes sempre crescer depois.",
        "Marca a meio da jam um 'congelamento' de funcionalidades: a partir daí, só polimento e correções. Como muda o teu foco?",
      ],
      durationMin: 120,
      minExperience: "some",
    },

    // ── Etapa 6 · Publicar e partilhar ───────────────────────────────────────
    {
      key: "game-development.s6.itch-page",
      interestSlug: "game-development",
      stageIndex: 6,
      title: "Uma página que dá vontade de jogar",
      objective: "Publicar o teu jogo no itch.io (ou semelhante) com uma página clara e apelativa.",
      learn:
        "Muita gente decide em segundos se vai experimentar um jogo. Uma boa página tem: uma imagem de capa legível, 3 a 5 capturas ou um GIF da ação, uma descrição curta que começa pelo que se faz no jogo, os controlos e a versão para jogar no navegador quando possível. Jogos em HTML5 recebem muito mais jogadores porque não exigem instalação.",
      steps: [
        "Exporta o jogo para a web (HTML5) ou para o teu sistema",
        "Cria uma capa e grava um GIF curto da ação principal",
        "Escreve 3 frases: o que se faz, o que o torna especial, controlos",
        "Publica e testa a página noutro dispositivo",
      ],
      createPrompt: "Publica a página do teu jogo e partilha o link na comunidade a pedir uma opinião concreta.",
      reflectPrompt: "Se só pudesses mostrar uma imagem do teu jogo, qual escolhias? Porquê essa?",
      hints: [
        "Se o jogo não abre no navegador, verifica se carregaste o ficheiro .zip com o index.html na raiz.",
        "No itch.io, marca o ficheiro como 'jogável no navegador' e define o tamanho da janela do jogo.",
        "Mostra a página a alguém durante 10 segundos e pergunta: 'De que trata este jogo?'. A resposta bate certo?",
      ],
      durationMin: 60,
    },
    {
      key: "game-development.s6.postmortem",
      interestSlug: "game-development",
      stageIndex: 6,
      title: "O postmortem do teu jogo",
      objective: "Escrever uma retrospetiva honesta do projeto: o que correu bem, o que correu mal e o que levas daqui.",
      learn:
        "Os estúdios escrevem 'postmortems' no fim de cada jogo para não repetirem os mesmos erros. Não é um exercício de crítica: é uma forma de transformar a experiência em aprendizagem. Uma estrutura simples: 3 coisas que correram bem, 3 que correram mal e 3 que vais fazer de forma diferente no próximo jogo. Partilhá-lo ajuda imensa gente que está a começar.",
      steps: [
        "Revê o teu plano inicial e compara com o que fizeste",
        "Escreve 3 coisas que correram bem e 3 que correram mal",
        "Escreve 3 decisões concretas para o próximo projeto",
        "Junta números simples: tempo gasto, jogadores, comentários",
      ],
      createPrompt: "Partilha o teu postmortem na comunidade para que outras pessoas aprendam com o teu percurso.",
      reflectPrompt: "Olhando para o primeiro exercício deste percurso, o que mudou na forma como fazes jogos?",
      hints: [
        "Se só te ocorrem coisas negativas, procura também as decisões que te pouparam tempo.",
        "Volta às capturas e versões antigas: o progresso nota-se mais quando o vês lado a lado.",
        "Para cada coisa que correu mal, escreve a causa e não só o sintoma. Que hábito novo resolveria essa causa?",
      ],
      durationMin: 40,
    },
  ],
  activities: [
    {
      key: "game-development.a.paper-prototype",
      interestSlug: "game-development",
      title: "Inventa um jogo só com papel e caneta",
      shortTitle: "Um jogo de papel em 10 min",
      description: "Desenha um tabuleiro, define 3 regras e joga uma ronda. Testar ideias em papel é rápido e revela logo o que tem graça.",
      emojis: "📝 🎲 ✏️",
      minutes: 10,
    },
    {
      key: "game-development.a.verb-list",
      interestSlug: "game-development",
      title: "Escreve 10 verbos que dariam um jogo",
      shortTitle: "10 verbos, 10 jogos",
      description: "Saltar, empurrar, esconder, plantar… Cada verbo é uma mecânica à espera. Escolhe o teu favorito para guardar.",
      emojis: "🏃 💡 🎮",
      minutes: 5,
    },
    {
      key: "game-development.a.tweak-a-number",
      interestSlug: "game-development",
      title: "Muda um só número num jogo teu e joga outra vez",
      shortTitle: "Afina um número em 5 min",
      description: "Gravidade, velocidade, tempo… Às vezes um único valor muda completamente a sensação do jogo.",
      emojis: "🔢 🕹️ ✨",
      minutes: 5,
    },
    {
      key: "game-development.a.sprite-sketch",
      interestSlug: "game-development",
      title: "Desenha uma personagem em 16×16 píxeis",
      shortTitle: "Uma personagem em 16×16",
      description: "Pouco espaço, muitas decisões. Ótimo para aprender o que é mesmo essencial numa silhueta.",
      emojis: "👾 🟩 🎨",
      minutes: 10,
    },
    {
      key: "game-development.a.analyse-a-level",
      interestSlug: "game-development",
      title: "Joga o primeiro nível de um jogo e anota o que te ensina",
      shortTitle: "Analisa um 1.º nível",
      description: "Repara em como o jogo te mostra o que fazer sem palavras. Vais começar a ver design em todo o lado.",
      emojis: "🔍 🗺️ 🎮",
      minutes: 10,
    },
    {
      key: "game-development.a.make-a-sound",
      interestSlug: "game-development",
      title: "Cria 3 sons de salto diferentes no jsfxr",
      shortTitle: "3 sons de salto em 5 min",
      description: "Um alegre, um pesado e um estranho. Repara em como cada um muda a personalidade da personagem.",
      emojis: "🔊 🐸 🎛️",
      minutes: 6,
    },
  ],
};

export default content;
