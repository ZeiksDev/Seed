import "server-only";
import { db } from "@/lib/db";
import { EXERCISE_PHASES } from "@/lib/types";

export type LastWork = { kind: "exercise" | "project"; title: string; href: string; updatedAt: Date; progress: number | null };

/** Progresso aproximado de um exercício pela fase em que está (Aprender → Refletir). */
function phaseProgress(phase: string) {
  const index = EXERCISE_PHASES.indexOf(phase as (typeof EXERCISE_PHASES)[number]);
  if (index < 0) return 10;
  const active = EXERCISE_PHASES.length - 1; // sem contar "done"
  return Math.min(100, Math.round(((index + 0.5) / active) * 100));
}

/** O trabalho mais recente por acabar: exercício em curso ou, se não houver, o último projeto. */
export async function findLastWork(userId: string): Promise<LastWork | null> {
  const exercise = await db.exercise.findFirst({
    where: { userId, completedAt: null },
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true, phase: true, updatedAt: true },
  });
  if (exercise) {
    return {
      kind: "exercise",
      title: exercise.title,
      href: `/exercicios/${exercise.id}`,
      updatedAt: exercise.updatedAt,
      progress: phaseProgress(exercise.phase),
    };
  }
  const project =
    (await db.project.findFirst({
      where: { userId, status: { not: "finished" } },
      orderBy: { updatedAt: "desc" },
      select: { id: true, title: true, updatedAt: true },
    })) ??
    (await db.project.findFirst({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      select: { id: true, title: true, updatedAt: true },
    }));
  if (project) {
    return { kind: "project", title: project.title, href: `/projetos/${project.id}`, updatedAt: project.updatedAt, progress: null };
  }
  return null;
}
