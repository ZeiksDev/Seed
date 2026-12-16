import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import type { ContentStatus } from "@/lib/types";
import { asStatus } from "./status";

// Leituras do backoffice. Mostram conteúdo em todos os estados; nada daqui é usado pela app.

export type StatusCounts = Record<ContentStatus, number>;

function toCounts(rows: { status: string; _count: { _all: number } }[]): StatusCounts {
  const out: StatusCounts = { draft: 0, published: 0, archived: 0 };
  for (const r of rows) out[asStatus(r.status)] += r._count._all;
  return out;
}

export async function contentCounts() {
  const [hobbies, lessons, exercises, examples] = await Promise.all([
    db.hobby.groupBy({ by: ["status"], _count: { _all: true } }),
    db.lesson.groupBy({ by: ["status"], _count: { _all: true } }),
    db.exercise.groupBy({ by: ["status"], _count: { _all: true } }),
    db.example.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  return { hobbies: toCounts(hobbies), lessons: toCounts(lessons), exercises: toCounts(exercises), examples: toCounts(examples) };
}

export type ExerciseStats = { attempts: number; people: number; solvers: number };
const EMPTY_STATS: ExerciseStats = { attempts: 0, people: 0, solvers: 0 };

/** Estatísticas reais por exercício (tentativas, pessoas que tentaram e que resolveram). */
export async function exerciseStats(exerciseIds: string[]): Promise<Map<string, ExerciseStats>> {
  const map = new Map<string, ExerciseStats>();
  if (exerciseIds.length === 0) return map;
  const where = { exerciseId: { in: exerciseIds } };
  const [attempts, people, solvers] = await Promise.all([
    db.exerciseAttempt.groupBy({ by: ["exerciseId"], where, _count: { _all: true } }),
    db.exerciseProgress.groupBy({ by: ["exerciseId"], where, _count: { _all: true } }),
    db.exerciseProgress.groupBy({ by: ["exerciseId"], where: { ...where, solvedAt: { not: null } }, _count: { _all: true } }),
  ]);
  const get = (id: string) => map.get(id) ?? { ...EMPTY_STATS };
  for (const r of attempts) map.set(r.exerciseId, { ...get(r.exerciseId), attempts: r._count._all });
  for (const r of people) map.set(r.exerciseId, { ...get(r.exerciseId), people: r._count._all });
  for (const r of solvers) map.set(r.exerciseId, { ...get(r.exerciseId), solvers: r._count._all });
  return map;
}

export function statsFor(map: Map<string, ExerciseStats>, id: string): ExerciseStats {
  return map.get(id) ?? EMPTY_STATS;
}

/** Pessoas que escolheram cada passatempo (pelo slug). */
async function chosenBySlug() {
  const rows = await db.userInterest.groupBy({ by: ["interestSlug"], _count: { _all: true } });
  return new Map(rows.map((r) => [r.interestSlug, r._count._all]));
}

export async function listHobbiesAdmin() {
  const [hobbies, chosen] = await Promise.all([
    db.hobby.findMany({
      orderBy: [{ position: "asc" }, { name: "asc" }],
      include: { lessons: { select: { status: true, _count: { select: { exercises: true } } } } },
    }),
    chosenBySlug(),
  ]);
  return hobbies.map((h) => ({
    id: h.id,
    slug: h.slug,
    name: h.name,
    emoji: h.emoji,
    tint: h.tint,
    tagline: h.tagline,
    status: asStatus(h.status),
    lessons: h.lessons.length,
    publishedLessons: h.lessons.filter((l) => l.status === "published").length,
    exercises: h.lessons.reduce((n, l) => n + l._count.exercises, 0),
    chosen: chosen.get(h.slug) ?? 0,
  }));
}

export async function getHobbyAdmin(id: string) {
  const hobby = await db.hobby.findUnique({
    where: { id },
    include: {
      lessons: {
        orderBy: [{ position: "asc" }, { createdAt: "asc" }],
        include: { exercises: { select: { status: true } }, _count: { select: { examples: true } } },
      },
      _count: { select: { examples: true } },
    },
  });
  if (!hobby) return null;
  const chosen = await db.userInterest.count({ where: { interestSlug: hobby.slug } });
  const completions = await db.lessonProgress.groupBy({
    by: ["lessonId"],
    where: { lessonId: { in: hobby.lessons.map((l) => l.id) }, completedAt: { not: null } },
    _count: { _all: true },
  });
  const completedBy = new Map(completions.map((c) => [c.lessonId, c._count._all]));
  return {
    ...hobby,
    status: asStatus(hobby.status),
    chosen,
    lessons: hobby.lessons.map((l) => ({
      id: l.id,
      title: l.title,
      summary: l.summary,
      estimatedMinutes: l.estimatedMinutes,
      status: asStatus(l.status),
      exercises: l.exercises.length,
      publishedExercises: l.exercises.filter((e) => e.status === "published").length,
      examples: l._count.examples,
      completedBy: completedBy.get(l.id) ?? 0,
    })),
  };
}

export async function getLessonAdmin(id: string) {
  const lesson = await db.lesson.findUnique({
    where: { id },
    include: {
      hobby: { select: { id: true, name: true, emoji: true, status: true, slug: true } },
      exercises: {
        orderBy: [{ position: "asc" }, { createdAt: "asc" }],
        select: { id: true, title: true, type: true, status: true, position: true },
      },
    },
  });
  if (!lesson) return null;
  const [stats, completedBy] = await Promise.all([
    exerciseStats(lesson.exercises.map((e) => e.id)),
    db.lessonProgress.count({ where: { lessonId: id, completedAt: { not: null } } }),
  ]);
  return {
    ...lesson,
    status: asStatus(lesson.status),
    hobby: { ...lesson.hobby, status: asStatus(lesson.hobby.status) },
    completedBy,
    exercises: lesson.exercises.map((e) => ({ ...e, status: asStatus(e.status), stats: statsFor(stats, e.id) })),
  };
}

export async function getExerciseAdmin(id: string) {
  const exercise = await db.exercise.findUnique({
    where: { id },
    include: {
      lesson: {
        select: { id: true, title: true, status: true, hobby: { select: { id: true, name: true, emoji: true, status: true } } },
      },
      _count: { select: { examples: true } },
    },
  });
  if (!exercise) return null;
  const stats = statsFor(await exerciseStats([id]), id);
  return { ...exercise, status: asStatus(exercise.status), stats };
}

/** Árvore leve de conteúdo (para ligar exemplos a passatempo/lição/exercício). */
export async function contentTree() {
  const hobbies = await db.hobby.findMany({
    orderBy: [{ position: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      emoji: true,
      status: true,
      lessons: {
        orderBy: [{ position: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          title: true,
          status: true,
          exercises: { orderBy: [{ position: "asc" }, { createdAt: "asc" }], select: { id: true, title: true, status: true } },
        },
      },
    },
  });
  return hobbies;
}
export type ContentTree = Awaited<ReturnType<typeof contentTree>>;

export async function listExamplesAdmin(status?: ContentStatus) {
  const rows = await db.example.findMany({
    where: status ? { status } : {},
    orderBy: [{ updatedAt: "desc" }],
    include: {
      hobby: { select: { name: true, emoji: true } },
      lesson: { select: { id: true, title: true } },
      exercise: { select: { id: true, title: true } },
    },
  });
  return rows.map((r) => ({ ...r, status: asStatus(r.status) }));
}

export async function getExampleAdmin(id: string) {
  const row = await db.example.findUnique({ where: { id } });
  return row ? { ...row, status: asStatus(row.status) } : null;
}

export const PEOPLE_PAGE_SIZE = 30;

export async function listPeople({ q, page }: { q: string; page: number }) {
  const where: Prisma.UserWhereInput = q
    ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }] }
    : {};
  const [total, rows, admins] = await Promise.all([
    db.user.count({ where }),
    db.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PEOPLE_PAGE_SIZE,
      take: PEOPLE_PAGE_SIZE,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        onboardedAt: true,
        createdAt: true,
        _count: { select: { exerciseProgress: { where: { solvedAt: { not: null } } } } },
      },
    }),
    db.user.count({ where: { role: "admin" } }),
  ]);
  return {
    total,
    admins,
    pages: Math.max(1, Math.ceil(total / PEOPLE_PAGE_SIZE)),
    people: rows.map(({ _count, ...p }) => ({ ...p, solved: _count.exerciseProgress })),
  };
}

