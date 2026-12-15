import "server-only";
import { db } from "@/lib/db";
import { getInterest } from "@/lib/content";
import { firstName } from "@/lib/format";
import { assignNextExercise } from "@/lib/services/roadmap";
import { firstSentence, parseHints, parseSteps } from "@/lib/services/exercise-progress";

const openExerciseInclude = { stage: { select: { order: true, title: true } } } as const;

/** Exercícios por terminar, do mais recentemente mexido para o mais antigo. */
async function findOpenExercises(userId: string) {
  return db.exercise.findMany({
    where: { userId, completedAt: null },
    orderBy: { updatedAt: "desc" },
    include: openExerciseInclude,
    take: 20,
  });
}

/**
 * Exercícios em curso. Se não houver nenhum, tenta atribuir o próximo de cada etapa atual
 * (idempotente: assignNextExercise devolve o aberto se já existir).
 */
export async function getOpenExercises(userId: string) {
  const open = await findOpenExercises(userId);
  if (open.length > 0) return open;
  const stages = await db.roadmapStage.findMany({
    where: { status: "current", roadmap: { userId } },
    select: { id: true },
  });
  if (stages.length === 0) return open;
  let created = 0;
  for (const s of stages) {
    if (await assignNextExercise(userId, s.id)) created++;
  }
  return created > 0 ? findOpenExercises(userId) : open;
}

export type OpenExercise = Awaited<ReturnType<typeof findOpenExercises>>[number];

/** Uma dica curta a partir do exercício atual. */
export function tipFor(exercise: OpenExercise | null): string {
  const generic = "Começa pequeno: dez minutos de prática hoje valem mais do que uma hora adiada.";
  if (!exercise) return generic;
  const shorten = (s: string) => firstSentence(s, 110);
  switch (exercise.phase) {
    case "learn":
      return shorten(exercise.learn) || shorten(exercise.objective) || generic;
    case "experiment": {
      const hint = parseHints(exercise.hints)[0];
      if (hint) return shorten(hint);
      const step = parseSteps(exercise.steps).find((s) => !s.done);
      return step ? `Hoje podias: ${shorten(step.text).replace(/^./, (c) => c.toLowerCase())}` : generic;
    }
    case "create":
      return exercise.createPrompt ? shorten(exercise.createPrompt) : "Não precisa de ficar perfeito — o importante é criar.";
    case "share":
      return "Mostrar algo inacabado também ajuda outras pessoas a aprender contigo.";
    case "reflect":
      return exercise.reflectPrompt ? shorten(exercise.reflectPrompt) : "Pensa um minuto no que aprendeste. Uma frase chega.";
    default:
      return generic;
  }
}

function excerpt(text: string, max = 48) {
  const clean = text.trim().replace(/\s+/g, " ");
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

/** Resumo de atividade real da comunidade para o cartão "Comunidade". */
export async function getCommunitySummary(
  userId: string,
  interestSlugs: string[],
  unread: number,
): Promise<{ text: string; href: string }> {
  const question = await db.post.findFirst({
    where: { authorId: userId, type: "question" },
    orderBy: { createdAt: "desc" },
    select: { id: true, body: true, _count: { select: { comments: { where: { authorId: { not: userId } } } } } },
  });
  const answers = question?._count.comments ?? 0;
  if (question && answers > 0) {
    return {
      text: `${answers} ${answers === 1 ? "resposta" : "respostas"} à tua pergunta “${excerpt(question.body, 40)}”`,
      href: `/comunidade/${question.id}`,
    };
  }

  if (unread > 0) {
    return {
      text: `Tens ${unread} ${unread === 1 ? "novidade" : "novidades"} à tua espera.`,
      href: "/notificacoes",
    };
  }

  if (interestSlugs.length > 0) {
    const latest = await db.post.findFirst({
      where: { authorId: { not: userId }, interestSlug: { in: interestSlugs }, groupId: null },
      orderBy: { createdAt: "desc" },
      select: { id: true, body: true, interestSlug: true, author: { select: { name: true } } },
    });
    if (latest) {
      const interest = getInterest(latest.interestSlug ?? "");
      const body = latest.body.trim() ? `: “${excerpt(latest.body, 40)}”` : "";
      return {
        text: `${firstName(latest.author.name)} partilhou em ${interest.name}${body}`,
        href: `/comunidade/${latest.id}`,
      };
    }
  }

  return {
    text: "Há pessoas a aprender o mesmo que tu. Faz uma pergunta ou partilha uma descoberta.",
    href: "/comunidade",
  };
}
