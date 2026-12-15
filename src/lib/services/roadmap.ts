import "server-only";
import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { db } from "../db";
import { getExerciseTemplates, getInterest, getRoadmapTemplate, isCustomInterest } from "../content";
import { parseJson, type Experience, type ExerciseStep } from "../types";
import { isAIEnabled } from "../ai/client";
import { generateExercise, generateRoadmap } from "../ai/generate";
import { awardMilestone, refreshMilestones } from "./milestones";
import { placeInGroup } from "./groups";

function isUniqueViolation(e: unknown) {
  return e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";
}

// Serializa, por processo, operações "ler e depois criar" sobre a mesma chave (ex.: o próximo exercício
// de uma etapa). Sem isto, dois pedidos em paralelo (dois separadores, renders paralelos do Início)
// liam "não há exercício aberto" ao mesmo tempo e criavam ambos uma cópia.
const globalForLocks = globalThis as unknown as { seedRoadmapLocks?: Map<string, Promise<unknown>> };
const locks = globalForLocks.seedRoadmapLocks ?? new Map<string, Promise<unknown>>();
globalForLocks.seedRoadmapLocks = locks;

async function withLock<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const previous = locks.get(key) ?? Promise.resolve();
  const run = previous.catch(() => undefined).then(fn);
  const tail = run.catch(() => undefined);
  locks.set(key, tail);
  try {
    return await run;
  } finally {
    if (locks.get(key) === tail) locks.delete(key);
  }
}

export type RoadmapPlan = {
  estimatedMonths: number;
  stages: { title: string; description: string }[];
  source: "template" | "ai";
};

/**
 * Escolhe as etapas de um percurso: o modelo curado ou, para interesses personalizados com IA
 * disponível, um percurso gerado (com limite curto; se falhar, o modelo universal).
 * Separado de createRoadmap para que vários percursos possam ser gerados em paralelo.
 */
export async function planRoadmap(
  userId: string,
  interestSlug: string,
  experience: Experience,
  customName?: string | null,
): Promise<RoadmapPlan> {
  const tpl = getRoadmapTemplate(interestSlug, customName);
  if (isCustomInterest(interestSlug) && isAIEnabled()) {
    const user = await db.user.findUnique({ where: { id: userId }, select: { weeklyTime: true, goals: true } });
    const generated = await generateRoadmap({
      interestName: getInterest(interestSlug, customName).name,
      experience,
      weeklyTime: user?.weeklyTime ?? null,
      goals: parseJson<string[]>(user?.goals, []),
    });
    if (generated) return { ...generated, source: "ai" };
  }
  return { estimatedMonths: tpl.estimatedMonths, stages: tpl.stages, source: "template" };
}

/**
 * Cria (ou devolve) o percurso de um interesse e atribui o primeiro exercício.
 * Idempotente, mesmo com pedidos em simultâneo: quem perde a corrida recebe o percurso existente.
 * `plan`: etapas já escolhidas com planRoadmap (senão são escolhidas aqui).
 */
