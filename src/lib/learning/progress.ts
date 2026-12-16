import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { gradeExercise, parseAnswer, type GradeResult } from "@/lib/exercises/grade";
import { isExerciseType } from "@/lib/exercises/schema";
import { getHobbyPath, PUBLISHED } from "./catalog";
import { awardMilestone, refreshMilestones } from "@/lib/services/milestones";
import { syncUserChallenges } from "@/lib/services/challenges";

// Submissão de respostas: corrige no servidor, guarda a tentativa e o progresso real,
// conclui a lição quando todos os exercícios publicados estão resolvidos.

export class ExerciseUnavailableError extends Error {}

export type SubmitResult = GradeResult & {
  attempts: number;
  /** True na primeira vez que este exercício fica resolvido. */
  firstSolve: boolean;
  lessonCompleted: boolean;
  /** Próximo exercício por resolver na mesma lição (ou null). */
  nextExerciseId: string | null;
  /** Lição seguinte desbloqueada, quando esta acabou de ser concluída. */
  nextLessonId: string | null;
  newMilestones: { key: string; title: string; emoji: string }[];
};

/** Tentativas a partir das quais acertar conta como "não desististe". */
const PERSISTENT_AFTER_ATTEMPTS = 3;

export async function submitAnswer(userId: string, exerciseId: string, rawAnswer: unknown): Promise<SubmitResult> {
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

  const pathBefore = await getHobbyPath(userId, exercise.lesson.hobby.slug);
  const lessonBefore = pathBefore?.lessons.find((l) => l.id === exercise.lessonId);
  if (!lessonBefore || lessonBefore.state === "locked") {
    throw new ExerciseUnavailableError("Conclui primeiro a lição anterior.");
  }

  const result = gradeExercise(exercise, rawAnswer); // lança InvalidAnswerError
  // Guarda só a resposta validada (sem chaves extra vindas do browser).
  const answerJson = parseAnswer(exercise.type, rawAnswer) as Prisma.InputJsonValue;
  const now = new Date();

  const { progress, firstSolve } = await db.$transaction(async (tx) => {
    const before = await tx.exerciseProgress.findUnique({ where: { userId_exerciseId: { userId, exerciseId } } });
    await tx.exerciseAttempt.create({ data: { userId, exerciseId, answer: answerJson, correct: result.correct } });
    const progress = await tx.exerciseProgress.upsert({
      where: { userId_exerciseId: { userId, exerciseId } },
      create: {
        userId,
        exerciseId,
        attempts: 1,
        lastCorrect: result.correct,
        lastAnswer: answerJson,
        solvedAt: result.correct ? now : null,
      },
      update: {
        attempts: { increment: 1 },
        lastCorrect: result.correct,
        lastAnswer: answerJson,
        ...(result.correct && !before?.solvedAt ? { solvedAt: now } : {}),
      },
    });
    await tx.lessonProgress.upsert({
      where: { userId_lessonId: { userId, lessonId: exercise.lessonId } },
      create: { userId, lessonId: exercise.lessonId },
      update: {},
    });
    return { progress, firstSolve: result.correct && !before?.solvedAt };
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
  if (firstSolve && lessonAfter && lessonAfter.solved === lessonAfter.total) {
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

  if (firstSolve) {
    if (progress.attempts >= PERSISTENT_AFTER_ATTEMPTS) await award("persistent");
    const before = new Set((await db.milestone.findMany({ where: { userId }, select: { key: true } })).map((m) => m.key));
    await refreshMilestones(userId);
    const after = await db.milestone.findMany({ where: { userId }, select: { key: true, title: true, emoji: true } });
    for (const m of after) if (!before.has(m.key) && !newMilestones.some((n) => n.key === m.key)) newMilestones.push(m);
  }

  // Desafios coletivos: conclusão e notificação no momento em que o objetivo é atingido.
  if (firstSolve || lessonCompleted) await syncUserChallenges(userId);

  const nextExerciseId = lessonAfter?.exercises.find((e) => !e.solved && e.id !== exerciseId)?.id ?? null;
  return { ...result, attempts: progress.attempts, firstSolve, lessonCompleted, nextExerciseId, nextLessonId, newMilestones };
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
