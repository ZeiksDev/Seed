import type { HobbySeed } from "@/lib/exercises/schema";

// Roblox Developing — percurso inicial: do Roblox Studio ao modelo cliente/servidor.
// Todos os desafios se resolvem dentro da app (nunca é executado código: as saídas são fixas).

const hobby: HobbySeed = {
  slug: "roblox-developing",
  name: "Roblox Developing",
  emoji: "🧱",
  tint: "blue",
  position: 35,
  status: "published",
  tagline: "Cria as tuas próprias experiências no Roblox com o Roblox Studio e Luau.",
  description:
    "Aprende a construir experiências no Roblox: como o Roblox Studio está organizado, a linguagem Luau, eventos, interfaces e a diferença entre cliente e servidor. Cada desafio resolve-se aqui na app, com um editor e um terminal simulados, sem precisares de abrir o Roblox Studio.",
  lessons: [
    // ---------------------------------------------------------------------
    // Lição 1
    // ---------------------------------------------------------------------
    {
      key: "roblox-developing-l1",
      title: "Roblox Studio por dentro",
      summary: "Explorer, Properties, onde vivem os objetos e onde corre cada tipo de script.",
      intro:
        "No Roblox Studio, o Explorer mostra a árvore de objetos do jogo e a janela Properties mostra as propriedades do objeto selecionado. Tudo o que existe no mundo 3D vive no Workspace; uma Part com Anchored ativo fica parada e não cai com a gravidade. Um Script corre no servidor (normalmente em ServerScriptService), um LocalScript corre no dispositivo do jogador (por exemplo em StarterPlayerScripts ou StarterGui) e um ModuleScript só corre quando outro script o carrega com require. ReplicatedStorage guarda coisas que o servidor e o cliente precisam de ver.",
      estimatedMinutes: 6,
      exercises: [
        {
          key: "roblox-developing-l1-e1",
          type: "multiple_choice",
          title: "Onde fica o script do servidor?",
          prompt:
            "Queres um Script que corra no servidor e trate de regras do jogo para todos os jogadores. Onde é o sítio habitual para o colocar?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["sss"],
            options: [
              {
                id: "sss",
                text: "ServerScriptService",
                feedback:
                  "Certo! Os Scripts em ServerScriptService correm no servidor e os jogadores não conseguem ver nem alterar o código que lá está.",
              },
              {
                id: "startergui",
                text: "StarterGui",
                feedback:
                  "O StarterGui é para a interface: o conteúdo é copiado para cada jogador. Não é o sítio para regras do jogo no servidor.",
              },
              {
                id: "replicated",
                text: "ReplicatedStorage",
                feedback:
                  "O ReplicatedStorage guarda objetos partilhados entre servidor e cliente, mas um Script colocado lá não arranca sozinho, com as definições habituais.",
              },
              {
                id: "playerscripts",
                text: "StarterPlayerScripts",
                feedback:
                  "O StarterPlayerScripts é para LocalScripts, que correm no dispositivo de cada jogador, e não no servidor.",
              },
            ],
          },
          explanation:
            "ServerScriptService é o contentor pensado para Scripts de servidor: o código corre lá automaticamente e nunca é enviado para os jogadores. É aqui que ficam as regras importantes, como pontuações e moedas.",
          hints: [
            "Pensa no sítio cujo código fica sempre no servidor e nunca chega aos jogadores.",
            "StarterGui e StarterPlayerScripts são copiados para cada jogador.",
          ],
        },
        {
          key: "roblox-developing-l1-e2",
          type: "multiple_choice",
          title: "Script, LocalScript ou ModuleScript?",
          prompt:
            "Queres um código que corra no dispositivo do jogador, por exemplo para reagir a um clique num botão do ecrã. Que tipo de script usas?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["local"],
            options: [
              {
                id: "local",
                text: "LocalScript",
                feedback: "Isso mesmo! O LocalScript corre no cliente, ou seja, no dispositivo de cada jogador.",
              },
              {
                id: "script",
                text: "Script",
                feedback: "Um Script normal corre no servidor, que não recebe diretamente os cliques no ecrã de cada jogador.",
              },
              {
                id: "module",
                text: "ModuleScript",
                feedback:
                  "Um ModuleScript não corre sozinho: só é executado quando outro script o carrega com require. Serve para partilhar código.",
              },
              {
                id: "any",
                text: "Qualquer um, o Roblox decide onde corre",
                feedback: "Não: o tipo de script define onde o código corre. Escolher o tipo certo é uma decisão tua.",
              },
            ],
          },
          explanation:
            "O tipo de script decide onde o código corre: Script no servidor, LocalScript no cliente e ModuleScript onde for carregado com require. Tudo o que reage ao ecrã de um jogador (cliques, teclas, interface) é trabalho de um LocalScript.",
          hints: ["Pensa em onde acontece o clique: no servidor ou no dispositivo do jogador?"],
        },
        {
          key: "roblox-developing-l1-e3",
          type: "order_steps",
          title: "Uma plataforma que não cai",
          prompt: "Ordena os passos para criar uma plataforma que fica a flutuar no ar quando carregas em Play.",
          presentation: "plain",
          data: {
            steps: [
              { id: "insert", text: "Insere uma Part: ela aparece dentro do Workspace, no Explorer" },
              { id: "select", text: "Confirma que a Part está selecionada no Explorer (se não estiver, clica nela)" },
              { id: "anchor", text: "Na janela Properties, que mostra a Part selecionada, ativa Anchored" },
              { id: "play", text: "Carrega em Play e confirma que a plataforma fica no ar" },
            ],
          },
          explanation:
            "Primeiro a peça tem de existir no Workspace; depois selecionas a peça para a janela Properties mostrar as propriedades dela; só então ativas Anchored. Testar com Play é sempre o último passo.",
          hints: [
            "Não podes mudar uma propriedade de algo que ainda não existe.",
            "A janela Properties mostra o objeto que está selecionado.",
          ],
        },
        {
          key: "roblox-developing-l1-e4",
          type: "fill_blank",
          title: "Criar uma peça por código",
          prompt:
            "Este Script cria uma plataforma parada no mundo. Preenche as três lacunas: o tipo de objeto, o valor que a deixa parada e onde ela tem de ficar para aparecer no jogo.",
          code: `local plataforma = Instance.new("___")
plataforma.Size = Vector3.new(10, 1, 10)
plataforma.Position = Vector3.new(0, 20, 0)
plataforma.Anchored = ___
plataforma.Parent = ___`,
          language: "luau",
          presentation: "editor",
          data: {
            blanks: [
              { accepted: ["Part"] },
              { accepted: ["true"] },
              { accepted: ["workspace", "game.Workspace", 'game:GetService("Workspace")'] },
            ],
          },
          explanation:
            "Instance.new(\"Part\") cria a peça, Anchored = true impede-a de cair e só depois de definires o Parent como workspace é que ela aparece no mundo. Definir o Parent por último é boa prática: as propriedades ficam prontas antes de a peça entrar no jogo.",
          hints: [
            "O nome da classe de uma peça básica tem só quatro letras.",
            "Em Luau, os valores booleanos escrevem-se em minúsculas.",
            "O mundo 3D do jogo tem um nome que já viste no Explorer.",
          ],
        },
        {
          key: "roblox-developing-l1-e5",
          type: "fix_snippet",
          title: "A propriedade que não existe",
          prompt:
            "Ao carregar em Play, a Output mostra «anchored is not a valid member of Part \"Workspace.Plataforma\"». Reescreve a linha destacada para a corrigir.",
          code: `local plataforma = workspace.Plataforma
plataforma.anchored = true
plataforma.BrickColor = BrickColor.new("Bright green")`,
          language: "luau",
          presentation: "editor",
          data: {
            mode: "text",
            line: 2,
            accepted: ["plataforma.Anchored = true"],
            fixedCode: `local plataforma = workspace.Plataforma
plataforma.Anchored = true
plataforma.BrickColor = BrickColor.new("Bright green")`,
          },
          explanation:
            "Os nomes das propriedades do Roblox distinguem maiúsculas de minúsculas: a propriedade chama-se Anchored, com A maiúsculo. Escreve-as exatamente como aparecem na janela Properties.",
          hints: [
            "Compara o nome da propriedade com o da linha 3.",
            "Olha para a primeira letra da propriedade na linha 2.",
          ],
        },
      ],
    },

    // ---------------------------------------------------------------------
    // Lição 2
    // ---------------------------------------------------------------------
    {
      key: "roblox-developing-l2",
      title: "Primeiros passos em Luau",
      summary: "Variáveis, print, contas, concatenação e decisões com if.",
      intro:
        "Em Luau crias variáveis com local, por exemplo local moedas = 10, e mostras valores na Output com print. Para juntar texto usa-se .. (e não +): \"Moedas: \" .. 10 dá \"Moedas: 10\". A divisão / mantém as casas decimais (7 / 2 dá 3.5), // divide e arredonda para baixo e % dá o resto. Para comparar usa == (igual) e ~= (diferente); um único = serve só para atribuir valores. Com if, elseif e else escolhes que código corre, e and, or e not combinam condições.",
      estimatedMinutes: 7,
      exercises: [
        {
          key: "roblox-developing-l2-e1",
          type: "predict_output",
          title: "Quantas moedas?",
          prompt: "Lê o script com atenção. O que aparece na Output? Escreve exatamente a linha que é mostrada.",
          code: `local moedas = 10
moedas = moedas + 5
if moedas ~= 15 then
	print("Ainda não")
else
	print("Moedas: " .. moedas)
end`,
          language: "luau",
          presentation: "terminal",
          data: {
            mode: "text",
            accepted: ["Moedas: 15"],
            output: "Moedas: 15",
          },
          explanation:
            "moedas passa de 10 para 15. Como ~= significa «diferente de», a condição moedas ~= 15 é falsa e corre o else. O operador .. junta o texto com o número, dando «Moedas: 15».",
          hints: [
            "Calcula primeiro o valor de moedas depois da linha 2.",
            "~= quer dizer «diferente de». A condição é verdadeira ou falsa?",
          ],
        },
        {
          key: "roblox-developing-l2-e2",
          type: "predict_output",
          title: "Três divisões",
          prompt: "Este script faz três contas com os números 7 e 2. O que aparece na Output, pela ordem?",
          code: `print(7 / 2)
print(7 // 2)
print(7 % 2)`,
          language: "luau",
          presentation: "terminal",
          data: {
            mode: "choice",
            correct: "a",
            options: [
              { id: "a", text: "3.5, depois 3, depois 1" },
              {
                id: "b",
                text: "3, depois 3, depois 1",
                feedback: "Em Luau, / não corta as casas decimais: 7 / 2 dá 3.5. Quem arredonda para baixo é o //.",
              },
              {
                id: "c",
                text: "3.5, depois 3.5, depois 1",
                feedback: "O // é a divisão inteira: divide e arredonda para baixo, por isso 7 // 2 dá 3.",
              },
              {
                id: "d",
                text: "3.5, depois 3, depois 0",
                feedback: "O % dá o resto da divisão. 7 a dividir por 2 dá 3 e sobra 1.",
              },
            ],
            output: "3.5\n3\n1",
          },
          explanation:
            "/ é a divisão normal e mantém as casas decimais (3.5). // divide e arredonda para baixo (3). % devolve o resto da divisão (1), muito útil para saber se um número é par.",
          hints: ["Há três operadores diferentes: cada um faz uma coisa distinta.", "% tem a ver com o que «sobra» de uma divisão."],
        },
        {
          key: "roblox-developing-l2-e3",
          type: "fix_snippet",
          title: "Comparar não é atribuir",
          prompt: "Este script nem chega a correr: há um erro de sintaxe na linha destacada. Reescreve-a corretamente.",
          code: `local vidas = 0
if vidas = 0 then
	print("Fim do jogo")
end`,
          language: "luau",
          presentation: "editor",
          data: {
            mode: "text",
            line: 2,
            accepted: ["if vidas == 0 then", "if 0 == vidas then", "if (vidas == 0) then"],
            fixedCode: `local vidas = 0
if vidas == 0 then
	print("Fim do jogo")
end`,
          },
          explanation:
            "Um único = guarda um valor numa variável; para perguntar «é igual?» usa-se ==. Dentro de um if queres sempre uma comparação, por isso a linha fica if vidas == 0 then.",
          hints: ["Dentro do if queres fazer uma pergunta, não guardar um valor.", "O operador de igualdade tem dois caracteres."],
        },
        {
          key: "roblox-developing-l2-e4",
          type: "multiple_choice",
          title: "Texto e booleanos",
          prompt: "O que acontece quando esta linha corre?",
          code: `print("Ativo: " .. true)`,
          language: "luau",
          presentation: "editor",
          data: {
            multiple: false,
            correct: ["error"],
            options: [
              {
                id: "error",
                text: "Dá erro: não se pode juntar um booleano a texto com ..",
                feedback:
                  "Exatamente. O .. só aceita texto e números. Para booleanos ou nil, converte primeiro com tostring(true).",
              },
              {
                id: "true",
                text: "Mostra «Ativo: true»",
                feedback: "Era o que querias, mas o .. não converte booleanos sozinho. Precisas de tostring(true) para ver isso.",
              },
              {
                id: "one",
                text: "Mostra «Ativo: 1»",
                feedback: "Em Luau, true não é o número 1: é um valor booleano próprio.",
              },
              {
                id: "empty",
                text: "Mostra «Ativo: » sem mais nada",
                feedback: "O Luau não ignora o valor em silêncio: quando o tipo não serve para .., o script para com um erro.",
              },
            ],
          },
          explanation:
            "O operador .. junta texto e números, mas não booleanos nem nil: nesse caso o script dá erro. A solução é converter com tostring, por exemplo \"Ativo: \" .. tostring(true).",
          hints: ["Que tipos de valor é que o .. aceita?"],
        },
        {
          key: "roblox-developing-l2-e5",
          type: "fill_blank",
          title: "Ouro, prata ou bronze",
          prompt: "Completa a palavra-chave em falta para que 75 pontos deem «Prata».",
          code: `local pontos = 75
if pontos >= 100 then
	print("Ouro")
___ pontos >= 50 then
	print("Prata")
else
	print("Bronze")
end`,
          language: "luau",
          presentation: "editor",
          data: {
            blanks: [{ accepted: ["elseif"] }],
          },
          explanation:
            "elseif acrescenta outra condição ao mesmo if: só é testada se as anteriores forem falsas. Em Luau escreve-se numa só palavra, elseif, e o bloco inteiro fecha com um único end.",
          hints: ["Precisas de uma segunda condição, entre o if e o else.", "Não é else seguido de if: o Luau tem uma palavra-chave própria para isto, escrita sem espaços."],
        },
      ],
    },

    // ---------------------------------------------------------------------
    // Lição 3
    // ---------------------------------------------------------------------
    {
      key: "roblox-developing-l3",
      title: "Tabelas, ciclos e funções",
      summary: "Listas e dicionários, ciclos for, ipairs e funções que devolvem valores.",
      intro:
        "Uma tabela guarda vários valores: como lista ({\"Espada\", \"Escudo\"}) ou como dicionário ({vida = 100}). Em Luau as listas começam no índice 1, não no 0, e #lista diz quantos elementos tem. for i = 1, 5 do repete código com i de 1 a 5; ipairs percorre uma lista pela ordem dos índices, enquanto pairs percorre dicionários sem ordem garantida. Uma função recebe parâmetros e pode devolver um resultado com return; as variáveis local criadas lá dentro só existem dentro da função.",
      estimatedMinutes: 8,
      exercises: [
        {
          key: "roblox-developing-l3-e1",
          type: "predict_output",
          title: "O inventário",
          prompt: "O que aparece na Output quando este script corre?",
          code: `local itens = {"Espada", "Escudo", "Poção"}
print(#itens)
for i, nome in ipairs(itens) do
	print(i .. ": " .. nome)
end`,
          language: "luau",
          presentation: "terminal",
          data: {
            mode: "choice",
            correct: "a",
            options: [
              { id: "a", text: "3, depois 1: Espada, 2: Escudo, 3: Poção" },
              {
                id: "b",
                text: "2, depois 0: Espada, 1: Escudo, 2: Poção",
                feedback: "Isso seria contar a partir de 0, como noutras linguagens. Em Luau as listas começam no índice 1.",
              },
              {
                id: "c",
                text: "3, depois os itens numa ordem diferente de cada vez",
                feedback: "Com ipairs a ordem é sempre a dos índices: 1, 2, 3. Quem não garante ordem é o pairs em dicionários.",
              },
              {
                id: "d",
                text: "3, depois 1: Poção, 2: Escudo, 3: Espada",
                feedback: "O ipairs começa no índice 1, que é o primeiro elemento da lista: «Espada».",
              },
            ],
            output: "3\n1: Espada\n2: Escudo\n3: Poção",
          },
          explanation:
            "#itens dá 3 porque a lista tem três elementos. O ipairs percorre a lista pela ordem dos índices, começando em 1, por isso mostra «1: Espada», «2: Escudo» e «3: Poção».",
          hints: ["Em Luau, qual é o índice do primeiro elemento de uma lista?", "O ipairs segue sempre a ordem dos índices."],
        },
        {
          key: "roblox-developing-l3-e2",
          type: "predict_output",
          title: "Somar num ciclo",
          prompt: "O que aparece na Output? Escreve a linha completa, tal como é mostrada.",
          code: `local total = 0
for i = 1, 4 do
	total = total + i
end
print("Total: " .. total)`,
          language: "luau",
          presentation: "terminal",
          data: {
            mode: "text",
            accepted: ["Total: 10"],
            output: "Total: 10",
          },
          explanation:
            "O ciclo corre com i = 1, 2, 3 e 4 (o limite está incluído) e vai somando: 1 + 2 + 3 + 4 = 10. O print só acontece depois do ciclo terminar, por isso aparece uma única linha.",
          hints: [
            "O ciclo for i = 1, 4 inclui o 4.",
            "O print está fora do ciclo: quantas linhas aparecem?",
            "Não te esqueças do texto «Total: » antes do número.",
          ],
        },
        {
          key: "roblox-developing-l3-e3",
          type: "fill_blank",
          title: "Uma função que devolve",
          prompt: "Completa a função para que dobro(21) devolva 42.",
          code: `local function dobro(n)
	___ n * 2
end

print(dobro(21)) -- 42`,
          language: "luau",
          presentation: "editor",
          data: {
            blanks: [{ accepted: ["return"] }],
          },
          explanation:
            "return devolve um valor a quem chamou a função. Sem ele, a função não entregaria nada (e uma linha só com n * 2 nem sequer é válida em Luau), por isso print(dobro(21)) nunca mostraria 42.",
          hints: ["A função tem de entregar o resultado a quem a chamou.", "É a palavra-chave que termina uma função com um valor."],
        },
        {
          key: "roblox-developing-l3-e4",
          type: "order_steps",
          title: "Montar a função somar",
          prompt:
            "Ordena as linhas para criar uma função que soma todos os números de uma lista, com o total criado dentro da própria função, e depois a chama para mostrar 10.",
          presentation: "plain",
          data: {
            steps: [
              { id: "def", text: "local function somar(lista)" },
              { id: "init", text: "local total = 0" },
              { id: "loop", text: "for _, valor in ipairs(lista) do total = total + valor end" },
              { id: "ret", text: "return total" },
              { id: "end", text: "end" },
              { id: "call", text: "print(somar({2, 3, 5}))" },
            ],
          },
          explanation:
            "Primeiro declaras a função, depois crias o total a 0, somas cada valor com ipairs e devolves o total. O end fecha a função e só depois de ela existir é que a podes chamar com print(somar({2, 3, 5})).",
          hints: [
            "O total tem de existir antes de começares a somar.",
            "O return fica dentro da função, antes do end que a fecha.",
          ],
        },
        {
          key: "roblox-developing-l3-e5",
          type: "fix_snippet",
          title: "O primeiro nível",
          prompt:
            "A Output mostra «attempt to concatenate string with nil» na linha destacada. Qual é a correção certa?",
          code: `local niveis = {"Fácil", "Médio", "Difícil"}
print("Primeiro nível: " .. niveis[0])`,
          language: "luau",
          presentation: "editor",
          data: {
            mode: "choice",
            line: 2,
            correct: "one",
            options: [
              { id: "one", text: "Trocar niveis[0] por niveis[1]" },
              {
                id: "three",
                text: "Trocar niveis[0] por niveis[3]",
                feedback: "niveis[3] existe, mas é «Difícil», o último elemento. O primeiro está noutro índice.",
              },
              {
                id: "plus",
                text: "Trocar o .. por +",
                feedback: "Em Luau, + serve para somar números. Para juntar texto usa-se sempre ..; o problema está no índice.",
              },
              {
                id: "quotes",
                text: "Escrever niveis[\"0\"]",
                feedback: "Assim procuras uma chave de texto \"0\", que também não existe: continuarias a receber nil.",
              },
            ],
            fixedCode: `local niveis = {"Fácil", "Médio", "Difícil"}
print("Primeiro nível: " .. niveis[1])`,
          },
          explanation:
            "As listas em Luau começam no índice 1. niveis[0] não existe, por isso devolve nil, e juntar nil a texto dá erro. Com niveis[1] obténs «Fácil».",
          hints: ["Que valor tem niveis[0]?", "Em Luau, onde começa a contagem dos índices?"],
        },
      ],
    },

    // ---------------------------------------------------------------------
    // Lição 4
    // ---------------------------------------------------------------------
    {
      key: "roblox-developing-l4",
      title: "Eventos",
      summary: "Reagir a toques e a jogadores com :Connect, debounce e task.wait.",
      intro:
        "Um evento avisa quando algo acontece, como uma peça ser tocada (Touched) ou um jogador entrar (Players.PlayerAdded). Para reagir, ligas uma função com :Connect, passando a função sem a chamar. O Touched entrega à função a peça que tocou (hit); se for parte de um personagem, Players:GetPlayerFromCharacter(hit.Parent) diz-te qual é o jogador. Como o Touched dispara muitas vezes seguidas, usa-se um debounce: uma variável que bloqueia novas execuções até passar algum tempo com task.wait.",
      estimatedMinutes: 8,
      exercises: [
        {
          key: "roblox-developing-l4-e1",
          type: "fix_snippet",
          title: "Ligar sem chamar",
          prompt:
            "Assim que o jogo começa, a Output mostra «attempt to index nil with 'Name'», antes de alguém tocar na peça. Reescreve a linha destacada.",
          code: `local part = script.Parent

local function aoTocar(hit)
	print("Tocou: " .. hit.Name)
end

part.Touched:Connect(aoTocar())`,
          language: "luau",
          presentation: "editor",
          data: {
            mode: "text",
            line: 7,
            accepted: ["part.Touched:Connect(aoTocar)", "part.Touched:Connect(function(hit) aoTocar(hit) end)"],
            fixedCode: `local part = script.Parent

local function aoTocar(hit)
	print("Tocou: " .. hit.Name)
end

part.Touched:Connect(aoTocar)`,
          },
          explanation:
            "Com aoTocar() a função corre logo, sem nenhuma peça, e hit fica nil. O :Connect precisa de receber a própria função, sem parênteses, para a chamar mais tarde, sempre que o Touched disparar.",
          hints: [
            "Quando é que a função aoTocar está a ser executada nesta linha?",
            "Repara nos parênteses depois de aoTocar.",
          ],
        },
        {
          key: "roblox-developing-l4-e2",
          type: "fill_blank",
          title: "Quem tocou?",
          prompt: "Completa o nome do método que descobre o jogador a partir do personagem que tocou na peça.",
          code: `local Players = game:GetService("Players")
local part = script.Parent

part.Touched:Connect(function(hit)
	local player = Players:___(hit.Parent)
	if player then
		print(player.Name .. " tocou na peça")
	end
end)`,
          language: "luau",
          presentation: "editor",
          data: {
            blanks: [{ accepted: ["GetPlayerFromCharacter"] }],
          },
          explanation:
            "hit é uma peça do corpo (por exemplo, um pé) e hit.Parent é o modelo do personagem. Players:GetPlayerFromCharacter devolve o jogador desse personagem, ou nil se quem tocou não foi um jogador, por isso o if player then é importante.",
          hints: [
            "hit.Parent é o personagem (Character) inteiro.",
            "O nome do método, em inglês, descreve o que faz. Já o viste na introdução da lição.",
          ],
        },
        {
          key: "roblox-developing-l4-e3",
          type: "fix_snippet",
          title: "O checkpoint que só funciona uma vez",
          prompt:
            "Este checkpoint devia avisar no máximo uma vez por segundo, mas depois do primeiro toque nunca mais funciona. Qual é a correção?",
          code: `local part = script.Parent
local aTocar = false

part.Touched:Connect(function(hit)
	if aTocar then return end
	aTocar = true
	print("Checkpoint!")
	task.wait(1)
	aTocar = true
end)`,
          language: "luau",
          presentation: "editor",
          data: {
            mode: "choice",
            line: 9,
            correct: "reset",
            options: [
              { id: "reset", text: "Na linha 9, mudar para aTocar = false" },
              {
                id: "remove",
                text: "Apagar a linha 6",
                feedback: "Sem a linha 6 o debounce nunca fica ativo e o Touched volta a disparar dezenas de vezes seguidas.",
              },
              {
                id: "wait",
                text: "Trocar task.wait(1) por wait(1)",
                feedback:
                  "wait é a forma antiga e menos precisa; task.wait é a moderna. Mas o tempo de espera não é o problema aqui.",
              },
              {
                id: "not",
                text: "Na linha 5, escrever if not aTocar then return end",
                feedback: "Assim o código só correria quando o debounce estivesse ativo, ou seja, nunca: como aTocar começa a false, o checkpoint nunca chegaria a funcionar.",
              },
            ],
            fixedCode: `local part = script.Parent
local aTocar = false

part.Touched:Connect(function(hit)
	if aTocar then return end
	aTocar = true
	print("Checkpoint!")
	task.wait(1)
	aTocar = false
end)`,
          },
          explanation:
            "O debounce bloqueia (aTocar = true), espera e depois tem de libertar (aTocar = false). Como a linha 9 voltava a pôr true, o bloqueio nunca era levantado e todos os toques seguintes eram ignorados.",
          hints: [
            "Depois de esperar 1 segundo, o debounce deve ficar livre ou ocupado?",
            "Compara as linhas 6 e 9.",
          ],
        },
        {
          key: "roblox-developing-l4-e4",
          type: "order_steps",
          title: "Do toque à ação",
          prompt: "Ordena o que acontece quando um jogador pisa uma peça com um checkpoint que usa debounce.",
          presentation: "plain",
          data: {
            steps: [
              { id: "touch", text: "O pé do personagem toca na peça e o evento Touched dispara" },
              { id: "fn", text: "A função ligada com :Connect é chamada e recebe a peça que tocou (hit)" },
              { id: "player", text: "O script usa Players:GetPlayerFromCharacter(hit.Parent) para saber se foi um jogador" },
              { id: "act", text: "Como foi um jogador e o debounce está livre, bloqueia-o e guarda o checkpoint" },
              { id: "release", text: "Espera com task.wait(1) e volta a libertar o debounce" },
            ],
          },
          explanation:
            "Tudo começa no evento: o Touched dispara e chama a tua função com hit. Só com hit consegues descobrir o jogador, e só depois de saberes que foi um jogador faz sentido bloquear o debounce, agir e, no fim, libertá-lo.",
          hints: ["Nada acontece antes de o evento disparar.", "Libertar o debounce é sempre a última coisa."],
        },
        {
          key: "roblox-developing-l4-e5",
          type: "predict_output",
          title: "Quem aparece primeiro?",
          prompt: "Por que ordem aparecem as letras na Output?",
          code: `print("A")
task.spawn(function()
	task.wait(1)
	print("B")
end)
print("C")`,
          language: "luau",
          presentation: "terminal",
          data: {
            mode: "choice",
            correct: "acb",
            options: [
              { id: "acb", text: "A, C, B" },
              {
                id: "abc",
                text: "A, B, C",
                feedback: "O task.wait(1) pausa só a função do task.spawn; o resto do script continua logo e mostra C primeiro.",
              },
              {
                id: "cab",
                text: "C, A, B",
                feedback: "O script corre de cima para baixo: print(\"A\") é a primeira linha e acontece antes de tudo.",
              },
              {
                id: "ac",
                text: "A, C e o B nunca aparece",
                feedback: "A função do task.spawn continua depois da espera: passado 1 segundo, mostra B.",
              },
            ],
            output: "A\nC\nB",
          },
          explanation:
            "task.spawn começa a correr a função de imediato, mas o task.wait(1) pausa só essa função. O script principal segue e mostra C; um segundo depois a função retoma e mostra B.",
          hints: ["O task.wait está dentro de que função?", "O script principal também tem de esperar?"],
        },
      ],
    },

    // ---------------------------------------------------------------------
    // Lição 5
    // ---------------------------------------------------------------------
    {
      key: "roblox-developing-l5",
      title: "GUI",
      summary: "ScreenGui, botões e textos controlados por LocalScripts.",
      intro:
        "A interface do jogo começa num ScreenGui dentro do StarterGui; quando um jogador entra, esse ScreenGui é copiado para o PlayerGui dele. Lá dentro colocas elementos como TextLabel (mostra texto) e TextButton (pode ser clicado). Para reagir a um clique, um LocalScript liga uma função ao evento Activated do botão (ou MouseButton1Click) e muda a propriedade Text. A interface é de cada jogador, por isso é controlada no cliente, com LocalScripts, e não por Scripts do servidor.",
      estimatedMinutes: 7,
      exercises: [
        {
          key: "roblox-developing-l5-e1",
          type: "multiple_choice",
          title: "Onde nasce a interface",
          prompt: "Queres que todos os jogadores vejam um painel com as moedas no ecrã. Onde colocas o ScreenGui no Studio?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["startergui"],
            options: [
              {
                id: "startergui",
                text: "No StarterGui",
                feedback: "Certo! Quando cada jogador entra, o conteúdo do StarterGui é copiado para o PlayerGui dele.",
              },
              {
                id: "workspace",
                text: "No Workspace",
                feedback: "O Workspace é o mundo 3D. Um ScreenGui lá dentro não aparece no ecrã dos jogadores.",
              },
              {
                id: "sss",
                text: "No ServerScriptService",
                feedback: "O ServerScriptService é só para o servidor: os jogadores nunca recebem o que lá está.",
              },
              {
                id: "playergui",
                text: "Diretamente no PlayerGui de cada jogador, no Studio",
                feedback:
                  "O PlayerGui só existe quando o jogador entra no jogo; é preenchido automaticamente a partir do StarterGui.",
              },
            ],
          },
          explanation:
            "O StarterGui funciona como um molde: cada jogador que entra recebe uma cópia no seu PlayerGui. Assim todos veem o painel, mas cada um tem a sua própria cópia.",
          hints: ["O sítio certo funciona como um molde que é copiado para cada jogador quando ele entra."],
        },
        {
          key: "roblox-developing-l5-e2",
          type: "fill_blank",
          title: "Um contador de cliques",
          prompt:
            "Este LocalScript está dentro de um TextButton. Completa o evento do clique e a propriedade que muda o texto do botão.",
          code: `local botao = script.Parent
local cliques = 0

botao.___:Connect(function()
	cliques = cliques + 1
	botao.___ = "Cliques: " .. cliques
end)`,
          language: "luau",
          presentation: "editor",
          data: {
            blanks: [{ accepted: ["Activated", "MouseButton1Click"] }, { accepted: ["Text"] }],
          },
          explanation:
            "Activated dispara quando o botão é ativado, seja com rato, toque ou comando (MouseButton1Click também funciona com o rato). A propriedade Text é o texto que o botão mostra no ecrã.",
          hints: [
            "O evento do botão dispara quando ele é «ativado».",
            "Na janela Properties de um TextButton, procura a propriedade com o que está escrito no botão.",
          ],
        },
        {
          key: "roblox-developing-l5-e3",
          type: "predict_output",
          title: "Três cliques",
          prompt: "Clicas três vezes no botão. O que aparece na última linha da Output? Escreve-a completa.",
          code: `local botao = script.Parent
local cliques = 0

botao.Activated:Connect(function()
	cliques = cliques + 1
	botao.Text = "Cliques: " .. cliques
	print(botao.Text)
end)`,
          language: "luau",
          presentation: "terminal",
          data: {
            mode: "text",
            accepted: ["Cliques: 3"],
            output: "Cliques: 1\nCliques: 2\nCliques: 3",
          },
          explanation:
            "A variável cliques é criada fora da função, por isso mantém o valor entre cliques: 1, 2 e 3. Em cada clique o texto do botão é atualizado e mostrado, e a última linha é «Cliques: 3».",
          hints: ["A variável cliques é criada dentro ou fora da função?", "Cada clique soma 1 ao valor anterior."],
        },
        {
          key: "roblox-developing-l5-e4",
          type: "fix_snippet",
          title: "O servidor não vê o teu ecrã",
          prompt:
            "Este Script está em ServerScriptService e a Output mostra «attempt to index nil with 'PlayerGui'», porque na linha destacada LocalPlayer é nil. Qual é a melhor correção?",
          code: `-- Script (servidor) em ServerScriptService
local player = game.Players.LocalPlayer
local mensagem = player.PlayerGui.Painel.Mensagem
mensagem.Text = "Bem-vindo!"`,
          language: "luau",
          presentation: "editor",
          data: {
            mode: "choice",
            line: 2,
            correct: "localscript",
            options: [
              { id: "localscript", text: "Passar este código para um LocalScript em StarterPlayerScripts" },
              {
                id: "first",
                text: "Trocar LocalPlayer por game.Players:GetPlayers()[1]",
                feedback:
                  "Assim só mudarias o ecrã de um jogador qualquer, e o servidor continuaria a mexer numa interface que pertence ao cliente.",
              },
              {
                id: "replicated",
                text: "Mover o Script para ReplicatedStorage",
                feedback: "Um Script no ReplicatedStorage nem chega a correr. O problema é o tipo de script, não só o local.",
              },
              {
                id: "lower",
                text: "Escrever game.Players.localPlayer",
                feedback: "O nome é mesmo LocalPlayer; a questão é que no servidor não existe um «jogador local».",
              },
            ],
            fixedCode: `-- LocalScript em StarterPlayerScripts
local player = game.Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")
local mensagem = playerGui:WaitForChild("Painel"):WaitForChild("Mensagem")
mensagem.Text = "Bem-vindo!"`,
          },
          explanation:
            "LocalPlayer só existe no cliente: o servidor serve todos os jogadores ao mesmo tempo e não tem um jogador «local». A interface de cada jogador deve ser controlada por um LocalScript; o WaitForChild espera que os elementos da interface já tenham sido copiados.",
          hints: ["No servidor, quem seria o «jogador local»?", "Que tipo de script corre no dispositivo do jogador?"],
        },
        {
          key: "roblox-developing-l5-e5",
          type: "order_steps",
          title: "Um botão do zero",
          prompt: "Ordena os passos para criar um botão no ecrã que muda de texto quando clicas nele.",
          presentation: "plain",
          data: {
            steps: [
              { id: "screengui", text: "No StarterGui, insere um ScreenGui" },
              { id: "button", text: "Dentro do ScreenGui, insere um TextButton" },
              { id: "localscript", text: "Dentro do TextButton, insere um LocalScript" },
              { id: "code", text: "No LocalScript, liga uma função ao evento Activated que muda o Text do botão" },
              { id: "test", text: "Carrega em Play e clica no botão para testar" },
            ],
          },
          explanation:
            "Cada elemento vive dentro do anterior: StarterGui → ScreenGui → TextButton → LocalScript. Só com o LocalScript criado podes escrever o código do clique, e testar com Play é o último passo.",
          hints: ["Um TextButton precisa de um ScreenGui à volta para aparecer no ecrã.", "O código vai dentro do script, que vai dentro do botão."],
        },
      ],
    },

    // ---------------------------------------------------------------------
    // Lição 6
    // ---------------------------------------------------------------------
    {
      key: "roblox-developing-l6",
      title: "Cliente vs servidor",
      summary: "RemoteEvents, leaderstats e porque é que as moedas se dão no servidor.",
      intro:
        "O servidor é a fonte da verdade: com o FilteringEnabled, o que um LocalScript muda só acontece no ecrã daquele jogador e não é replicado para os outros. Para o cliente pedir algo ao servidor usa-se um RemoteEvent (normalmente em ReplicatedStorage): o cliente chama :FireServer() e o servidor ouve com .OnServerEvent, cuja função recebe sempre o player como primeiro parâmetro. Nunca confies no que o cliente envia: quem faz batota consegue disparar qualquer RemoteEvent com quaisquer valores. Por isso as moedas e a pasta leaderstats são criadas e alteradas no servidor, que valida cada pedido.",
      estimatedMinutes: 10,
      exercises: [
        {
          key: "roblox-developing-l6-e1",
          type: "multiple_choice",
          title: "Onde se dão as moedas?",
          prompt: "Onde deve acontecer a atribuição de moedas: no cliente ou no servidor?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["server"],
            options: [
              {
                id: "server",
                text: "No servidor, num Script, depois de verificar que o pedido faz sentido",
                feedback:
                  "Certo! O servidor é a fonte da verdade: decide quantas moedas dar e quando, e os jogadores não conseguem alterar esse código.",
              },
              {
                id: "client",
                text: "No cliente, num LocalScript, quando o jogador toca na moeda",
                feedback:
                  "Com o FilteringEnabled, essa mudança fica só no ecrã do jogador e não chega ao servidor. E como o cliente está nas mãos do jogador, um exploit podia mudar o valor à vontade.",
              },
              {
                id: "client-send",
                text: "No cliente, que depois envia o novo total ao servidor por RemoteEvent",
                feedback:
                  "Assim o servidor aceitaria um número escolhido pelo cliente. Quem usa exploits pode disparar esse RemoteEvent a dizer que tem 999999 moedas.",
              },
              {
                id: "either",
                text: "Tanto faz, desde que o valor apareça no leaderboard",
                feedback:
                  "Não é indiferente: o que o cliente decide não é de confiança. Só o que o servidor guarda conta para todos e não pode ser manipulado.",
              },
            ],
          },
          explanation:
            "Tudo o que vale alguma coisa no jogo (moedas, pontos, itens) tem de ser decidido no servidor. O cliente pode pedir, mas é o servidor que valida o pedido e altera o valor, e só aí a mudança é replicada para todos.",
          hints: ["Quem controla o código que corre no dispositivo do jogador?", "Pensa no que um jogador batoteiro conseguiria fazer."],
        },
        {
          key: "roblox-developing-l6-e2",
          type: "fill_blank",
          title: "As moedas no leaderboard",
          prompt:
            "Este Script em ServerScriptService prepara as moedas de cada jogador. Completa as duas lacunas para que as moedas apareçam no leaderboard.",
          code: `local Players = game:GetService("Players")

Players.PlayerAdded:___(function(player)
	local leaderstats = Instance.new("Folder")
	leaderstats.Name = "___"
	leaderstats.Parent = player

	local moedas = Instance.new("IntValue")
	moedas.Name = "Moedas"
	moedas.Value = 0
	moedas.Parent = leaderstats
end)`,
          language: "luau",
          presentation: "editor",
          data: {
            blanks: [{ accepted: ["Connect"] }, { accepted: ["leaderstats"] }],
          },
          explanation:
            "PlayerAdded:Connect corre a função para cada jogador que entra. O Roblox só mostra no leaderboard os valores que estão numa pasta chamada exatamente «leaderstats» (em minúsculas) dentro do jogador, e cada valor lá dentro (como este IntValue) vira uma coluna.",
          hints: [
            "É o mesmo método que usaste para ligar o Touched.",
            "O nome da pasta é especial e escreve-se todo em minúsculas.",
          ],
        },
        {
          key: "roblox-developing-l6-e3",
          type: "fill_blank",
          title: "Quem fez o pedido?",
          prompt: "Completa o primeiro parâmetro da função que o servidor liga ao RemoteEvent.",
          code: `local ReplicatedStorage = game:GetService("ReplicatedStorage")
local pedirMoeda = ReplicatedStorage:WaitForChild("PedirMoeda")

pedirMoeda.OnServerEvent:Connect(function(___)
	print(player.Name .. " pediu uma moeda")
end)`,
          language: "luau",
          presentation: "editor",
          data: {
            blanks: [{ accepted: ["player"] }],
          },
          explanation:
            "O primeiro parâmetro de OnServerEvent é sempre o jogador que chamou :FireServer(), e é o Roblox que o preenche, por isso não pode ser falsificado. Como o corpo da função usa player.Name, o parâmetro tem de se chamar player.",
          hints: ["Olha para a variável usada dentro da função.", "O Roblox entrega sempre quem disparou o evento como primeiro argumento."],
        },
        {
          key: "roblox-developing-l6-e4",
          type: "order_steps",
          title: "Um botão que pede ao servidor",
          prompt: "Ordena o que acontece desde que o jogador clica no botão «Pedir moeda» até a moeda aparecer no leaderboard.",
          presentation: "plain",
          data: {
            steps: [
              { id: "click", text: "O jogador clica no botão e o evento Activated dispara no LocalScript" },
              { id: "fire", text: "O LocalScript chama pedirMoeda:FireServer()" },
              { id: "network", text: "O pedido viaja pela rede do cliente até ao servidor" },
              { id: "event", text: "O OnServerEvent dispara no Script do servidor e recebe o player como primeiro argumento" },
              { id: "validate", text: "O servidor confirma que já passou o tempo de espera e soma 1 a leaderstats.Moedas.Value" },
              { id: "replicate", text: "O novo valor é replicado e o leaderboard de todos mostra a moeda" },
            ],
          },
          explanation:
            "O cliente só pede: deteta o clique e chama FireServer. O servidor recebe o pedido com o player, valida-o e altera o valor. Como a alteração foi feita no servidor, é replicada para todos os jogadores.",
          hints: ["O cliente só pode pedir; quem altera as moedas?", "A replicação acontece depois de o valor mudar no servidor."],
        },
        {
          key: "roblox-developing-l6-e5",
          type: "fix_snippet",
          title: "Não confies no cliente",
          prompt:
            "O LocalScript do botão chama pedirMoeda:FireServer(1). Um jogador descobriu que consegue ganhar milhões de moedas. Qual é a correção certa?",
          code: `local pedirMoeda = game.ReplicatedStorage.PedirMoeda

pedirMoeda.OnServerEvent:Connect(function(player, quantidade)
	local moedas = player.leaderstats.Moedas
	moedas.Value = moedas.Value + quantidade
end)`,
          language: "luau",
          presentation: "editor",
          data: {
            mode: "choice",
            line: 5,
            correct: "server-decides",
            options: [
              {
                id: "server-decides",
                text: "Na linha 5, ignorar a quantidade do cliente: o servidor soma 1 e só se já tiver passado o tempo de espera",
              },
              {
                id: "client-event",
                text: "Na linha 3, trocar OnServerEvent por OnClientEvent",
                feedback:
                  "OnClientEvent só dispara no cliente, quando o servidor lhe envia uma mensagem. No servidor ouve-se sempre com OnServerEvent.",
              },
              {
                id: "playergui",
                text: "Na linha 4, ler as moedas a partir do PlayerGui",
                feedback: "O PlayerGui é a interface do jogador. As moedas devem continuar no leaderstats, criado pelo servidor.",
              },
              {
                id: "nothing",
                text: "Nada: só o nosso LocalScript chama este RemoteEvent, por isso a quantidade é sempre 1",
                feedback:
                  "Quem usa exploits consegue disparar qualquer RemoteEvent com os valores que quiser, por exemplo FireServer(1000000).",
              },
            ],
            fixedCode: `local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local pedirMoeda = ReplicatedStorage:WaitForChild("PedirMoeda")
local ultimoPedido = {}

pedirMoeda.OnServerEvent:Connect(function(player)
	local agora = os.clock()
	if ultimoPedido[player] and agora - ultimoPedido[player] < 1 then
		return -- pedido demasiado cedo: ignora
	end
	ultimoPedido[player] = agora

	local moedas = player.leaderstats.Moedas
	moedas.Value = moedas.Value + 1 -- a quantidade é decidida aqui
end)

Players.PlayerRemoving:Connect(function(player)
	ultimoPedido[player] = nil
end)`,
          },
          explanation:
            "Os argumentos que vêm do cliente podem ser falsificados, por isso o servidor nunca deve usar diretamente uma quantidade enviada por ele. O servidor decide o valor (1 moeda) e aplica um tempo de espera por jogador, para que ninguém consiga disparar o pedido centenas de vezes por segundo.",
          hints: ["De onde vem o valor de quantidade?", "Quem deve decidir quantas moedas se ganham?"],
        },
      ],
    },
  ],

  examples: [
    {
      key: "roblox-developing-ex1",
      title: "Exemplo comentado: moedas atribuídas no servidor",
      body:
        "Um Script em ServerScriptService cria o leaderstats de cada jogador e dá uma moeda quando alguém toca numa peça chamada Moeda. Tudo acontece no servidor, por isso o valor é replicado para todos e não pode ser alterado por um exploit no cliente.",
      code: `-- Script em ServerScriptService
local Players = game:GetService("Players")
local moedaPart = workspace:WaitForChild("Moeda")

-- 1) Cada jogador que entra recebe a pasta leaderstats com um IntValue
Players.PlayerAdded:Connect(function(player)
	local leaderstats = Instance.new("Folder")
	leaderstats.Name = "leaderstats" -- nome exato, em minúsculas
	leaderstats.Parent = player

	local moedas = Instance.new("IntValue")
	moedas.Name = "Moedas"
	moedas.Value = 0
	moedas.Parent = leaderstats
end)

-- 2) Tocar na moeda dá 1 moeda, no máximo uma vez a cada 2 segundos por jogador
local aTocar = {}

moedaPart.Touched:Connect(function(hit)
	local player = Players:GetPlayerFromCharacter(hit.Parent)
	if not player or aTocar[player] then
		return -- não foi um jogador, ou o debounce ainda está ativo
	end
	aTocar[player] = true

	local moedas = player.leaderstats.Moedas
	moedas.Value = moedas.Value + 1 -- o servidor decide a quantidade

	task.wait(2)
	aTocar[player] = nil
end)`,
      language: "luau",
      exerciseKey: "roblox-developing-l6-e1",
      status: "published",
    },
    {
      key: "roblox-developing-ex2",
      title: "Exemplo comentado: botão que pede ao servidor",
      body:
        "O cliente só faz o pedido; o servidor valida e altera o valor. São precisos três objetos: um RemoteEvent chamado PedirMoeda em ReplicatedStorage, um LocalScript dentro do TextButton e um Script em ServerScriptService.",
      code: `-- LocalScript dentro do TextButton (cliente)
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local pedirMoeda = ReplicatedStorage:WaitForChild("PedirMoeda")
local botao = script.Parent

botao.Activated:Connect(function()
	pedirMoeda:FireServer() -- não envia quantidades: só pede
end)

-- Script em ServerScriptService (servidor)
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local pedirMoeda = ReplicatedStorage:WaitForChild("PedirMoeda")
local ultimoPedido = {}

pedirMoeda.OnServerEvent:Connect(function(player)
	-- o primeiro parâmetro é sempre o jogador que disparou o evento
	local agora = os.clock()
	if ultimoPedido[player] and agora - ultimoPedido[player] < 1 then
		return -- tempo de espera de 1 segundo por jogador
	end
	ultimoPedido[player] = agora

	local leaderstats = player:FindFirstChild("leaderstats")
	if leaderstats then
		leaderstats.Moedas.Value = leaderstats.Moedas.Value + 1
	end
end)

Players.PlayerRemoving:Connect(function(player)
	ultimoPedido[player] = nil -- limpa a memória quando o jogador sai
end)`,
      language: "luau",
      exerciseKey: "roblox-developing-l6-e4",
      status: "published",
    },
    {
      key: "roblox-developing-ex3",
      title: "Exemplo comentado: checkpoint com debounce",
      body:
        "Um Script dentro da peça do checkpoint guarda a última posição segura de cada jogador. O debounce por jogador evita que o Touched execute o código dezenas de vezes seguidas.",
      code: `-- Script dentro da peça do checkpoint
local Players = game:GetService("Players")
local checkpoint = script.Parent
local aTocar = {} -- debounce separado para cada jogador

checkpoint.Touched:Connect(function(hit)
	local player = Players:GetPlayerFromCharacter(hit.Parent)
	if not player or aTocar[player] then
		return
	end
	aTocar[player] = true -- bloqueia

	player:SetAttribute("Checkpoint", checkpoint.Name)
	print(player.Name .. " chegou ao checkpoint " .. checkpoint.Name)

	task.wait(1) -- forma moderna de esperar
	aTocar[player] = nil -- liberta
end)`,
      language: "luau",
      exerciseKey: "roblox-developing-l4-e3",
      status: "published",
    },
  ],
};

export default hobby;
