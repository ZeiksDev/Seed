import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { gradeExercise, parseAnswer, solutionFor, type GradeResult, type SolutionView } from "@/lib/exercises/grade";
import { isExerciseType, type ExerciseType } from "@/lib/exercises/schema";
import { decodeAnswer, encodeSolution } from "@/lib/exercises/tokens";
import { getHobbyPath, getLessonExamples, PUBLISHED, type LessonExampleView } from "./catalog";
import { awardMilestone, refreshMilestones } from "@/lib/services/milestones";
import { syncUserChallenges } from "@/lib/services/challenges";

// Submissão de respostas: corrige no servidor, guarda a tentativa e o progresso real,
// conclui a lição quando todos os exercícios publicados estão resolvidos.

export class ExerciseUnavailableError extends Error {}
/** Pedido da solução antes de qualquer tentativa guardada. */
export class SolutionLockedError extends Error {}

export type SubmitResult = Omit<GradeResult, "solution"> & {
  /**
   * Só quando a resposta está certa. Depois de errar, a solução é pedida explicitamente
   * (revealSolution), para ficar registado que foi vista.
   */
  solution: SolutionView | null;
  attempts: number;
  /** True na primeira vez que este exercício fica resolvido. */
  firstSolve: boolean;
  lessonCompleted: boolean;
  /** Próximo exercício por resolver na mesma lição (ou null). */
  nextExerciseId: string | null;
  /** Lição seguinte desbloqueada, quando esta acabou de ser concluída. */
  nextLessonId: string | null;
  newMilestones: { key: string; title: string; emoji: string }[];
  /** Exemplos da equipa, quando a lição fica concluída com esta resposta (antes disso não são enviados). */
  examples: LessonExampleView[];
};

/** Tentativas a partir das quais acertar conta como "não desististe". */
const PERSISTENT_AFTER_ATTEMPTS = 3;

/** Exercício publicado e desbloqueado para esta pessoa (lança ExerciseUnavailableError). */
async function loadPlayableExercise(userId: string, exerciseId: string) {
  const exercise = await db.exercise.findUnique({
    where: { id: exerciseId },
    include: { lesson: { include: { hobby: true } } },
  });
  if (
    !exercise ||
    !isExerciseType(exercise.type) ||
    exercise.status !== PUBLISHED ||
    exercise.lesson.status !== PUBLISHED ||
    exercise.lesson.hobby.status !== PUBLISHED
  ) {
    throw new ExerciseUnavailableError("Este exercício já não está disponível.");
  }

  const path = await getHobbyPath(userId, exercise.lesson.hobby.slug);
  const lesson = path?.lessons.find((l) => l.id === exercise.lessonId);
  if (!lesson || lesson.state === "locked") {
    throw new ExerciseUnavailableError("Conclui primeiro a lição anterior.");
  }
  return { ...exercise, type: exercise.type as ExerciseType };
}

