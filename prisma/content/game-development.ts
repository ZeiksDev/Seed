import type { HobbySeed } from "@/lib/exercises/schema";

// Desenvolvimento de Jogos — percurso inicial: o ciclo de jogo e o movimento, gravidade e input,
// colisões, pontos e estados. A lógica é genérica (JavaScript e Python) e serve para qualquer motor.
// O código é mostrado num editor e num terminal simulados: nada é executado.
const hobby: HobbySeed = {
  slug: "game-development",
  name: "Desenvolvimento de Jogos",
  emoji: "🎮",
  tint: "green",
  tagline: "Mecânicas, níveis e jogos jogáveis.",
  description:
    "Percebe como um jogo funciona por dentro com desafios curtos: o ciclo de jogo, o movimento com delta time, a gravidade e o salto, as colisões, a pontuação e os estados do jogo. A lógica é a mesma no Godot, no Unity, no PICO-8 ou num jogo feito no browser, e tudo se resolve dentro da app.",
  position: 70,
  status: "published",
  lessons: [
    {
      key: "game-development-l1",
      title: "O ciclo de jogo e o movimento",
      summary: "Como um jogo se repete muitas vezes por segundo e como se move um objeto de forma igual em qualquer computador.",
      intro:
        "Um jogo é um ciclo que se repete muitas vezes por segundo: lê o input, atualiza o estado do jogo e desenha o ecrã. Cada volta deste ciclo chama-se frame. Para mover um objeto, soma-se a velocidade à posição em cada frame. Se multiplicares a velocidade por dt (o delta time, o tempo em segundos desde o último frame), o objeto anda à mesma velocidade num computador rápido ou lento. Nos exercícios, o código está em JavaScript ou Python simples e o resultado aparece num terminal simulado.",
      estimatedMinutes: 6,
      status: "published",
      exercises: [
        {
          key: "game-development-l1-e1",
          type: "predict_output",
          status: "published",
          title: "Três frames de movimento",
          prompt: "A nave começa em x = 10 e o ciclo corre três frames. Que valor mostra a consola no fim? Escreve só o número.",
          code: "let x = 10;\nconst velocidade = 4;\n\nfor (let frame = 0; frame < 3; frame++) {\n  x = x + velocidade;\n}\n\nconsole.log(x);",
          language: "javascript",
          presentation: "terminal",
          data: {
            mode: "text",
            accepted: ["22"],
            output: "22",
          },
          explanation:
            "O ciclo corre três vezes (frame vale 0, 1 e 2) e, em cada volta, x aumenta 4. Assim, x passa de 10 para 14, 18 e 22. É exatamente isto que acontece num jogo: em cada frame, a posição avança um pouco.",
          hints: [
            "Conta quantas vezes o ciclo corre: frame começa em 0 e para antes de chegar a 3.",
            "Acompanha o valor de x em cada volta: começa em 10, depois…",
          ],
        },
        {
          key: "game-development-l1-e2",
          type: "order_steps",
          status: "published",
          title: "Um frame por dentro",
          prompt: "A personagem anda com as setas do teclado. Ordena o que o jogo faz dentro de um único frame.",
          presentation: "plain",
          data: {
            steps: [
              { id: "input", text: "Ler que teclas estão carregadas" },
              { id: "vel", text: "Calcular a velocidade da personagem a partir dessas teclas" },
              { id: "pos", text: "Somar velocidade × dt à posição da personagem" },
              { id: "draw", text: "Desenhar a personagem na nova posição" },
            ],
          },
          explanation:
            "Cada frame segue a ordem ler → atualizar → desenhar. Primeiro precisas de saber o que a pessoa carregou, depois calculas a velocidade e a nova posição, e só no fim desenhas. Se desenhasses antes de atualizar, o ecrã mostraria sempre a posição do frame anterior.",
          hints: ["Não podes calcular a velocidade sem saberes que teclas estão carregadas.", "O desenho mostra o resultado de tudo o resto."],
        },
        {
          key: "game-development-l1-e3",
          type: "fix_snippet",
          status: "published",
          title: "Rápido demais no computador novo",
          prompt:
            "Este código é chamado uma vez por frame. Num computador que corre o jogo a 144 frames por segundo, a personagem percorre, no mesmo tempo, mais do dobro da distância que percorre num computador a 60. Qual é a correção certa?",
          code: "velocidade = 120  # píxeis por segundo\n\ndef atualizar(x, dt):\n    x = x + velocidade\n    return x",
          language: "python",
          presentation: "editor",
          data: {
            mode: "choice",
            correct: "a",
            line: 4,
            options: [
              {
                id: "a",
                text: "Na linha 4, multiplicar a velocidade por dt: x = x + velocidade * dt",
                feedback: "Isso mesmo! Assim, a distância percorrida depende do tempo que passou e não do número de frames.",
              },
              {
                id: "b",
                text: "Na linha 1, baixar a velocidade para 50",
                feedback: "A personagem ficaria mais lenta em todos os computadores, mas a diferença entre o rápido e o lento continuava.",
              },
              {
                id: "c",
                text: "Na linha 4, dividir pela duração do frame: x = x + velocidade / dt",
                feedback: "Como dt é um número pequeno (cerca de 0,016 s), dividir por ele faria a personagem disparar para fora do ecrã.",
              },
              {
                id: "d",
                text: "Na linha 5, devolver x * dt",
                feedback: "Isto multiplica a posição inteira, não a velocidade: a personagem saltaria para perto de x = 0.",
              },
            ],
            fixedCode: "velocidade = 120  # píxeis por segundo\n\ndef atualizar(x, dt):\n    x = x + velocidade * dt\n    return x",
          },
          explanation:
            "Sem dt, a personagem avança 120 píxeis por frame, por isso quanto mais frames por segundo, mais depressa anda. Com velocidade * dt, avança 120 píxeis por segundo em qualquer computador: muitos frames pequenos ou poucos frames grandes dão a mesma distância.",
          hints: [
            "O comentário diz que a velocidade está em píxeis por segundo. Onde entra o tempo no cálculo?",
            "O parâmetro dt é recebido pela função mas nunca é usado.",
          ],
        },
        {
          key: "game-development-l1-e4",
          type: "fill_blank",
          status: "published",
          title: "Do outro lado do ecrã",
          prompt:
            "Quando a nave sai pela direita do ecrã, deve reaparecer do lado esquerdo. Completa a condição usando a constante que guarda a largura do ecrã.",
          code: "const LARGURA = 320;\nlet x = 330;\n\nif (x > ___) {\n  x = 0;\n}",
          language: "javascript",
          presentation: "editor",
          data: {
            blanks: [{ accepted: ["LARGURA", "320"] }],
          },
          explanation:
            "A nave saiu do ecrã quando x passa a largura, por isso a condição é x > LARGURA. Usar a constante em vez de escrever 320 diretamente torna o código mais fácil de ler e, se mudares o tamanho do ecrã, só tens de alterar uma linha.",
          hints: ["O ecrã começa em x = 0 e acaba na sua largura.", "O nome da constante está na primeira linha."],
        },
      ],
    },
    {
      key: "game-development-l2",
      title: "Input, gravidade e saltos",
      summary: "Transformar teclas numa direção, fazer a personagem cair com gravidade e saltar só quando está no chão.",
      intro:
        "Para o movimento horizontal, é prático calcular uma direção: direita − esquerda, em que cada tecla vale 1 se estiver carregada e 0 se não estiver. A gravidade é uma aceleração: em cada frame, soma-se um pouco à velocidade vertical, e depois essa velocidade muda a posição. Na maioria dos motores 2D, o eixo y cresce para baixo, por isso cair é aumentar y. Saltar é dar de repente uma velocidade para cima, e só deve ser possível quando a personagem está no chão.",
      estimatedMinutes: 7,
      status: "published",
      exercises: [
        {
          key: "game-development-l2-e1",
          type: "predict_output",
          status: "published",
          title: "A gravidade a acumular",
          prompt: "A personagem começa parada e começa a cair. O que mostra a consola durante estes três frames?",
          code: "vy = 0\ngravidade = 2\n\nfor frame in range(3):\n    vy = vy + gravidade\n    print(vy)",
          language: "python",
          presentation: "terminal",
          data: {
            mode: "choice",
            correct: "b",
            options: [
              {
                id: "a",
                text: "2, 2, 2 (uma linha cada)",
                feedback: "Isso seria verdade se vy voltasse a 0 em cada frame. Mas vy guarda o valor anterior e vai acumulando.",
              },
              {
                id: "b",
                text: "2, 4, 6 (uma linha cada)",
                feedback: "Certo! Em cada frame, a velocidade de queda aumenta 2.",
              },
              {
                id: "c",
                text: "0, 2, 4 (uma linha cada)",
                feedback: "O print vem depois da soma, por isso o primeiro valor mostrado já é 2.",
              },
              {
                id: "d",
                text: "Só 6",
                feedback: "O print está dentro do ciclo (repara na indentação), por isso corre em cada frame.",
              },
            ],
            output: "2\n4\n6",
          },
          explanation:
            "range(3) dá três voltas e, em cada uma, vy aumenta 2 antes de ser mostrado: 2, 4, 6. É por isso que um objeto em queda vai cada vez mais depressa: a gravidade não muda a posição diretamente, muda a velocidade.",
          hints: ["vy não volta a 0: guarda o valor da volta anterior.", "Repara se o print vem antes ou depois da soma."],
        },
        {
          key: "game-development-l2-e2",
          type: "multiple_choice",
          status: "published",
          title: "Saltar no ar",
          prompt:
            "Num jogo de plataformas, a pessoa consegue carregar outra vez no salto a meio do ar e a personagem acaba por voar pelo nível. Que condição deve ter o salto?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["a"],
            options: [
              {
                id: "a",
                text: "Só saltar se a tecla de salto for carregada e a personagem estiver no chão.",
                feedback: "Exato! Verificar se está no chão impede saltos no ar. Muitos motores têm uma função para isto, como is_on_floor() no Godot.",
              },
              {
                id: "b",
                text: "Aumentar muito a gravidade.",
                feedback: "A personagem cairia mais depressa, mas continuaria a poder saltar no ar se a pessoa carregasse rápido.",
              },
              {
                id: "c",
                text: "Só saltar se a velocidade vertical for maior do que zero.",
                feedback: "Com o y a crescer para baixo, velocidade positiva quer dizer que está a cair, ou seja, no ar. Isto deixava saltar durante a queda.",
              },
              {
                id: "d",
                text: "Permitir apenas um salto por partida.",
                feedback: "Resolvia o voo, mas tornava o jogo impossível: num jogo de plataformas precisas de saltar muitas vezes.",
              },
            ],
          },
          explanation:
            "O salto deve depender de duas coisas ao mesmo tempo: a tecla foi carregada e a personagem está apoiada no chão. Assim, cada salto só começa depois de aterrar. Se mais tarde quiseres um salto duplo, contas os saltos desde a última vez que tocou no chão.",
          hints: ["Pensa no que muda entre estar no chão e estar no ar."],
        },
        {
          key: "game-development-l2-e3",
          type: "fill_blank",
          status: "published",
          title: "Direita menos esquerda",
          prompt:
            "direita e esquerda valem 1 quando a tecla está carregada e 0 quando não está. Completa a linha 2 para que direcao seja 1 a ir para a direita, -1 a ir para a esquerda e 0 com as duas teclas carregadas.",
          code: "// direita e esquerda valem 1 (carregada) ou 0 (não carregada)\nconst direcao = direita ___ esquerda;\nx = x + direcao * velocidade * dt;",
          language: "javascript",
          presentation: "editor",
          data: {
            blanks: [{ accepted: ["-"] }],
          },
          explanation:
            "Com direita - esquerda: só a direita dá 1 - 0 = 1; só a esquerda dá 0 - 1 = -1; as duas juntas dão 0 e a personagem fica parada. Multiplicar esta direção pela velocidade dá o movimento horizontal sem precisares de vários if.",
          hints: ["Experimenta os três casos: só direita, só esquerda e as duas.", "É um operador aritmético de um só carácter."],
        },
        {
          key: "game-development-l2-e4",
          type: "fix_snippet",
          status: "published",
          title: "O chão ao contrário",
          prompt:
            "Neste jogo, o eixo y cresce para baixo e o chão está em y = 200. A personagem é teletransportada para o chão logo que salta e, quando cai, atravessa-o. Escreve a linha 6 corrigida.",
          code: "CHAO_Y = 200\n\ndef atualizar(y, vy, gravidade):\n    vy = vy + gravidade\n    y = y + vy\n    if y < CHAO_Y:\n        y = CHAO_Y\n        vy = 0\n    return y, vy",
          language: "python",
          presentation: "editor",
          data: {
            mode: "text",
            accepted: ["if y > CHAO_Y:", "if y >= CHAO_Y:", "if CHAO_Y < y:", "if CHAO_Y <= y:", "if (y > CHAO_Y):", "if (y >= CHAO_Y):"],
            line: 6,
            fixedCode:
              "CHAO_Y = 200\n\ndef atualizar(y, vy, gravidade):\n    vy = vy + gravidade\n    y = y + vy\n    if y > CHAO_Y:\n        y = CHAO_Y\n        vy = 0\n    return y, vy",
          },
          explanation:
            "Como o y cresce para baixo, a personagem passou o chão quando y fica maior do que CHAO_Y. A condição original (y < CHAO_Y) é verdadeira quando a personagem está no ar, por isso puxava-a para o chão logo no salto e deixava-a cair através dele. Com y > CHAO_Y, só é reposta no chão quando o atravessa.",
          hints: [
            "Se o y cresce para baixo, uma personagem abaixo do chão tem um y maior ou menor do que 200?",
            "Só precisas de trocar um símbolo na linha 6.",
          ],
        },
      ],
    },
    {
      key: "game-development-l3",
      title: "Colisões, pontos e estados",
      summary: "Detetar quando dois objetos se tocam, contar pontos e organizar o jogo em menu, jogo e fim.",
      intro:
        "Muitos jogos detetam colisões com retângulos: dois retângulos tocam-se quando se sobrepõem no eixo x e, ao mesmo tempo, no eixo y. Quando a personagem apanha uma moeda, a pontuação aumenta 1 em relação ao valor que já tinha. Quase todos os jogos se organizam em estados, como \"menu\", \"jogo\" e \"fim\": uma variável guarda o estado atual e decide o que atualizar e desenhar. Ao recomeçar uma partida, tudo o que mudou durante o jogo tem de voltar ao valor inicial.",
      estimatedMinutes: 8,
      status: "published",
      exercises: [
        {
          key: "game-development-l3-e1",
          type: "predict_output",
          status: "published",
          title: "Tocam ou não tocam?",
          prompt: "A função tocam verifica se dois retângulos se sobrepõem. O que mostra a consola?",
          code:
            "function tocam(a, b) {\n  return a.x < b.x + b.largura &&\n         a.x + a.largura > b.x &&\n         a.y < b.y + b.altura &&\n         a.y + a.altura > b.y;\n}\n\nconst jogador = { x: 0, y: 0, largura: 10, altura: 10 };\nconst moeda = { x: 8, y: 20, largura: 4, altura: 4 };\n\nconsole.log(tocam(jogador, moeda));",
          language: "javascript",
          presentation: "terminal",
          data: {
            mode: "choice",
            correct: "b",
            options: [
              {
                id: "a",
                text: "true",
                feedback: "No eixo x sobrepõem-se (o jogador vai de 0 a 10 e a moeda começa em 8), mas falta verificar o eixo y.",
              },
              {
                id: "b",
                text: "false",
                feedback: "Certo! O jogador acaba em y = 10 e a moeda só começa em y = 20: não se tocam na vertical.",
              },
              {
                id: "c",
                text: "undefined",
                feedback: "A função devolve sempre o resultado da comparação, que é true ou false.",
              },
            ],
            output: "false",
          },
          explanation:
            "As quatro comparações têm de ser verdadeiras. No eixo x, 0 < 12 e 10 > 8, por isso há sobreposição. No eixo y, 0 < 24 é verdadeiro, mas 10 > 20 é falso: o jogador acaba antes de a moeda começar. Basta uma comparação falsa para o resultado ser false.",
          hints: [
            "Calcula onde cada retângulo começa e acaba no eixo y.",
            "O operador && só dá true se todas as partes forem verdadeiras.",
          ],
        },
        {
          key: "game-development-l3-e2",
          type: "fix_snippet",
          status: "published",
          title: "Moedas que não somam",
          prompt:
            "A personagem apanha três moedas, mas a consola mostra 1 em vez de 3. Escreve a linha 4 corrigida para que cada moeda some um ponto.",
          code: "let pontos = 0;\n\nfunction apanharMoeda() {\n  pontos = 1;\n}\n\napanharMoeda();\napanharMoeda();\napanharMoeda();\nconsole.log(pontos);",
          language: "javascript",
          presentation: "editor",
          data: {
            mode: "text",
            accepted: ["pontos = pontos + 1;", "pontos += 1;", "pontos++;", "++pontos;", "pontos = 1 + pontos;"],
            line: 4,
            fixedCode:
              "let pontos = 0;\n\nfunction apanharMoeda() {\n  pontos = pontos + 1;\n}\n\napanharMoeda();\napanharMoeda();\napanharMoeda();\nconsole.log(pontos);",
          },
          explanation:
            "pontos = 1 põe a pontuação sempre em 1, por mais moedas que apanhes. Para somar, é preciso partir do valor atual: pontos = pontos + 1 (ou as formas curtas pontos += 1 e pontos++). Depois da correção, a consola mostra 3.",
          hints: ["A linha 4 substitui o valor em vez de o aumentar.", "O novo valor deve depender do valor que pontos já tinha."],
        },
        {
          key: "game-development-l3-e3",
          type: "multiple_choice",
          status: "published",
          title: "Recomeçar a partida",
          prompt:
            "A pessoa perdeu e carrega em \"Jogar outra vez\". O que deve voltar ao valor inicial? Escolhe todas as opções certas.",
          presentation: "plain",
          data: {
            multiple: true,
            correct: ["a", "b", "c", "d"],
            options: [
              { id: "a", text: "A pontuação", feedback: "Sim: cada partida começa com 0 pontos." },
              { id: "b", text: "As vidas", feedback: "Sim: se não as repuseres, a nova partida começa já perdida." },
              { id: "c", text: "A posição da personagem", feedback: "Sim: a personagem deve voltar ao ponto de partida do nível." },
              { id: "d", text: "As moedas já apanhadas", feedback: "Sim: as moedas têm de voltar ao nível para poderem ser apanhadas outra vez." },
              {
                id: "e",
                text: "O recorde (a melhor pontuação de sempre)",
                feedback: "O recorde deve sobreviver entre partidas: é o objetivo a bater. Se o apagares, perde o sentido.",
              },
              {
                id: "f",
                text: "O volume do som escolhido nas definições",
                feedback: "As definições são escolhas da pessoa, não do estado da partida. Repô-las seria irritante.",
              },
            ],
          },
          explanation:
            "Ao recomeçar, repõe-se tudo o que pertence à partida: pontos, vidas, posição e objetos do nível. O que pertence ao jogador ou ao jogo em geral, como o recorde e as definições, deve manter-se. Juntar tudo numa função como reiniciar() evita esquecimentos.",
          hints: ["Há mais do que uma resposta certa.", "Pergunta-te: isto pertence a esta partida ou a todas as partidas?"],
        },
        {
          key: "game-development-l3-e4",
          type: "fill_blank",
          status: "published",
          title: "Fim de jogo",
          prompt:
            "Os estados possíveis são \"menu\", \"jogo\" e \"fim\". Completa a linha 5 para que, quando as vidas chegam a 0, o jogo passe para o ecrã de fim.",
          code:
            'def proximo_estado(estado, tecla, vidas):\n    if estado == "menu" and tecla == "enter":\n        return "jogo"\n    if estado == "jogo" and vidas == 0:\n        return ___\n    if estado == "fim" and tecla == "enter":\n        return "menu"\n    return estado',
          language: "python",
          presentation: "editor",
          data: {
            blanks: [{ accepted: ['"fim"'] }],
          },
          explanation:
            "Os estados são textos (strings), por isso o valor devolvido tem de estar entre aspas, tal como \"jogo\" e \"menu\" nas outras linhas. Sem aspas, o Python procuraria uma variável chamada fim, que não existe. Repara também na última linha: se nenhuma condição se verificar, o estado mantém-se.",
          hints: ["Olha para os outros return da função e copia o formato.", "É texto, por isso precisa de aspas."],
        },
      ],
    },
  ],
  examples: [
    {
      key: "game-development-ex-game-loop",
      title: "Um ciclo de jogo mínimo, comentado",
      body:
        "Um esqueleto de ciclo de jogo no browser, com as três fases de cada frame: ler o input, atualizar e desenhar. O dt é calculado a partir do tempo entre frames, para o movimento ser igual em qualquer computador. O objeto teclas e a função desenhar() são definidos noutra parte do jogo.",
      code:
        "let anterior = performance.now();\nconst jogador = { x: 0, velocidade: 120 }; // píxeis por segundo\n\nfunction frame(agora) {\n  const dt = (agora - anterior) / 1000; // segundos desde o último frame\n  anterior = agora;\n\n  // 1. Ler o input\n  const direcao = (teclas.direita ? 1 : 0) - (teclas.esquerda ? 1 : 0);\n\n  // 2. Atualizar o estado\n  jogador.x = jogador.x + direcao * jogador.velocidade * dt;\n\n  // 3. Desenhar\n  desenhar(jogador);\n\n  requestAnimationFrame(frame); // pede o próximo frame\n}\n\nrequestAnimationFrame(frame);",
      language: "javascript",
      exerciseKey: "game-development-l1-e2",
      status: "published",
    },
  ],
};

export default hobby;
