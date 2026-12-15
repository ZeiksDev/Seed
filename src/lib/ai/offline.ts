import "server-only";
import { db } from "../db";
import { getQuickActivities } from "../content";
import { parseJson, type ExerciseStep } from "../types";
import type { HintPlan, MentorExercise, MentorInterest, MentorSeed } from "./mentor";
import { MAX_HINTS, MENTOR_ACTION_LABELS, type MentorAction } from "./shared";

// Mentor offline: determinístico, sem IA. Usado quando não há chave da API ou a API falha.
// Segue a mesma pedagogia: pistas progressivas, exemplo, solução só quando pedida.

type Voice = { openers: string[]; nudges: string[] };

const VOICES: Record<string, Voice> = {
  curious: {
    openers: ["Hmm, boa pergunta!", "Que interessante!", "Ora deixa-me pensar contigo."],
    nudges: ["O que reparas?", "O que achas que muda?", "Tenho curiosidade: o que acontece?"],
  },
  fun: {
    openers: ["Ora bem! 😄", "Gosto disto!", "Vamos a isto, detetive! 🔍"],
    nudges: ["Conta-me o que acontece!", "Aposto que vais notar a diferença.", "E então, o que muda?"],
  },
  calm: {
    openers: ["Vamos com calma.", "Sem pressa, estamos nisto juntos.", "Respira — isto resolve-se."],
    nudges: ["Observa com tempo. O que vês?", "O que sentes que mudou?", "Repara com atenção no resultado."],
  },
  energetic: {
    openers: ["Bora lá!", "Vamos a isso!", "Adoro este tipo de desafio!"],
    nudges: ["Experimenta já e diz-me o que muda!", "Força, testa e conta-me!", "Vais ver a diferença num instante!"],
  },
};

function voice(personality: string) {
  return VOICES[personality] ?? VOICES.curious!;
}

function pick<T>(list: T[], n: number): T {
  return list[Math.abs(n) % list.length]!;
}

function lowerFirst(text: string) {
  return text ? text.charAt(0).toLowerCase() + text.slice(1) : text;
}

function ensurePeriod(text: string) {
  const t = text.trim();
  return /[.!?…]$/.test(t) ? t : `${t}.`;
}

export type OfflineInput = {
  userId: string;
  action: MentorAction | null;
  plan: HintPlan;
  text: string;
  exercise: MentorExercise | null;
  seed: MentorSeed;
  interests: MentorInterest[];
  /** Nº de mensagens já trocadas (varia as frases de forma determinística). */
  turn: number;
};

/** Resposta completa do mentor offline. */
export async function offlineMentorReply(input: OfflineInput): Promise<string> {
  const v = voice(input.seed.personality);
  const ex = input.exercise;

  if (ex) {
    if (input.action === "solution") return solutionReply(ex);
    if (input.action === "example") return exampleReply(ex, v, input.turn);
    if (input.plan.hintLevel) return hintReply(ex, input.plan.hintLevel, v, input.turn, input.text);
    if (input.plan.exhausted) return exhaustedReply(v, input.turn);
    if (input.action === "start" || input.action === "suggest") {
      return freeReply({ ...input, exercise: null });
    }
    return ackReply(ex, v, input.turn);
  }
  return freeReply(input);
}

// ---------- Exercício ----------

function exerciseHints(ex: MentorExercise): string[] {
  const hints = parseJson<unknown>(ex.hints, []);
  return Array.isArray(hints) ? hints.filter((h): h is string => typeof h === "string" && h.trim().length > 0) : [];
}

function exerciseSteps(ex: MentorExercise): ExerciseStep[] {
  const steps = parseJson<unknown>(ex.steps, []);
  if (!Array.isArray(steps)) return [];
  return steps.filter((s): s is ExerciseStep => typeof s === "object" && s !== null && typeof (s as ExerciseStep).text === "string");
}