export async function submitAnswer(userId: string, exerciseId: string, rawAnswer: unknown): Promise<SubmitResult> {
  const exercise = await loadPlayableExercise(userId, exerciseId);

  // "Ordenar passos": o browser envia fichas opacas; a correção e a tentativa usam os ids reais.
  const answer = decodeAnswer(exercise, userId, rawAnswer); // lança InvalidAnswerError
  const result = gradeExercise(exercise, answer); // lança InvalidAnswerError
  // Guarda só a resposta validada (sem chaves extra vindas do browser).
  const answerJson = parseAnswer(exercise.type, answer) as Prisma.InputJsonValue;
  const now = new Date();

  const { attempts, firstSolve, revealedBeforeSolve } = await db.$transaction(async (tx) => {
    await tx.exerciseAttempt.create({ data: { userId, exerciseId, answer: answerJson, correct: result.correct } });
    const progress = await tx.exerciseProgress.upsert({
      where: { userId_exerciseId: { userId, exerciseId } },
      create: { userId, exerciseId, attempts: 1, lastCorrect: result.correct, lastAnswer: answerJson },
      update: { attempts: { increment: 1 }, lastCorrect: result.correct, lastAnswer: answerJson },
    });
    // Atómico: só o pedido que muda solvedAt de null para uma data conta como primeira resolução
    // (dois envios em simultâneo não podem ambos ser "a primeira vez").
    const solved = result.correct
      ? await tx.exerciseProgress.updateMany({ where: { userId, exerciseId, solvedAt: null }, data: { solvedAt: now } })
      : { count: 0 };
    await tx.lessonProgress.upsert({
      where: { userId_lessonId: { userId, lessonId: exercise.lessonId } },
      create: { userId, lessonId: exercise.lessonId },
      update: {},
    });
    return { attempts: progress.attempts, firstSolve: solved.count === 1, revealedBeforeSolve: Boolean(progress.revealedAt) };
  });

  const newMilestones: SubmitResult["newMilestones"] = [];
  const award = async (key: string) => {
    const m = await awardMilestone(userId, key, exercise.lesson.hobby.slug);
    if (m) newMilestones.push({ key: m.key, title: m.title, emoji: m.emoji });
  };

  let lessonCompleted = false;
  let nextLessonId: string | null = null;
  const pathAfter = await getHobbyPath(userId, exercise.lesson.hobby.slug);
  const lessonAfter = pathAfter?.lessons.find((l) => l.id === exercise.lessonId);
  const lessonDone = Boolean(lessonAfter && lessonAfter.total > 0 && lessonAfter.solved === lessonAfter.total);
  if (lessonDone) {
    // Também conclui lições que ficaram todas resolvidas sem uma "primeira resolução" (ex.: arquivo).
    const updated = await db.lessonProgress.updateMany({
      where: { userId, lessonId: exercise.lessonId, completedAt: null },
      data: { completedAt: now },
    });
    lessonCompleted = updated.count > 0;
    if (lessonCompleted) {
      const idx = pathAfter!.lessons.findIndex((l) => l.id === exercise.lessonId);
      nextLessonId = pathAfter!.lessons[idx + 1]?.id ?? null;
      if (pathAfter!.solved === pathAfter!.total) await award("first-hobby-path");
    }
  }

  if (firstSolve || lessonCompleted) {
    // "Não desististe" não conta quando a solução foi vista antes de acertar.
    if (firstSolve && !revealedBeforeSolve && attempts >= PERSISTENT_AFTER_ATTEMPTS) await award("persistent");
    const before = new Set((await db.milestone.findMany({ where: { userId }, select: { key: true } })).map((m) => m.key));
    await refreshMilestones(userId);
    const after = await db.milestone.findMany({ where: { userId }, select: { key: true, title: true, emoji: true } });
    for (const m of after) if (!before.has(m.key) && !newMilestones.some((n) => n.key === m.key)) newMilestones.push(m);
  }

  // Desafios coletivos: conclusão e notificação no momento em que o objetivo é atingido.
  if (firstSolve || lessonCompleted) await syncUserChallenges(userId);

  // A lição acabou de ficar concluída: os exemplos da equipa passam a poder ser vistos.
  const examples = lessonCompleted || (firstSolve && lessonDone) ? await getLessonExamples(exercise.lessonId) : [];

  const nextExerciseId = lessonAfter?.exercises.find((e) => !e.solved && e.id !== exerciseId)?.id ?? null;
  return {
    ...result,
    solution: result.correct ? encodeSolution(result.solution, exercise.id, userId) : null,
    attempts,
    firstSolve,
    lessonCompleted,
    nextExerciseId,
    nextLessonId,
    newMilestones,
    examples,
  };
}

/**
 * Mostra a solução depois de errar. Só para exercícios visíveis e desbloqueados, e só depois de
 * pelo menos uma tentativa guardada. Fica registado (revealedAt), para que acertar a seguir não
 * conte como "não desististe".
 */
export async function revealSolution(userId: string, exerciseId: string): Promise<SolutionView> {
  const exercise = await loadPlayableExercise(userId, exerciseId);
  const attempted = await db.exerciseAttempt.findFirst({ where: { userId, exerciseId }, select: { id: true } });
  if (!attempted) throw new SolutionLockedError("Responde pelo menos uma vez antes de veres a solução.");
  const solution = solutionFor(exercise);
  await db.exerciseProgress.updateMany({ where: { userId, exerciseId, revealedAt: null }, data: { revealedAt: new Date() } });
  return encodeSolution(solution, exercise.id, userId);
}

/** Totais pessoais (apenas da própria pessoa). */
export async function getPersonalTotals(userId: string) {
  const [solved, attempts, lessonsDone] = await Promise.all([
    db.exerciseProgress.count({ where: { userId, solvedAt: { not: null } } }),
    db.exerciseAttempt.count({ where: { userId } }),
    db.lessonProgress.count({ where: { userId, completedAt: { not: null } } }),
  ]);
  return { solved, attempts, lessonsDone };
}
