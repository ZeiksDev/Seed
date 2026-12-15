import "server-only";
import { db } from "../db";
import { getExerciseTemplates, getRoadmapTemplate } from "../content";
import type { Experience, ExerciseStep } from "../types";
import { awardMilestone, refreshMilestones } from "./milestones";
import { placeInGroup } from "./groups";

/** Cria (ou devolve) o percurso de um interesse e atribui o primeiro exercício. */
export async function createRoadmap(userId: string, interestSlug: string, experience: Experience, customName?: string | null) {
  const existing = await db.roadmap.findUnique({ where: { userId_interestSlug: { userId, interestSlug } } });
  if (existing) return existing;

  const tpl = getRoadmapTemplate(interestSlug, customName);
  // Quem já tem experiência começa na etapa 2 (a etapa 1 fica marcada como feita).
  const startIndex = experience === "experienced" ? 1 : 0;
  const roadmap = await db.roadmap.create({
    data: {
      userId,
      interestSlug,
      estimatedMonths: tpl.estimatedMonths,
      stages: {
        create: tpl.stages.map((s, i) => ({
          order: i,
          title: s.title,
          description: s.description,
          status: i < startIndex ? "done" : i === startIndex ? "current" : "locked",
          startedAt: i === startIndex ? new Date() : null,
          completedAt: i < startIndex ? new Date() : null,
        })),
      },
    },
    include: { stages: { orderBy: { order: "asc" } } },
  });
  const current = roadmap.stages[startIndex]!;
  await placeInGroup(userId, interestSlug, current.order, current.title);
  await assignNextExercise(userId, current.id);
  return roadmap;
}

/**
 * Cria o próximo exercício de uma etapa a partir dos modelos ainda não feitos.
 * Devolve null se já não houver modelos novos para essa etapa.
 */
export async function assignNextExercise(userId: string, stageId: string) {
  const stage = await db.roadmapStage.findUnique({
    where: { id: stageId },
    include: { roadmap: true },
  });
  if (!stage || stage.roadmap.userId !== userId) return null;

  const open = await db.exercise.findFirst({ where: { userId, stageId, completedAt: null } });
  if (open) return open;

  const customName = await getCustomName(userId, stage.roadmap.interestSlug);
  const templates = getExerciseTemplates(stage.roadmap.interestSlug, stage.order, customName);
  const used = await db.exercise.findMany({ where: { userId, stageId }, select: { templateKey: true } });
  const usedKeys = new Set(used.map((u) => u.templateKey));
  const next = templates.find((t) => !usedKeys.has(t.key));
  if (!next) return null;

  return db.exercise.create({
    data: {
      userId,
      stageId,
      interestSlug: stage.roadmap.interestSlug,
      templateKey: next.key,
      title: next.title,
      objective: next.objective,
      learn: next.learn,
      steps: JSON.stringify(next.steps.map<ExerciseStep>((text) => ({ text, done: false }))),
      createPrompt: next.createPrompt,
      reflectPrompt: next.reflectPrompt,
      hints: JSON.stringify(next.hints),
      durationMin: next.durationMin,
    },
  });
}

async function getCustomName(userId: string, interestSlug: string) {
  const ui = await db.userInterest.findUnique({ where: { userId_interestSlug: { userId, interestSlug } } });
  return ui?.customName ?? null;
}

/** Conclui a etapa atual e abre a seguinte. */
export async function completeStage(userId: string, stageId: string) {
  const stage = await db.roadmapStage.findUnique({ where: { id: stageId }, include: { roadmap: true } });
  if (!stage || stage.roadmap.userId !== userId || stage.status === "done") return null;

  await db.roadmapStage.update({ where: { id: stageId }, data: { status: "done", completedAt: new Date() } });
  await awardMilestone(userId, "first-stage", stage.roadmap.interestSlug);

  const next = await db.roadmapStage.findFirst({
    where: { roadmapId: stage.roadmapId, order: { gt: stage.order } },
    orderBy: { order: "asc" },
  });
  if (!next) return null;
  const opened = await db.roadmapStage.update({
    where: { id: next.id },
    data: { status: "current", startedAt: new Date() },
  });
  await placeInGroup(userId, stage.roadmap.interestSlug, opened.order, opened.title);
  await assignNextExercise(userId, opened.id);
  return opened;
}

/**
 * Marca um exercício como concluído. Se não houver mais exercícios na etapa,
 * avança automaticamente para a etapa seguinte. Devolve o próximo exercício.
 */
export async function completeExercise(userId: string, exerciseId: string, reflection?: string | null) {
  const exercise = await db.exercise.findUnique({ where: { id: exerciseId } });
  if (!exercise || exercise.userId !== userId) return null;
  if (!exercise.completedAt) {
    await db.exercise.update({
      where: { id: exerciseId },
      data: { phase: "done", completedAt: new Date(), reflection: reflection ?? exercise.reflection },
    });
  }
  await refreshMilestones(userId);
  if (!exercise.stageId) return null;

  const next = await assignNextExercise(userId, exercise.stageId);
  if (next) return next;
  const opened = await completeStage(userId, exercise.stageId);
  if (!opened) return null;
  return db.exercise.findFirst({ where: { userId, stageId: opened.id, completedAt: null } });
}

/** Percentagem de progresso de um percurso (etapas feitas + fração da atual). */
export function roadmapProgress(stages: { status: string }[]) {
  if (stages.length === 0) return 0;
  const done = stages.filter((s) => s.status === "done").length;
  const current = stages.some((s) => s.status === "current") ? 0.5 : 0;
  return Math.round(((done + current) / stages.length) * 100);
}
