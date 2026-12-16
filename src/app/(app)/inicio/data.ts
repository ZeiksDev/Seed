import "server-only";
import { db } from "@/lib/db";
import {
  getHobbyPath,
  getUserHobbies,
  listPublishedHobbies,
  type HobbyPath,
  type HobbySummary,
  type PathExercise,
  type PathLesson,
} from "@/lib/learning/catalog";

export type NextStep = { hobby: HobbySummary; lesson: PathLesson; exercise: PathExercise; position: number; started: boolean; path: HobbyPath };

/** Próximo exercício por resolver num percurso (o mesmo critério de `getNextExercise`). */
export function nextStepFor(path: HobbyPath): NextStep | null {
  const lesson = path.currentLesson;
  const exercise = lesson?.exercises.find((e) => e.id === path.nextExerciseId);
  if (!lesson || !exercise) return null;
  return {
    hobby: path.hobby,
    lesson,
    exercise,
    position: lesson.exercises.indexOf(exercise) + 1,
    started: lesson.exercises.some((e) => e.attempts > 0),
    path,
  };
}

/** Link direto para um exercício no leitor de lições. */
export function exerciseHref(step: Pick<NextStep, "lesson" | "exercise">) {
  return `/licoes/${step.lesson.id}?exercicio=${step.exercise.id}`;
}

/** Janela em que uma conquista ainda é "recente" no Início. */
const RECENT_MILESTONE_DAYS = 30;

/**
 * Percursos reais da pessoa e o próximo exercício por resolver.
 * O passatempo praticado mais recentemente vem primeiro; sem prática ainda, a ordem de escolha
 * (o primeiro escolhido no onboarding é o principal).
 */
export async function getLearningHome(userId: string) {
  const [hobbies, lastAttempt, published] = await Promise.all([
    getUserHobbies(userId),
    db.exerciseAttempt.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: { exercise: { select: { lesson: { select: { hobby: { select: { slug: true } } } } } } },
    }),
    listPublishedHobbies(),
  ]);
  const paths = (await Promise.all(hobbies.map((h) => getHobbyPath(userId, h.slug)))).filter((p): p is HobbyPath => p !== null);

  const recentSlug = lastAttempt?.exercise.lesson.hobby.slug ?? null;
  const ordered = [...paths].sort((a, b) => Number(b.hobby.slug === recentSlug) - Number(a.hobby.slug === recentSlug));

  let next: NextStep | null = null;
  for (const path of ordered) {
    next = nextStepFor(path);
    if (next) break;
  }

  const chosen = new Set(hobbies.map((h) => h.slug));
  const suggestion = published.find((h) => !chosen.has(h.slug)) ?? null;
  return { paths: ordered, next, suggestion };
}

/** Conquistas reais ganhas nos últimos dias. */
export async function getRecentMilestones(userId: string) {
  const since = new Date(Date.now() - RECENT_MILESTONE_DAYS * 24 * 60 * 60 * 1000);
  return db.milestone.findMany({
    where: { userId, achievedAt: { gte: since } },
    orderBy: { achievedAt: "desc" },
    take: 3,
    select: { id: true, emoji: true, title: true, achievedAt: true },
  });
}

/**
 * Atividade real da comunidade nos passatempos da pessoa: publicações recentes de outras pessoas e
 * quantas outras pessoas já praticaram estes passatempos. Os exemplos da equipa nunca entram aqui.
 */
export async function getCommunityStrip(userId: string, hobbySlugs: string[]) {
  if (hobbySlugs.length === 0) return { posts: [], learners: 0 };
  const [posts, learners] = await Promise.all([
    db.post.findMany({
      where: { authorId: { not: userId }, interestSlug: { in: hobbySlugs }, groupId: null },
      orderBy: { createdAt: "desc" },
      take: 2,
      select: { id: true, type: true, body: true, createdAt: true, interestSlug: true, author: { select: { name: true, avatarColor: true } } },
    }),
    db.$queryRaw<{ n: number }[]>`
      SELECT COUNT(DISTINCT a."userId")::int AS n
      FROM "ExerciseAttempt" a
      JOIN "Exercise" e ON e."id" = a."exerciseId"
      JOIN "Lesson" l ON l."id" = e."lessonId"
      JOIN "Hobby" h ON h."id" = l."hobbyId"
      WHERE a."userId" <> ${userId} AND h."slug" = ANY(${hobbySlugs})`,
  ]);
  return { posts, learners: Number(learners[0]?.n ?? 0) };
}

export function excerpt(text: string, max = 70) {
  const clean = text.trim().replace(/\s+/g, " ");
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}
