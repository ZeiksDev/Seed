import type { HobbySeed } from "@/lib/exercises/schema";

// Marcenaria — percurso inicial: segurança na oficina, conhecer a madeira e o veio,
// medir, serrar, lixar e colar. Tudo se resolve dentro da app, sem ferramentas na mão.
const hobby: HobbySeed = {
  slug: "woodworking",
  name: "Marcenaria",
  emoji: "🪵",
  tint: "yellow",
  tagline: "Madeira, ferramentas e peças reais.",
  description:
    "Aprende os fundamentos da marcenaria antes de pegares numa ferramenta: como trabalhar em segurança, como se comporta a madeira, como medir e serrar com precisão, lixar e colar. Desafios curtos com situações reais de oficina, todos resolvidos dentro da app.",
  position: 80,
  status: "published",
  lessons: [
    {
      key: "woodworking-l1",
      title: "Segurança primeiro",
      summary: "Os cuidados básicos de uma oficina: proteger olhos, ouvidos e pulmões, prender a peça e usar ferramentas elétricas com cabeça.",
      intro:
        "Em marcenaria, a segurança vem antes de tudo. Usa sempre óculos de proteção, proteção auditiva com ferramentas ruidosas e uma máscara contra o pó. Prende a peça à bancada com grampos (sargentos) para teres as duas mãos livres e longe da lâmina. Com ferramentas elétricas que rodam, como o berbequim, evita luvas largas, mangas soltas, fios e cabelo solto, que podem ser apanhados. Antes de mudar uma broca ou uma lâmina, desliga sempre a ferramenta da corrente.",
      estimatedMinutes: 5,
      status: "published",
      exercises: [
        {
          key: "woodworking-l1-e1",
          type: "multiple_choice",
          status: "published",
          title: "Antes do primeiro corte",
          prompt:
            "Vais serrar uma tábua com uma serra manual pela primeira vez. Que cuidados são essenciais? Escolhe todas as opções certas.",
          presentation: "plain",
          data: {
            multiple: true,
            correct: ["a", "b", "c"],
            options: [
              {
                id: "a",
                text: "Prender a tábua à bancada com grampos.",
                feedback: "Sim: uma peça presa não foge e deixa-te as mãos livres para controlar a serra.",
              },
              {
                id: "b",
                text: "Usar óculos de proteção.",
                feedback: "Sim: lascas e serradura podem saltar para os olhos, mesmo com ferramentas manuais.",
              },
              {
                id: "c",
                text: "Manter a mão que segura a tábua fora da linha de corte.",
                feedback: "Sim: se a serra saltar do traço, é para essa linha que vai.",
              },
              {
                id: "d",
                text: "Apoiar a tábua no colo para teres mais controlo.",
                feedback: "Nunca: a serra pode escorregar para a perna e a tábua não fica estável.",
              },
              {
                id: "e",
                text: "Serrar o mais depressa possível para acabar antes de te cansares.",
                feedback: "A pressa tira precisão e controlo. Movimentos longos e calmos cortam melhor e com mais segurança.",
              },
            ],
          },
          explanation:
            "Uma peça bem presa, os olhos protegidos e as mãos fora do caminho da lâmina são a base de qualquer corte seguro. A serra deve fazer o trabalho com movimentos longos e calmos, sem forçar.",
          hints: ["Há mais do que uma resposta certa.", "Pergunta-te, para cada opção: isto protege-me ou põe-me em risco?"],
        },
        {
          key: "woodworking-l1-e2",
          type: "multiple_choice",
          status: "published",
          title: "Mangas, luvas e berbequim",
          prompt:
            "Porque é que, ao usar um berbequim ou outra ferramenta elétrica que roda, se evitam luvas largas, mangas soltas e fios pendurados?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["c"],
            options: [
              {
                id: "a",
                text: "Porque sujam a madeira.",
                feedback: "Não é uma questão de limpeza: o perigo é muito mais sério.",
              },
              {
                id: "b",
                text: "Porque tornam a ferramenta mais lenta.",
                feedback: "A ferramenta não perde velocidade por isso. O risco está noutro lado.",
              },
              {
                id: "c",
                text: "Porque podem ficar presos na peça que roda e puxar a mão ou o braço.",
                feedback: "Exato! Uma broca a rodar enrola o tecido num instante e arrasta a mão com ele.",
              },
              {
                id: "d",
                text: "Porque as luvas só devem ser usadas para pintar.",
                feedback: "As luvas são úteis noutras tarefas, como carregar tábuas com farpas. O problema é usá-las perto de peças que rodam.",
              },
            ],
          },
          explanation:
            "Ferramentas rotativas apanham tudo o que lhes toca. Tecido solto, luvas largas, fios ou cabelo comprido podem enrolar-se na broca e puxar a mão para a zona de corte. Por isso, arregaça as mangas, prende o cabelo e tira fios ou pulseiras.",
          hints: ["Imagina uma broca a rodar muito depressa ao lado de uma manga larga."],
        },
        {
          key: "woodworking-l1-e3",
          type: "order_steps",
          status: "published",
          title: "Trocar a broca em segurança",
          prompt: "Precisas de trocar a broca do berbequim com fio. Ordena os passos.",
          presentation: "plain",
          data: {
            steps: [
              { id: "unplug", text: "Desligar o berbequim da tomada" },
              { id: "open", text: "Abrir a bucha e retirar a broca antiga" },
              { id: "insert", text: "Colocar a broca nova e apertar bem a bucha" },
              { id: "key", text: "Retirar a chave da bucha" },
              { id: "plug", text: "Voltar a ligar à tomada e testar com cuidado" },
            ],
          },
          explanation:
            "Desligar da corrente vem sempre primeiro, para que um toque no gatilho não ponha a bucha a rodar com os teus dedos lá dentro. A chave da bucha tem de sair antes de voltares a ligar: se a ferramenta arrancar com a chave posta, ela pode ser projetada.",
          hints: ["O que tem de acontecer antes de pores os dedos perto da bucha?", "Nada deve ficar preso à bucha quando a ferramenta voltar a ter corrente."],
        },
        {
          key: "woodworking-l1-e4",
          type: "fill_blank",
          status: "published",
          title: "O pó também conta",
          prompt:
            "Para não respirares o pó fino que sai ao lixar e serrar, usa uma ___ e trabalha num espaço arejado ou com aspiração.",
          presentation: "plain",
          data: {
            caseSensitive: false,
            blanks: [{ accepted: ["máscara", "mascara", "máscara de proteção", "mascara de protecao", "máscara antipó", "máscara anti-pó", "máscara respiratória", "máscara FFP2", "máscara FFP3"] }],
          },
          explanation:
            "O pó de madeira mais fino fica no ar e chega aos pulmões, e o de algumas madeiras é irritante. Uma máscara de proteção adequada (como as FFP2) e um espaço arejado ou com aspiração reduzem muito o pó que respiras.",
          hints: ["É algo que se usa à frente do nariz e da boca."],
        },
      ],
    },
    {
      key: "woodworking-l2",
      title: "Conhecer a madeira",
      summary: "O que é o veio, porque é que a madeira racha, levanta fibras ou mexe com a humidade, e o que é o contraplacado.",
      intro:
        "A madeira é feita de fibras alongadas, como um feixe de palhinhas: a direção dessas fibras chama-se veio. É fácil rachar a madeira ao longo do veio e muito difícil atravessá-lo. Ao aplainar ou lixar, trabalha a favor do veio para não levantar nem arrancar fibras. A madeira maciça ganha e perde humidade ao longo do ano: incha e encolhe sobretudo na largura da tábua e quase nada no comprimento. O contraplacado é feito de folhas finas coladas com o veio cruzado, o que o torna mais estável.",
      estimatedMinutes: 6,
      status: "published",
      exercises: [
        {
          key: "woodworking-l2-e1",
          type: "multiple_choice",
          status: "published",
          title: "Um prego perto da ponta",
          prompt:
            "Pregaste um prego grosso muito perto da ponta de uma tábua de pinho e ela rachou. Por onde é mais provável que a racha tenha aberto?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["b"],
            options: [
              {
                id: "a",
                text: "Atravessando a tábua, de um bordo ao outro.",
                feedback: "Para rachar atravessando o veio, era preciso partir as fibras, o que exige muito mais força.",
              },
              {
                id: "b",
                text: "Ao longo do veio, a partir da ponta.",
                feedback: "Certo! O prego funciona como uma cunha e afasta as fibras umas das outras.",
              },
              {
                id: "c",
                text: "Em várias direções ao acaso.",
                feedback: "A madeira não racha ao acaso: segue quase sempre a direção das fibras.",
              },
            ],
          },
          explanation:
            "As fibras da madeira separam-se facilmente umas das outras, por isso as rachas seguem o veio. Perto da ponta há pouca madeira a segurar as fibras e o prego abre-as como uma cunha. Para evitar isto, faz um furo-guia mais fino do que o prego ou afasta-o da ponta.",
          hints: ["Pensa na madeira como um feixe de palhinhas: o que é mais fácil, separá-las ou parti-las?"],
        },
        {
          key: "woodworking-l2-e2",
          type: "multiple_choice",
          status: "published",
          title: "Lascas ao aplainar",
          prompt:
            "Estás a aplainar uma tábua e a plaina arranca pequenas lascas, deixando a superfície áspera. Qual é a causa mais provável e o que fazes?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["a"],
            options: [
              {
                id: "a",
                text: "Estás a aplainar contra o veio: muda o sentido ou vira a tábua.",
                feedback: "Exato! Contra o veio, a lâmina levanta as fibras e arranca-as. A favor do veio, corta-as de forma limpa.",
              },
              {
                id: "b",
                text: "A lâmina está demasiado afiada: deixa-a ficar um pouco romba.",
                feedback: "É ao contrário: uma lâmina romba arranca mais fibras. Uma lâmina afiada corta melhor e com menos esforço.",
              },
              {
                id: "c",
                text: "A madeira é demasiado macia: só se pode aplainar madeira dura.",
                feedback: "Madeiras macias, como o pinho, também se aplainam bem. A causa está na direção do trabalho.",
              },
              {
                id: "d",
                text: "Estás a ir devagar: aplaina com mais força e mais depressa.",
                feedback: "Mais força e pressa não resolvem a direção das fibras e costumam piorar o resultado.",
              },
            ],
          },
          explanation:
            "Quando aplainas contra o veio, a lâmina entra por baixo das fibras e levanta-as, arrancando lascas. Se olhares para o bordo da tábua, vês para onde sobem as fibras: aplaina no sentido em que elas \"se deitam\", como quando fazes festas a um gato a favor do pelo.",
          hints: ["Lembra-te do que a introdução diz sobre aplainar e lixar."],
        },
        {
          key: "woodworking-l2-e3",
          type: "multiple_choice",
          status: "published",
          title: "A madeira respira",
          prompt:
            "Vais fazer o tampo de uma mesa juntando tábuas maciças, com o veio ao longo do comprimento. Ao longo do ano, com o tempo húmido e seco, onde é que o tampo vai mexer mais?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["b"],
            options: [
              {
                id: "a",
                text: "No comprimento do tampo, ao longo do veio.",
                feedback: "Ao longo do veio, a madeira quase não muda de tamanho com a humidade.",
              },
              {
                id: "b",
                text: "Na largura do tampo, atravessando o veio.",
                feedback: "Certo! A madeira incha e encolhe sobretudo na largura, e num tampo largo isso pode ser vários milímetros.",
              },
              {
                id: "c",
                text: "Não mexe: depois de seca, a madeira fica sempre igual.",
                feedback: "Mesmo seca, a madeira maciça continua a ganhar e a perder humidade com o ambiente.",
              },
            ],
          },
          explanation:
            "As fibras incham e encolhem sobretudo na grossura, por isso a madeira mexe na largura e quase nada no comprimento. É por essa razão que um tampo maciço deve ser fixado à estrutura com ferragens que o deixem deslizar um pouco; se o prenderes com força, pode empenar ou rachar.",
          hints: ["Pensa nas palhinhas: o que muda quando incham, o comprimento ou a grossura?"],
        },
        {
          key: "woodworking-l2-e4",
          type: "fill_blank",
          status: "published",
          title: "Folhas cruzadas",
          prompt:
            "O ___ é uma placa feita de folhas finas de madeira coladas umas sobre as outras, com o veio de cada folha cruzado com o da seguinte. Por isso é estável e empena pouco.",
          presentation: "plain",
          data: {
            caseSensitive: false,
            blanks: [{ accepted: ["contraplacado"] }],
          },
          explanation:
            "No contraplacado, cada folha tem o veio cruzado com a vizinha, por isso o movimento de uma é travado pelas outras. É ótimo para fundos de gavetas, costas de móveis e prateleiras largas, onde a madeira maciça poderia mexer demasiado.",
          hints: [
            "É um material muito usado em fundos de gavetas e costas de móveis.",
            "O nome junta a ideia de placas coladas umas contra as outras.",
          ],
        },
      ],
    },
    {
      key: "woodworking-l3",
      title: "Medir, serrar, lixar e colar",
      summary: "Marcar com precisão, serrar do lado certo da linha, lixar pela ordem dos grãos e fazer uma boa colagem.",
      intro:
        "Mede duas vezes e corta uma: um corte curto demais não tem volta. Marca as linhas com um lápis bem afiado e usa um esquadro para que fiquem perpendiculares ao bordo. A serra remove uma faixa de madeira com a largura dos dentes, por isso serra-se do lado do desperdício, encostado à linha. Para lixar, começa num grão grosso (um número baixo, como 80) e passa para grãos mais finos (120, depois 180), sempre a favor do veio. Antes de colar, faz uma montagem a seco para confirmar que tudo encaixa.",
      estimatedMinutes: 7,
      status: "published",
      exercises: [
        {
          key: "woodworking-l3-e1",
          type: "multiple_choice",
          status: "published",
          title: "De que lado da linha?",
          prompt:
            "Precisas de uma peça com exatamente 30 cm e já marcaste a linha. Onde deve passar a serra?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["c"],
            options: [
              {
                id: "a",
                text: "Mesmo em cima da linha.",
                feedback: "A serra come uma faixa de madeira: metade sairia da tua peça, que ficaria um pouco curta.",
              },
              {
                id: "b",
                text: "Do lado da peça que vais usar, encostada à linha.",
                feedback: "Assim toda a largura do corte sai da tua peça, que fica mais curta do que 30 cm.",
              },
              {
                id: "c",
                text: "Do lado do desperdício, encostada à linha.",
                feedback: "Certo! A madeira que a serra remove sai do desperdício e a tua peça fica com a medida certa.",
              },
              {
                id: "d",
                text: "Tanto faz, a diferença é tão pequena que não se nota.",
                feedback: "Numa peça sozinha pode parecer pouco, mas em encaixes e peças iguais estes milímetros notam-se muito.",
              },
            ],
          },
          explanation:
            "A largura do corte da serra (alguns milímetros) tem de sair de algum lado. Serrando do lado do desperdício, encostado à linha, a peça fica com a medida marcada. Se ficar um pouco grande, ainda podes acertar com a plaina ou a lixa; se ficar curta, não.",
          hints: ["A serra não corta uma linha fina: remove uma faixa de madeira.", "Qual das duas partes podes estragar sem problema?"],
        },
        {
          key: "woodworking-l3-e2",
          type: "fill_blank",
          status: "published",
          title: "Linhas em ângulo reto",
          prompt:
            "Para traçar uma linha perpendicular ao bordo da tábua, a 90 graus, encostas ao bordo um ___ e passas o lápis ao longo dele.",
          presentation: "plain",
          data: {
            caseSensitive: false,
            blanks: [{ accepted: ["esquadro", "esquadro de carpinteiro", "esquadro de marceneiro", "esquadro combinado"] }],
          },
          explanation:
            "O esquadro tem um ângulo reto fixo: encostado ao bordo, garante que a linha fica a 90 graus. Um corte que começa numa linha torta nunca fica direito, por isso marcar bem é metade do trabalho.",
          hints: ["É uma ferramenta em forma de L.", "Tem o mesmo nome que o instrumento de desenho técnico com um ângulo reto."],
        },
        {
          key: "woodworking-l3-e3",
          type: "order_steps",
          status: "published",
          title: "Uma colagem bem feita",
          prompt: "Vais colar duas tábuas lado a lado com cola de madeira. Ordena os passos.",
          presentation: "plain",
          data: {
            steps: [
              { id: "dry", text: "Montar as peças a seco, sem cola, para testar o encaixe e ter os grampos à mão" },
              { id: "glue", text: "Espalhar cola de forma uniforme nas faces que se vão unir" },
              { id: "clamp", text: "Juntar as peças e apertar com os grampos até sair um fio fino de cola" },
              { id: "wait", text: "Esperar o tempo de secagem indicado na embalagem antes de tirar os grampos" },
            ],
          },
          explanation:
            "A montagem a seco mostra problemas antes de haver cola a secar e o relógio a contar. A cola espalhada por igual e um aperto que deixa sair um fio fino indicam que há cola suficiente em toda a junta. Tirar os grampos cedo demais pode abrir a união.",
          hints: ["A cola começa a secar assim que a aplicas: o que convém testar antes?"],
        },
        {
          key: "woodworking-l3-e4",
          type: "multiple_choice",
          status: "published",
          title: "A ordem das lixas",
          prompt: "Queres deixar a face de uma tábua lisa, pronta para o acabamento. Qual é a melhor forma de lixar?",
          presentation: "plain",
          data: {
            multiple: false,
            correct: ["b"],
            options: [
              {
                id: "a",
                text: "Grão 180, depois 120, depois 80.",
                feedback: "Está ao contrário: o grão 80 é o mais grosso e deixaria riscos fundos no fim.",
              },
              {
                id: "b",
                text: "Grão 80, depois 120, depois 180, sempre a favor do veio.",
                feedback: "Certo! Cada grão mais fino apaga os riscos do anterior, e a favor do veio os riscos quase não se veem.",
              },
              {
                id: "c",
                text: "Só grão 40, com muita força, para acabar depressa.",
                feedback: "Um grão tão grosso deixa riscos fundos que dão muito trabalho a tirar depois.",
              },
              {
                id: "d",
                text: "Grão 80 e depois 180, em movimentos circulares contra o veio.",
                feedback: "Os riscos atravessados ao veio ficam muito visíveis, sobretudo quando aplicas óleo ou verniz.",
              },
            ],
          },
          explanation:
            "Quanto menor o número do grão, mais grossa é a lixa. Começa-se grosso para tirar marcas da serra e vai-se afinando, porque cada grão apaga os riscos do anterior. Lixar a favor do veio esconde os riscos dentro das fibras.",
          hints: ["Na lixa, um número mais baixo quer dizer grão mais grosso."],
        },
      ],
    },
  ],
  examples: [
    {
      key: "woodworking-ex-checklist",
      title: "Lista de verificação antes de serrar",
      body:
        "Uma lista curta para rever sempre antes de um corte, até se tornar hábito. Serve para serras manuais e, com mais razão, para ferramentas elétricas.",
      code:
        "[ ] Óculos de proteção postos (e proteção auditiva, se a ferramenta for ruidosa)\n[ ] Máscara contra o pó, espaço arejado\n[ ] Mangas arregaçadas, cabelo preso, sem fios nem pulseiras\n[ ] Peça presa à bancada com grampos\n[ ] Linha marcada com esquadro, medida confirmada duas vezes\n[ ] Serra do lado do desperdício, mão fora da linha de corte\n[ ] Ferramenta elétrica: cabo em bom estado, chave da bucha retirada",
      language: "text",
      exerciseKey: "woodworking-l1-e1",
      status: "published",
    },
  ],
};

export default hobby;
