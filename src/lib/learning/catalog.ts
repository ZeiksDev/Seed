import "server-only";
import { cache } from "react";
import type { Hobby } from "@prisma/client";
import { db } from "@/lib/db";
import type { LessonState, Tint } from "@/lib/types";
import { isExerciseType, type ExerciseType } from "@/lib/exercises/schema";
import { toPlayerExercise, type PlayerExercise } from "@/lib/exercises/public";
import { awardMilestone, refreshMilestones } from "@/lib/services/milestones";

// Leitura do conteúdo publicado e do percurso de cada pessoa.
// Regra de visibilidade: a app só vê conteúdo "published" cujo passatempo e lição também
// estejam publicados. Rascunhos/arquivados só existem no backoffice (pré-visualização incluída).

export const PUBLISHED = "published";

/** Filtro Prisma: exercício visível na app. */
export const visibleExerciseWhere = {
  status: PUBLISHED,
  lesson: { status: PUBLISHED, hobby: { status: PUBLISHED } },
} as const;

export type HobbySummary = Pick<Hobby, "id" | "slug" | "name" | "emoji" | "tagline" | "description"> & { tint: Tint };

const hobbySelect = { id: true, slug: true, name: true, emoji: true, tint: true, tagline: true, description: true } as const;

/** Passatempos publicados, pela ordem do backoffice (memoizado por pedido). */
export const listPublishedHobbies = cache(async (): Promise<HobbySummary[]> => {
  const rows = await db.hobby.findMany({
    where: { status: PUBLISHED },
    orderBy: [{ position: "asc" }, { name: "asc" }],
    select: hobbySelect,
  });
  return rows.map((h) => ({ ...h, tint: h.tint as Tint }));
});

export async function getPublishedHobby(slug: string): Promise<HobbySummary | null> {
  return (await listPublishedHobbies()).find((h) => h.slug === slug) ?? null;
}

/**
 * Metadados de qualquer passatempo pelo slug (inclui não publicados, para mostrar o nome em
 * histórico antigo). Nunca devolve undefined.
 */
export const getHobbyMeta = cache(async (slug: string): Promise<HobbySummary> => {
  const published = await getPublishedHobby(slug);
  if (published) return published;
  const row = await db.hobby.findUnique({ where: { slug }, select: hobbySelect });
  if (row) return { ...row, tint: row.tint as Tint };
  return { id: "", slug, name: "Passatempo", emoji: "🌱", tint: "green", tagline: "", description: "" };
});

export type PathExercise = { id: string; title: string; type: ExerciseType; solved: boolean; attempts: number };
export type PathLesson = {
  id: string;
  title: string;
  summary: string;
  estimatedMinutes: number;
  position: number;
  state: LessonState;
  completedAt: Date | null;
  exercises: PathExercise[];
  solved: number;
  total: number;
};
export type HobbyPath = {
  hobby: HobbySummary;
  lessons: PathLesson[];
  solved: number;
  total: number;
  /** 0-100, sobre os exercícios publicados. */
  percent: number;
  currentLesson: PathLesson | null;
  /** Próximo exercício por resolver na lição atual (ou null se tudo resolvido). */
  nextExerciseId: string | null;
};

/**
 * Guarda `completedAt` nas lições que já estão todas resolvidas mas ainda não foram dadas como
 * concluídas (ex.: o único exercício por resolver foi arquivado). Uma só escrita em lote, e só
 * quando há algo a guardar; atribui as conquistas e os desafios como uma conclusão normal.
 */
async function persistCompletedLessons(userId: string, hobbySlug: string, lessons: PathLesson[]) {
  const pending = lessons.filter((l) => l.total > 0 && l.solved === l.total && !l.completedAt);
  if (pending.length === 0) return;
  const now = new Date();
  const ids = pending.map((l) => l.id);
  try {
    const [created, updated] = await db.$transaction([
      db.lessonProgress.createMany({ data: ids.map((lessonId) => ({ userId, lessonId, completedAt: now })), skipDuplicates: true }),
      db.lessonProgress.updateMany({ where: { userId, lessonId: { in: ids }, completedAt: null }, data: { completedAt: now } }),
    ]);
    for (const lesson of pending) lesson.completedAt = now;
    if (created.count + updated.count === 0) return; // outro pedido já as concluiu
    await refreshMilestones(userId);
    if (lessons.every((l) => l.solved === l.total)) await awardMilestone(userId, "first-hobby-path", hobbySlug);
    // Import dinâmico: challenges.ts importa este módulo.
    const { syncUserChallenges } = await import("@/lib/services/challenges");
    await syncUserChallenges(userId);
  } catch (error) {
    // Nunca impede de ver o percurso; volta a tentar na próxima visita.
    console.error("[learning] Falha ao concluir lições já resolvidas", error);
  }
}