function hintReply(ex: MentorExercise, level: number, v: Voice, turn: number, text: string) {
  const hints = exerciseHints(ex);
  const steps = exerciseSteps(ex);
  const hint = hints[level - 1];
  const opener = text.includes("?") ? pick(v.openers, turn) : "Boa!";

  if (level === 1) {
    const body = hint
      ? `Antes de te dar a resposta, vamos observar: ${lowerFirst(ensurePeriod(hint))}`
      : "Antes de te dar a resposta: o que esperavas que acontecesse, e o que aconteceu de facto?";
    return withNudge(`${opener} ${body}`, v, turn);
  }
  if (level === 2) {
    const pending = steps.find((s) => !s.done) ?? steps[0];
    const body = hint
      ? `Aqui vai uma pista: ${lowerFirst(ensurePeriod(hint))}`
      : pending
        ? `Aqui vai uma pista: volta ao passo "${pending.text}" e repara no que muda quando o fazes devagar.`
        : "Aqui vai uma pista: muda só uma coisa de cada vez e compara o antes e o depois.";
    return withNudge(`${opener} ${body}`, v, turn + 1);
  }
  const body = hint
    ? `Experimenta isto: ${lowerFirst(ensurePeriod(hint))}`
    : "Experimenta isto: faz uma versão mínima, em 5 minutos, só com o essencial, e compara com o que tinhas.";
  return `${opener} ${body}\n\nSe mesmo assim continuares encravado, não faz mal — posso explicar-te a solução. É só carregares em "${MENTOR_ACTION_LABELS.solution}".`;
}

/** Acrescenta uma pergunta de seguimento, a não ser que o texto já termine numa pergunta. */
function withNudge(text: string, v: Voice, turn: number) {
  return text.trim().endsWith("?") ? text : `${text} ${pick(v.nudges, turn)}`;
}

function exhaustedReply(v: Voice, turn: number) {
  return `${pick(v.openers, turn)} Já usámos as ${MAX_HINTS} pistas — e isso faz parte de aprender, não é sinal de que estás a falhar. Tens duas boas opções: carrega em "${MENTOR_ACTION_LABELS.solution}" e eu explico-te o caminho completo, ou podes perguntar à comunidade: de certeza que alguém já passou pelo mesmo e pode partilhar como fez.`;
}

function exampleReply(ex: MentorExercise, v: Voice, turn: number) {
  const steps = exerciseSteps(ex);
  const concept = ex.learn.trim() || ex.objective.trim();
  const first = steps[0]?.text;
  const parts = [
    `${pick(v.openers, turn)} Vamos ver a ideia por trás do exercício, fora do teu trabalho:`,
    ensurePeriod(concept),
  ];
  parts.push(
    first
      ? `Repara como isto aparece em qualquer exemplo simples — por exemplo, quando fazes "${lowerFirst(first.replace(/[.!]$/, ""))}". Como é que aplicarias esta ideia ao teu "${ex.title}"?`
      : `Como é que aplicarias esta ideia ao teu "${ex.title}"?`,
  );
  return parts.join("\n\n");
}

function solutionReply(ex: MentorExercise) {
  const steps = exerciseSteps(ex);
  const hints = exerciseHints(ex);
  const parts: string[] = [`Aqui vai o caminho completo para "${ex.title}".`];
  parts.push(`**O objetivo:** ${ensurePeriod(ex.objective)}`);
  if (ex.learn.trim()) parts.push(`**A ideia-chave:** ${ensurePeriod(ex.learn)}`);
  if (steps.length > 0) {
    parts.push(`**Passo a passo:**\n${steps.map((s, i) => `${i + 1}. ${ensurePeriod(s.text)}`).join("\n")}`);
  }
  if (hints.length > 0) {
    parts.push(`**As pistas, juntas:**\n${hints.map((h) => `- ${ensurePeriod(h)}`).join("\n")}`);
  }
  if (ex.createPrompt.trim()) parts.push(`**Agora é contigo:** ${ensurePeriod(ex.createPrompt)}`);
  parts.push("Experimenta por ti — perceber o porquê vale mais do que acertar à primeira. E se quiseres, partilha o resultado na comunidade.");
  return parts.join("\n\n");
}

function ackReply(ex: MentorExercise, v: Voice, turn: number) {
  const steps = exerciseSteps(ex);
  const pending = steps.find((s) => !s.done);
  const next = ex.completedAt
    ? "Se te apetecer, partilha o que fizeste na comunidade — o teu processo pode ajudar outra pessoa."
    : pending
      ? `Quando quiseres, o próximo passo é: ${lowerFirst(ensurePeriod(pending.text))}`
      : "Quando estiveres pronto, passa à fase seguinte do exercício — e, se quiseres, mostra o resultado na comunidade.";
  return `${pick(v.openers, turn)} Fico mesmo contente por ouvir isso. ${next}`;
}

