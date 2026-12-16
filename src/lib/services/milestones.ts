import "server-only";
import { db } from "../db";
import { getAchievement } from "../learning/achievements";
import { notify } from "./notifications";

/** Atribui uma conquista (idempotente). Devolve a conquista se for nova. */
export async function awardMilestone(userId: string, key: string, interestSlug?: string | null) {
  const def = getAchievement(key);
  if (!def) return null;
  const existing = await db.milestone.findUnique({ where: { userId_key: { userId, key } } });
  if (existing) return null;
  try {
    const milestone = await db.milestone.create({
      data: { userId, key, title: def.title, emoji: def.emoji, interestSlug: interestSlug ?? null },
    });
    await notify({ userId, type: "milestone", message: `${def.emoji} Nova conquista: ${def.title}` });
    return milestone;
  } catch {
    return null; // corrida: já criada noutro pedido
  }
}

/** Recalcula conquistas baseadas em contagens. Seguro de chamar sempre que algo muda. */
export async function refreshMilestones(userId: string) {
  const [exercisesDone, lessonsDone, projectsFinished, projects, posts, showcases, questions, helpedAuthors, solutions, challenges] =
    await Promise.all([
      db.exerciseProgress.count({ where: { userId, solvedAt: { not: null } } }),
      db.lessonProgress.count({ where: { userId, completedAt: { not: null } } }),
      db.project.count({ where: { userId, status: "finished" } }),
      db.project.count({ where: { userId } }),
      db.post.count({ where: { authorId: userId } }),
      db.post.count({ where: { authorId: userId, type: "showcase" } }),
      db.post.count({ where: { authorId: userId, type: "question" } }),
      db.comment.findMany({
        where: { authorId: userId, post: { authorId: { not: userId } } },
        select: { post: { select: { authorId: true } } },
      }),
      db.comment.count({ where: { authorId: userId, isSolution: true } }),
      db.challengeParticipant.count({ where: { userId } }),
    ]);

  const helped = new Set(helpedAuthors.map((c) => c.post.authorId)).size;
  const checks: [boolean, string][] = [
    [exercisesDone >= 1, "first-exercise"],
    [exercisesDone >= 10, "exercises-10"],
    [exercisesDone >= 30, "exercises-30"],
    [lessonsDone >= 1, "first-lesson"],
    [lessonsDone >= 5, "lessons-5"],
    [posts >= 1, "first-post"],
    [showcases >= 1, "first-showcase"],
    [questions >= 1, "first-question"],
    [projects >= 1, "first-project"],
    [projectsFinished >= 1, "first-project-finished"],
    [helped >= 1, "helped-1"],
    [helped >= 5, "helped-5"],
    [solutions >= 1, "solution"],
    [challenges >= 1, "first-challenge"],
  ];
  for (const [ok, key] of checks) {
    if (ok) await awardMilestone(userId, key);
  }
}