/**
 * Percurso de uma pessoa num passatempo, a partir do progresso real.
 * Uma lição fica desbloqueada quando a anterior foi concluída (completedAt), para que
 * conteúdo novo publicado mais tarde não volte a bloquear o percurso.
 *
 * `persistCompletion`: só para o percurso da PRÓPRIA pessoa que está a ver (nunca no de outras
 * pessoas) — guarda a conclusão de lições já totalmente resolvidas (ver persistCompletedLessons).
 */
export async function getHobbyPath(
  userId: string,
  hobbySlug: string,
  options: { persistCompletion?: boolean } = {},
): Promise<HobbyPath | null> {
  const hobby = await getPublishedHobby(hobbySlug);
  if (!hobby) return null;
  const lessons = await db.lesson.findMany({
    where: { hobbyId: hobby.id, status: PUBLISHED },
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      title: true,
      summary: true,
      estimatedMinutes: true,
      position: true,
      exercises: {
        where: { status: PUBLISHED },
        orderBy: [{ position: "asc" }, { createdAt: "asc" }],
        select: { id: true, title: true, type: true, progress: { where: { userId }, select: { solvedAt: true, attempts: true } } },
      },
      progress: { where: { userId }, select: { completedAt: true } },
    },
  });

  const out: PathLesson[] = [];
  let previousCompleted = true;
  let currentAssigned = false;
  for (const lesson of lessons) {
    const exercises: PathExercise[] = lesson.exercises
      .filter((e) => isExerciseType(e.type))
      .map((e) => ({
        id: e.id,
        title: e.title,
        type: e.type as ExerciseType,
        solved: Boolean(e.progress[0]?.solvedAt),
        attempts: e.progress[0]?.attempts ?? 0,
      }));
    if (exercises.length === 0) continue; // lição sem exercícios publicados: não aparece
    const solved = exercises.filter((e) => e.solved).length;
    const completedAt = lesson.progress[0]?.completedAt ?? null;
    const allSolved = solved === exercises.length;
    let state: LessonState;
    if (allSolved) state = "done";
    else if (previousCompleted && !currentAssigned) {
      state = "current";
      currentAssigned = true;
    } else state = previousCompleted ? "current" : "locked";
    out.push({
      id: lesson.id,
      title: lesson.title,
      summary: lesson.summary,
      estimatedMinutes: lesson.estimatedMinutes,
      position: lesson.position,
      state,
      completedAt,
      exercises,
      solved,
      total: exercises.length,
    });
    previousCompleted = Boolean(completedAt) || allSolved;
  }

  if (options.persistCompletion) await persistCompletedLessons(userId, hobby.slug, out);

  const total = out.reduce((n, l) => n + l.total, 0);
  const solved = out.reduce((n, l) => n + l.solved, 0);
  const currentLesson = out.find((l) => l.state === "current") ?? null;
  const nextExerciseId = currentLesson?.exercises.find((e) => !e.solved)?.id ?? null;
  return { hobby, lessons: out, solved, total, percent: total ? Math.round((solved / total) * 100) : 0, currentLesson, nextExerciseId };
}

/** Passatempos escolhidos pela pessoa que estão publicados (pela ordem em que os escolheu). */
export async function getUserHobbies(userId: string): Promise<HobbySummary[]> {
  const [chosen, published] = await Promise.all([
    db.userInterest.findMany({ where: { userId }, orderBy: { createdAt: "asc" }, select: { interestSlug: true } }),
    listPublishedHobbies(),
  ]);
  return chosen.map((c) => published.find((h) => h.slug === c.interestSlug)).filter((h): h is HobbySummary => Boolean(h));
}

/** Próximo exercício por resolver da pessoa, no passatempo indicado ou no primeiro com trabalho pendente. */
export async function getNextExercise(userId: string, hobbySlug?: string | null) {
  const hobbies = hobbySlug ? [hobbySlug] : (await getUserHobbies(userId)).map((h) => h.slug);
  for (const slug of hobbies) {
    const path = await getHobbyPath(userId, slug);
    if (path?.nextExerciseId && path.currentLesson) {
      const exercise = path.currentLesson.exercises.find((e) => e.id === path.nextExerciseId)!;
      return { hobby: path.hobby, lesson: path.currentLesson, exercise };
    }
  }
  return null;
}

