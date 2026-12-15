/**
 * Seed — dados de demonstração.
 *
 * Corre com `npm run db:seed` (ou `npx prisma db seed`). É idempotente: apaga todas as tabelas
 * (por ordem segura de chaves estrangeiras) e volta a criar uma comunidade fictícia com
 * ~8 meses de história, usando os próprios serviços da aplicação (percursos, exercícios,
 * conquistas, grupos e desafios) e recuando as datas para o feed e as linhas do tempo
 * parecerem naturais.
 *
 * Todas as pessoas são fictícias. Palavra-passe de todas as contas: "seed1234".
 */
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { getQuickActivities } from "@/lib/content";
import { createRoadmap, completeExercise } from "@/lib/services/roadmap";
import { awardMilestone, refreshMilestones } from "@/lib/services/milestones";
import { CHALLENGE_TEMPLATES, ensureActiveChallenges, templateKeyOf } from "@/lib/services/challenges";
import { POST_TYPE_META, REACTION_META, REACTIONS_BY_TYPE } from "@/lib/services/community";
import {
  parseJson,
  type AvatarColor,
  type Experience,
  type ExercisePhase,
  type ExerciseStep,
  type Goal,
  type PostType,
  type ProjectStatus,
  type ReactionKind,
  type SeedAccessory,
  type SeedCharacter,
  type SeedColor,
  type SeedEnvironment,
  type SeedPersonality,
  type WeeklyTime,
} from "@/lib/types";

// Os dados de demonstração usam sempre o conteúdo curado (determinístico, sem custos de API).
process.env.ANTHROPIC_API_KEY = "";

const PASSWORD = "seed1234";
const NOW = new Date();
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/** Data `d` dias antes de agora (aceita frações). Nunca no futuro. */
function ago(d: number) {
  return new Date(Math.min(NOW.getTime() - 60_000, NOW.getTime() - d * DAY));
}

function clamp(date: Date, min: Date, max: Date = ago(0)) {
  return new Date(Math.min(Math.max(date.getTime(), min.getTime()), max.getTime()));
}

function plusHours(date: Date, h: number) {
  return new Date(date.getTime() + h * HOUR);
}

