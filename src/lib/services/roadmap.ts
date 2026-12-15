import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "../db";
import { getExerciseTemplates, getInterest, getRoadmapTemplate, isCustomInterest } from "../content";
import { parseJson, type Experience, type ExerciseStep } from "../types";
import { isAIEnabled } from "../ai/client";
import { generateExercise, generateRoadmap } from "../ai/generate";
import { awardMilestone, refreshMilestones } from "./milestones";
import { placeInGroup } from "./groups";

/** Cria (ou devolve) o percurso de um interesse e atribui o primeiro exercício. */
export async function createRoadmap(userId: string, interestSlug: string, experience: Experience, customName?: string | null) {
  const existing = await db.roadmap.findUnique({ where: { userId_interestSlug: { userId, interestSlug } } });
  if (existing) return existing;

  // Interesses personalizados: percurso gerado por IA (se disponível); senão, o modelo universal.
  let tpl: { estimatedMonths: number; stages: { title: string; description: string }[] } = getRoadmapTemplate(
    interestSlug,
    customName,
  );
  let source = "template";
  if (isCustomInterest(interestSlug) && isAIEnabled()) {
    const user = await db.user.findUnique({ where: { id: userId }, select: { weeklyTime: true, goals: true } });
    const generated = await generateRoadmap({
      interestName: getInterest(interestSlug, customName).name,
      experience,
      weeklyTime: user?.weeklyTime ?? null,
      goals: parseJson<string[]>(user?.goals, []),
    });
    if (generated) {
      tpl = generated;
      source = "ai";
    }
  }
  // Quem já tem experiência começa na etapa 2 (a etapa 1 fica marcada como feita).
  const startIndex = experience === "experienced" ? 1 : 0;
  const roadmap = await db.roadmap.create({
    data: {
      userId,
      interestSlug,
      estimatedMonths: tpl.estimatedMonths,
      source,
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
 * Mínimo de exercícios por etapa. Quando os modelos curados acabam antes disto e a IA está
 * disponível, os restantes são gerados por IA. Acima deste número a etapa pode avançar.
 */
const STAGE_EXERCISE_TARGET = 3;

/**
 * Cria o próximo exercício de uma etapa a partir dos modelos ainda não feitos.
 * Sem modelos novos, gera um exercício com IA (até STAGE_EXERCISE_TARGET por etapa).
 * Devolve null se já não houver exercícios novos para essa etapa.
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
  if (!next) {
    if (used.length >= STAGE_EXERCISE_TARGET || !isAIEnabled()) return null;
    return createAIExercise(userId, stage, customName);
  }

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

/** Gera (com IA) e guarda um exercício novo para a etapa. Null se a geração falhar. */
async function createAIExercise(
  userId: string,
  stage: { id: string; title: string; description: string; roadmap: { interestSlug: string } },
  customName: string | null,
) {
  const interestSlug = stage.roadmap.interestSlug;
  const [ui, previous] = await Promise.all([
    db.userInterest.findUnique({ where: { userId_interestSlug: { userId, interestSlug } }, select: { experience: true } }),
    db.exercise.findMany({
      where: { userId, interestSlug },
      orderBy: { startedAt: "asc" },
      select: { title: true },
      take: 50,
    }),
  ]);
  const generated = await generateExercise({
    interestName: getInterest(interestSlug, customName).name,
    stageTitle: stage.title,
    stageDescription: stage.description,
    experience: ui?.experience ?? "none",
    previousTitles: previous.map((p) => p.title),
  });
  if (!generated) return null;

  // Outro pedido pode ter criado um exercício entretanto (ex.: duplo clique).
  const open = await db.exercise.findFirst({ where: { userId, stageId: stage.id, completedAt: null } });
  if (open) return open;

  return db.exercise.create({
    data: {
      userId,
      stageId: stage.id,
      interestSlug,
      templateKey: `ai.${randomUUID()}`,
      source: "ai",
      title: generated.title,
      objective: generated.objective,
      learn: generated.learn,
      steps: JSON.stringify(generated.steps.map<ExerciseStep>((text) => ({ text, done: false }))),
      createPrompt: generated.createPrompt,
      reflectPrompt: generated.reflectPrompt,
      hints: JSON.stringify(generated.hints),
      durationMin: generated.durationMin,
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