export async function createRoadmap(
  userId: string,
  interestSlug: string,
  experience: Experience,
  customName?: string | null,
  plan?: RoadmapPlan,
) {
  const existing = await db.roadmap.findUnique({ where: { userId_interestSlug: { userId, interestSlug } } });
  if (existing) return existing;

  const tpl = plan ?? (await planRoadmap(userId, interestSlug, experience, customName));
  const source = tpl.source;
  // Quem já tem experiência começa na etapa 2 (a etapa 1 fica marcada como feita).
  const startIndex = experience === "experienced" ? 1 : 0;
  const roadmap = await db.roadmap
    .create({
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
    })
    .catch((e: unknown) => {
      if (isUniqueViolation(e)) return null;
      throw e;
    });
  if (!roadmap) {
    // Corrida com outro pedido (duplo envio, dois separadores): esse pedido criou o percurso
    // e trata do grupo e do primeiro exercício — devolvemos o que já existe.
    const raced = await db.roadmap.findUnique({ where: { userId_interestSlug: { userId, interestSlug } } });
    if (!raced) throw new Error("Percurso em conflito mas não encontrado.");
    return raced;
  }
  const current = roadmap.stages[startIndex]!;
  await placeInGroup(userId, interestSlug, current.order, current.title, customName);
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
 * Sem modelos novos, gera um exercício com IA (até STAGE_EXERCISE_TARGET por etapa) — exceto com
 * `allowAI: false` (ex.: durante o render do Início, que não deve esperar nem pagar por uma chamada à IA).
 * Devolve null se já não houver exercícios novos para essa etapa.
 * Idempotente e seguro em paralelo: há no máximo um exercício aberto por etapa.
 */
export async function assignNextExercise(userId: string, stageId: string, options: { allowAI?: boolean } = {}) {
  return withLock(`exercise:${userId}:${stageId}`, async () => {
    const created = await assignNextExerciseUnlocked(userId, stageId, options.allowAI ?? true);
    return created ? keepOldestOpen(userId, stageId, created) : created;
  });
}

/**
 * Rede de segurança para várias instâncias (o lock é por processo): se ainda assim houver mais de um
 * exercício aberto na etapa, fica o mais antigo e os outros (nunca tocados) são apagados.
 */
async function keepOldestOpen<T extends { id: string }>(userId: string, stageId: string, created: T) {
  const open = await db.exercise.findMany({
    where: { userId, stageId, completedAt: null },
    orderBy: [{ startedAt: "asc" }, { id: "asc" }],
    select: { id: true },
  });
  if (open.length <= 1) return created;
  const [keep, ...extra] = open;
  await db.exercise.deleteMany({
    where: { id: { in: extra.map((e) => e.id) }, phase: "learn", completedAt: null, resultUploadId: null, resultNote: null },
  });
  if (keep!.id === created.id) return created;
  const kept = (await db.exercise.findUnique({ where: { id: keep!.id } })) as T | null;
  return kept ?? created;
}

async function assignNextExerciseUnlocked(userId: string, stageId: string, allowAI: boolean) {
  const stage = await db.roadmapStage.findUnique({
    where: { id: stageId },
    include: { roadmap: true },
  });
  // Só a etapa em curso recebe exercícios (uma etapa concluída ou ainda fechada nunca).
  if (!stage || stage.roadmap.userId !== userId || stage.status !== "current") return null;

  const open = await db.exercise.findFirst({ where: { userId, stageId, completedAt: null } });
  if (open) return open;

  const customName = await getCustomName(userId, stage.roadmap.interestSlug);
  const templates = getExerciseTemplates(stage.roadmap.interestSlug, stage.order, customName);
  const used = await db.exercise.findMany({ where: { userId, stageId }, select: { templateKey: true } });
  const usedKeys = new Set(used.map((u) => u.templateKey));
  const next = templates.find((t) => !usedKeys.has(t.key));
  if (!next) {
    if (used.length >= STAGE_EXERCISE_TARGET || !allowAI || !isAIEnabled()) return null;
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
    // Os mais recentes (para a IA não os repetir), depois em ordem cronológica.
    db.exercise.findMany({
      where: { userId, interestSlug },
      orderBy: { startedAt: "desc" },
      select: { title: true },
      take: 15,
    }),
  ]);
  previous.reverse();
  const generated = await generateExercise({
    interestName: getInterest(interestSlug, customName).name,
    stageTitle: stage.title,
    stageDescription: stage.description,
    experience: ui?.experience ?? "none",
    previousTitles: previous.map((p) => p.title),
  });
  if (!generated) return null;

  // A geração pode demorar: entretanto a etapa pode ter sido concluída…
  const still = await db.roadmapStage.findUnique({ where: { id: stage.id }, select: { status: true } });
  if (still?.status !== "current") return null;
  // …ou outro pedido pode ter criado um exercício (ex.: duplo clique).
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

/**
 * Conclui a etapa atual e abre a seguinte.
 * Os exercícios da etapa que ficaram por acabar não ficam “órfãos” numa etapa concluída:
 * os que nem foram começados são retirados; os que já têm trabalho passam para a etapa
 * seguinte (continuam “em curso” e visíveis no percurso).
 */
export async function completeStage(userId: string, stageId: string) {
  const stage = await db.roadmapStage.findUnique({ where: { id: stageId }, include: { roadmap: true } });
  if (!stage || stage.roadmap.userId !== userId || stage.status === "done") return null;

  // Condicional: se dois pedidos concluírem a mesma etapa ao mesmo tempo, só um avança.
  const closed = await db.roadmapStage.updateMany({
    where: { id: stageId, status: { not: "done" } },
    data: { status: "done", completedAt: new Date() },
  });
  if (closed.count === 0) return null;
  await awardMilestone(userId, "first-stage", stage.roadmap.interestSlug);

  const next = await db.roadmapStage.findFirst({
    where: { roadmapId: stage.roadmapId, order: { gt: stage.order } },
    orderBy: { order: "asc" },
  });
  const kept = await tidyOpenExercises(userId, stageId, next?.id ?? null);
  if (!next) return null;
  const opened = await db.roadmapStage.update({
    where: { id: next.id },
    data: { status: "current", startedAt: new Date() },
  });
  await placeInGroup(userId, stage.roadmap.interestSlug, opened.order, opened.title);
  if (!kept) await assignNextExercise(userId, opened.id);
  return opened;
}

/**
 * Arruma os exercícios por acabar de uma etapa que acabou de ser concluída.
 * Apaga os que ainda não foram tocados e move os começados para `nextStageId` (se houver;
 * na última etapa ficam onde estão, para a pessoa os poder terminar).
 * Devolve true se algum exercício começado passou para a etapa seguinte.
 */
async function tidyOpenExercises(userId: string, stageId: string, nextStageId: string | null) {
  const open = await db.exercise.findMany({
    where: { userId, stageId, completedAt: null },
    select: {
      id: true,
      phase: true,
      steps: true,
      resultNote: true,
      resultUploadId: true,
      reflection: true,
      _count: { select: { posts: true, conversations: true } },
    },
  });
  const untouched = open.filter(
    (e) =>
      e.phase === "learn" &&
      !parseJson<{ done?: boolean }[]>(e.steps, []).some((s) => s?.done === true) &&
      !e.resultNote &&
      !e.resultUploadId &&
      !e.reflection &&
      e._count.posts === 0 &&
      e._count.conversations === 0,
  );
  const started = open.filter((e) => !untouched.includes(e));

  if (untouched.length > 0) {
    await db.exercise.deleteMany({ where: { userId, id: { in: untouched.map((e) => e.id) }, phase: "learn", completedAt: null } });
  }
  if (nextStageId && started.length > 0) {
    await db.exercise.updateMany({ where: { userId, id: { in: started.map((e) => e.id) } }, data: { stageId: nextStageId } });
    return true;
  }
  return false;
}

/**
 * Marca um exercício como concluído. Se não houver mais exercícios na etapa,
 * avança automaticamente para a etapa seguinte. Devolve o próximo exercício.
 */
export async function completeExercise(userId: string, exerciseId: string, reflection?: string | null) {
  const exercise = await db.exercise.findUnique({ where: { id: exerciseId } });
  if (!exercise || exercise.userId !== userId) return null;
  // Conclusão atómica: só quem efetivamente muda completedAt de null para uma data avança a etapa.
  // Um segundo pedido em simultâneo (dois separadores) não cria exercícios nem conclui etapas outra vez.
  const marked = await db.exercise.updateMany({
    where: { id: exerciseId, userId, completedAt: null },
    data: { phase: "done", completedAt: new Date(), reflection: reflection ?? exercise.reflection },
  });
  if (marked.count === 0) {
    return exercise.stageId
      ? db.exercise.findFirst({ where: { userId, interestSlug: exercise.interestSlug, completedAt: null }, orderBy: { startedAt: "asc" } })
      : null;
  }
  await refreshMilestones(userId);
  if (!exercise.stageId) return null;

  const stage = await db.roadmapStage.findUnique({
    where: { id: exercise.stageId },
    select: { status: true, roadmapId: true },
  });
  if (!stage) return null;
  if (stage.status !== "current") {
    // Exercício de uma etapa já concluída (ex.: terminado depois de “Concluir esta etapa”):
    // não cria nada nessa etapa nem a “volta a concluir” — segue para a etapa em curso.
    const current = await db.roadmapStage.findFirst({
      where: { roadmapId: stage.roadmapId, status: "current" },
      orderBy: { order: "asc" },
      select: { id: true },
    });
    return current ? assignNextExercise(userId, current.id) : null;
  }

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