// PRNG determinístico para que cada execução gere os mesmos dados.
let rngState = 20261215;
function rand() {
  rngState |= 0;
  rngState = (rngState + 0x6d2b79f5) | 0;
  let t = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function shuffle<T>(list: T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

function must<T>(value: T | null | undefined, what: string): T {
  if (value === null || value === undefined) throw new Error(`[seed] Em falta: ${what}`);
  return value;
}

// ---------------------------------------------------------------------------
// Pessoas
// ---------------------------------------------------------------------------

type InterestPlan = {
  slug: string;
  experience: Experience;
  /** Dias atrás em que o interesse foi acrescentado (omisso = no onboarding). */
  addedDaysAgo?: number;
  /** Conclusões de exercícios (dias atrás), por ordem cronológica. */
  completions: number[];
  /** Reflexões e resultados específicos (por ordem); o resto vem de listas genéricas. */
  reflections?: string[];
  results?: string[];
  /** Estado do exercício em curso. */
  open?: { phase: ExercisePhase; startedDaysAgo: number; updatedDaysAgo: number; stepsDone: number; resultNote?: string };
};

type PersonPlan = {
  key: string;
  email: string;
  name: string;
  bio: string;
  avatarColor: AvatarColor;
  weeklyTime: WeeklyTime;
  goals: Goal[];
  createdDaysAgo: number;
  lastSeenDaysAgo: number;
  previousSeenDaysAgo: number;
  seed: {
    name: string;
    character: SeedCharacter;
    color: SeedColor;
    customColor?: string;
    personality: SeedPersonality;
    accessories: SeedAccessory[];
    environment: SeedEnvironment;
  };
  interests: InterestPlan[];
  /** Pequenas atividades do botão Começar (dias atrás). */
  activities: { daysAgo: number; interest: string; note?: string }[];
};

const PEOPLE: PersonPlan[] = [
  {
    key: "rafa",
    email: "demo@seed.app",
    name: "Rafa Costa",
    bio: "A aprender a desenhar no tablet depois do trabalho. Agora também a dar os primeiros passos em código.",
    avatarColor: "peach",
    weeklyTime: "3-5",
    goals: ["fun", "finish_project"],
    createdDaysAgo: 268,
    lastSeenDaysAgo: 0.85,
    previousSeenDaysAgo: 2.2,
    seed: { name: "Broto", character: "seed", color: "green", personality: "curious", accessories: ["scarf"], environment: "garden" },
    interests: [
      {
        slug: "digital-art",
        experience: "some",
        completions: [259, 241, 222, 141],
        reflections: [
          "Nunca tinha percebido que a pressão da caneta muda tanto o traço. O pincel de tinta seca passou a ser o meu favorito.",
          "Separar linha, cor e sombra em camadas deu-me coragem para errar — posso sempre voltar atrás.",
          "Com os atalhos deixei de interromper o desenho a cada minuto. Parece pouco, mas muda o ritmo todo.",
          "Corrigir com seleções em vez de apagar poupou-me uma hora. E a cara da personagem finalmente ficou no sítio.",
        ],
        results: [
          "Uma folha com nove traços diferentes e uma mini paisagem feita só com o pincel de tinta seca.",
          "Um gato a dormir em três camadas: linha, cor base e sombra. Escondi a linha no fim e gostei mais assim.",
          "Desenhei a minha planta da janela sem tirar a mão da caneta, só com atalhos.",
          "Um retrato rápido em que movi e redimensionei os olhos três vezes até ficar natural.",
        ],
        open: { phase: "experiment", startedDaysAgo: 5.5, updatedDaysAgo: 1.1, stepsDone: 1 },
      },
      {
        slug: "programming",
        experience: "none",
        addedDaysAgo: 76,
        completions: [69, 53, 34],
        reflections: [
          "Ver a minha primeira página no browser foi mágico, mesmo sendo só um título e uma lista.",
          "Mexer nas cores em direto no DevTools fez-me perceber que o CSS não é assim tão assustador.",
          "O modelo de caixa explicou finalmente porque é que os meus elementos nunca ficavam alinhados.",
        ],
        results: [
          "Uma página com as minhas cinco ilustrações favoritas e uma frase sobre cada uma.",
          "Mudei a paleta da página para as cores do postal da Ribeira.",
          "Um cartão com margem, contorno e espaço interior — tudo medido no DevTools.",
        ],
        open: { phase: "learn", startedDaysAgo: 31, updatedDaysAgo: 31, stepsDone: 0 },
      },
    ],
    activities: [
      { daysAgo: 266, interest: "digital-art", note: "Desenhei a caneca, o candeeiro e o rato. O rato ficou com cara de batata." },
      { daysAgo: 203, interest: "digital-art" },
      { daysAgo: 96, interest: "digital-art", note: "Cinco minutos antes de dormir, soube bem." },
      { daysAgo: 12, interest: "digital-art" },
    ],
  },
  {
    key: "ines",
    email: "regresso@seed.app",
    name: "Inês Faria",
    bio: "Fotografia de rua em Lisboa, sobretudo ao fim da tarde. A experimentar também desenho digital.",
    avatarColor: "yellow",
    weeklyTime: "1-2",
    goals: ["fun", "portfolio"],
    createdDaysAgo: 212,
    lastSeenDaysAgo: 94,
    previousSeenDaysAgo: 96,
    seed: { name: "Lumi", character: "fox", color: "orange", personality: "calm", accessories: ["glasses"], environment: "studio" },
    interests: [
      {
        slug: "photography",
        experience: "some",
        completions: [204, 181, 152],
        open: {
          phase: "create",
          startedDaysAgo: 112,
          updatedDaysAgo: 95,
          stepsDone: 3,
          resultNote: "Comecei a série das janelas do meu bairro ao fim da tarde. Já tenho quatro fotografias, faltam duas.",
        },
      },
      {
        slug: "digital-art",
        experience: "none",
        completions: [],
        open: { phase: "learn", startedDaysAgo: 200, updatedDaysAgo: 160, stepsDone: 0 },
      },
    ],
    activities: [
      { daysAgo: 208, interest: "photography", note: "Fotografei a mesma árvore de três ângulos." },
      { daysAgo: 120, interest: "photography" },
    ],
  },
  {
    key: "rodrigo",
    email: "rodrigo@demo.seed",
    name: "Rodrigo Padrão",
    bio: "Ilustrador de fim de semana. Gosto de criaturas, florestas e capas de livros.",
    avatarColor: "peach",
    weeklyTime: "6-10",
    goals: ["finish_project", "portfolio"],
    createdDaysAgo: 290,
    lastSeenDaysAgo: 0.15,
    previousSeenDaysAgo: 0.9,
    seed: { name: "Musgo", character: "mushroom", color: "purple", personality: "fun", accessories: ["hat", "flower"], environment: "bedroom" },
    interests: [
      {
        slug: "digital-art",
        experience: "none",
        completions: [282, 270, 255, 241, 222, 205, 190, 171, 140, 118, 86, 47],
        open: { phase: "experiment", startedDaysAgo: 18, updatedDaysAgo: 3, stepsDone: 2 },
      },
    ],
    activities: [
      { daysAgo: 286, interest: "digital-art" },
      { daysAgo: 160, interest: "digital-art", note: "Seis criaturas só com silhuetas. A terceira vai virar personagem." },
    ],
  },
  {
    key: "marta",
    email: "marta@demo.seed",
    name: "Marta Lobo",
    bio: "Programadora durante o dia, a fazer pequenos jogos à noite. Adoro ajudar quem está a começar.",
    avatarColor: "purple",
    weeklyTime: "6-10",
    goals: ["portfolio", "career"],
    createdDaysAgo: 420,
    lastSeenDaysAgo: 0.3,
    previousSeenDaysAgo: 1.4,
    seed: { name: "Bit", character: "robot", color: "blue", personality: "energetic", accessories: ["headphones"], environment: "workshop" },
    interests: [
      {
        slug: "programming",
        experience: "experienced",
        completions: [410, 388, 360, 331, 290, 250, 214, 170, 120],
        open: { phase: "create", startedDaysAgo: 60, updatedDaysAgo: 9, stepsDone: 3 },
      },
      {
        slug: "game-development",
        experience: "some",
        completions: [300, 230, 95, 41],
        open: { phase: "experiment", startedDaysAgo: 30, updatedDaysAgo: 4, stepsDone: 1 },
      },
    ],
    activities: [
      { daysAgo: 415, interest: "programming" },
      { daysAgo: 77, interest: "game-development", note: "Três ideias de jogos de um botão num guardanapo." },
    ],
  },
  {
    key: "beatriz",
    email: "beatriz@demo.seed",
    name: "Beatriz Sequeira",
    bio: "Fotógrafa amadora há anos, agora a aprender a contar histórias em vídeo.",
    avatarColor: "green",
    weeklyTime: "3-5",
    goals: ["portfolio"],
    createdDaysAgo: 330,
    lastSeenDaysAgo: 0.6,
    previousSeenDaysAgo: 2.5,
    seed: { name: "Íris", character: "creature", color: "custom", customColor: "#e8a1b8", personality: "calm", accessories: ["flower"], environment: "studio" },
    interests: [
      {
        slug: "photography",
        experience: "experienced",
        completions: [320, 296, 268, 230, 196, 150, 101],
        open: { phase: "share", startedDaysAgo: 40, updatedDaysAgo: 6, stepsDone: 3 },
      },
      {
        slug: "video-editing",
        experience: "some",
        completions: [130, 64],
        open: { phase: "learn", startedDaysAgo: 20, updatedDaysAgo: 20, stepsDone: 0 },
      },
    ],
    activities: [{ daysAgo: 325, interest: "photography" }],
  },
  {
    key: "tiago",
    email: "tiago@demo.seed",
    name: "Tiago Remelas",
    bio: "Baixista de garagem a aprender a produzir as próprias músicas no portátil.",
    avatarColor: "blue",
    weeklyTime: "3-5",
    goals: ["fun", "finish_project"],
    createdDaysAgo: 152,
    lastSeenDaysAgo: 0.08,
    previousSeenDaysAgo: 1.2,
    seed: { name: "Grave", character: "seed", color: "blue", personality: "energetic", accessories: ["headphones", "glasses"], environment: "studio" },
    interests: [
      {
        slug: "music-production",
        experience: "some",
        completions: [146, 131, 117, 98, 72, 39],
        open: { phase: "experiment", startedDaysAgo: 12, updatedDaysAgo: 0.3, stepsDone: 2 },
      },
    ],
    activities: [
      { daysAgo: 150, interest: "music-production", note: "Gravei a chaleira e fiz um loop. Ficou estranho e bom." },
      { daysAgo: 60, interest: "music-production" },
    ],
  },
  {
    key: "carolina",
    email: "carolina@demo.seed",
    name: "Carolina Mendes",
    bio: "Escrevo contos curtos no comboio a caminho do trabalho. A fotografia veio por arrasto.",
    avatarColor: "purple",
    weeklyTime: "1-2",
    goals: ["fun"],
    createdDaysAgo: 182,
    lastSeenDaysAgo: 1.5,
    previousSeenDaysAgo: 4,
    seed: { name: "Pena", character: "creature", color: "purple", personality: "curious", accessories: ["scarf", "glasses"], environment: "bedroom" },
    interests: [
      {
        slug: "writing",
        experience: "some",
        completions: [176, 160, 141, 119, 92, 70, 44],
        open: { phase: "create", startedDaysAgo: 16, updatedDaysAgo: 2, stepsDone: 3 },
      },
      {
        slug: "photography",
        experience: "none",
        completions: [58],
        open: { phase: "learn", startedDaysAgo: 50, updatedDaysAgo: 50, stepsDone: 0 },
      },
    ],
    activities: [{ daysAgo: 178, interest: "writing", note: "Uma frase por cada pessoa no comboio. Foram onze." }],
  },
  {
    key: "duarte",
    email: "duarte@demo.seed",
    name: "Duarte Almeida",
    bio: "Comecei a trabalhar madeira na garagem do meu avô. Ainda tenho todos os dedos.",
    avatarColor: "yellow",
    weeklyTime: "1-2",
    goals: ["fun", "finish_project"],
    createdDaysAgo: 63,
    lastSeenDaysAgo: 2.5,
    previousSeenDaysAgo: 6,
    seed: { name: "Nó", character: "fox", color: "orange", personality: "fun", accessories: ["hat"], environment: "workshop" },
    interests: [
      {
        slug: "woodworking",
        experience: "some",
        completions: [55, 33],
        open: { phase: "learn", startedDaysAgo: 30, updatedDaysAgo: 7, stepsDone: 0 },
      },
      {
        slug: "music-production",
        experience: "none",
        completions: [],
        open: { phase: "learn", startedDaysAgo: 62, updatedDaysAgo: 62, stepsDone: 0 },
      },
    ],
    activities: [{ daysAgo: 61, interest: "woodworking" }],
  },
  {
    key: "joao",
    email: "joao@demo.seed",
    name: "João Pires",
    bio: "Estudante de arquitetura a descobrir o 3D e a ilustração fora das aulas.",
    avatarColor: "blue",
    weeklyTime: "3-5",
    goals: ["portfolio", "career"],
    createdDaysAgo: 96,
    lastSeenDaysAgo: 0.4,
    previousSeenDaysAgo: 1.1,
    seed: { name: "Cubo", character: "robot", color: "green", personality: "curious", accessories: ["glasses"], environment: "workshop" },
    interests: [
      {
        slug: "3d-modelling",
        experience: "none",
        completions: [88, 62],
        open: { phase: "share", startedDaysAgo: 14, updatedDaysAgo: 4, stepsDone: 3 },
      },
      {
        slug: "digital-art",
        experience: "experienced",
        completions: [40],
        open: { phase: "create", startedDaysAgo: 8, updatedDaysAgo: 1, stepsDone: 3 },
      },
    ],
    activities: [{ daysAgo: 90, interest: "3d-modelling" }],
  },
  {
    key: "leonor",
    email: "leonor@demo.seed",
    name: "Leonor Tavares",
    bio: "Produzo música há anos; agora quero aprender a montar vídeos e a ilustrar as minhas capas.",
    avatarColor: "green",
    weeklyTime: "6-10",
    goals: ["portfolio", "finish_project"],
    createdDaysAgo: 124,
    lastSeenDaysAgo: 0.2,
    previousSeenDaysAgo: 0.9,
    seed: { name: "Eco", character: "creature", color: "blue", personality: "energetic", accessories: ["headphones", "scarf"], environment: "studio" },
    interests: [
      {
        slug: "video-editing",
        experience: "none",
        completions: [117, 99, 80, 52],
        open: { phase: "experiment", startedDaysAgo: 22, updatedDaysAgo: 5, stepsDone: 1 },
      },
      {
        slug: "digital-art",
        experience: "experienced",
        completions: [74, 28],
        open: { phase: "experiment", startedDaysAgo: 6, updatedDaysAgo: 2, stepsDone: 2 },
      },
    ],
    activities: [
      { daysAgo: 120, interest: "video-editing" },
      { daysAgo: 33, interest: "digital-art", note: "Tirei cinco cores de uma foto do Tejo." },
    ],
  },
];

const GENERIC_REFLECTIONS = [
  "Percebi que ir devagar no início poupa imenso tempo no fim.",
  "O mais difícil foi começar. Depois dos primeiros cinco minutos, fluiu.",
  "Errar de propósito ajudou-me a perceber os limites da técnica.",
  "Surpreendeu-me a diferença que faz observar com calma antes de fazer.",
  "Ainda não está como imaginava, mas já sei o que mudar na próxima vez.",
  "Repetir o exercício duas vezes mostrou-me o quanto melhorei numa só tarde.",
  "Ajudou-me partir o problema em partes pequenas.",
  "Aprendi que ter menos opções puxa mais pela criatividade.",
  "Pedi uma pista ao mentor e desbloqueei sem receber a resposta feita.",
  "Vou guardar este exercício para comparar daqui a uns meses.",
  "Mostrei a uma amiga e ela reparou logo numa coisa que eu não via.",
  "Fiquei com vontade de aplicar isto num projeto meu.",
];

const GENERIC_RESULTS = [
  "Fiz três versões e fiquei com a segunda — tinha mais vida.",
  "Uma versão rápida e outra com mais cuidado, lado a lado.",
  "Terminei a peça principal e anotei o que mudaria.",
  "Um pequeno estudo, imperfeito, mas completo do início ao fim.",
  "Duas tentativas: a primeira falhou, a segunda já funciona.",
  "Uma versão simples que posso reaproveitar mais tarde.",
];

// ---------------------------------------------------------------------------
// Projetos, publicações, comentários, seguidores e desafios
// ---------------------------------------------------------------------------

type ProjectPlan = {
  key: string;
  owner: string;
  interest: string;
  title: string;
  description: string;
  status: ProjectStatus;
  createdDaysAgo: number;
  finishedDaysAgo?: number;
  entries: [number, string][];
};

const PROJECTS: ProjectPlan[] = [
  {
    key: "rafa-postal",
    owner: "rafa",
    interest: "digital-art",
    title: "Postal ilustrado da Ribeira",
    description: "Um postal da Ribeira do Porto ao entardecer, para oferecer à minha avó. O meu primeiro projeto do início ao fim.",
    status: "finished",
    createdDaysAgo: 192,
    finishedDaysAgo: 128,
    entries: [
      [191, "Primeiros esboços de composição: três miniaturas. Escolhi a do barco rabelo à frente."],
      [172, "Defini a paleta: cinco cores tiradas de uma fotografia ao pôr do sol."],
      [151, "A perspetiva das casas deu luta. Refiz duas vezes com linhas de guia e pedi opinião no Workshop."],
      [137, "Cor base feita. Falta a luz quente nas janelas e os reflexos no rio."],
      [128, "Terminado! Últimos detalhes: reflexos na água e a assinatura no canto. A avó já o pendurou na cozinha."],
    ],
  },
  {
    key: "rafa-site",
    owner: "rafa",
    interest: "programming",
    title: "O meu site-portefólio",
    description: "Uma página simples, feita por mim, para mostrar as minhas ilustrações.",
    status: "in_progress",
    createdDaysAgo: 36,
    entries: [
      [35, "Estrutura em HTML: cabeçalho, galeria e um parágrafo sobre mim."],
      [21, "Grelha da galeria a funcionar no telemóvel. As imagens ainda saltam um bocadinho."],
      [6, "Experimentei as cores do postal da Ribeira no site. Ficou com outra personalidade."],
    ],
  },
  {
    key: "ines-janelas",
    owner: "ines",
    interest: "photography",
    title: "Lisboa à hora dourada",
    description: "Uma série de seis fotografias de janelas do meu bairro ao fim da tarde.",
    status: "in_progress",
    createdDaysAgo: 175,
    entries: [
      [174, "Ideia: fotografar sempre entre as 18h e as 19h, só janelas."],
      [140, "Duas fotografias de que gosto mesmo. A luz em Campo de Ourique é incrível."],
      [97, "Quatro fotografias escolhidas. Faltam duas para fechar a série."],
    ],
  },
  {
    key: "rodrigo-capa",
    owner: "rodrigo",
    interest: "digital-art",
    title: "Capa para o conto da minha irmã",
    description: "Uma ilustração de capa para “A raposa que guardava o outono”, o conto que a minha irmã escreveu.",
    status: "finished",
    createdDaysAgo: 243,
    finishedDaysAgo: 0.25,
    entries: [
      [242, "Li o conto três vezes e fiz uma lista de imagens que me ficaram na cabeça."],
      [205, "Primeiro esboço. A raposa está demasiado pequena, mas gosto da floresta."],
      [150, "Segunda versão: raposa maior, folhas a cair em diagonal para dar movimento."],
      [96, "Cor! Paleta quente de outono com sombras arroxeadas."],
      [40, "Pausa de umas semanas. Voltei com olhos novos e refiz as mãos da menina."],
      [0.3, "Terminada. Oito meses depois do primeiro esboço."],
    ],
  },
  {
    key: "rodrigo-criaturas",
    owner: "rodrigo",
    interest: "digital-art",
    title: "Criaturas da floresta",
    description: "Uma série de pequenas criaturas inventadas, uma por semana, sem pressão.",
    status: "in_progress",
    createdDaysAgo: 21,
    entries: [
      [20, "Criatura #1: um ouriço com musgo nas costas."],
      [9, "Criatura #2: uma coruja feita de folhas secas."],
    ],
  },
  {
    key: "marta-nomes",
    owner: "marta",
    interest: "programming",
    title: "Gerador de nomes para personagens",
    description: "Uma mini app que combina sílabas para inventar nomes de personagens de fantasia.",
    status: "finished",
    createdDaysAgo: 352,
    finishedDaysAgo: 318,
    entries: [
      [351, "Primeira versão na consola: junta duas sílabas ao acaso."],
      [333, "Interface simples com um botão e uma lista de favoritos."],
      [318, "Publicada! Os meus amigos de RPG já a usam todas as semanas."],
    ],
  },
  {
    key: "marta-salta",
    owner: "marta",
    interest: "game-development",
    title: "Salta Semente — jogo de um botão",
    description: "Um jogo onde uma semente salta entre nuvens para chegar ao sol. Joga-se só com a barra de espaço.",
    status: "finished",
    createdDaysAgo: 30,
    finishedDaysAgo: 23,
    entries: [
      [29, "Mecânica base: carregar para saltar mais alto."],
      [26, "Nuvens que se mexem e um sol que se aproxima."],
      [23, "Som, ecrã de fim e muitos testes com a família. Terminado!"],
    ],
  },
  {
    key: "marta-plataformas",
    owner: "marta",
    interest: "game-development",
    title: "A semente e o sol",
    description: "Versão maior do Salta Semente, com níveis e personagens. Procuro quem ilustre.",
    status: "in_progress",
    createdDaysAgo: 18,
    entries: [
      [17, "Três níveis desenhados em papel e o primeiro já jogável."],
      [3, "Publiquei uma oportunidade na Comunidade para encontrar ilustrador/a."],
    ],
  },
  {
    key: "beatriz-retratos",
    owner: "beatriz",
    interest: "photography",
    title: "Retratos à janela",
    description: "Retratos de amigos só com luz natural de janela e um rebatedor improvisado.",
    status: "finished",
    createdDaysAgo: 120,
    finishedDaysAgo: 79,
    entries: [
      [119, "Primeira sessão com a minha irmã. Sombras demasiado duras."],
      [101, "Descobri o poder de uma folha branca como rebatedor."],
      [79, "Série de oito retratos terminada e impressa."],
    ],
  },
  {
    key: "beatriz-bolhao",
    owner: "beatriz",
    interest: "video-editing",
    title: "Mini documentário: manhãs no mercado",
    description: "Três minutos sobre as manhãs num mercado do bairro.",
    status: "paused",
    createdDaysAgo: 90,
    entries: [
      [89, "Filmei duas manhãs. Tenho 40 minutos de material."],
      [70, "Primeira montagem com 6 minutos. Está longa demais — pausa para aprender ritmo."],
    ],
  },
  {
    key: "tiago-ep",
    owner: "tiago",
    interest: "music-production",
    title: "EP lo-fi de 3 faixas",
    description: "Três faixas calmas com baixo gravado por mim e sons do dia a dia.",
    status: "in_progress",
    createdDaysAgo: 100,
    entries: [
      [99, "Faixa 1: a batida com a chaleira já tem estrutura."],
      [61, "Faixa 2: gravei o baixo a sério pela primeira vez."],
      [1, "A mistura da faixa 2 está abafada. Pedi ajuda na Comunidade."],
    ],
  },
  {
    key: "joao-secretaria",
    owner: "joao",
    interest: "3d-modelling",
    title: "A minha secretária em 3D",
    description: "Modelar os objetos da minha secretária, um por semana.",
    status: "in_progress",
    createdDaysAgo: 11,
    entries: [
      [10, "Comecei pela caneca. A asa é mais difícil do que parece."],
      [4, "Caneca quase pronta. A seguir: o candeeiro."],
    ],
  },
  {
    key: "carolina-contos",
    owner: "carolina",
    interest: "writing",
    title: "Contos da linha de Sintra",
    description: "Pequenos contos inspirados em pessoas que vejo no comboio.",
    status: "in_progress",
    createdDaysAgo: 120,
    entries: [
      [119, "Lista de 12 personagens observadas no comboio."],
      [80, "Primeiro conto terminado: “O senhor das palavras cruzadas”."],
      [15, "Terceiro conto a meio. Não sei como acabar — partilhei no Workshop."],
    ],
  },
  {
    key: "duarte-caixa",
    owner: "duarte",
    interest: "woodworking",
    title: "Caixa de pinho para ferramentas",
    description: "A minha primeira peça útil: uma caixa com pega para as ferramentas do avô.",
    status: "finished",
    createdDaysAgo: 41,
    finishedDaysAgo: 10,
    entries: [
      [40, "Medidas e lista de cortes. Pinho de 18 mm."],
      [25, "Cortes feitos. As juntas não ficaram perfeitas, mas fecham."],
      [10, "Lixada, envernizada e já cheia de ferramentas."],
    ],
  },
  {
    key: "leonor-curta",
    owner: "leonor",
    interest: "video-editing",
    title: "Lisboa às 7h — curta de 1 minuto",
    description: "Um minuto de Lisboa a acordar, com música minha.",
    status: "in_progress",
    createdDaysAgo: 26,
    entries: [
      [25, "Filmei o nascer do sol no Miradouro de Santa Catarina."],
      [9, "Montagem a 1:20. Preciso de cortar 20 segundos sem perder o ritmo."],
    ],
  },
];

type PostPlan = {
  key: string;
  author: string;
  type: PostType;
  daysAgo: number;
  body: string;
  interest?: string;
  /** templateKey de um exercício da pessoa autora */
  exercise?: string;
  project?: string;
  group?: boolean;
  challenge?: string;
  wantsCritique?: boolean;
  reactions?: Partial<Record<ReactionKind, number>>;
};

const POSTS: PostPlan[] = [
  // --- Rafa ---
  {
    key: "rafa-primeira-montra",
    author: "rafa",
    type: "showcase",
    daysAgo: 221,
    interest: "digital-art",
    exercise: "digital-art.s0.shortcuts-flow",
    body: "A minha primeira ilustração que tenho coragem de mostrar: a planta da minha janela, feita só com atalhos e sem largar a caneta. Há um mês nem sabia o que eram camadas! 🌿",
    reactions: { inspired: 4, improvement: 2 },
  },
  {
    key: "rafa-workshop-perspetiva",
    author: "rafa",
    type: "workshop",
    daysAgo: 151,
    interest: "digital-art",
    project: "rafa-postal",
    wantsCritique: true,
    body: "Esboço do postal da Ribeira. A perspetiva das casas está a dar-me luta: parece que estão todas a cair para a esquerda. Continuo a partir daqui ou recomeço com linhas de guia?",
    reactions: { inspired: 2 },
  },
  {
    key: "rafa-postal-terminado",
    author: "rafa",
    type: "showcase",
    daysAgo: 127,
    interest: "digital-art",
    project: "rafa-postal",
    body: "Terminei o meu primeiro projeto! Um postal ilustrado da Ribeira do Porto ao entardecer. Foram dois meses, cinco versões e uma paleta limitada que me salvou. Obrigado a quem me ajudou com a perspetiva 🧡",
    reactions: { inspired: 6, impressive: 5, improvement: 4 },
  },
  {
    key: "rafa-devtools",
    author: "rafa",
    type: "discovery",
    daysAgo: 52,
    interest: "programming",
    body: "Descoberta de quem está a começar: no DevTools do browser posso clicar num quadradinho de cor e experimentar cores em direto, sem mexer no ficheiro. Passei meia hora a testar paletas para o meu site antes de escrever uma linha de CSS.",
    reactions: { useful: 5 },
  },
  {
    key: "rafa-sombras",
    author: "rafa",
    type: "question",
    daysAgo: 2,
    interest: "digital-art",
    exercise: "digital-art.s1.light-sphere",
    body: "Pergunta sobre sombras: quando escureço a esfera com preto, a ilustração fica suja e sem vida. Estou no exercício da esfera com 3 tons e não percebo o que falta. Que cor usam para a sombra?",
    reactions: { useful: 3 },
  },
  // --- Inês ---
  {
    key: "ines-contraluz",
    author: "ines",
    type: "question",
    daysAgo: 168,
    interest: "photography",
    body: "Como fotografar contra a luz sem que a pessoa fique toda escura? Com o telemóvel fica sempre uma silhueta preta.",
    reactions: { useful: 4 },
  },
  {
    key: "ines-montra",
    author: "ines",
    type: "showcase",
    daysAgo: 139,
    interest: "photography",
    project: "ines-janelas",
    body: "Primeiras duas fotografias da série “Lisboa à hora dourada”. A luz das 18h30 em Campo de Ourique faz metade do trabalho.",
    reactions: { inspired: 4, impressive: 2 },
  },
  {
    key: "ines-workshop",
    author: "ines",
    type: "workshop",
    daysAgo: 98,
    interest: "photography",
    project: "ines-janelas",
    wantsCritique: true,
    body: "Tenho quatro fotografias para a série, mas não sei por que ordem as mostrar. Começo pela mais calma ou pela mais forte?",
    reactions: { inspired: 1 },
  },
  // --- Rodrigo ---
  {
    key: "rodrigo-primeira",
    author: "rodrigo",
    type: "showcase",
    daysAgo: 189,
    interest: "digital-art",
    body: "Primeira ilustração completa: uma raposa a dormir debaixo de um cogumelo. Esboço, cor, luz e um último detalhe — tudo terminado. Pequena vitória!",
    reactions: { inspired: 4, impressive: 3 },
  },
  {
    key: "rodrigo-desafio-passado",
    author: "rodrigo",
    type: "workshop",
    daysAgo: 63,
    interest: "digital-art",
    project: "rodrigo-capa",
    body: "A capa está parada há semanas. Partilho como está para me obrigar a voltar-lhe com olhos novos. As mãos da menina são o meu inimigo 😅",
    wantsCritique: true,
    reactions: { inspired: 3 },
  },
  {
    key: "rodrigo-projeto",
    author: "rodrigo",
    type: "showcase",
    daysAgo: 0.2,
    interest: "digital-art",
    project: "rodrigo-capa",
    wantsCritique: true,
    body: "Finalmente terminei o meu primeiro projeto! 8 meses depois do primeiro esboço.\n\nÉ a capa para o conto da minha irmã, “A raposa que guardava o outono”. Aceito críticas construtivas — sobretudo sobre as mãos.",
    reactions: { inspired: 8, impressive: 7, improvement: 6 },
  },
  // --- Marta ---
  {
    key: "marta-nomes",
    author: "marta",
    type: "showcase",
    daysAgo: 317,
    interest: "programming",
    project: "marta-nomes",
    body: "Terminei a minha primeira mini app: um gerador de nomes para personagens de fantasia. Pequena, mas resolve um problema real da minha mesa de RPG.",
    reactions: { inspired: 3, impressive: 2 },
  },
  {
    key: "marta-tutoriais",
    author: "marta",
    type: "discussion",
    daysAgo: 21,
    interest: "programming",
    body: "Pergunta para quem está a aprender: o que vos fez aprender mais — seguir tutoriais ou construir algo vosso e ir pesquisando? Eu só comecei a perceber JavaScript quando fiz um projeto que me interessava mesmo.",
    reactions: { helpful: 4, inspired: 3 },
  },
  {
    key: "marta-salta",
    author: "marta",
    type: "showcase",
    daysAgo: 23,
    interest: "game-development",
    project: "marta-salta",
    challenge: "jogo-de-um-botao",
    body: "Entrega para o desafio “Cria um jogo que se joga com um só botão”: Salta Semente 🌱☀️. Carregas na barra de espaço para saltar entre nuvens até ao sol. Feio, mas jogável — e a minha sobrinha já não o larga.",
    reactions: { inspired: 5, impressive: 4 },
  },
  {
    key: "marta-oportunidade",
    author: "marta",
    type: "opportunity",
    daysAgo: 3,
    interest: "game-development",
    project: "marta-plataformas",
    body: "Procura-se ilustrador/a para um jogo indie 🎮\n\nEstou a transformar o Salta Semente num jogo de plataformas com três níveis. A mecânica já funciona; falta quem desenhe 3 ou 4 personagens e um fundo simples. É um projeto de portefólio para as duas partes, sem pressa nem prazos apertados. Se tiveres curiosidade, comenta aqui!",
    reactions: { helpful: 2, inspired: 4 },
  },
  // --- Beatriz ---
  {
    key: "beatriz-luz-refletida",
    author: "beatriz",
    type: "discovery",
    daysAgo: 1,
    interest: "photography",
    body: "Descobri a luz refletida (e mudou os meus retratos). Uma simples folha branca do lado oposto à janela suaviza as sombras e dá vida à cara. É a mesma ideia da luz refletida na pintura: a sombra nunca é só escura, recebe a cor do que está à volta. Experimentem com um cartão branco ou até um livro aberto!",
    reactions: { useful: 6 },
  },
  {
    key: "beatriz-retratos",
    author: "beatriz",
    type: "showcase",
    daysAgo: 78,
    interest: "photography",
    project: "beatriz-retratos",
    body: "Série “Retratos à janela” terminada: oito amigos, só luz natural e um rebatedor feito com uma caixa de pizza forrada a papel de alumínio.",
    reactions: { inspired: 5, impressive: 4 },
  },
  {
    key: "beatriz-montagem",
    author: "beatriz",
    type: "workshop",
    daysAgo: 69,
    interest: "video-editing",
    project: "beatriz-bolhao",
    wantsCritique: true,
    body: "Primeira montagem do mini documentário sobre o mercado: 6 minutos. Sei que está longo, mas não consigo decidir o que cortar. Como escolhem o que fica?",
    reactions: { inspired: 2 },
  },
  // --- Tiago ---
  {
    key: "tiago-chaleira",
    author: "tiago",
    type: "discovery",
    daysAgo: 131,
    interest: "music-production",
    body: "Descobri que qualquer som pode ser percussão: gravei a tampa da chaleira, cortei o início e baixei o tom. Virou a caixa da minha primeira batida!",
    reactions: { useful: 4 },
  },
  {
    key: "tiago-baixo",
    author: "tiago",
    type: "question",
    daysAgo: 0.09,
    interest: "music-production",
    body: "Como consigo melhorar o som do meu baixo? Fica abafado na mistura. Já tentei subir o volume, mas só fica pior e o bombo deixa de se ouvir.",
    reactions: { useful: 7 },
  },
  {
    key: "tiago-loop",
    author: "tiago",
    type: "showcase",
    daysAgo: 1.4,
    interest: "music-production",
    challenge: "som-do-dia-a-dia",
    body: "Entrega para o desafio “Recria um som que ouves todos os dias”: a máquina de café do escritório transformada num loop de 8 compassos. O vapor virou hi-hat ☕",
    reactions: { inspired: 3, impressive: 2 },
  },
  // --- Carolina ---
  {
    key: "carolina-100",
    author: "carolina",
    type: "showcase",
    daysAgo: 47,
    interest: "writing",
    challenge: "historia-em-100-palavras",
    body: "A minha história em 100 palavras para o desafio: “O último bilhete”. Cortar 40 palavras ensinou-me mais do que escrever as primeiras 140.",
    reactions: { inspired: 4, impressive: 2 },
  },
  {
    key: "carolina-conto-meio",
    author: "carolina",
    type: "workshop",
    daysAgo: 15,
    interest: "writing",
    project: "carolina-contos",
    wantsCritique: true,
    body: "O terceiro conto está a meio e não sei como acabá-lo. A personagem principal é uma senhora que faz tricô no comboio. Final aberto ou fechado?",
    reactions: { inspired: 2 },
  },
  {
    key: "carolina-nada-bom",
    author: "carolina",
    type: "discussion",
    daysAgo: 6,
    body: "Como lidam com a fase em que nada do que criam parece bom? Estou num desses momentos com a escrita. Já percebi que faz parte, mas gostava de saber o que vos ajuda.",
    reactions: { helpful: 5, inspired: 2 },
  },
  // --- Duarte ---
  {
    key: "duarte-madeira",
    author: "duarte",
    type: "question",
    daysAgo: 38,
    interest: "woodworking",
    body: "Que madeira recomendam para uma primeira caixa? Pinho, contraplacado ou outra? Tenho ferramentas básicas e pouca experiência.",
    reactions: { useful: 3 },
  },
  {
    key: "duarte-caixa",
    author: "duarte",
    type: "showcase",
    daysAgo: 9.5,
    interest: "woodworking",
    project: "duarte-caixa",
    body: "A minha primeira caixa de pinho! As juntas não estão perfeitas, mas fecha, aguenta o peso das ferramentas e foi feita na garagem do meu avô. 🪵",
    reactions: { inspired: 4, impressive: 3, improvement: 1 },
  },
  // --- João ---
  {
    key: "joao-programa",
    author: "joao",
    type: "question",
    daysAgo: 85,
    interest: "3d-modelling",
    body: "Que programa de 3D recomendam para começar num portátil mais fraco? Não quero gastar dinheiro antes de saber se gosto mesmo.",
    reactions: { useful: 3 },
  },
  {
    key: "joao-caneca",
    author: "joao",
    type: "workshop",
    daysAgo: 4,
    interest: "3d-modelling",
    project: "joao-secretaria",
    wantsCritique: true,
    body: "Primeiro modelo 3D a sério: a minha caneca. A asa está estranha e não percebo porquê — parece de plasticina. Alguém me ajuda a perceber o que está mal?",
    reactions: { inspired: 2 },
  },
  {
    key: "joao-grupo",
    author: "joao",
    type: "workshop",
    daysAgo: 1.3,
    interest: "digital-art",
    group: true,
    body: "Para o grupo: estudo de sombra própria vs. sombra projetada numa esfera. A sombra projetada ainda parece colada ao chão. Alguém quer trocar feedback esta semana?",
    reactions: { inspired: 2 },
  },
  // --- Leonor ---
  {
    key: "leonor-oportunidade",
    author: "leonor",
    type: "opportunity",
    daysAgo: 9,
    interest: "video-editing",
    project: "leonor-curta",
    body: "Procuro alguém que queira fazer a montagem de uma curta de 1 minuto sobre Lisboa ao amanhecer. Eu trato da música e das imagens; quero aprender com quem já tenha mais olho para o ritmo. Troco por uma faixa original para o teu projeto!",
    reactions: { helpful: 2, inspired: 2 },
  },
  {
    key: "leonor-grupo",
    author: "leonor",
    type: "workshop",
    daysAgo: 2.4,
    interest: "digital-art",
    group: true,
    wantsCritique: true,
    body: "Partilho com o grupo: paleta limitada a 4 cores, versão 1. Sinto que falta contraste entre o primeiro plano e o fundo. Que cor trocariam?",
    reactions: { inspired: 2 },
  },
  {
    key: "leonor-desafio",
    author: "leonor",
    type: "showcase",
    daysAgo: 0.6,
    interest: "digital-art",
    challenge: "ilustracao-numa-semana",
    body: "Entrega para “Termina uma ilustração numa semana”: um gato num parapeito ao fim da tarde. Terminei em três dias e deixei de mexer — foi o mais difícil 😄",
    reactions: { inspired: 3, impressive: 2 },
  },
];

type CommentPlan = { post: string; author: string; hoursAfter: number; body: string; solution?: boolean };

const COMMENTS: CommentPlan[] = [
  // Pergunta da Rafa sobre sombras (3 respostas, sem solução marcada ainda)
  {
    post: "rafa-sombras",
    author: "rodrigo",
    hoursAfter: 9,
    body: "Experimenta escurecer com uma cor em vez de preto: um azul ou roxo pouco saturado para a sombra. E deixa a sombra um pouco mais clara junto à base — é a luz que volta do chão.",
  },
  {
    post: "rafa-sombras",
    author: "leonor",
    hoursAfter: 37,
    body: "Também me aconteceu! Ajudou-me pintar primeiro só com 3 valores (claro, médio, escuro) em cinzento e só depois pôr cor por cima com uma camada em modo Cor.",
  },
  {
    post: "rafa-sombras",
    author: "beatriz",
    hoursAfter: 43,
    body: "Na fotografia chamamos-lhe luz refletida: a sombra recebe a cor do que está à volta. Põe a esfera em cima de uma mesa vermelha (na tua cabeça) e vê o que acontece à parte de baixo 😉",
  },
  // Postal da Rafa
  {
    post: "rafa-workshop-perspetiva",
    author: "rodrigo",
    hoursAfter: 5,
    body: "Não recomeces! Marca o horizonte e um ponto de fuga e corrige só as casas da frente. O resto já tem muito charme.",
  },
  {
    post: "rafa-workshop-perspetiva",
    author: "marta",
    hoursAfter: 20,
    body: "Gosto muito das cores. Talvez rodar a tela enquanto desenhas ajude a ver o que está torto.",
  },
  {
    post: "rafa-postal-terminado",
    author: "rodrigo",
    hoursAfter: 3,
    body: "Lembro-me do esboço com as casas a cair! A diferença é enorme. Os reflexos no rio estão lindos.",
  },
  { post: "rafa-postal-terminado", author: "beatriz", hoursAfter: 11, body: "A luz quente nas janelas faz toda a diferença. Parabéns por terminares!" },
  { post: "rafa-devtools", author: "marta", hoursAfter: 4, body: "Isto é ouro! Também dá para mudar margens e tamanhos com as setas do teclado." },
  // Inês
  {
    post: "ines-contraluz",
    author: "beatriz",
    hoursAfter: 6,
    solution: true,
    body: "Toca no rosto da pessoa no ecrã para o telemóvel medir a luz aí, e depois baixa um pouco a exposição. Se puderes, usa algo branco à frente para refletir luz para a cara.",
  },
  { post: "ines-contraluz", author: "rodrigo", hoursAfter: 30, body: "Não sabia nada disto, obrigado às duas!" },
  { post: "ines-montra", author: "beatriz", hoursAfter: 8, body: "A segunda é maravilhosa. A cortina a meio da janela conta uma história." },
  { post: "ines-workshop", author: "carolina", hoursAfter: 26, body: "Começava pela mais calma e acabava na mais forte — como num conto 🙂" },
  // Rodrigo
  { post: "rodrigo-primeira", author: "marta", hoursAfter: 12, body: "A raposa tem tanta personalidade! O cogumelo como abrigo é uma ideia ótima." },
  {
    post: "rodrigo-desafio-passado",
    author: "leonor",
    hoursAfter: 7,
    body: "Para as mãos, experimenta desenhá-las primeiro como uma luva de cozinha e só depois separar os dedos. Salvou-me.",
  },
  {
    post: "rodrigo-projeto",
    author: "leonor",
    hoursAfter: 2.5,
    body: "Crítica construtiva, como pediste: a mão direita da menina podia ter um pouco mais de sombra entre os dedos. De resto, está incrível.",
  },
  { post: "rodrigo-projeto", author: "carolina", hoursAfter: 3.5, body: "A tua irmã deve estar tão feliz. Isto é uma capa a sério!" },
  { post: "rodrigo-projeto", author: "joao", hoursAfter: 4.2, body: "8 meses de persistência. Inspira mesmo." },
  // Marta
  { post: "marta-tutoriais", author: "rafa", hoursAfter: 6, body: "Construir algo meu! O site-portefólio está a ensinar-me mais do que tudo o que vi antes." },
  { post: "marta-tutoriais", author: "joao", hoursAfter: 9, body: "Para mim, tutoriais curtos para desbloquear e depois projeto. Tutoriais longos adormecem-me." },
  {
    post: "marta-tutoriais",
    author: "tiago",
    hoursAfter: 28,
    body: "Na música é igual: só aprendi compressão quando tive um baixo a precisar dela.",
  },
  { post: "marta-salta", author: "joao", hoursAfter: 5, body: "Joguei 20 minutos sem dar por isso. O salto carregado está muito bem afinado!" },
  {
    post: "marta-oportunidade",
    author: "rafa",
    hoursAfter: 10,
    body: "Adorava experimentar! Ainda estou a aprender (estou nas formas e na luz), mas personagens simples e redondinhas são o meu estilo. Posso mostrar-te uns esboços?",
  },
  {
    post: "marta-oportunidade",
    author: "rodrigo",
    hoursAfter: 30,
    body: "Se precisares de fundos de floresta, conta comigo para um deles 🌲",
  },
  // Beatriz
  {
    post: "beatriz-luz-refletida",
    author: "carolina",
    hoursAfter: 3,
    body: "Experimentei com um livro aberto e funcionou mesmo! Obrigada pela dica.",
  },
  { post: "beatriz-retratos", author: "tiago", hoursAfter: 20, body: "A caixa de pizza como rebatedor é genial 😄" },
  {
    post: "beatriz-montagem",
    author: "leonor",
    hoursAfter: 9,
    body: "Escreve numa frase o que queres que as pessoas sintam. Tudo o que não serve essa frase sai. Dói, mas funciona.",
  },
  // Tiago
  {
    post: "tiago-baixo",
    author: "leonor",
    hoursAfter: 0.7,
    solution: true,
    body: "Antes de subir o volume, tira graves ao que não precisa deles (guitarras, pads) com um filtro passa-altos. Depois corta um pouco do baixo à volta dos 250–300 Hz, onde fica a lama. E experimenta um sidechain leve a partir do bombo.",
  },
  {
    post: "tiago-baixo",
    author: "duarte",
    hoursAfter: 1.2,
    body: "Também tenho esse problema nas minhas primeiras músicas. A seguir esta conversa!",
  },
  {
    post: "tiago-baixo",
    author: "marta",
    hoursAfter: 1.6,
    body: "Não percebo nada de música, mas o mentor deu-me uma pista parecida noutro contexto: ouvir a mistura em volume muito baixo para ver o que desaparece primeiro.",
  },
  { post: "tiago-chaleira", author: "marta", hoursAfter: 14, body: "Adoro isto. Os melhores sons estão na cozinha!" },
  { post: "tiago-loop", author: "leonor", hoursAfter: 2, body: "O vapor como hi-hat é brilhante ☕" },
  // Carolina
  {
    post: "carolina-nada-bom",
    author: "rafa",
    hoursAfter: 4,
    body: "Volto a olhar para o que fiz há seis meses na “A tua evolução”. Ajuda-me lembrar que o que hoje parece mau já foi impossível.",
  },
  {
    post: "carolina-nada-bom",
    author: "rodrigo",
    hoursAfter: 7,
    body: "Faço uma coisa pequena e sem importância, só para me divertir. Uma criatura, um rabisco. Tira a pressão de cima.",
  },
  {
    post: "carolina-nada-bom",
    author: "beatriz",
    hoursAfter: 20,
    body: "Normalmente é sinal de que o teu olhar evoluiu mais depressa do que as tuas mãos. Está tudo bem — elas apanham-no.",
  },
  { post: "carolina-100", author: "marta", hoursAfter: 16, body: "Que final! Li duas vezes." },
  { post: "carolina-conto-meio", author: "rafa", hoursAfter: 22, body: "Final aberto! Deixa a senhora sair do comboio com o tricô a meio." },
  // Duarte
  {
    post: "duarte-madeira",
    author: "rodrigo",
    hoursAfter: 5,
    solution: true,
    body: "Pinho, sem dúvida: é barato, fácil de cortar e perdoa erros. O meu avô dizia que se aprende primeiro no pinho e só depois no carvalho.",
  },
  { post: "duarte-madeira", author: "joao", hoursAfter: 26, body: "Contraplacado também é bom para o fundo da caixa, não empena." },
  { post: "duarte-caixa", author: "tiago", hoursAfter: 6, body: "Uma caixa feita na garagem do avô vale mais do que qualquer uma perfeita. Parabéns!" },
  // João
  {
    post: "joao-programa",
    author: "marta",
    hoursAfter: 3,
    solution: true,
    body: "Blender! É gratuito e corre bem em portáteis modestos se desligares as sombras em tempo real enquanto modelas.",
  },
  {
    post: "joao-caneca",
    author: "leonor",
    hoursAfter: 6,
    body: "Parece que a asa tem poucos vértices na curva. Experimenta acrescentar um loop de arestas onde ela dobra.",
  },
  { post: "joao-caneca", author: "rodrigo", hoursAfter: 30, body: "A forma da caneca está ótima. A asa só precisa de ser um pouco mais fina." },
  { post: "joao-grupo", author: "leonor", hoursAfter: 4, body: "Escurece só a parte da sombra projetada que toca na esfera — fica logo mais assente no chão." },
  { post: "joao-grupo", author: "rafa", hoursAfter: 9, body: "Estou exatamente no mesmo exercício! Troco feedback contigo esta semana 🙌" },
  // Leonor
  { post: "leonor-grupo", author: "joao", hoursAfter: 5, body: "Trocava o verde do fundo por um azul mais frio. O primeiro plano saltava logo." },
  { post: "leonor-grupo", author: "rafa", hoursAfter: 20, body: "Concordo com o João. E adoro o laranja do primeiro plano!" },
  { post: "leonor-oportunidade", author: "beatriz", hoursAfter: 12, body: "Tenho curiosidade! Ainda estou a aprender montagem, mas posso ajudar a escolher planos." },
  { post: "leonor-desafio", author: "rodrigo", hoursAfter: 3, body: "Saber quando parar é a parte mais difícil. Ficou lindo." },
];

/** Seguidores: [quem segue, quem é seguido, dias atrás]. */
const FOLLOWS: [string, string, number][] = [
  ["rafa", "rodrigo", 220],
  ["rafa", "marta", 60],
  ["rafa", "beatriz", 1],
  ["rafa", "leonor", 30],
  ["rodrigo", "rafa", 150],
  ["marta", "rafa", 50],
  ["leonor", "rafa", 25],
  ["joao", "rafa", 3],
  ["beatriz", "rodrigo", 180],
  ["carolina", "rodrigo", 100],
  ["joao", "marta", 80],
  ["tiago", "leonor", 90],
  ["leonor", "tiago", 85],
  ["duarte", "tiago", 30],
  ["ines", "beatriz", 165],
  ["beatriz", "ines", 138],
  ["carolina", "beatriz", 40],
  ["joao", "rodrigo", 60],
  ["marta", "joao", 20],
  ["rodrigo", "leonor", 40],
  ["duarte", "rodrigo", 37],
];

/** Desafios que já terminaram (criados antes dos ativos, para a rotação continuar a partir deles). */
const PAST_CHALLENGES: { key: string; startDaysAgo: number }[] = [
  { key: "historia-em-100-palavras", startDaysAgo: 52 },
  { key: "jogo-de-um-botao", startDaysAgo: 33 },
];

/** Participação em desafios: entrega concluída quando há `completedDaysAgo`. */
const PARTICIPATIONS: { challenge: string; user: string; joinedDaysAgo: number; completedDaysAgo?: number }[] = [
  { challenge: "historia-em-100-palavras", user: "carolina", joinedDaysAgo: 51, completedDaysAgo: 47 },
  { challenge: "jogo-de-um-botao", user: "marta", joinedDaysAgo: 32, completedDaysAgo: 23 },
  { challenge: "jogo-de-um-botao", user: "joao", joinedDaysAgo: 30 },
  { challenge: "ilustracao-numa-semana", user: "rafa", joinedDaysAgo: 2.1 },
  { challenge: "ilustracao-numa-semana", user: "leonor", joinedDaysAgo: 2.8, completedDaysAgo: 0.6 },
  { challenge: "ilustracao-numa-semana", user: "rodrigo", joinedDaysAgo: 2.5 },
  { challenge: "ilustracao-numa-semana", user: "joao", joinedDaysAgo: 1.5 },
  { challenge: "som-do-dia-a-dia", user: "tiago", joinedDaysAgo: 2.7, completedDaysAgo: 1.4 },
  { challenge: "som-do-dia-a-dia", user: "duarte", joinedDaysAgo: 2.2 },
  { challenge: "som-do-dia-a-dia", user: "leonor", joinedDaysAgo: 1.9 },
];

// ---------------------------------------------------------------------------
// Execução
// ---------------------------------------------------------------------------

type SeededUser = { id: string; key: string; name: string; createdAt: Date; lastSeenAt: Date; absent: boolean };
const users = new Map<string, SeededUser>();
const projectIds = new Map<string, string>();
const postIds = new Map<string, { id: string; authorKey: string; createdAt: Date; type: PostType }>();
const challengeIds = new Map<string, string>();

function user(key: string) {
  return must(users.get(key), `pessoa ${key}`);
}

/**
 * Regista atividade de uma pessoa nesta data. Devolve false se for alguém ausente (não age depois
 * da última visita); para as restantes, a última visita acompanha a atividade mais recente.
 */
async function touch(u: SeededUser, at: Date) {
  if (at <= u.lastSeenAt) return true;
  if (u.absent) return false;
  u.lastSeenAt = at;
  await db.user.update({ where: { id: u.id }, data: { lastSeenAt: at } });
  return true;
}

async function wipe() {
  // Ordem segura: primeiro o que depende, depois as tabelas-base.
  await db.notification.deleteMany();
  await db.mentorMessage.deleteMany();
  await db.mentorConversation.deleteMany();
  await db.milestone.deleteMany();
  await db.challengeParticipant.deleteMany();
  await db.reaction.deleteMany();
  await db.comment.deleteMany();
  await db.postAttachment.deleteMany();
  await db.post.deleteMany();
  await db.challenge.deleteMany();
  await db.groupMember.deleteMany();
  await db.group.deleteMany();
  await db.follow.deleteMany();
  await db.projectEntry.deleteMany();
  await db.project.deleteMany();
  await db.quickActivityLog.deleteMany();
  await db.exercise.deleteMany();
  await db.roadmapStage.deleteMany();
  await db.roadmap.deleteMany();
  await db.upload.deleteMany();
  await db.seed.deleteMany();
  await db.userInterest.deleteMany();
  await db.session.deleteMany();
  await db.user.deleteMany();
}

async function createPerson(p: PersonPlan, passwordHash: string) {
  const createdAt = ago(p.createdDaysAgo);
  const created = await db.user.create({
    data: {
      email: p.email,
      passwordHash,
      name: p.name,
      bio: p.bio,
      avatarColor: p.avatarColor,
      weeklyTime: p.weeklyTime,
      goals: JSON.stringify(p.goals),
      createdAt,
      onboardedAt: plusHours(createdAt, 0.2),
      lastSeenAt: ago(p.lastSeenDaysAgo),
      previousSeenAt: ago(p.previousSeenDaysAgo),
      welcomedBackAt: null,
      seed: {
        create: {
          name: p.seed.name,
          character: p.seed.character,
          color: p.seed.color,
          customColor: p.seed.color === "custom" ? (p.seed.customColor ?? null) : null,
          personality: p.seed.personality,
          accessories: JSON.stringify(p.seed.accessories),
          environment: p.seed.environment,
          createdAt: plusHours(createdAt, 0.15),
          updatedAt: plusHours(createdAt, 0.15),
        },
      },
    },
  });
  const seeded: SeededUser = {
    id: created.id,
    key: p.key,
    name: p.name,
    createdAt,
    lastSeenAt: created.lastSeenAt,
    absent: p.lastSeenDaysAgo > 21,
  };
  users.set(p.key, seeded);

  // Interesses e percursos (como no onboarding e em "acrescentar interesse").
  for (const [i, interest] of p.interests.entries()) {
    const addedAt = interest.addedDaysAgo !== undefined ? ago(interest.addedDaysAgo) : new Date(createdAt.getTime() + 5 * 60_000 + i);
    await db.userInterest.create({
      data: { userId: created.id, interestSlug: interest.slug, experience: interest.experience, createdAt: addedAt },
    });
    const roadmap = await createRoadmap(created.id, interest.slug, interest.experience);
    await db.roadmap.update({ where: { id: roadmap.id }, data: { createdAt: addedAt } });
    if (interest.addedDaysAgo !== undefined) await awardMilestone(created.id, "new-interest", interest.slug);
  }
  await awardMilestone(created.id, "planted");

  for (const interest of p.interests) await runExercises(seeded, interest);
  await fixStages(seeded);

  // Pequenas atividades do botão Começar.
  for (const [i, a] of p.activities.entries()) {
    const list = getQuickActivities(a.interest);
    const activity = must(list[i % list.length], `atividade de ${a.interest}`);
    await db.quickActivityLog.create({
      data: {
        userId: created.id,
        activityKey: activity.key,
        interestSlug: a.interest,
        durationSec: activity.minutes * 60 - Math.floor(rand() * 90),
        note: a.note ?? null,
        createdAt: ago(a.daysAgo),
      },
    });
  }
}

/** Conclui exercícios com o serviço real e recua as datas para o calendário do plano. */
async function runExercises(u: SeededUser, plan: InterestPlan) {
  const roadmap = must(
    await db.roadmap.findUnique({ where: { userId_interestSlug: { userId: u.id, interestSlug: plan.slug } } }),
    `percurso ${plan.slug} de ${u.key}`,
  );
  let previous = new Date(roadmap.createdAt.getTime() + 60_000);
  const chronological = [...plan.completions].sort((a, b) => b - a);

  for (const [i, daysAgo] of chronological.entries()) {
    const exercise = must(
      await db.exercise.findFirst({ where: { userId: u.id, interestSlug: plan.slug, completedAt: null }, orderBy: { startedAt: "asc" } }),
      `exercício em aberto (${plan.slug}, ${u.key})`,
    );
    const doneAt = ago(daysAgo);
    const startedAt = clamp(new Date(doneAt.getTime() - (1 + rand() * 3) * DAY), previous, new Date(doneAt.getTime() - HOUR));
    const steps = parseJson<ExerciseStep[]>(exercise.steps, []).map((s) => ({ ...s, done: true }));
    const reflection = plan.reflections?.[i] ?? GENERIC_REFLECTIONS[Math.floor(rand() * GENERIC_REFLECTIONS.length)]!;
    const result = plan.results?.[i] ?? GENERIC_RESULTS[Math.floor(rand() * GENERIC_RESULTS.length)]!;

    await db.exercise.update({ where: { id: exercise.id }, data: { steps: JSON.stringify(steps), resultNote: result, startedAt } });
    await completeExercise(u.id, exercise.id, reflection);
    await db.exercise.update({ where: { id: exercise.id }, data: { completedAt: doneAt, updatedAt: doneAt } });
    previous = doneAt;
  }

  const open = await db.exercise.findFirst({ where: { userId: u.id, interestSlug: plan.slug, completedAt: null } });
  if (open) {
    const o = plan.open ?? { phase: "learn" as const, startedDaysAgo: 0, updatedDaysAgo: 0, stepsDone: 0 };
    const startedAt = clamp(ago(o.startedDaysAgo), new Date(previous.getTime() + HOUR));
    const updatedAt = clamp(ago(o.updatedDaysAgo), startedAt);
    const steps = parseJson<ExerciseStep[]>(open.steps, []).map((s, idx) => ({ ...s, done: idx < o.stepsDone }));
    await db.exercise.update({
      where: { id: open.id },
      data: { phase: o.phase, steps: JSON.stringify(steps), resultNote: o.resultNote ?? null, startedAt, updatedAt },
    });
  }
}

/** Datas das etapas e da entrada no grupo de acordo com os exercícios recuados. */
async function fixStages(u: SeededUser) {
  const roadmaps = await db.roadmap.findMany({
    where: { userId: u.id },
    include: { stages: { orderBy: { order: "asc" }, include: { exercises: true } } },
  });
  for (const r of roadmaps) {
    let prevDone: Date | null = null;
    for (const s of r.stages) {
      if (s.status === "locked") {
        await db.roadmapStage.update({ where: { id: s.id }, data: { startedAt: null, completedAt: null } });
        continue;
      }
      const completed = s.exercises.filter((e) => e.completedAt).map((e) => e.completedAt!.getTime());
      if (s.status === "done" && completed.length === 0) {
        // Etapa marcada como feita por experiência prévia.
        await db.roadmapStage.update({ where: { id: s.id }, data: { startedAt: null, completedAt: r.createdAt } });
        prevDone = r.createdAt;
        continue;
      }
      const startedAt: Date = prevDone ?? r.createdAt;
      const completedAt = s.status === "done" ? new Date(Math.max(...completed)) : null;
      await db.roadmapStage.update({ where: { id: s.id }, data: { startedAt, completedAt } });
      if (completedAt) prevDone = completedAt;
      if (s.status === "current") {
        await db.groupMember.updateMany({
          where: { userId: u.id, group: { interestSlug: r.interestSlug, stageOrder: s.order } },
          data: { joinedAt: startedAt },
        });
      }
    }
  }
}

async function createProjects() {
  for (const p of PROJECTS) {
    const owner = user(p.owner);
    const createdAt = ago(p.createdDaysAgo);
    const finishedAt = p.finishedDaysAgo !== undefined ? ago(p.finishedDaysAgo) : null;
    const lastEntry = Math.min(...p.entries.map(([d]) => d));
    const project = await db.project.create({
      data: {
        userId: owner.id,
        interestSlug: p.interest,
        title: p.title,
        description: p.description,
        status: p.status,
        createdAt,
        updatedAt: ago(lastEntry),
        finishedAt,
        entries: { create: p.entries.map(([d, note]) => ({ note, createdAt: ago(d) })) },
      },
    });
    projectIds.set(p.key, project.id);
  }
}

async function createChallenges() {
  for (const past of PAST_CHALLENGES) {
    const t = must(
      CHALLENGE_TEMPLATES.find((c) => c.key === past.key),
      `desafio ${past.key}`,
    );
    const start = startOfDay(ago(past.startDaysAgo));
    const challenge = await db.challenge.create({
      data: {
        slug: `${t.key}-${dateKey(start)}`,
        title: t.title,
        description: t.description,
        emoji: t.emoji,
        interestSlug: t.interestSlug,
        startsAt: start,
        endsAt: new Date(start.getTime() + t.durationDays * DAY),
        createdAt: start,
      },
    });
    challengeIds.set(t.key, challenge.id);
  }

  // Os desafios a decorrer começaram há três dias (o serviço cria-os a partir dessa data).
  await ensureActiveChallenges(ago(3));
  await ensureActiveChallenges();
  const active = await db.challenge.findMany({ where: { endsAt: { gt: NOW } } });
  for (const c of active) {
    const key = templateKeyOf(c.slug);
    if (key && !challengeIds.has(key)) {
      challengeIds.set(key, c.id);
      await db.challenge.update({ where: { id: c.id }, data: { createdAt: c.startsAt } });
    }
  }

  for (const part of PARTICIPATIONS) {
    const challengeId = challengeIds.get(part.challenge);
    if (!challengeId) continue; // a rotação pode não ter aberto este desafio
    const challenge = must(await db.challenge.findUnique({ where: { id: challengeId } }), part.challenge);
    const u = user(part.user);
    const joinedAt = clamp(ago(part.joinedDaysAgo), challenge.startsAt, challenge.endsAt);
    // Quem está ausente (Inês) não entra em desafios depois de sair.
    if (joinedAt > u.lastSeenAt) continue;
    await db.challengeParticipant.create({
      data: {
        challengeId,
        userId: u.id,
        joinedAt,
        completedAt: part.completedDaysAgo !== undefined ? ago(part.completedDaysAgo) : null,
      },
    });
  }
}

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function dateKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

async function createPosts() {
  for (const p of POSTS) {
    const author = user(p.author);
    const createdAt = ago(p.daysAgo);
    if (!(await touch(author, createdAt))) continue;

    let exerciseId: string | null = null;
    if (p.exercise) {
      const ex = must(
        await db.exercise.findFirst({ where: { userId: author.id, templateKey: p.exercise } }),
        `exercício ${p.exercise} de ${p.author}`,
      );
      exerciseId = ex.id;
    }
    let groupId: string | null = null;
    if (p.group) {
      const membership = must(
        await db.groupMember.findFirst({ where: { userId: author.id, group: { interestSlug: p.interest } } }),
        `grupo de ${p.author} em ${p.interest}`,
      );
      groupId = membership.groupId;
    }
    const challengeId = p.challenge ? (challengeIds.get(p.challenge) ?? null) : null;

    const post = await db.post.create({
      data: {
        authorId: author.id,
        type: p.type,
        body: p.body,
        interestSlug: p.interest ?? null,
        exerciseId,
        projectId: p.project ? must(projectIds.get(p.project), `projeto ${p.project}`) : null,
        groupId,
        challengeId,
        wantsCritique: p.wantsCritique ?? false,
        createdAt,
      },
    });
    postIds.set(p.key, { id: post.id, authorKey: p.author, createdAt, type: p.type });
  }
}

async function createComments() {
  for (const c of COMMENTS) {
    const post = must(postIds.get(c.post), `publicação ${c.post}`);
    const author = user(c.author);
    const createdAt = clamp(plusHours(post.createdAt, c.hoursAfter), post.createdAt);
    if (createdAt < author.createdAt) throw new Error(`[seed] ${c.author} comenta antes de existir (${c.post})`);
    if (!(await touch(author, createdAt))) continue;
    await db.comment.create({
      data: { postId: post.id, authorId: author.id, body: c.body, isSolution: Boolean(c.solution), createdAt },
    });
  }
}

async function createReactions() {
  const all = [...users.values()];
  for (const p of POSTS) {
    const post = must(postIds.get(p.key), p.key);
    const allowed = REACTIONS_BY_TYPE[p.type];
    const wanted = p.reactions ?? {};
    for (const kind of allowed) {
      const count = wanted[kind] ?? 0;
      if (count <= 0) continue;
      const candidates = shuffle(all.filter((u) => u.key !== post.authorKey && u.createdAt < post.createdAt));
      let made = 0;
      for (const u of candidates) {
        if (made >= count) break;
        const ageDays = (NOW.getTime() - post.createdAt.getTime()) / DAY;
        const createdAt = clamp(new Date(post.createdAt.getTime() + rand() * Math.min(ageDays, 4) * DAY), post.createdAt);
        if (createdAt > u.lastSeenAt) continue;
        await db.reaction.create({ data: { postId: post.id, userId: u.id, kind, createdAt } });
        made++;
      }
    }
  }
}

async function createFollows() {
  for (const [from, to, daysAgo] of FOLLOWS) {
    const a = user(from);
    const b = user(to);
    const createdAt = clamp(ago(daysAgo), new Date(Math.max(a.createdAt.getTime(), b.createdAt.getTime()) + HOUR), a.lastSeenAt);
    await db.follow.create({ data: { followerId: a.id, followingId: b.id, createdAt } });
  }
}

async function createMentorConversations() {
  const rafa = user("rafa");
  const sphere = must(
    await db.exercise.findFirst({ where: { userId: rafa.id, templateKey: "digital-art.s1.light-sphere" } }),
    "exercício da esfera",
  );
  const startedAt = ago(1.3);
  await db.mentorConversation.create({
    data: {
      userId: rafa.id,
      exerciseId: sphere.id,
      title: sphere.title.slice(0, 80),
      createdAt: startedAt,
      updatedAt: plusHours(startedAt, 0.4),
      messages: {
        create: [
          {
            role: "user",
            content: "A minha esfera parece um círculo achatado. Já pus a sombra do lado direito, mas não ganha volume.",
            createdAt: startedAt,
          },
          {
            role: "assistant",
            hintLevel: 1,
            content:
              "Boa observação — perceber que algo falta já é meio caminho! Muitas vezes uma esfera parece plana quando a passagem da luz para a sombra é demasiado brusca, ou quando a sombra é uniforme do princípio ao fim. Olha para a tua: onde está a transição entre o claro e o escuro?",
            createdAt: plusHours(startedAt, 0.05),
          },
          {
            role: "user",
            content: "Acho que é uma linha quase reta, de cima a baixo.",
            createdAt: plusHours(startedAt, 0.2),
          },
          {
            role: "assistant",
            hintLevel: 2,
            content:
              "Aí está uma pista: numa esfera, a fronteira entre luz e sombra também é curva — segue a forma. E a sombra não é igual em todo o lado: perto do chão recebe um pouco de luz refletida. Experimenta curvar essa fronteira e clarear ligeiramente a parte de baixo da sombra. O que muda?",
            createdAt: plusHours(startedAt, 0.25),
          },
          {
            role: "user",
            content: "Uau, com a fronteira curva já parece uma bola! Vou experimentar a luz refletida a seguir.",
            createdAt: plusHours(startedAt, 0.4),
          },
        ],
      },
    },
  });

  const free = ago(24);
  await db.mentorConversation.create({
    data: {
      userId: rafa.id,
      title: "Como organizar a galeria do meu site-portefólio?",
      createdAt: free,
      updatedAt: plusHours(free, 0.3),
      messages: {
        create: [
          {
            role: "user",
            content: "Como organizar a galeria do meu site-portefólio? Tenho 12 ilustrações e não sei se mostro todas.",
            createdAt: free,
          },
          {
            role: "assistant",
            content:
              "Que bom que já tens 12 peças! Antes de pensar no código, pensa em quem vai ver: o que queres que essa pessoa sinta ou perceba sobre ti em 10 segundos? Se escolhesses só 6, quais ficavam — e porquê?",
            createdAt: plusHours(free, 0.05),
          },
          {
            role: "user",
            content: "Ficavam as que têm luz e cor mais trabalhadas, e o postal da Ribeira.",
            createdAt: plusHours(free, 0.2),
          },
          {
            role: "assistant",
            content:
              "Isso já é um critério! Experimenta pôr essas 6 numa grelha e começar pela mais forte. Depois, pergunta no Workshop da Comunidade qual é a ordem que funciona melhor para quem vê de fora.",
            createdAt: plusHours(free, 0.3),
          },
        ],
      },
    },
  });
}

/** Data em que cada conquista teria sido alcançada, a partir dos próprios dados. */
async function backdateMilestones() {
  for (const u of users.values()) {
    const [exercises, activities, posts, projects, comments, participations, stages, interests] = await Promise.all([
      db.exercise.findMany({ where: { userId: u.id, completedAt: { not: null } }, orderBy: { completedAt: "asc" } }),
      db.quickActivityLog.findMany({ where: { userId: u.id }, orderBy: { createdAt: "asc" } }),
      db.post.findMany({ where: { authorId: u.id }, orderBy: { createdAt: "asc" } }),
      db.project.findMany({ where: { userId: u.id }, orderBy: { createdAt: "asc" } }),
      db.comment.findMany({
        where: { authorId: u.id },
        orderBy: { createdAt: "asc" },
        include: { post: { select: { authorId: true } } },
      }),
      db.challengeParticipant.findMany({ where: { userId: u.id }, orderBy: { joinedAt: "asc" } }),
      db.roadmapStage.findMany({
        where: { roadmap: { userId: u.id }, status: "done", startedAt: { not: null } },
        orderBy: { completedAt: "asc" },
      }),
      db.userInterest.findMany({ where: { userId: u.id }, orderBy: { createdAt: "asc" } }),
    ]);

    const helpedDates: Date[] = [];
    const helped = new Set<string>();
    for (const c of comments) {
      if (c.post.authorId === u.id || helped.has(c.post.authorId)) continue;
      helped.add(c.post.authorId);
      helpedDates.push(c.createdAt);
    }
    const solution = comments.find((c) => c.isSolution);
    const finished = projects.filter((p) => p.finishedAt).sort((a, b) => a.finishedAt!.getTime() - b.finishedAt!.getTime());
    const added = interests.slice(1).find((i) => i.createdAt.getTime() - u.createdAt.getTime() > DAY);

    const when: Record<string, Date | undefined> = {
      planted: plusHours(u.createdAt, 0.2),
      "first-activity": activities[0]?.createdAt,
      "first-exercise": exercises[0]?.completedAt ?? undefined,
      "exercises-5": exercises[4]?.completedAt ?? undefined,
      "exercises-15": exercises[14]?.completedAt ?? undefined,
      "first-stage": stages[0]?.completedAt ?? undefined,
      "first-post": posts[0]?.createdAt,
      "first-showcase": posts.find((p) => p.type === "showcase")?.createdAt,
      "first-question": posts.find((p) => p.type === "question")?.createdAt,
      "first-project": projects[0]?.createdAt,
      "first-project-finished": finished[0]?.finishedAt ?? undefined,
      "helped-1": helpedDates[0],
      "helped-5": helpedDates[4],
      solution: solution ? plusHours(solution.createdAt, 2) : undefined,
      "first-challenge": participations[0]?.joinedAt,
      "new-interest": added?.createdAt,
    };

    const milestones = await db.milestone.findMany({ where: { userId: u.id } });
    for (const m of milestones) {
      const date = when[m.key];
      const achievedAt = clamp(date ? plusHours(date, 0.01) : u.lastSeenAt, u.createdAt, u.lastSeenAt);
      await db.milestone.update({ where: { id: m.id }, data: { achievedAt } });
    }
  }
}

/** Reconstrói as notificações a partir do que aconteceu, com datas e estado de leitura coerentes. */
async function rebuildNotifications() {
  await db.notification.deleteMany();
  type N = { userId: string; actorId: string | null; type: string; message: string; postId: string | null; createdAt: Date };
  const list: N[] = [];
  const byId = new Map([...users.values()].map((u) => [u.id, u]));
  const nameOf = (id: string) => must(byId.get(id), `pessoa ${id}`).name;

  const comments = await db.comment.findMany({ include: { post: { select: { id: true, authorId: true } } } });
  for (const c of comments) {
    if (c.authorId === c.post.authorId) continue;
    list.push({
      userId: c.post.authorId,
      actorId: c.authorId,
      type: "comment",
      postId: c.post.id,
      message: `${nameOf(c.authorId)} respondeu à tua publicação`,
      createdAt: c.createdAt,
    });
    if (c.isSolution) {
      list.push({
        userId: c.authorId,
        actorId: c.post.authorId,
        type: "solution",
        postId: c.post.id,
        message: `✅ ${nameOf(c.post.authorId)} marcou a tua resposta como solução. Obrigado por ajudares!`,
        createdAt: plusHours(c.createdAt, 2),
      });
    }
  }

  const reactions = await db.reaction.findMany({ orderBy: { createdAt: "asc" }, include: { post: { select: { authorId: true } } } });
  const seenReaction = new Set<string>();
  for (const r of reactions) {
    const k = `${r.postId}:${r.userId}`;
    if (seenReaction.has(k)) continue;
    seenReaction.add(k);
    const meta = REACTION_META[r.kind as ReactionKind];
    list.push({
      userId: r.post.authorId,
      actorId: r.userId,
      type: "reaction",
      postId: r.postId,
      message: `${nameOf(r.userId)} reagiu à tua publicação: ${meta.emoji} ${meta.label}`,
      createdAt: r.createdAt,
    });
  }

  const follows = await db.follow.findMany();
  for (const f of follows) {
    list.push({
      userId: f.followingId,
      actorId: f.followerId,
      type: "follow",
      postId: null,
      message: `${nameOf(f.followerId)} começou a seguir-te`,
      createdAt: f.createdAt,
    });
  }

  const milestones = await db.milestone.findMany();
  for (const m of milestones) {
    list.push({ userId: m.userId, actorId: null, type: "milestone", postId: null, message: `${m.emoji} Nova conquista: ${m.title}`, createdAt: m.achievedAt });
  }

  const groups = await db.group.findMany({ include: { members: true, posts: true } });
  for (const g of groups) {
    for (const m of g.members) {
      for (const other of g.members) {
        if (other.userId === m.userId || other.joinedAt <= m.joinedAt) continue;
        list.push({
          userId: m.userId,
          actorId: other.userId,
          type: "group",
          postId: null,
          message: "Alguém novo juntou-se ao teu grupo Crescer Juntos.",
          createdAt: other.joinedAt,
        });
      }
      for (const p of g.posts) {
        if (p.authorId === m.userId) continue;
        const meta = POST_TYPE_META[p.type as PostType];
        list.push({
          userId: m.userId,
          actorId: p.authorId,
          type: "group",
          postId: p.id,
          message: `${nameOf(p.authorId).split(" ")[0]} partilhou com o teu grupo: ${meta.emoji} ${meta.label}`,
          createdAt: p.createdAt,
        });
      }
    }
  }

  // Lidas: tudo o que aconteceu antes da última visita da pessoa.
  for (const n of list) {
    const recipient = must(byId.get(n.userId), n.userId);
    const readAt = n.createdAt < recipient.lastSeenAt ? clamp(plusHours(n.createdAt, 1), n.createdAt, recipient.lastSeenAt) : null;
    await db.notification.create({ data: { ...n, readAt } });
  }
}

async function tidyGroups() {
  // Grupos que ficaram vazios quando as pessoas avançaram de etapa (sem publicações) saem da lista.
  const groups = await db.group.findMany({ include: { members: true, _count: { select: { posts: true } } } });
  for (const g of groups) {
    if (g.members.length === 0 && g._count.posts === 0) {
      await db.group.delete({ where: { id: g.id } });
      continue;
    }
    const first = g.members.map((m) => m.joinedAt.getTime()).sort((a, b) => a - b)[0];
    if (first !== undefined) await db.group.update({ where: { id: g.id }, data: { createdAt: new Date(first) } });
  }
}

async function main() {
  console.log("🌱 A preparar os dados de demonstração da Seed…");
  await wipe();

  const passwordHash = await bcrypt.hash(PASSWORD, 12);
  // Ordem de criação: quem chegou primeiro entra primeiro nos grupos.
  const order = [...PEOPLE].sort((a, b) => b.createdDaysAgo - a.createdDaysAgo);
  for (const p of order) {
    await createPerson(p, passwordHash);
    console.log(`   · ${p.name} (${p.email})`);
  }

  await createProjects();
  await createChallenges();
  await createPosts();
  await createComments();
  await createReactions();
  await createFollows();
  await createMentorConversations();
  await tidyGroups();

  for (const u of users.values()) await refreshMilestones(u.id);
  await backdateMilestones();
  await rebuildNotifications();

  const counts = {
    pessoas: await db.user.count(),
    exercícios: await db.exercise.count(),
    concluídos: await db.exercise.count({ where: { completedAt: { not: null } } }),
    projetos: await db.project.count(),
    publicações: await db.post.count(),
    comentários: await db.comment.count(),
    reações: await db.reaction.count(),
    grupos: await db.group.count(),
    desafios: await db.challenge.count(),
    conquistas: await db.milestone.count(),
    notificações: await db.notification.count(),
  };
  console.log("\n✅ Dados criados:", counts);

  console.log(`\n🌱 Contas de demonstração (palavra-passe: ${PASSWORD})`);
  console.log("   demo@seed.app        Rafa — conta principal (Arte Digital + Programação, ~8 meses de história)");
  console.log("   regresso@seed.app    Inês — ausente há ~3 meses: vê o ecrã “O Regresso” ao entrar");
  for (const p of PEOPLE) {
    if (p.key === "rafa" || p.key === "ines") continue;
    console.log(`   ${p.email.padEnd(20)} ${p.name}`);
  }
}

main()
  .catch((e) => {
    console.error("❌ O seed falhou:", e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
