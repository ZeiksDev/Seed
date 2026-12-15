import type { InterestContent } from "../types";

// Programação — percurso de ~1 ano centrado na web (HTML, CSS, JavaScript) com Python para automatizar.
// Tudo funciona com ferramentas gratuitas: um navegador, VS Code (ou CodePen/Replit) e Python 3.
const content: InterestContent = {
  roadmap: {
    interestSlug: "programming",
    estimatedMonths: 12,
    stages: [
      {
        title: "Conhecer as ferramentas: editor e navegador",
        description: "Escrever a tua primeira página e espreitar o código de qualquer site com as ferramentas do navegador.",
      },
      {
        title: "Fundamentos: variáveis, condições e ciclos",
        description: "Os blocos base de qualquer linguagem, praticados em JavaScript e Python.",
      },
      {
        title: "Funções e páginas interativas",
        description: "Organizar código em funções e fazer páginas que reagem a cliques e teclas.",
      },
      {
        title: "Primeiros projetos completos",
        description: "Pequenas apps e scripts úteis, terminados do início ao fim.",
      },
      {
        title: "Dados e APIs: ligar-te ao mundo",
        description: "Guardar informação, trabalhar com JSON e pedir dados à internet.",
      },
      {
        title: "Depurar, organizar e guardar versões",
        description: "Ler erros com calma, escrever código claro e usar Git sem medo.",
      },
      {
        title: "Um projeto mais ambicioso",
        description: "Planear, construir e publicar uma aplicação tua.",
      },
    ],
  },
  exercises: [
    // ── Etapa 0 · Conhecer as ferramentas: editor e navegador ────────────────
    {
      key: "programming.s0.first-page",
      interestSlug: "programming",
      stageIndex: 0,
      title: "A tua primeira página web",
      objective: "Criar um ficheiro HTML com título, texto e imagem e abri-lo no navegador.",
      learn:
        "HTML descreve a estrutura de uma página com etiquetas (tags): <h1> para títulos, <p> para parágrafos, <img> para imagens, <a> para ligações. O navegador lê o ficheiro e desenha-o. Não precisas de servidor nem de instalar nada: um ficheiro index.html aberto com duplo clique já funciona.",
      steps: [
        "Cria uma pasta 'primeira-pagina' e, dentro dela, um ficheiro index.html no VS Code (ou usa o CodePen)",
        "Escreve um <h1> com o teu nome e dois <p> sobre coisas de que gostas",
        "Acrescenta uma imagem com <img src=\"…\" alt=\"descrição\"> e uma ligação com <a href=\"…\">",
        "Abre o ficheiro no navegador, muda o texto, guarda e atualiza a página",
      ],
      createPrompt: "Faz uma página 'Sobre mim' com uma lista (<ul> e <li>) de 3 coisas que queres aprender este ano.",
      reflectPrompt: "Houve alguma etiqueta que não fez o que esperavas? O que achas que aconteceu?",
      hints: [
        "Se a imagem não aparece, o caminho no src pode não corresponder ao sítio onde a imagem está guardada.",
        "Coloca a imagem na mesma pasta do index.html e usa só o nome do ficheiro, com a extensão exata (ex.: foto.jpg, não foto.JPG).",
        "Clica com o botão direito na imagem partida → Inspecionar. Compara o src que lá aparece com o nome real do ficheiro.",
      ],
      durationMin: 20,
    },
    {
      key: "programming.s0.devtools-colors",
      interestSlug: "programming",
      stageIndex: 0,
      title: "Muda as cores de um site com as DevTools",
      objective: "Usar as ferramentas de programador do navegador para ver e alterar o CSS de qualquer página.",
      learn:
        "Todos os sites que visitas são HTML, CSS e JavaScript que o navegador te deixa inspecionar. Com F12 (ou Cmd+Opção+I no Mac) abres as DevTools: no separador Elementos vês o HTML e, ao lado, as regras CSS de cada elemento. As alterações que fazes ali são só no teu ecrã e desaparecem ao atualizar — por isso podes experimentar à vontade.",
      steps: [
        "Abre um site de que gostes e carrega em F12",
        "Usa o seletor (ícone da seta) para escolher um título",
        "No painel de estilos, muda o color e o font-size e vê o resultado ao vivo",
        "Encontra o elemento <body> e muda-lhe o background",
      ],
      createPrompt: "Redesenha as cores de uma página inteira só com as DevTools e tira um antes/depois.",
      reflectPrompt: "O que te surpreendeu ao ver o código de um site que usas todos os dias?",
      hints: [
        "Se mudas uma regra e nada acontece, outra regra mais específica pode estar a sobrepor-se (aparece riscada).",
        "Procura no painel de estilos a mesma propriedade mais acima: as regras no topo têm prioridade sobre as que estão riscadas.",
        "Acrescenta a propriedade em 'element.style' (o primeiro bloco do painel) e compara com a alteração que tinhas feito antes.",
      ],
      durationMin: 15,
    },
    {
      key: "programming.s0.box-model",
      interestSlug: "programming",
      stageIndex: 0,
      title: "Caixas dentro de caixas: o modelo de caixa CSS",
      objective: "Perceber padding, border e margin para controlar o espaço entre elementos.",
      learn:
        "Para o CSS, cada elemento é uma caixa com 4 camadas: o conteúdo, o padding (espaço interior), a border (contorno) e a margin (espaço exterior). Quase todos os problemas de 'isto está desalinhado' vêm daqui. Com box-sizing: border-box, a largura que defines já inclui o padding e a border, o que torna as contas muito mais simples.",
      steps: [
        "Cria um ficheiro style.css e liga-o ao teu HTML com <link rel=\"stylesheet\" href=\"style.css\">",
        "Dá a um <div> uma cor de fundo, width: 200px, padding: 20px e border: 4px solid",
        "Mede a largura real nas DevTools e depois acrescenta box-sizing: border-box",
        "Cria 3 cartões lado a lado e afasta-os com margin",
      ],
      createPrompt: "Faz um cartão de perfil (foto, nome, frase) com espaçamentos que te pareçam equilibrados.",
      reflectPrompt: "Explica por palavras tuas a diferença entre padding e margin, como se fosse a um amigo.",
      hints: [
        "Se o cartão fica mais largo do que esperavas, o padding e a border podem estar a somar-se à width.",
        "Nas DevTools, passa o rato pelo diagrama de caixa no separador 'Calculado' (Computed): cada cor é uma camada.",
        "Muda só o padding de 20px para 0 e vê o que acontece à largura total. Depois faz o mesmo com box-sizing: border-box ligado.",
      ],
      durationMin: 25,
    },
    {
      key: "programming.s0.console-hello",
      interestSlug: "programming",
      stageIndex: 0,
      title: "Conversa com o navegador: a consola",
      objective: "Escrever as primeiras linhas de JavaScript na consola e ligar um ficheiro script.js à página.",
      learn:
        "A consola das DevTools executa JavaScript na hora: escreve 2 + 2 ou 'Olá'.toUpperCase() e carrega em Enter. console.log(...) mostra valores enquanto o teu programa corre, e vai ser o teu melhor amigo para perceber o que se passa. Para correr código guardado num ficheiro, liga-o com <script src=\"script.js\"></script> no fim do <body>.",
      steps: [
        "Abre a consola (F12 → Consola) e faz 3 contas e 2 operações com texto",
        "Escreve document.title = 'Mudei isto!' e repara no separador do navegador",
        "Cria script.js com console.log('O meu script correu!') e liga-o à tua página",
        "Atualiza a página e confirma a mensagem na consola",
      ],
      createPrompt: "Escreve um script que mude o texto do teu <h1> quando a página abre, usando document.querySelector('h1').textContent.",
      reflectPrompt: "O que achaste de ver o código a mudar a página? Que outra coisa gostarias de mudar com código?",
      hints: [
        "Se nada aparece na consola, o script pode não estar a ser carregado.",
        "Confirma o nome do ficheiro e o caminho no src. Procura erros a vermelho na consola, como 'Failed to load' ou '404'.",
        "Põe um console.log logo na primeira linha do script. Se não aparece, o problema está na ligação; se aparece, está mais abaixo.",
      ],
      durationMin: 15,
    },

    // ── Etapa 1 · Fundamentos: variáveis, condições e ciclos ─────────────────
    {
      key: "programming.s1.variables-card",
      interestSlug: "programming",
      stageIndex: 1,
      title: "Variáveis: um cartão de visita que se escreve sozinho",
      objective: "Guardar informação em variáveis e usá-las para construir texto.",
      learn:
        "Uma variável é um nome que aponta para um valor. Em JavaScript usas const para valores que não mudam e let para os que mudam: const nome = 'Rita'; let idade = 27;. Os tipos mais comuns são texto (string), números (number) e verdadeiro/falso (boolean). Com template strings juntas tudo: `Olá, sou a ${nome}` — repara que usam acentos graves, não aspas.",
      steps: [
        "Cria variáveis para o teu nome, cidade, ano de nascimento e um interesse",
        "Calcula a tua idade a partir de new Date().getFullYear()",
        "Constrói uma frase com template string e mostra-a com console.log",
        "Muda os valores das variáveis e confirma que a frase se atualiza sozinha",
      ],
      createPrompt: "Mostra o cartão na página: coloca a frase dentro de um <p> usando textContent.",
      reflectPrompt: "Em que situações faria sentido usar let em vez de const no teu cartão?",
      hints: [
        "Se aparece literalmente '${nome}' no texto, a frase pode estar entre aspas normais em vez de acentos graves.",
        "Procura no teclado o acento grave (`), normalmente ao lado da tecla do 'ç' ou do '1', e usa-o no início e no fim da frase.",
        "Escreve a mesma frase de duas formas — com + para juntar textos e com template string — e compara a legibilidade.",
      ],
      durationMin: 20,
    },
    {
      key: "programming.s1.conditions-weather",
      interestSlug: "programming",
      stageIndex: 1,
      title: "Condições: o que levo vestido hoje?",
      objective: "Usar if, else if e else para o programa tomar decisões.",
      learn:
        "As condições deixam o programa escolher caminhos: if (temperatura < 12) { ... } else if (temperatura < 20) { ... } else { ... }. As comparações devolvem true ou false; em JavaScript usa === para comparar igualdade (e não =, que atribui um valor). Podes combinar condições com && (e) e || (ou).",
      steps: [
        "Cria uma variável temperatura e outra estaAChover (true/false)",
        "Escreve um if/else if/else com 3 sugestões de roupa conforme a temperatura",
        "Acrescenta uma condição com && para sugerir guarda-chuva",
        "Testa com 5 valores diferentes, incluindo os limites (ex.: exatamente 12 e 20)",
      ],
      createPrompt: "Lê a temperatura com prompt('Que temperatura está?') e mostra a sugestão na página.",
      reflectPrompt: "O que aconteceu nos valores-limite? O programa fez o que tu, como pessoa, farias?",
      hints: [
        "Se o programa entra sempre no mesmo ramo, a ordem das condições ou o tipo de dados pode estar a enganar-te.",
        "O prompt() devolve texto, não um número. Experimenta console.log(typeof resposta) e procura como converter com Number().",
        "Escreve console.log antes do if com o valor e o tipo da variável, testa com '9' e com 9, e compara os resultados.",
      ],
      durationMin: 25,
    },
    {
      key: "programming.s1.loops-patterns",
      interestSlug: "programming",
      stageIndex: 1,
      title: "Ciclos: a tabuada e um triângulo de estrelas",
      objective: "Usar ciclos for para repetir ações sem copiar código.",
      learn:
        "Um ciclo repete um bloco de código. O for clássico tem 3 partes: início, condição e passo — for (let i = 1; i <= 10; i++) { ... } corre 10 vezes, com i de 1 a 10. Ciclos dentro de ciclos permitem criar grelhas e padrões. Quando um ciclo nunca termina, a condição nunca chega a ser falsa: é um ciclo infinito, e o separador bloqueia.",
      steps: [
        "Escreve um for que mostre a tabuada do 7 na consola (7 x 1 = 7 …)",
        "Muda-o para mostrar só os resultados pares",
        "Usa um ciclo e '*'.repeat(i) para desenhar um triângulo de 5 linhas",
        "Experimenta desenhar o triângulo ao contrário",
      ],
      createPrompt: "Gera na página uma tabela HTML com a tabuada de 1 a 10, usando dois ciclos encaixados.",
      reflectPrompt: "Como explicarias a alguém o que faz cada uma das 3 partes do for?",
      hints: [
        "Se o ciclo corre uma vez a mais ou a menos, o problema está quase sempre na condição (< vs. <=) ou no valor inicial.",
        "Escreve à mão, numa folha, os valores de i em cada volta até a condição ficar falsa.",
        "Põe console.log(i) como primeira linha dentro do ciclo e compara o que aparece com o que tinhas escrito na folha.",
      ],
      durationMin: 25,
    },
    {
      key: "programming.s1.python-guess",
      interestSlug: "programming",
      stageIndex: 1,
      title: "Adivinha o número, em Python",
      objective: "Juntar variáveis, condições e um ciclo while num pequeno jogo de terminal.",
      learn:
        "Python é ótimo para scripts e automatizações, e a sintaxe usa indentação em vez de chavetas. import random dá-te random.randint(1, 100), que escolhe um número entre 1 e 100 (inclusive). O ciclo while repete enquanto uma condição for verdadeira, ideal quando não sabes quantas voltas vais precisar. input() devolve sempre texto, por isso usa int() para converter.",
      steps: [
        "Instala o Python 3 (python.org) ou usa o Replit, e cria jogo.py",
        "Gera o número secreto com random.randint(1, 100)",
        "Num ciclo while, pede um palpite e responde 'Mais alto' ou 'Mais baixo'",
        "Quando acertar, mostra quantas tentativas foram precisas",
      ],
      createPrompt: "Acrescenta níveis de dificuldade (fácil 1–20, médio 1–100, difícil 1–1000) escolhidos no início.",
      reflectPrompt: "Qual é a melhor estratégia para adivinhar em menos tentativas? Consegues explicar porquê?",
      hints: [
        "Se aparece um TypeError a comparar valores, um deles pode ser texto e o outro número.",
        "Procura a linha onde fazes input() e pensa: o que devolve? O que precisas que seja para comparar com o segredo?",
        "Escreve um texto em vez de um número quando o jogo pede o palpite. O que acontece? Experimenta usar try/except ValueError para tratar esse caso.",
      ],
      durationMin: 30,
    },

    // ── Etapa 2 · Funções e páginas interativas ──────────────────────────────
    {
      key: "programming.s2.functions-converter",
      interestSlug: "programming",
      stageIndex: 2,
      title: "Funções: um conversor de unidades",
      objective: "Escrever funções que recebem valores, fazem um cálculo e devolvem um resultado.",
      learn:
        "Uma função é um bloco de código com nome que podes reutilizar: function celsiusParaFahrenheit(c) { return c * 9 / 5 + 32; }. Os valores que entram chamam-se parâmetros, e o return devolve o resultado. Funções pequenas, com um só trabalho e um bom nome, tornam o código mais fácil de ler e de testar.",
      steps: [
        "Escreve celsiusParaFahrenheit e testa-a com 0 (deve dar 32) e 100 (deve dar 212)",
        "Escreve a função inversa, fahrenheitParaCelsius",
        "Cria mais duas conversões que te sejam úteis (ex.: km para milhas, euros para outra moeda)",
        "Testa cada função com console.log e valores de que já sabes o resultado",
      ],
      createPrompt: "Faz uma página com um <input>, um <select> com as conversões e um botão que mostra o resultado.",
      reflectPrompt: "Que nome deste às funções? Alguém que nunca viu o teu código perceberia o que fazem só pelo nome?",
      hints: [
        "Se a função devolve undefined, pode faltar o return ou ele estar numa linha que nunca corre.",
        "Confirma que o return está dentro da função e que o resultado está a ser guardado ou mostrado onde a chamas.",
        "Chama a função diretamente na consola com um valor conhecido. Se der certo ali, o problema está na forma como a usas na página.",
      ],
      durationMin: 25,
    },
    {
      key: "programming.s2.click-counter",
      interestSlug: "programming",
      stageIndex: 2,
      title: "Um botão que conta cliques",
      objective: "Reagir a eventos e atualizar a página com JavaScript.",
      learn:
        "Os eventos são coisas que acontecem na página: cliques, teclas, envio de formulários. Com elemento.addEventListener('click', funcao) dizes ao navegador o que fazer quando o evento acontece. Para mudar o que aparece, alteras o DOM — a representação da página em JavaScript — por exemplo com elemento.textContent = novoValor.",
      steps: [
        "Cria um <button> e um <span> com o número 0",
        "Em script.js, seleciona ambos com document.querySelector",
        "Cria uma variável contador e aumenta-a a cada clique, atualizando o <span>",
        "Acrescenta um segundo botão que repõe o contador a zero",
      ],
      createPrompt: "Transforma o contador num contador de copos de água com um objetivo diário e uma mensagem quando chegares lá.",
      reflectPrompt: "Onde guardaste a variável contador: dentro ou fora da função do clique? O que mudaria se fosse ao contrário?",
      hints: [
        "Se o número volta sempre a 1, a variável pode estar a ser criada de novo a cada clique.",
        "Repara onde está o let contador = 0: dentro da função corre a cada clique; fora corre uma só vez.",
        "Põe um console.log(contador) no início da função e clica 3 vezes. Depois muda a variável de sítio e repete.",
      ],
      durationMin: 20,
    },
    {
      key: "programming.s2.theme-toggle",
      interestSlug: "programming",
      stageIndex: 2,
      title: "Modo escuro com um só botão",
      objective: "Usar classes CSS e classList.toggle para mudar o aspeto da página inteira.",
      learn:
        "Em vez de mudar estilos um a um com JavaScript, é mais limpo definir uma classe no CSS (ex.: .escuro { background: #111; color: #eee; }) e ligá-la ou desligá-la com document.body.classList.toggle('escuro'). Assim o CSS trata do aspeto e o JavaScript só decide quando. Variáveis CSS (--cor-fundo) tornam isto ainda mais simples.",
      steps: [
        "Define no CSS as variáveis --cor-fundo e --cor-texto e usa-as no body",
        "Cria uma classe .escuro que muda o valor dessas variáveis",
        "Liga um botão a document.body.classList.toggle('escuro')",
        "Muda o texto do botão conforme o modo ativo (usa classList.contains)",
      ],
      createPrompt: "Acrescenta um terceiro tema à tua escolha (ex.: 'sépia') e um botão para cada tema.",
      reflectPrompt: "Que vantagens tem separar o 'aspeto' (CSS) da 'lógica' (JavaScript)?",
      hints: [
        "Se só algumas partes mudam de cor, esses elementos podem ter cores fixas que não usam as variáveis.",
        "Procura no CSS cores escritas diretamente (ex.: #ffffff) e substitui-as por var(--cor-fundo) ou var(--cor-texto).",
        "Nas DevTools, adiciona e remove a classe 'escuro' do <body> à mão e vê quais elementos não reagem.",
      ],
      durationMin: 20,
    },

    // ── Etapa 3 · Primeiros projetos completos ───────────────────────────────
    {
      key: "programming.s3.todo-list",
      interestSlug: "programming",
      stageIndex: 3,
      title: "Uma lista de tarefas que funciona mesmo",
      objective: "Construir uma app pequena com adicionar, marcar como feita e apagar.",
      learn:
        "Uma app de tarefas junta tudo o que aprendeste: formulários, eventos, criação de elementos e listas. Uma boa prática é guardar as tarefas num array de objetos ({ texto, feita }) e ter uma função desenhar() que reconstrói a lista a partir desse array. Assim a página reflete sempre os dados, em vez de os dados estarem 'espalhados' pelo HTML.",
      steps: [
        "Cria um <form> com um <input> e uma <ul> vazia",
        "No evento submit, usa event.preventDefault() e acrescenta a tarefa ao array",
        "Escreve desenhar(): limpa a <ul> e cria um <li> por tarefa com document.createElement",
        "Acrescenta a cada tarefa um botão para marcar como feita e outro para apagar",
      ],
      createPrompt: "Acrescenta um contador de tarefas por fazer e um filtro 'todas / por fazer / feitas'.",
      reflectPrompt: "Ter os dados num array e uma função desenhar() facilitou ou complicou? Porquê?",
      hints: [
        "Se a página recarrega ao submeter, o comportamento por defeito do formulário não está a ser travado.",
        "Confirma que a função do submit recebe o evento como parâmetro e chama event.preventDefault() logo no início.",
        "Para apagar, experimenta usar o índice da tarefa com array.splice(indice, 1) e chamar desenhar() a seguir. Mostra o array na consola antes e depois.",
      ],
      durationMin: 50,
    },
    {
      key: "programming.s3.focus-timer",
      interestSlug: "programming",
      stageIndex: 3,
      title: "Um temporizador de foco",
      objective: "Usar setInterval para criar um temporizador com iniciar, pausar e recomeçar.",
      learn:
        "setInterval(funcao, 1000) corre uma função a cada segundo e devolve um identificador que podes usar em clearInterval(id) para parar. Para mostrar minutos e segundos, divide o total de segundos: Math.floor(total / 60) dá os minutos e total % 60 os segundos. String(n).padStart(2, '0') transforma 5 em '05'.",
      steps: [
        "Guarda numa variável o tempo restante em segundos (ex.: 25 * 60)",
        "Escreve uma função formatar(segundos) que devolve 'mm:ss'",
        "Cria botões Iniciar e Pausar com setInterval e clearInterval",
        "Quando chegar a 0, para o temporizador e mostra uma mensagem",
      ],
      createPrompt: "Permite escolher a duração (10, 25 ou 45 minutos) e mostra o tempo restante no título do separador.",
      reflectPrompt: "Que problema encontraste que não esperavas? Como chegaste à solução?",
      hints: [
        "Se o tempo começa a andar mais depressa quando clicas várias vezes em Iniciar, há vários intervalos a correr ao mesmo tempo.",
        "Guarda o identificador do setInterval numa variável e, antes de criares outro, verifica se já existe um a correr.",
        "Clica 3 vezes em Iniciar e conta quantos segundos passam por segundo real. Depois acrescenta a verificação e repete o teste.",
      ],
      durationMin: 45,
    },
    {
      key: "programming.s3.python-organiser",
      interestSlug: "programming",
      stageIndex: 3,
      title: "Um script que arruma a pasta de Transferências",
      objective: "Automatizar uma tarefa real com Python: mover ficheiros para pastas conforme o tipo.",
      learn:
        "O módulo pathlib do Python facilita o trabalho com ficheiros: Path('pasta').iterdir() percorre o conteúdo, ficheiro.suffix dá a extensão (ex.: '.pdf') e ficheiro.rename(destino / ficheiro.name) move-o. Automatizar tarefas aborrecidas é uma das formas mais satisfatórias de usar programação no dia a dia. Testa sempre numa pasta de cópia antes de mexer em ficheiros a sério.",
      steps: [
        "Cria uma pasta 'teste' com 10 ficheiros vazios de tipos diferentes (.pdf, .jpg, .txt…)",
        "Escreve um dicionário que liga extensões a pastas (ex.: {'.jpg': 'Imagens', '.pdf': 'Documentos'})",
        "Percorre os ficheiros, cria a pasta de destino com mkdir(exist_ok=True) e move cada ficheiro",
        "Mostra no fim quantos ficheiros foram movidos para cada pasta",
      ],
      createPrompt: "Acrescenta um modo 'simulação' que só mostra o que faria, sem mover nada, e usa-o antes da versão real.",
      reflectPrompt: "Que outra tarefa repetitiva do teu dia a dia podia ser automatizada assim?",
      hints: [
        "Se alguns ficheiros não são movidos, as extensões podem estar em maiúsculas (.JPG) e não coincidir com o dicionário.",
        "Experimenta normalizar a extensão com ficheiro.suffix.lower() antes de a procurares no dicionário.",
        "Mostra com print() o nome e a extensão de cada ficheiro antes de o moveres e compara com as chaves do dicionário.",
      ],
      durationMin: 40,
    },

    // ── Etapa 4 · Dados e APIs: ligar-te ao mundo ────────────────────────────
    {
      key: "programming.s4.local-storage",
      interestSlug: "programming",
      stageIndex: 4,
      title: "Guardar dados no navegador com localStorage",
      objective: "Fazer a tua lista de tarefas lembrar-se dos dados depois de fechares a página.",
      learn:
        "O localStorage guarda texto no navegador, mesmo depois de fechares o separador. Como só aceita texto, convertes os teus dados para JSON: localStorage.setItem('tarefas', JSON.stringify(tarefas)) para guardar e JSON.parse(localStorage.getItem('tarefas')) para ler. Na primeira visita não há nada guardado e getItem devolve null — o teu código tem de lidar com isso.",
      steps: [
        "Escreve guardar(), que converte o array em JSON e o guarda no localStorage",
        "Chama guardar() sempre que adicionas, marcas ou apagas uma tarefa",
        "Ao abrir a página, lê os dados e usa um array vazio se não houver nada",
        "Vê os dados guardados nas DevTools (Aplicação → Armazenamento local)",
      ],
      createPrompt: "Acrescenta um botão 'Exportar' que descarrega as tarefas num ficheiro .json.",
      reflectPrompt: "Que dados não guardarias no localStorage? Porquê?",
      hints: [
        "Se aparece '[object Object]' nos dados guardados, o array foi guardado sem ser convertido para texto JSON.",
        "Confirma que usas JSON.stringify ao guardar e JSON.parse ao ler — e não o contrário.",
        "Na consola, escreve localStorage.getItem('tarefas') e repara no formato. Depois experimenta JSON.parse sobre esse valor.",
      ],
      durationMin: 30,
    },
    {
      key: "programming.s4.weather-api",
      interestSlug: "programming",
      stageIndex: 4,
      title: "Pedir dados a uma API: o tempo em Lisboa",
      objective: "Usar fetch para obter dados reais da internet e mostrá-los na página.",
      learn:
        "Uma API é uma porta que um serviço abre para outros programas. A Open-Meteo é gratuita e não precisa de chave: https://api.open-meteo.com/v1/forecast?latitude=38.72&longitude=-9.14&current=temperature_2m devolve JSON com a temperatura atual em Lisboa. Como o pedido demora, fetch devolve uma promessa; com async/await escreves o código como se fosse sequencial: const resposta = await fetch(url); const dados = await resposta.json();.",
      steps: [
        "Abre o URL da API diretamente no navegador e observa a estrutura do JSON",
        "Escreve uma função async que faz o fetch e mostra os dados na consola",
        "Encontra o caminho até à temperatura (dados.current.temperature_2m) e mostra-a na página",
        "Mostra uma mensagem simpática se o pedido falhar, usando try/catch",
      ],
      createPrompt: "Deixa escolher entre 3 cidades (muda a latitude e a longitude) e mostra também a velocidade do vento (wind_speed_10m).",
      reflectPrompt: "O que aconteceu quando desligaste a internet e tentaste de novo? A tua app comportou-se bem?",
      hints: [
        "Se aparece 'Promise { <pending> }' em vez dos dados, falta esperar pelo resultado.",
        "Confirma que a função é async e que tens await antes do fetch e também antes de resposta.json().",
        "Faz console.log(dados) e explora o objeto na consola, abrindo cada nível, até chegares ao número que queres.",
      ],
      durationMin: 35,
      minExperience: "some",
    },

    // ── Etapa 5 · Depurar, organizar e guardar versões ───────────────────────
    {
      key: "programming.s5.read-errors",
      interestSlug: "programming",
      stageIndex: 5,
      title: "Ler mensagens de erro com calma",
      objective: "Transformar mensagens de erro em pistas e usar o depurador para encontrar a causa.",
      learn:
        "Uma mensagem de erro diz-te o tipo de problema, a mensagem e o sítio (ficheiro e linha). 'TypeError: Cannot read properties of undefined (reading 'x')' significa que tentaste ler .x de algo que ainda não existe. O depurador das DevTools (separador Fontes/Sources) deixa-te pôr um ponto de paragem numa linha e inspecionar todas as variáveis nesse momento.",
      steps: [
        "Pega num projeto teu e introduz um erro de propósito (ex.: um nome de variável errado)",
        "Lê a mensagem: que tipo de erro é, o que diz e em que linha?",
        "No separador Fontes, coloca um ponto de paragem uma linha antes e atualiza",
        "Avança linha a linha e observa os valores das variáveis",
      ],
      createPrompt: "Escreve um pequeno guia teu com os 3 erros mais comuns que já encontraste e como os resolveste.",
      reflectPrompt: "Como te sentias quando aparecia um erro no início? E agora?",
      hints: [
        "Se a linha indicada parece correta, o problema pode ter nascido antes — a linha do erro é onde ele se notou.",
        "Vê o rasto de chamadas (stack trace) por baixo da mensagem: mostra o caminho que o código fez até ao erro.",
        "Coloca um ponto de paragem no início da função onde está o erro e confirma o valor de cada variável antes da linha que falha.",
      ],
      durationMin: 30,
    },
    {
      key: "programming.s5.refactor",
      interestSlug: "programming",
      stageIndex: 5,
      title: "O mesmo resultado, código mais claro",
      objective: "Refatorar um projeto antigo sem mudar o que ele faz.",
      learn:
        "Refatorar é melhorar a estrutura do código sem alterar o comportamento. Os passos mais úteis são simples: dar nomes melhores, partir funções longas em funções pequenas e remover código repetido. Faz uma mudança de cada vez e testa depois de cada uma — assim, se algo partir, sabes exatamente o quê.",
      steps: [
        "Escolhe um projeto teu com pelo menos 2 semanas",
        "Lista 3 coisas que hoje achas confusas (nomes, funções longas, repetições)",
        "Melhora uma de cada vez, testando a app depois de cada mudança",
        "Compara o número de linhas e a legibilidade antes e depois",
      ],
      createPrompt: "Partilha um antes/depois de uma função e explica a mudança que fizeste.",
      reflectPrompt: "O que te diz o teu código antigo sobre o quanto evoluíste?",
      hints: [
        "Se a app deixou de funcionar, provavelmente mudaste várias coisas ao mesmo tempo.",
        "Desfaz até à última versão que funcionava e reaplica as mudanças uma a uma, testando entre cada uma.",
        "Antes de refatorar, escreve 3 verificações simples com console.assert (ex.: console.assert(formatar(65) === '01:05')) e corre-as depois de cada mudança.",
      ],
      durationMin: 40,
      minExperience: "some",
    },
    {
      key: "programming.s5.git-basics",
      interestSlug: "programming",
      stageIndex: 5,
      title: "Git: guardar versões sem medo",
      objective: "Usar Git para registar o histórico de um projeto e voltar atrás quando precisares.",
      learn:
        "O Git guarda fotografias (commits) do teu projeto ao longo do tempo. Os comandos base são: git init (começar), git add . (preparar alterações), git commit -m \"mensagem\" (guardar uma versão) e git log (ver o histórico). Com o histórico, experimentar deixa de ser arriscado: podes sempre voltar a uma versão que funcionava.",
      steps: [
        "Instala o Git e, na pasta de um projeto, corre git init",
        "Faz o primeiro commit com git add . e git commit -m \"Primeira versão\"",
        "Muda algo, vê as diferenças com git diff e faz outro commit",
        "Usa git log --oneline para ver o histórico",
      ],
      createPrompt: "Cria um repositório no GitHub e envia o teu projeto com git push.",
      reflectPrompt: "Como mudaria a tua forma de experimentar saber que podes sempre voltar atrás?",
      hints: [
        "Se o git commit diz 'nothing to commit', as alterações podem não ter sido adicionadas.",
        "Corre git status: mostra que ficheiros mudaram e quais estão preparados para o commit.",
        "Muda uma linha, corre git status, depois git add e git status de novo. Compara as duas respostas.",
      ],
      durationMin: 30,
    },

    // ── Etapa 6 · Um projeto mais ambicioso ──────────────────────────────────
    {
      key: "programming.s6.project-plan",
      interestSlug: "programming",
      stageIndex: 6,
      title: "Do problema à primeira versão da tua app",
      objective: "Escolher um problema real e definir a versão mais pequena da app que já o resolve.",
      learn:
        "Os melhores projetos pessoais resolvem um problema teu ou de alguém próximo. A primeira versão (MVP) deve ser a mais pequena que já é útil: é melhor ter 3 funcionalidades que funcionam do que 10 a meio. Escrever o que a pessoa quer fazer em frases simples ('Como ___, quero ___ para ___') ajuda a decidir o que entra primeiro.",
      steps: [
        "Escreve 3 problemas do teu dia a dia que uma app podia ajudar a resolver",
        "Escolhe um e escreve 5 frases 'Como ___, quero ___ para ___'",
        "Marca as 2 ou 3 essenciais para a primeira versão",
        "Desenha num papel os ecrãs principais e divide o trabalho em tarefas pequenas",
      ],
      createPrompt: "Cria um projeto na Seed com o problema, as frases escolhidas e o esboço dos ecrãs.",
      reflectPrompt: "O que deixaste de fora da primeira versão? Foi difícil decidir?",
      hints: [
        "Se a lista de tarefas parece interminável, o âmbito da primeira versão pode estar grande de mais.",
        "Para cada funcionalidade, pergunta: 'a app continua útil sem isto?' Se sim, fica para depois.",
        "Tenta descrever a primeira versão numa só frase. Se precisares de 'e' mais de duas vezes, corta até caber.",
      ],
      durationMin: 40,
    },
    {
      key: "programming.s6.publish",
      interestSlug: "programming",
      stageIndex: 6,
      title: "Publicar a tua app na internet",
      objective: "Pôr o teu projeto online para qualquer pessoa o poder usar através de um link.",
      learn:
        "Sites estáticos (HTML, CSS e JavaScript) podem ser publicados gratuitamente no GitHub Pages ou no Netlify. No GitHub Pages, basta ter o projeto num repositório com um index.html na raiz e ativar Pages nas definições. Antes de publicar, testa no telemóvel: a meta tag <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"> é essencial para a página se adaptar a ecrãs pequenos.",
      steps: [
        "Confirma que o projeto tem um index.html na raiz e que os caminhos são relativos",
        "Envia-o para um repositório no GitHub",
        "Em Settings → Pages, escolhe o ramo main e guarda",
        "Abre o link no telemóvel e corrige o que não se adaptar ao ecrã",
      ],
      createPrompt: "Partilha o link na comunidade e pede a 2 pessoas que testem e te digam o que as confundiu.",
      reflectPrompt: "O que aprendeste ao ver outras pessoas a usar a tua app que não terias visto de outra forma?",
      hints: [
        "Se a página publicada aparece sem estilos ou imagens, os caminhos podem ser absolutos ou ter maiúsculas diferentes.",
        "No servidor, Imagem.png e imagem.png são ficheiros diferentes. Confirma também que não usas caminhos a começar por / ou C:\\.",
        "Abre as DevTools na página publicada, vai ao separador Rede e procura os pedidos a vermelho (404). Compara esses caminhos com os teus ficheiros.",
      ],
      durationMin: 35,
    },
  ],
  activities: [
    {
      key: "programming.a.change-site-colors",
      interestSlug: "programming",
      title: "Muda as cores de um site com as ferramentas do navegador",
      shortTitle: "Muda as cores de um site",
      description: "Carrega em F12 num site que uses todos os dias e pinta-o à tua maneira. Ao atualizar, volta tudo ao normal.",
      emojis: "💻 🎨 🖱️",
      minutes: 7,
    },
    {
      key: "programming.a.console-calculator",
      interestSlug: "programming",
      title: "Usa a consola do navegador como calculadora",
      shortTitle: "A consola como calculadora",
      description: "Abre a consola e faz contas, junta textos, experimenta Math.random(). Pequenas conversas com o JavaScript.",
      emojis: "🧮 ⌨️ ✨",
      minutes: 5,
    },
    {
      key: "programming.a.css-button",
      interestSlug: "programming",
      title: "Desenha o botão mais bonito que conseguires só com CSS",
      shortTitle: "Um botão só com CSS",
      description: "Cantos, sombras, cores e um efeito :hover. No CodePen não precisas de instalar nada.",
      emojis: "🔘 🎨 💅",
      minutes: 10,
    },
    {
      key: "programming.a.star-triangle",
      interestSlug: "programming",
      title: "Desenha um triângulo de estrelas com um ciclo",
      shortTitle: "Um triângulo de estrelas",
      description: "Em JavaScript ou Python, poucas linhas chegam. Depois tenta virá-lo ao contrário.",
      emojis: "⭐ 🔁 🐍",
      minutes: 8,
    },
    {
      key: "programming.a.read-code",
      interestSlug: "programming",
      title: "Lê uma função de outra pessoa e explica-a por palavras tuas",
      shortTitle: "Lê código de outra pessoa",
      description: "Ler código é metade do trabalho de programar. Escolhe uma função curta num projeto aberto e tenta perceber o que faz.",
      emojis: "📖 🔍 💡",
      minutes: 10,
    },
    {
      key: "programming.a.automate-ideas",
      interestSlug: "programming",
      title: "Lista 3 tarefas chatas que um programa podia fazer por ti",
      shortTitle: "3 ideias para automatizar",
      description: "Renomear fotos, juntar listas, lembrar-te de algo. As melhores ideias de projetos começam assim.",
      emojis: "🤖 📝 ⏳",
      minutes: 5,
    },
  ],
};

export default content;
