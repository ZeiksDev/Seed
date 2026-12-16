import type { HobbySeed } from "@/lib/exercises/schema";

// Programação — percurso inicial: variáveis (JavaScript), condições e ciclos (JavaScript), funções e listas (Python).
// O código é mostrado num editor e num terminal simulados: nada é executado.
const hobby: HobbySeed = {
  slug: "programming",
  name: "Programação",
  emoji: "💻",
  tint: "blue",
  tagline: "Criar sites, apps e ferramentas.",
  description:
    "Aprende os blocos base da programação com desafios curtos em JavaScript e Python: variáveis, condições, ciclos, funções e listas. Lês código, prevês o resultado, corriges erros e completas linhas, tudo dentro da app.",
  position: 30,
  status: "published",
  lessons: [
    {
      key: "programming-l1",
      title: "Variáveis e valores",
      summary: "Guardar valores em variáveis, mostrá-los na consola e perceber a diferença entre texto e números.",
      intro:
        "Uma variável é um nome que guarda um valor. Em JavaScript, crias variáveis com let (se o valor vai mudar) ou const (se não vai mudar). A instrução console.log(...) mostra um valor na consola, o terminal onde vês o resultado do programa. Repara no tipo de cada valor: 3 é um número, mas \"3\" entre aspas é texto (uma string).",
      estimatedMinutes: 6,
      status: "published",
      exercises: [
        {
          key: "programming-l1-e1",
          type: "predict_output",
          status: "published",
          title: "Somar pontos",
          prompt: "O que aparece na consola quando este programa corre? Escreve exatamente o que é mostrado.",
          code: "let pontos = 5;\npontos = pontos + 3;\nconsole.log(pontos);",
          language: "javascript",
          presentation: "terminal",
          data: {
            mode: "text",
            accepted: ["8"],
            output: "8",
          },
          explanation:
            "A variável pontos começa em 5. Na linha 2, calcula-se pontos + 3 (que dá 8) e guarda-se o resultado de novo em pontos. Por isso, console.log mostra 8.",
          hints: ["Lê o código linha a linha e acompanha o valor de pontos.", "O sinal = guarda na variável o valor calculado à direita."],
        },
        {
          key: "programming-l1-e2",
          type: "predict_output",
          status: "published",
          title: "Texto mais número",
          prompt: "Repara nas aspas. O que mostra a consola?",
          code: 'const a = "5";\nconst b = 3;\nconsole.log(a + b);',
          language: "javascript",
          presentation: "terminal",
          data: {
            mode: "choice",
            correct: "c",
            options: [
              {
                id: "a",
                text: "8",
                feedback: "Seria 8 se os dois valores fossem números. Mas a é texto, por estar entre aspas.",
              },
              {
                id: "b",
                text: "Um erro, porque não se pode somar texto com números",
                feedback: "Em JavaScript isto não dá erro: o número é convertido em texto e os dois são juntos.",
              },
              {
                id: "c",
                text: "53",
                feedback: "Certo! Com texto, o + junta (concatena) em vez de somar.",
              },
              {
                id: "d",
                text: "5 3",
                feedback: "A concatenação junta os valores tal como estão, sem acrescentar espaços.",
              },
            ],
            output: "53",
          },
          explanation:
            "Como a é a string \"5\", o operador + passa a juntar texto: o número 3 é convertido em \"3\" e o resultado é \"53\". Para somar, terias de converter primeiro, por exemplo com Number(a) + b.",
          hints: ["O que mudam as aspas à volta do 5?"],
        },
        {
          key: "programming-l1-e3",
          type: "fix_snippet",
          status: "published",
          title: "Uma vida a menos",
          prompt:
            "Este código devia tirar uma vida ao jogador e mostrar 2, mas a consola mostra o erro \"TypeError: Assignment to constant variable.\" Qual é a correção certa?",
          code: "const vidas = 3;\nvidas = vidas - 1;\nconsole.log(vidas);",
          language: "javascript",
          presentation: "editor",
          data: {
            mode: "choice",
            correct: "b",
            line: 1,
            options: [
              {
                id: "a",
                text: "Na linha 2, trocar vidas = vidas - 1 por vidas -= 1",
                feedback: "-= continua a ser uma atribuição: com const, o erro mantém-se.",
              },
              {
                id: "b",
                text: "Na linha 1, trocar const por let",
                feedback: "Exato! Com let, a variável pode receber um novo valor.",
              },
              {
                id: "c",
                text: "Na linha 3, trocar console.log por print",
                feedback: "print não existe em JavaScript para isto, e o erro acontece antes, na linha 2.",
              },
              {
                id: "d",
                text: "Na linha 1, pôr o 3 entre aspas",
                feedback: "Assim vidas passaria a ser texto e o erro de atribuição continuaria.",
              },
            ],
            fixedCode: "let vidas = 3;\nvidas = vidas - 1;\nconsole.log(vidas);",
          },
          explanation:
            "Uma variável criada com const não pode receber outro valor. Como vidas vai mudar ao longo do jogo, deve ser criada com let. Depois da correção, a consola mostra 2.",
          hints: ["A mensagem de erro fala numa 'constant variable'.", "Qual das palavras da linha 1 diz que o valor não pode mudar?"],
        },
        {
          key: "programming-l1-e4",
          type: "fill_blank",
          status: "published",
          title: "Olá, mundo",
          prompt: "Completa o código para mostrar a mensagem na consola.",
          code: 'console.___("Olá, mundo!");',
          language: "javascript",
          presentation: "editor",
          data: {
            blanks: [{ accepted: ["log", "info"] }],
          },
          explanation:
            "console.log(...) escreve o valor que lhe passas na consola. É a forma mais simples de ver o que o teu programa está a fazer e vais usá-la muito para encontrar erros.",
          hints: ["É a mesma instrução que usaste nos exercícios anteriores.", "Tem três letras."],
        },
      ],
    },
    {
      key: "programming-l2",
      title: "Condições e ciclos",
      summary: "Tomar decisões com if e else, e repetir instruções com um ciclo for.",
      intro:
        "Com if, o programa só corre um bloco de código se uma condição for verdadeira; else if e else tratam os outros casos, verificados por ordem. Para comparar valores usa-se === (igual) e operadores como >, < e <=. Um ciclo for repete um bloco: for (let i = 0; i < 3; i++) começa em 0, repete enquanto i < 3 e soma 1 a i em cada volta. Numa lista (array), as posições começam em 0.",
      estimatedMinutes: 7,
      status: "published",
      exercises: [
        {
          key: "programming-l2-e1",
          type: "predict_output",
          status: "published",
          title: "Que tempo faz?",
          prompt: "Com temperatura igual a 18, o que mostra a consola?",
          code:
            'const temperatura = 18;\n\nif (temperatura > 25) {\n  console.log("Calor");\n} else if (temperatura > 15) {\n  console.log("Agradável");\n} else {\n  console.log("Frio");\n}',
          language: "javascript",
          presentation: "terminal",
          data: {
            mode: "choice",
            correct: "b",
            options: [
              { id: "a", text: "Calor", feedback: "18 não é maior do que 25, por isso este bloco é saltado." },
              { id: "b", text: "Agradável", feedback: "Certo! 18 falha a primeira condição e cumpre a segunda." },
              {
                id: "c",
                text: "Frio",
                feedback: "O else só corre se nenhuma condição anterior for verdadeira, e 18 > 15 é verdadeiro.",
              },
              {
                id: "d",
                text: "Agradável e Frio, em duas linhas",
                feedback: "Numa cadeia if / else if / else só corre um dos blocos: o primeiro cuja condição é verdadeira.",
              },
            ],
            output: "Agradável",
          },
          explanation:
            "As condições são verificadas por ordem. 18 > 25 é falso, por isso passa-se ao else if; 18 > 15 é verdadeiro, por isso mostra \"Agradável\" e o resto da cadeia é ignorado.",
          hints: ["Verifica as condições de cima para baixo e para na primeira verdadeira."],
        },
        {
          key: "programming-l2-e2",
          type: "predict_output",
          status: "published",
          title: "Contar de dois em dois",
          prompt: "O que mostra a consola quando este ciclo corre?",
          code: "for (let i = 1; i <= 3; i++) {\n  console.log(i * 2);\n}",
          language: "javascript",
          presentation: "terminal",
          data: {
            mode: "choice",
            correct: "b",
            options: [
              { id: "a", text: "1, 2, 3 (uma linha cada)", feedback: "Esses são os valores de i, mas o programa mostra i * 2." },
              { id: "b", text: "2, 4, 6 (uma linha cada)", feedback: "Exato! i vale 1, 2 e 3, e cada valor é multiplicado por 2." },
              {
                id: "c",
                text: "2, 4, 6, 8 (uma linha cada)",
                feedback: "Com i <= 3, o ciclo para depois de i valer 3: não chega a 4.",
              },
              { id: "d", text: "0, 2, 4 (uma linha cada)", feedback: "Aqui o ciclo começa em 1, não em 0." },
            ],
            output: "2\n4\n6",
          },
          explanation:
            "O ciclo começa com i = 1 e repete enquanto i <= 3, somando 1 a cada volta. Corre três vezes (i = 1, 2, 3) e em cada uma mostra i * 2: 2, 4 e 6.",
          hints: ["Escreve os valores de i em cada volta antes de olhares para o console.log."],
        },
        {
          key: "programming-l2-e3",
          type: "fix_snippet",
          status: "published",
          title: "Um undefined a mais",
          prompt:
            "Este ciclo devia mostrar as três frutas, mas no fim aparece também undefined. Escreve a linha 2 corrigida.",
          code: 'const frutas = ["maçã", "pera", "uva"];\nfor (let i = 0; i <= frutas.length; i++) {\n  console.log(frutas[i]);\n}',
          language: "javascript",
          presentation: "editor",
          data: {
            mode: "text",
            line: 2,
            accepted: [
              "for (let i = 0; i < frutas.length; i++) {",
              "for (let i = 0; i < frutas.length; i++)",
              "for (let i = 0; i <= frutas.length - 1; i++) {",
              "for (let i = 0; i <= frutas.length - 1; i++)",
              "for (let i = 0; i < frutas.length; i += 1) {",
              "for (let i = 0; i < frutas.length; i += 1)",
              "for (let i = 0; i < frutas.length; ++i) {",
              "for (let i = 0; i < frutas.length; ++i)",
            ],
            fixedCode: 'const frutas = ["maçã", "pera", "uva"];\nfor (let i = 0; i < frutas.length; i++) {\n  console.log(frutas[i]);\n}',
          },
          explanation:
            "A lista tem 3 elementos, nas posições 0, 1 e 2, e frutas.length vale 3. Com <=, o ciclo também corre com i = 3, uma posição que não existe, e por isso aparece undefined. Com < frutas.length, o ciclo para na última posição válida.",
          hints: [
            "Que posições existem numa lista com 3 elementos, sabendo que se começa a contar no 0?",
            "O problema está no operador de comparação.",
          ],
        },
        {
          key: "programming-l2-e4",
          type: "fill_blank",
          status: "published",
          title: "Comparar respostas",
          prompt: "Completa a condição para que a mensagem só apareça quando a resposta é exatamente \"sim\".",
          code: 'const resposta = "sim";\n\nif (resposta ___ "sim") {\n  console.log("Vamos lá!");\n}',
          language: "javascript",
          presentation: "editor",
          data: {
            blanks: [{ accepted: ["===", "=="] }],
          },
          explanation:
            "Para comparar valores usa-se ===, que verifica se são iguais (no valor e no tipo). Um só = não compara: guarda um valor numa variável. Também existe ==, que funciona aqui, mas === é a escolha mais segura em JavaScript.",
          hints: [
            "Um só = serve para guardar valores, não para comparar.",
            "Em JavaScript, a comparação mais segura verifica o valor e também o tipo.",
          ],
        },
      ],
    },
    {
      key: "programming-l3",
      title: "Funções e listas em Python",
      summary: "Criar funções com def, perceber a indentação e trabalhar com listas e range.",
      intro:
        "Em Python, crias uma função com def, seguido do nome, dos parâmetros entre parênteses e de dois pontos. O corpo da função tem de estar indentado (normalmente 4 espaços): é assim que o Python sabe o que pertence à função. return devolve um valor a quem chamou a função, e print(...) mostra valores no terminal. As listas escrevem-se entre [ ], e range(n) produz os números de 0 até n - 1.",
      estimatedMinutes: 7,
      status: "published",
      exercises: [
        {
          key: "programming-l3-e1",
          type: "predict_output",
          status: "published",
          title: "O dobro, mais um",
          prompt: "O que mostra o terminal? Escreve só o valor.",
          code: "def dobro(n):\n    return n * 2\n\nprint(dobro(4) + 1)",
          language: "python",
          presentation: "terminal",
          data: {
            mode: "text",
            accepted: ["9"],
            output: "9",
          },
          explanation:
            "dobro(4) devolve 4 * 2, ou seja 8. Depois soma-se 1 ao valor devolvido, e print mostra 9.",
          hints: ["Calcula primeiro dobro(4) e só depois o + 1."],
        },
        {
          key: "programming-l3-e2",
          type: "fix_snippet",
          status: "published",
          title: "Falta qualquer coisa",
          prompt:
            "Ao correr este código, o Python mostra \"IndentationError: expected an indented block after function definition on line 1\". Qual é a correção certa?",
          code: 'def saudacao(nome):\nprint("Olá, " + nome)\n\nsaudacao("mundo")',
          language: "python",
          presentation: "editor",
          data: {
            mode: "choice",
            correct: "a",
            line: 2,
            options: [
              {
                id: "a",
                text: "Indentar a linha 2 com 4 espaços, para ficar dentro da função",
                feedback: "Exato! O corpo de uma função tem de estar indentado.",
              },
              {
                id: "b",
                text: "Tirar os dois pontos no fim da linha 1",
                feedback: "Os dois pontos são obrigatórios depois de def. Sem eles terias outro erro.",
              },
              {
                id: "c",
                text: "Trocar print por console.log",
                feedback: "console.log é de JavaScript. Em Python, print está certo.",
              },
              {
                id: "d",
                text: "Pôr a linha 4 também indentada",
                feedback: "A chamada saudacao(\"mundo\") deve ficar fora da função, sem indentação.",
              },
            ],
            fixedCode: 'def saudacao(nome):\n    print("Olá, " + nome)\n\nsaudacao("mundo")',
          },
          explanation:
            "Em Python, a indentação faz parte da sintaxe: é o que indica que uma linha pertence a uma função, a um if ou a um ciclo. Depois de def saudacao(nome):, o Python espera pelo menos uma linha indentada. Com a correção, o programa mostra Olá, mundo.",
          hints: ["Lê a mensagem de erro: o que é que o Python esperava encontrar?"],
        },
        {
          key: "programming-l3-e3",
          type: "fill_blank",
          status: "published",
          title: "Mais um na lista",
          prompt: "Completa a linha 2 para acrescentar \"ovos\" ao fim da lista. No fim, o programa mostra 3.",
          code: 'compras = ["pão", "leite"]\ncompras.___("ovos")\nprint(len(compras))',
          language: "python",
          presentation: "editor",
          data: {
            blanks: [{ accepted: ["append"] }],
          },
          explanation:
            "O método append acrescenta um elemento ao fim de uma lista. Depois de compras.append(\"ovos\"), a lista tem 3 elementos e len(compras) devolve 3.",
          hints: [
            "Procura o método das listas que junta um único elemento no fim.",
            "O nome do método é um verbo inglês que significa 'acrescentar'.",
          ],
        },
        {
          key: "programming-l3-e4",
          type: "predict_output",
          status: "published",
          title: "Até onde vai o range?",
          prompt: "O que mostra o terminal?",
          code: "for i in range(3):\n    print(i)",
          language: "python",
          presentation: "terminal",
          data: {
            mode: "choice",
            correct: "c",
            options: [
              { id: "a", text: "1, 2, 3 (uma linha cada)", feedback: "range começa em 0, não em 1, quando só lhe dás um número." },
              { id: "b", text: "0, 1, 2, 3 (uma linha cada)", feedback: "O número que passas ao range fica de fora: para antes do 3." },
              { id: "c", text: "0, 1, 2 (uma linha cada)", feedback: "Certo! range(3) produz 0, 1 e 2." },
              { id: "d", text: "3", feedback: "O ciclo corre uma vez por cada número do range e mostra cada um." },
            ],
            output: "0\n1\n2",
          },
          explanation:
            "range(3) produz os números de 0 até 3 - 1, ou seja 0, 1 e 2. O ciclo corre três vezes e print mostra cada valor numa linha. Começar no 0 é o mesmo hábito das posições das listas.",
          hints: ["Quantos números produz range(3), e qual é o primeiro?"],
        },
      ],
    },
  ],
  examples: [
    {
      key: "programming-ex-for-loop",
      title: "Um ciclo for, peça a peça",
      body:
        "Referência comentada do ciclo do exercício \"Contar de dois em dois\". As três partes dentro dos parênteses dizem onde começar, até quando repetir e como avançar.",
      code:
        "for (let i = 1; i <= 3; i++) {\n  // 1.ª parte: let i = 1   -> começa com i a valer 1\n  // 2.ª parte: i <= 3      -> repete enquanto i for menor ou igual a 3\n  // 3.ª parte: i++          -> soma 1 a i no fim de cada volta\n  console.log(i * 2); // mostra 2, depois 4, depois 6\n}",
      language: "javascript",
      exerciseKey: "programming-l2-e2",
      status: "published",
    },
  ],
};

export default hobby;
