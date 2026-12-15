import "server-only";
import { db } from "../db";
import { getAchievement } from "../content";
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
  const [exercisesDone, projectsFinished, projects, posts, showcases, questions, helpedAuthors, solutions, challenges, activities] =
    await Promise.all([
      db.exercise.count({ where: { userId, completedAt: { not: null } } }),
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
      db.quickActivityLog.count({ where: { userId } }),
    ]);

  const helped = new Set(helpedAuthors.map((c) => c.post.authorId)).size;
  const checks: [boolean, string][] = [
    [activities >= 1, "first-activity"],
    [exercisesDone >= 1, "first-exercise"],
    [exercisesDone >= 5, "exercises-5"],
    [exercisesDone >= 15, "exercises-15"],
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