export type LessonExampleView = { id: string; title: string; body: string; code: string | null; language: string | null; authorLabel: string };

/**
 * Exemplos da equipa ligados a uma lição ou aos seus exercícios (soluções comentadas).
 * Na app só conteúdo publicado, e o exercício ligado (se houver) também tem de estar publicado.
 * Quem chama decide se a pessoa já os pode ver (só depois de concluir a lição).
 */
export async function getLessonExamples(lessonId: string, options: { preview?: boolean } = {}): Promise<LessonExampleView[]> {
  const visible = options.preview ? { status: { not: "archived" } } : { status: PUBLISHED };
  const select = { id: true, title: true, body: true, code: true, language: true, authorLabel: true } as const;
  const [lessonExamples, exerciseExamples] = await Promise.all([
    db.example.findMany({
      where: { ...visible, lessonId, OR: [{ exerciseId: null }, { exercise: visible }] },
      orderBy: [{ position: "asc" }, { createdAt: "asc" }],
      select,
    }),
    db.example.findMany({
      where: { ...visible, lessonId: null, exercise: { ...visible, lessonId } },
      orderBy: { createdAt: "asc" },
      select,
    }),
  ]);
  return [...lessonExamples, ...exerciseExamples];
}

export type PlayerLesson = {
  id: string;
  title: string;
  summary: string;
  intro: string;
  estimatedMinutes: number;
  status: string;
  hobby: HobbySummary;
  exercises: (PlayerExercise & { status: string; solved: boolean; attempts: number })[];
  /**
   * Exemplos publicados ligados à lição ou aos seus exercícios (sempre identificados como exemplo).
   * Na app, vazio até a pessoa concluir a lição (são soluções comentadas).
   */
  examples: LessonExampleView[];
};

/**
 * Lição pronta para o leitor de exercícios. Na app só devolve conteúdo publicado e desbloqueado;
 * com `preview` (backoffice, já verificado como admin) devolve qualquer estado.
 */
export async function getLessonForPlayer(lessonId: string, viewerId: string, options: { preview?: boolean } = {}): Promise<PlayerLesson | null> {
  const preview = options.preview === true;
  const lesson = await db.lesson.findUnique({
    where: { id: lessonId },
    include: {
      hobby: true,
      exercises: {
        where: preview ? { status: { not: "archived" } } : { status: PUBLISHED },
        orderBy: [{ position: "asc" }, { createdAt: "asc" }],
        include: { progress: { where: { userId: viewerId } } },
      },
    },
  });
  if (!lesson) return null;
  // Os exemplos são soluções comentadas: na app só vão para o browser depois de a lição estar
  // concluída (completedAt, ou todos os exercícios visíveis resolvidos por quem vê).
  let examplesUnlocked = preview;
  if (!preview) {
    if (lesson.status !== PUBLISHED || lesson.hobby.status !== PUBLISHED) return null;
    const path = await getHobbyPath(viewerId, lesson.hobby.slug, { persistCompletion: true });
    const pathLesson = path?.lessons.find((l) => l.id === lesson.id);
    if (!pathLesson || pathLesson.state === "locked") return null;
    examplesUnlocked = Boolean(pathLesson.completedAt) || pathLesson.state === "done";
  }
  const examples = examplesUnlocked ? await getLessonExamples(lesson.id, { preview }) : [];
  return {
    id: lesson.id,
    title: lesson.title,
    summary: lesson.summary,
    intro: lesson.intro,
    estimatedMinutes: lesson.estimatedMinutes,
    status: lesson.status,
    hobby: {
      id: lesson.hobby.id,
      slug: lesson.hobby.slug,
      name: lesson.hobby.name,
      emoji: lesson.hobby.emoji,
      tint: lesson.hobby.tint as Tint,
      tagline: lesson.hobby.tagline,
      description: lesson.hobby.description,
    },
    exercises: lesson.exercises
      .filter((e) => isExerciseType(e.type))
      .map((e) => ({
        ...toPlayerExercise(e, viewerId),
        status: e.status,
        solved: Boolean(e.progress[0]?.solvedAt),
        attempts: e.progress[0]?.attempts ?? 0,
      })),
    examples,
  };
}
