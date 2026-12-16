import "server-only";
import { db } from "@/lib/db";
import { getHobbyPath, getUserHobbies, PUBLISHED, type HobbyPath, type PathLesson } from "@/lib/learning/catalog";
import { isExerciseType } from "@/lib/exercises/schema";
import type { ContextExercise } from "./exercise-context";
import type { HistoryMessage } from "./mentor";

// Acesso a dados do assistente (sempre filtrado pela própria pessoa).

export const DEFAULT_CONVERSATION_TITLE = "Conversa com o assistente";

/** Título de uma conversa: o do exercício ou o início da primeira mensagem. */
export function conversationTitle(exerciseTitle: string | null | undefined, firstMessage: string) {
  if (exerciseTitle) return exerciseTitle.slice(0, 80);
  const clean = firstMessage.replace(/\s+/g, " ").trim();
  if (!clean) return DEFAULT_CONVERSATION_TITLE;
  return clean.length > 60 ? `${clean.slice(0, 59).trimEnd()}…` : clean;
}

/** Ligação para o exercício dentro do leitor de lições. */
export function exerciseHref(lessonId: string, exerciseId: string) {
  return `/licoes/${lessonId}?exercicio=${encodeURIComponent(exerciseId)}`;
}

export type AssistantExercise = {
  id: string;
  lessonId: string;
  context: ContextExercise;
  lessonTitle: string;
  hobbyName: string;
  progress: { attempts: number; solved: boolean; lastCorrect: boolean; lastAnswer: unknown };
  path: HobbyPath;
  pathLesson: PathLesson;
};

/**
 * Exercício para o assistente, com as mesmas regras do leitor de lições (getLessonForPlayer):
 * exercício, lição e passatempo publicados e lição desbloqueada para esta pessoa. Null caso contrário.
 * Inclui a solução e o progresso guardado — só para uso no servidor.
 */
export async function loadAssistantExercise(userId: string, exerciseId: string): Promise<AssistantExercise | null> {
  const exercise = await db.exercise.findUnique({
    where: { id: exerciseId },
    include: {
      lesson: { include: { hobby: true } },
      progress: { where: { userId }, select: { attempts: true, solvedAt: true, lastCorrect: true, lastAnswer: true } },
    },
  });
  if (
    !exercise ||
    !isExerciseType(exercise.type) ||
    exercise.status !== PUBLISHED ||
    exercise.lesson.status !== PUBLISHED ||
    exercise.lesson.hobby.status !== PUBLISHED
  ) {
    return null;
  }
  const path = await getHobbyPath(userId, exercise.lesson.hobby.slug);
  const pathLesson = path?.lessons.find((l) => l.id === exercise.lessonId);
  if (!path || !pathLesson || pathLesson.state === "locked") return null;
  if (!pathLesson.exercises.some((e) => e.id === exercise.id)) return null;

  const progress = exercise.progress[0];
  return {
    id: exercise.id,
    lessonId: exercise.lessonId,
    context: {
      type: exercise.type,
      title: exercise.title,
      prompt: exercise.prompt,
      code: exercise.code,
      language: exercise.language,
      data: exercise.data,
      explanation: exercise.explanation,
      hints: exercise.hints,
    },
    lessonTitle: exercise.lesson.title,
    hobbyName: exercise.lesson.hobby.name,
    progress: {
      attempts: progress?.attempts ?? 0,
      solved: Boolean(progress?.solvedAt),
      lastCorrect: progress?.lastCorrect ?? false,
      lastAnswer: progress?.lastAnswer ?? null,
    },
    path,
    pathLesson,
  };
}

/** Conversa mais recente da pessoa sobre um exercício (ou null). */
export async function findExerciseConversation(userId: string, exerciseId: string) {
  return db.mentorConversation.findFirst({
    where: { userId, exerciseId },
    orderBy: { updatedAt: "desc" },
  });
}

/** Histórico real de uma conversa, por ordem cronológica, com o nível de pista das respostas. */
export async function getConversationHistory(conversationId: string): Promise<(HistoryMessage & { hintLevel: number | null })[]> {
  const recent = await db.mentorMessage.findMany({
    where: { conversationId },
    orderBy: { createdAt: "desc" },
    take: 200,
    select: { role: true, content: true, hintLevel: true },
  });
  return recent.reverse();
}

/** Nomes dos passatempos publicados que a pessoa escolheu (contexto das conversas livres). */
export async function getHobbyNames(userId: string) {
  return (await getUserHobbies(userId)).map((h) => h.name);
}

/** Conversa livre nova (reaproveita uma vazia, para não acumular conversas sem mensagens). */
export async function createFreeConversation(userId: string) {
  const empty = await db.mentorConversation.findFirst({
    where: { userId, exerciseId: null, messages: { none: {} } },
    orderBy: { createdAt: "desc" },
    select: { id: true },
  });
  if (empty) return empty.id;
  const created = await db.mentorConversation.create({
    data: { userId, title: DEFAULT_CONVERSATION_TITLE },
    select: { id: true },
  });
  return created.id;
}