// ---------- Conversa livre ----------

const SOCRATIC = [
  "Antes de responder, conta-me: o que já experimentaste até agora, e o que aconteceu?",
  "Se tivesses de transformar isto num passo de 10 minutos, qual seria o primeiro?",
  "O que te faria sentir que correu bem? Começar por aí ajuda a escolher o caminho.",
  "Há alguém cujo trabalho admires que tenha feito algo parecido? Como achas que essa pessoa começaria?",
  "Qual é a parte que te parece mais difícil? Vamos olhar só para essa.",
];

async function freeReply(input: OfflineInput) {
  const v = voice(input.seed.personality);
  const t = input.text.toLowerCase();
  const wantsSuggestion = input.action === "suggest" || /exerc[ií]cio|sugere|sugest|o que (é que )?(fa[çz]o|posso fazer)/.test(t);
  const wantsStart = input.action === "start" || /come[çc]ar|n[ãa]o sei por onde|primeiro passo/.test(t);

  if (wantsSuggestion) return suggestionReply(input, v);
  if (wantsStart) return startReply(input, v);
  if (!isQuestionLike(t)) {
    return `${pick(v.openers, input.turn)} Obrigado por partilhares. ${pick(SOCRATIC, input.turn)}`;
  }
  return `${pick(v.openers, input.turn)} ${pick(SOCRATIC, input.turn)}\n\nE se for uma dúvida que outras pessoas também possam ter, podes perguntar à comunidade.`;
}

function isQuestionLike(t: string) {
  return t.includes("?") || /^(como|porqu|qual|quais|onde|quando|o que|ser[áa])/.test(t.trim()) || /n[ãa]o (consigo|percebo|sei)/.test(t);
}

async function openExercise(userId: string) {
  return db.exercise.findFirst({
    where: { userId, completedAt: null },
    orderBy: { updatedAt: "desc" },
    select: { title: true, objective: true, durationMin: true, steps: true },
  });
}

async function startReply(input: OfflineInput, v: Voice) {
  const open = await openExercise(input.userId);
  const names = input.interests.map((i) => i.name);
  if (open) {
    const steps = parseJson<ExerciseStep[]>(open.steps, []);
    const first = steps.find((s) => !s.done)?.text;
    return `${pick(v.openers, input.turn)} Começar pequeno é o segredo. Tens o exercício "${open.title}" à tua espera (cerca de ${open.durationMin} min).${
      first ? ` O primeiro passo é simples: ${lowerFirst(ensurePeriod(first))}` : ""
    }\n\nQueres fazer só esse passo agora e contar-me como correu?`;
  }
  if (names.length > 0) {
    return `${pick(v.openers, input.turn)} Começar pequeno é o segredo. Dos teus interesses — ${names.join(", ")} — qual te está a chamar mais hoje? Diz-me um e escolhemos juntos um primeiro passo de 10 minutos.`;
  }
  return `${pick(v.openers, input.turn)} Começar pequeno é o segredo. O que te apetecia criar, se não houvesse pressão nenhuma?`;
}

async function suggestionReply(input: OfflineInput, v: Voice) {
  const open = await openExercise(input.userId);
  const reminder = open ? `\n\nE "${open.title}" continua no teu Início, para quando te apetecer.` : "";
  const interest = input.interests.length > 0 ? pick(input.interests, input.turn) : null;
  const activities = getQuickActivities(interest?.slug ?? null, interest?.name ?? null);
  const activity = activities.length > 0 ? pick(activities, input.turn) : null;
  if (activity) {
    return `${pick(v.openers, input.turn)} Que tal este, só de ${activity.minutes} minutos: **${activity.title}**. ${ensurePeriod(
      activity.description,
    )}\n\nNão tem de ficar perfeito — o objetivo é experimentar. Depois conta-me o que descobriste!${reminder}`;
  }
  if (open) {
    return `${pick(v.openers, input.turn)} O teu próximo exercício é "${open.title}". ${ensurePeriod(open.objective)} Leva cerca de ${open.durationMin} min e encontra-lo no teu Início.`;
  }
  return `${pick(v.openers, input.turn)} Um desafio rápido: escolhe um objeto à tua volta e recria-o à tua maneira em 15 minutos, no teu interesse favorito. Depois pergunta-te: o que mudarias numa segunda versão?`;
}
