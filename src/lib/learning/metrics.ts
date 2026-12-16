import "server-only";
import { db } from "@/lib/db";
import { PUBLISHED } from "./catalog";

// Métricas públicas: só atividade real de contas que iniciaram sessão e fizeram a ação.
// Os exemplos do backoffice vivem na tabela Example e nunca entram nestas contas.

/** Pessoas que já responderam a pelo menos um exercício de um passatempo. */
export async function countLearners(hobbySlug?: string) {
  const rows = await db.exerciseAttempt.findMany({
    where: hobbySlug ? { exercise: { lesson: { hobby: { slug: hobbySlug } } } } : {},
    distinct: ["userId"],
    select: { userId: true },
  });
  return rows.length;
}

/** Para cada passatempo publicado: pessoas que o escolheram e pessoas que já praticaram. */
export async function hobbyActivity() {
  const [chosen, practising] = await Promise.all([
    db.userInterest.groupBy({ by: ["interestSlug"], _count: { _all: true } }),
    db.$queryRaw<{ slug: string; learners: bigint }[]>`
      SELECT h."slug" AS slug, COUNT(DISTINCT a."userId") AS learners
      FROM "ExerciseAttempt" a
      JOIN "Exercise" e ON e."id" = a."exerciseId"
      JOIN "Lesson" l ON l."id" = e."lessonId"
      JOIN "Hobby" h ON h."id" = l."hobbyId"
      WHERE h."status" = ${PUBLISHED}
      GROUP BY h."slug"`,
  ]);
  const map = new Map<string, { chosen: number; learners: number }>();
  for (const c of chosen) map.set(c.interestSlug, { chosen: c._count._all, learners: 0 });
  for (const p of practising) {
    const entry = map.get(p.slug) ?? { chosen: 0, learners: 0 };
    entry.learners = Number(p.learners);
    map.set(p.slug, entry);
  }
  return map;
}

/** Quantas pessoas resolveram um exercício (para mostrar ao lado do exercício). */
export async function countSolvers(exerciseId: string) {
  return db.exerciseProgress.count({ where: { exerciseId, solvedAt: { not: null } } });
}

/** Totais globais reais para o painel de administração. */
export async function globalTotals() {
  const [users, onboarded, learners, attempts, solved, lessonsCompleted, posts] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { onboardedAt: { not: null } } }),
    countLearners(),
    db.exerciseAttempt.count(),
    db.exerciseProgress.count({ where: { solvedAt: { not: null } } }),
    db.lessonProgress.count({ where: { completedAt: { not: null } } }),
    db.post.count(),
  ]);
  return { users, onboarded, learners, attempts, solved, lessonsCompleted, posts };
}
