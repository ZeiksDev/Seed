import "server-only";
import { db } from "@/lib/db";
import { getHobbyPath, getNextExercise, type HobbySummary } from "@/lib/learning/catalog";

export type LastWork =
  | {
      kind: "lesson";
      hobby: HobbySummary;
      /** Lição onde a pessoa respondeu pela última vez. */
      title: string;
      /** Para onde "Continuar" leva: o próximo exercício por resolver (ou o percurso, se estiver completo). */
      href: string;
      nextTitle: string | null;
      date: Date;
      progress: number;
    }
  | { kind: "project"; title: string; href: string; date: Date };

/**
 * O que a pessoa fazia antes de sair: a última resposta a um exercício (com o próximo por resolver
 * nesse passatempo) ou, sem respostas, o último projeto do diário.
 */
export async function findLastWork(userId: string): Promise<LastWork | null> {
  const attempt = await db.exerciseAttempt.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true, exercise: { select: { lessonId: true, lesson: { select: { title: true, hobby: { select: { slug: true } } } } } } },
  });
  if (attempt) {
    const slug = attempt.exercise.lesson.hobby.slug;
    // Só passatempos ainda publicados (o percurso devolve null para os outros).
    const path = await getHobbyPath(userId, slug);
    if (path) {
      const lesson = path.lessons.find((l) => l.id === attempt.exercise.lessonId);
      const next = await getNextExercise(userId, slug);
      return {
        kind: "lesson",
        hobby: path.hobby,
        title: lesson?.title ?? attempt.exercise.lesson.title,
        href: next ? `/licoes/${next.lesson.id}?exercicio=${next.exercise.id}` : `/aprender/${slug}`,
        nextTitle: next?.exercise.title ?? null,
        date: attempt.createdAt,
        progress: lesson && lesson.total ? Math.round((lesson.solved / lesson.total) * 100) : path.percent,
      };
    }
  }

  const project =
    (await db.project.findFirst({
      where: { userId, status: { not: "finished" } },
      orderBy: { updatedAt: "desc" },
      select: { id: true, title: true, updatedAt: true },
    })) ??
    (await db.project.findFirst({ where: { userId }, orderBy: { updatedAt: "desc" }, select: { id: true, title: true, updatedAt: true } }));
  if (project) return { kind: "project", title: project.title, href: `/projetos/${project.id}`, date: project.updatedAt };
  return null;
}
