import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "../db";
import { getHobbyMeta, PUBLISHED, type HobbySummary } from "../learning/catalog";
import { POST_TYPES, isOneOf, type PostType } from "../types";
import { addMonths, calendarParts, monthStart, monthsBetween } from "../format";

// ---------------------------------------------------------------------------
// Crescer — evolução real ao longo do tempo (nunca dias seguidos).
// Tudo aqui é calculado a partir do que a própria pessoa fez: tentativas, exercícios resolvidos,
// lições concluídas, conquistas, projetos e publicações. Os exemplos do backoffice nunca entram.
// ---------------------------------------------------------------------------

/** Passatempo como aparece no histórico (pode já não estar publicado). */
export type HobbyRef = { slug: string; name: string; emoji: string; tint: string; href: string | null };

export type GrowthCounts = {
  hobbies: number;
  hobbiesPractised: number;
  exercisesSolved: number;
  attempts: number;
  lessonsCompleted: number;
  milestones: number;
  projects: number;
  finishedProjects: number;
  posts: number;
  peopleHelped: number;
};

export type Creation = {
  id: string;
  source: "project-entry" | "project-cover" | "post";
  date: Date;
  label: string;
  interestSlug: string | null;
  /** Upload de imagem (só existe quando a criação tem imagem). */
  upload: { id: string; mimeType: string; originalName: string } | null;
  href: string;
};

export type TimelineEvent = {
  id: string;
  date: Date;
  emoji: string;
  text: string;
  href?: string;
};

export type ComparisonRow = { key: string; label: string; then: number; now: number };

export type PeriodComparison = {
  /** "Há 6 meses" quando a conta tem pelo menos 6 meses; caso contrário compara com o início. */
  since: Date;
  sinceLabel: string;
  rows: ComparisonRow[];
  /** Lições concluídas desde então. */
  learned: { id: string; title: string; hobby: HobbyRef }[];
};

export type YearlyRetrospective = {
  from: Date;
  to: Date;
  exercisesSolved: number;
  lessonsCompleted: number;
  projectsStarted: number;
  projectsFinished: number;
  posts: number;
  peopleHelped: number;
  milestones: { id: string; emoji: string; title: string; achievedAt: Date }[];
  favouriteHobby: (HobbyRef & { exercises: number }) | null;
  busiestMonth: { year: number; month: number; total: number } | null;
};

export type GrowthSummary = {
  createdAt: Date;
  monthsCreating: number;
  counts: GrowthCounts;
  primaryInterestSlug: string | null;
  firstCreation: Creation | null;
  latestCreation: Creation | null;
  timeline: TimelineEvent[];
  comparison: PeriodComparison;
  yearly: YearlyRetrospective | null;
};

const IMAGE_UPLOAD = { mimeType: { startsWith: "image/" } } satisfies Prisma.UploadWhereInput;
const UPLOAD_SELECT = { id: true, mimeType: true, originalName: true } as const;
const HOBBY_SELECT = { slug: true, name: true, emoji: true, tint: true, status: true } as const;

/** Quantos eventos de cada fonte entram na linha do tempo (a página mostra os mais recentes). */
const TIMELINE_SOURCE_LIMIT = 100;

function snippet(text: string, max = 60) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

function hobbyRef(h: { slug: string; name: string; emoji: string; tint: string; status: string }): HobbyRef {
  return { slug: h.slug, name: h.name, emoji: h.emoji, tint: h.tint, href: h.status === PUBLISHED ? `/aprender/${h.slug}` : null };
}

/** Resolve vários slugs de passatempo (projetos e publicações guardam só o slug). */
export async function resolveHobbies(slugs: (string | null | undefined)[]): Promise<Map<string, HobbySummary>> {
  const unique = [...new Set(slugs.filter((s): s is string => Boolean(s)))];
  const metas = await Promise.all(unique.map((s) => getHobbyMeta(s)));
  return new Map(unique.map((s, i) => [s, metas[i]!]));
}

/** Número de pessoas diferentes ajudadas (comentários em publicações de outras pessoas). */
async function countPeopleHelped(userId: string, range?: Prisma.DateTimeFilter) {
  const rows = await db.comment.findMany({
    where: { authorId: userId, post: { authorId: { not: userId } }, ...(range ? { createdAt: range } : {}) },
    select: { post: { select: { authorId: true } } },
  });
  return new Set(rows.map((r) => r.post.authorId)).size;
}

/** Passatempos diferentes em que a pessoa já respondeu a exercícios (opcionalmente até uma data). */
async function countHobbiesPractised(userId: string, until?: Date) {
  const rows = until
    ? await db.$queryRaw<{ n: number }[]>`
        SELECT COUNT(DISTINCT l."hobbyId")::int AS n
        FROM "ExerciseAttempt" a
        JOIN "Exercise" e ON e."id" = a."exerciseId"
        JOIN "Lesson" l ON l."id" = e."lessonId"
        WHERE a."userId" = ${userId} AND a."createdAt" <= ${until}`
    : await db.$queryRaw<{ n: number }[]>`
        SELECT COUNT(DISTINCT l."hobbyId")::int AS n
        FROM "ExerciseAttempt" a
        JOIN "Exercise" e ON e."id" = a."exerciseId"
        JOIN "Lesson" l ON l."id" = e."lessonId"
        WHERE a."userId" = ${userId}`;
  return Number(rows[0]?.n ?? 0);
}

// ---------- Criações (primeira vs mais recente) ----------
// Os exercícios resolvem-se dentro da app; as criações com imagem vêm do diário de projetos
// (opcional, criado pela própria pessoa) e das publicações na comunidade.

async function findCreation(userId: string, order: "asc" | "desc", imagesOnly: boolean): Promise<Creation | null> {
  const uploadFilter = imagesOnly ? IMAGE_UPLOAD : {};
  const [entry, cover, attachment] = await Promise.all([
    db.projectEntry.findFirst({
      where: { project: { userId }, ...(imagesOnly ? { upload: { ...uploadFilter, userId } } : {}) },
      orderBy: { createdAt: order },
      select: {
        id: true,
        createdAt: true,
        upload: { select: { ...UPLOAD_SELECT, userId: true } },
        project: { select: { id: true, title: true, interestSlug: true } },
      },
    }),
    db.project.findFirst({
      where: { userId, ...(imagesOnly ? { cover: { ...uploadFilter, userId } } : {}) },
      orderBy: { createdAt: order },
      select: { id: true, title: true, interestSlug: true, createdAt: true, cover: { select: { ...UPLOAD_SELECT, userId: true } } },
    }),
    imagesOnly
      ? db.postAttachment.findFirst({
          where: { post: { authorId: userId }, upload: { ...uploadFilter, userId } },
          orderBy: { post: { createdAt: order } },
          select: {
            id: true,
            upload: { select: UPLOAD_SELECT },
            post: { select: { id: true, body: true, createdAt: true, interestSlug: true } },
          },
        })
      : null,
  ]);

  const ownedImage = <T extends { mimeType: string; userId: string; id: string; originalName: string }>(u: T | null) =>
    u && u.mimeType.startsWith("image/") && u.userId === userId ? { id: u.id, mimeType: u.mimeType, originalName: u.originalName } : null;

  const candidates: Creation[] = [];
  if (entry) {
    candidates.push({
      id: `entry:${entry.id}`,
      source: "project-entry",
      date: entry.createdAt,
      label: entry.project.title,
      interestSlug: entry.project.interestSlug,
      upload: ownedImage(entry.upload),
      href: `/projetos/${entry.project.id}`,
    });
  }
  if (cover) {
    candidates.push({
      id: `cover:${cover.id}`,
      source: "project-cover",
      date: cover.createdAt,
      label: cover.title,
      interestSlug: cover.interestSlug,
      upload: ownedImage(cover.cover),
      href: `/projetos/${cover.id}`,
    });
  }
  if (attachment) {
    candidates.push({
      id: `post:${attachment.id}`,
      source: "post",
      date: attachment.post.createdAt,
      label: snippet(attachment.post.body) || "Uma publicação na comunidade",
      interestSlug: attachment.post.interestSlug,
      upload: attachment.upload,
      href: `/comunidade/${attachment.post.id}`,
    });
  }
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => (order === "asc" ? a.date.getTime() - b.date.getTime() : b.date.getTime() - a.date.getTime()));
  return candidates[0]!;
}

/** Primeira e mais recente criação. Prefere criações com imagem; senão usa qualquer criação. */
export async function getFirstAndLatestCreations(userId: string) {
  let [first, latest] = await Promise.all([findCreation(userId, "asc", true), findCreation(userId, "desc", true)]);
  if (!first || !latest) {
    [first, latest] = await Promise.all([findCreation(userId, "asc", false), findCreation(userId, "desc", false)]);
  }
  return { first, latest };
}

// ---------- Linha do tempo ----------

// Conquistas que já aparecem na linha do tempo através de eventos mais concretos.
const TIMELINE_SKIP_MILESTONES = new Set(["planted", "first-lesson", "first-project", "first-project-finished"]);

const POST_EVENT: Record<PostType, { emoji: string; verb: string }> = {
  question: { emoji: "❓", verb: "Fizeste uma pergunta" },
  discovery: { emoji: "🔎", verb: "Partilhaste uma descoberta" },
  discussion: { emoji: "💬", verb: "Abriste uma conversa" },
  showcase: { emoji: "🏆", verb: "Mostraste o teu trabalho" },
  opportunity: { emoji: "📣", verb: "Partilhaste uma oportunidade" },
  workshop: { emoji: "🧑‍🏫", verb: "Partilhaste um workshop" },
};

type FirstAttemptRow = { slug: string; name: string; emoji: string; tint: string; status: string; title: string; createdAt: Date };

/** Primeira tentativa em cada passatempo (a mais antiga de todas é o primeiro exercício). */
async function firstAttemptsByHobby(userId: string) {
  return db.$queryRaw<FirstAttemptRow[]>`
    SELECT DISTINCT ON (h."id")
      h."slug" AS slug, h."name" AS name, h."emoji" AS emoji, h."tint" AS tint, h."status" AS status,
      e."title" AS title, a."createdAt" AS "createdAt"
    FROM "ExerciseAttempt" a
    JOIN "Exercise" e ON e."id" = a."exerciseId"
    JOIN "Lesson" l ON l."id" = e."lessonId"
    JOIN "Hobby" h ON h."id" = l."hobbyId"
    WHERE a."userId" = ${userId}
    ORDER BY h."id", a."createdAt" ASC`;
}

export async function getTimeline(userId: string, createdAt: Date): Promise<TimelineEvent[]> {
  const [milestones, projects, lessons, firstAttempts, posts] = await Promise.all([
    db.milestone.findMany({ where: { userId }, orderBy: { achievedAt: "asc" } }),
    db.project.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" },
      take: TIMELINE_SOURCE_LIMIT,
      select: { id: true, title: true, createdAt: true, finishedAt: true, status: true },
    }),
    db.lessonProgress.findMany({
      where: { userId, completedAt: { not: null } },
      orderBy: { completedAt: "desc" },
      take: TIMELINE_SOURCE_LIMIT,
      select: { lessonId: true, completedAt: true, lesson: { select: { title: true, hobby: { select: HOBBY_SELECT } } } },
    }),
    firstAttemptsByHobby(userId),
    db.post.findMany({
      where: { authorId: userId },
      orderBy: { createdAt: "desc" },
      take: TIMELINE_SOURCE_LIMIT,
      select: { id: true, type: true, body: true, createdAt: true },
    }),
  ]);

  const planted = milestones.find((m) => m.key === "planted");
  const events: TimelineEvent[] = [{ id: "planted", date: planted?.achievedAt ?? createdAt, emoji: "🌱", text: "Plantaste a semente" }];

  for (const m of milestones) {
    if (TIMELINE_SKIP_MILESTONES.has(m.key)) continue;
    events.push({ id: `m:${m.id}`, date: m.achievedAt, emoji: m.emoji, text: m.title });
  }

  [...firstAttempts]
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
    .forEach((row, i) => {
      const hobby = hobbyRef(row);
      events.push({
        id: `a:${row.slug}`,
        date: row.createdAt,
        emoji: row.emoji,
        text: i === 0 ? `Respondeste ao teu primeiro exercício: “${row.title}” (${row.name})` : `Começaste a praticar ${row.name}`,
        href: hobby.href ?? undefined,
      });
    });

  for (const l of lessons) {
    const hobby = hobbyRef(l.lesson.hobby);
    events.push({
      id: `l:${l.lessonId}`,
      date: l.completedAt!,
      emoji: "🪜",
      text: `Concluíste a lição “${l.lesson.title}” em ${hobby.name}`,
      href: hobby.href ?? undefined,
    });
  }

  projects.forEach((p, i) => {
    events.push({
      id: `p:${p.id}`,
      date: p.createdAt,
      emoji: "📁",
      text: i === 0 ? `Começaste o teu primeiro projeto: “${p.title}”` : `Começaste “${p.title}”`,
      href: `/projetos/${p.id}`,
    });
  });
  projects
    .filter((p) => p.status === "finished" && p.finishedAt)
    .sort((a, b) => a.finishedAt!.getTime() - b.finishedAt!.getTime())
    .forEach((p, i) => {
      events.push({
        id: `f:${p.id}`,
        date: p.finishedAt!,
        emoji: "🎉",
        text: i === 0 ? `Terminaste o teu primeiro projeto: “${p.title}”` : `Terminaste “${p.title}”`,
        href: `/projetos/${p.id}`,
      });
    });

  for (const post of posts) {
    const meta = isOneOf(POST_TYPES, post.type) ? POST_EVENT[post.type] : POST_EVENT.discussion;
    const body = snippet(post.body, 50);
    events.push({
      id: `post:${post.id}`,
      date: post.createdAt,
      emoji: meta.emoji,
      text: body ? `${meta.verb}: “${body}”` : meta.verb,
      href: `/comunidade/${post.id}`,
    });
  }

  return events.sort((a, b) => b.date.getTime() - a.date.getTime() || a.id.localeCompare(b.id));
}

// ---------- Comparações ----------

async function cumulativeAt(userId: string, at: Date | null) {
  const before = at ? { lte: at } : undefined;
  const [solved, lessons, hobbies, projects, finished, posts, helped] = await Promise.all([
    db.exerciseProgress.count({ where: { userId, solvedAt: before ?? { not: null } } }),
    db.lessonProgress.count({ where: { userId, completedAt: before ?? { not: null } } }),
    countHobbiesPractised(userId, at ?? undefined),
    db.project.count({ where: { userId, ...(before ? { createdAt: before } : {}) } }),
    db.project.count({ where: { userId, status: "finished", finishedAt: before ?? { not: null } } }),
    db.post.count({ where: { authorId: userId, ...(before ? { createdAt: before } : {}) } }),
    countPeopleHelped(userId, before),
  ]);
  return { solved, lessons, hobbies, projects, finished, posts, helped };
}

async function getComparison(userId: string, createdAt: Date, now: Date): Promise<PeriodComparison> {
  const sixMonthsAgo = addMonths(now, -6);
  const hasSixMonths = createdAt <= sixMonthsAgo;
  const since = hasSixMonths ? sixMonthsAgo : createdAt;
  const [then, current, learned] = await Promise.all([
    cumulativeAt(userId, hasSixMonths ? since : new Date(createdAt.getTime() - 1)),
    cumulativeAt(userId, null),
    db.lessonProgress.findMany({
      where: { userId, completedAt: { gt: since } },
      orderBy: { completedAt: "desc" },
      take: 5,
      select: { lessonId: true, lesson: { select: { title: true, hobby: { select: HOBBY_SELECT } } } },
    }),
  ]);
  const rows: ComparisonRow[] = [
    { key: "solved", label: "Exercícios resolvidos", then: then.solved, now: current.solved },
    { key: "lessons", label: "Lições concluídas", then: then.lessons, now: current.lessons },
    { key: "hobbies", label: "Passatempos praticados", then: then.hobbies, now: current.hobbies },
    { key: "projects", label: "Projetos começados", then: then.projects, now: current.projects },
    { key: "finished", label: "Projetos terminados", then: then.finished, now: current.finished },
    { key: "posts", label: "Partilhas na comunidade", then: then.posts, now: current.posts },
    { key: "helped", label: "Pessoas que ajudaste", then: then.helped, now: current.helped },
  ];
  return {
    since,
    sinceLabel: hasSixMonths ? "Há 6 meses" : "No início",
    rows,
    learned: learned.map((l) => ({ id: l.lessonId, title: l.lesson.title, hobby: hobbyRef(l.lesson.hobby) })),
  };
}

async function getYearly(userId: string, createdAt: Date, now: Date): Promise<YearlyRetrospective | null> {
  if (monthsBetween(createdAt, now) < 12) return null;
  const from = addMonths(now, -12);
  const range = { gte: from, lte: now };
  const [solved, lessons, projectsStarted, projectsFinished, posts, entries, peopleHelped, milestones] = await Promise.all([
    db.exerciseProgress.findMany({
      where: { userId, solvedAt: range },
      select: { solvedAt: true, exercise: { select: { lesson: { select: { hobby: { select: HOBBY_SELECT } } } } } },
    }),
    db.lessonProgress.findMany({ where: { userId, completedAt: range }, select: { completedAt: true } }),
    db.project.count({ where: { userId, createdAt: range } }),
    db.project.count({ where: { userId, status: "finished", finishedAt: range } }),
    db.post.findMany({ where: { authorId: userId, createdAt: range }, select: { createdAt: true } }),
    db.projectEntry.findMany({ where: { project: { userId }, createdAt: range }, select: { createdAt: true } }),
    countPeopleHelped(userId, range),
    db.milestone.findMany({
      where: { userId, achievedAt: range },
      orderBy: { achievedAt: "asc" },
      select: { id: true, emoji: true, title: true, achievedAt: true },
    }),
  ]);

  const byHobby = new Map<string, { hobby: HobbyRef; count: number }>();
  for (const s of solved) {
    const h = s.exercise.lesson.hobby;
    const row = byHobby.get(h.slug) ?? { hobby: hobbyRef(h), count: 0 };
    row.count += 1;
    byHobby.set(h.slug, row);
  }
  const top = [...byHobby.values()].sort((a, b) => b.count - a.count)[0];

  const byMonth = new Map<string, number>();
  const bump = (d: Date | null) => {
    if (!d) return;
    const { year, month } = calendarParts(d);
    const key = `${year}-${month}`;
    byMonth.set(key, (byMonth.get(key) ?? 0) + 1);
  };
  solved.forEach((s) => bump(s.solvedAt));
  lessons.forEach((l) => bump(l.completedAt));
  posts.forEach((p) => bump(p.createdAt));
  entries.forEach((e) => bump(e.createdAt));
  const busiest = [...byMonth.entries()].sort((a, b) => b[1] - a[1])[0];

  return {
    from,
    to: now,
    exercisesSolved: solved.length,
    lessonsCompleted: lessons.length,
    projectsStarted,
    projectsFinished,
    posts: posts.length,
    peopleHelped,
    milestones,
    favouriteHobby: top ? { ...top.hobby, exercises: top.count } : null,
    busiestMonth: busiest
      ? { year: Number(busiest[0].split("-")[0]), month: Number(busiest[0].split("-")[1]), total: busiest[1] }
      : null,
  };
}

// ---------- Resumo ----------

export async function getGrowthCounts(userId: string): Promise<GrowthCounts> {
  const [hobbies, hobbiesPractised, exercisesSolved, attempts, lessonsCompleted, milestones, projects, finishedProjects, posts, peopleHelped] =
    await Promise.all([
      db.userInterest.count({ where: { userId } }),
      countHobbiesPractised(userId),
      db.exerciseProgress.count({ where: { userId, solvedAt: { not: null } } }),
      db.exerciseAttempt.count({ where: { userId } }),
      db.lessonProgress.count({ where: { userId, completedAt: { not: null } } }),
      db.milestone.count({ where: { userId } }),
      db.project.count({ where: { userId } }),
      db.project.count({ where: { userId, status: "finished" } }),
      db.post.count({ where: { authorId: userId } }),
      countPeopleHelped(userId),
    ]);
  return { hobbies, hobbiesPractised, exercisesSolved, attempts, lessonsCompleted, milestones, projects, finishedProjects, posts, peopleHelped };
}

export async function getGrowthSummary(userId: string): Promise<GrowthSummary> {
  const user = await db.user.findUniqueOrThrow({ where: { id: userId }, select: { createdAt: true } });
  const now = new Date();
  const [counts, creations, timeline, comparison, yearly, primary] = await Promise.all([
    getGrowthCounts(userId),
    getFirstAndLatestCreations(userId),
    getTimeline(userId, user.createdAt),
    getComparison(userId, user.createdAt, now),
    getYearly(userId, user.createdAt, now),
    db.userInterest.findFirst({ where: { userId }, orderBy: { createdAt: "asc" }, select: { interestSlug: true } }),
  ]);
  return {
    createdAt: user.createdAt,
    monthsCreating: monthsBetween(user.createdAt, now),
    counts,
    primaryInterestSlug: primary?.interestSlug ?? null,
    firstCreation: creations.first,
    latestCreation: creations.latest,
    timeline,
    comparison,
    yearly,
  };
}

// ---------- Relatório mensal ----------

export type MonthlyReport = {
  year: number;
  month: number; // 1-12
  start: Date;
  end: Date;
  exercisesSolved: { id: string; title: string; lessonTitle: string; hobby: HobbyRef; solvedAt: Date }[];
  attempts: number;
  hobbiesPractised: (HobbyRef & { attempts: number })[];
  lessonsCompleted: { id: string; title: string; hobby: HobbyRef; completedAt: Date }[];
  projectsTouched: { id: string; title: string; status: string; entries: number }[];
  projectsFinished: { id: string; title: string }[];
  postsByType: { type: PostType; count: number }[];
  postsTotal: number;
  commentsGiven: number;
  peopleHelped: number;
  milestones: { id: string; emoji: string; title: string; achievedAt: Date }[];
  images: { id: string; mimeType: string; originalName: string }[];
  /** Soma simples de tudo o que aconteceu; 0 = um mês calmo. */
  total: number;
};

/** Valida "YYYY-MM" e devolve { year, month } ou null. */
export function parseMonthParam(value: string): { year: number; month: number } | null {
  const m = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(value);
  if (!m) return null;
  return { year: Number(m[1]), month: Number(m[2]) };
}

/** "YYYY-MM" do mês (no calendário de Lisboa) que contém `date`. */
export function monthParam(date: Date) {
  const { year, month } = calendarParts(date);
  return `${year}-${String(month).padStart(2, "0")}`;
}

type AttemptsByHobbyRow = { slug: string; name: string; emoji: string; tint: string; status: string; attempts: number };

export async function getMonthlyReport(userId: string, year: number, month: number): Promise<MonthlyReport> {
  // Limites do mês no calendário de Lisboa (o servidor corre em UTC).
  const start = monthStart(year, month);
  const end = monthStart(year, month + 1);
  const range = { gte: start, lt: end };

  const [solved, attemptsByHobby, lessons, entries, createdProjects, finished, posts, comments, peopleHelped, milestones] =
    await Promise.all([
      db.exerciseProgress.findMany({
        where: { userId, solvedAt: range },
        orderBy: { solvedAt: "asc" },
        select: {
          exerciseId: true,
          solvedAt: true,
          exercise: { select: { title: true, lesson: { select: { title: true, hobby: { select: HOBBY_SELECT } } } } },
        },
      }),
      db.$queryRaw<AttemptsByHobbyRow[]>`
        SELECT h."slug" AS slug, h."name" AS name, h."emoji" AS emoji, h."tint" AS tint, h."status" AS status,
          COUNT(*)::int AS attempts
        FROM "ExerciseAttempt" a
        JOIN "Exercise" e ON e."id" = a."exerciseId"
        JOIN "Lesson" l ON l."id" = e."lessonId"
        JOIN "Hobby" h ON h."id" = l."hobbyId"
        WHERE a."userId" = ${userId} AND a."createdAt" >= ${start} AND a."createdAt" < ${end}
        GROUP BY h."slug", h."name", h."emoji", h."tint", h."status"
        ORDER BY attempts DESC, h."name" ASC`,
      db.lessonProgress.findMany({
        where: { userId, completedAt: range },
        orderBy: { completedAt: "asc" },
        select: { lessonId: true, completedAt: true, lesson: { select: { title: true, hobby: { select: HOBBY_SELECT } } } },
      }),
      db.projectEntry.findMany({
        where: { project: { userId }, createdAt: range },
        orderBy: { createdAt: "asc" },
        select: {
          projectId: true,
          upload: { select: { ...UPLOAD_SELECT, userId: true } },
          project: { select: { id: true, title: true, status: true } },
        },
      }),
      db.project.findMany({ where: { userId, createdAt: range }, select: { id: true, title: true, status: true } }),
      db.project.findMany({
        where: { userId, status: "finished", finishedAt: range },
        orderBy: { finishedAt: "asc" },
        select: { id: true, title: true },
      }),
      db.post.findMany({
        where: { authorId: userId, createdAt: range },
        select: { type: true, attachments: { select: { upload: { select: { ...UPLOAD_SELECT, userId: true } } } } },
      }),
      db.comment.count({ where: { authorId: userId, createdAt: range } }),
      countPeopleHelped(userId, range),
      db.milestone.findMany({
        where: { userId, achievedAt: range },
        orderBy: { achievedAt: "asc" },
        select: { id: true, emoji: true, title: true, achievedAt: true },
      }),
    ]);

  const touched = new Map<string, { id: string; title: string; status: string; entries: number }>();
  for (const p of createdProjects) touched.set(p.id, { id: p.id, title: p.title, status: p.status, entries: 0 });
  for (const e of entries) {
    const row = touched.get(e.projectId) ?? { id: e.project.id, title: e.project.title, status: e.project.status, entries: 0 };
    row.entries += 1;
    touched.set(e.projectId, row);
  }

  const typeCounts = new Map<PostType, number>();
  for (const p of posts) {
    if (!isOneOf(POST_TYPES, p.type)) continue;
    typeCounts.set(p.type, (typeCounts.get(p.type) ?? 0) + 1);
  }

  const images: MonthlyReport["images"] = [];
  const seen = new Set<string>();
  const pushImage = (u: { id: string; mimeType: string; originalName: string; userId: string } | null) => {
    if (!u || !u.mimeType.startsWith("image/") || seen.has(u.id) || u.userId !== userId) return;
    seen.add(u.id);
    images.push({ id: u.id, mimeType: u.mimeType, originalName: u.originalName });
  };
  entries.forEach((e) => pushImage(e.upload));
  posts.forEach((p) => p.attachments.forEach((a) => pushImage(a.upload)));

  const hobbiesPractised = attemptsByHobby.map((row) => ({ ...hobbyRef(row), attempts: Number(row.attempts) }));
  const attempts = hobbiesPractised.reduce((n, h) => n + h.attempts, 0);

  const report: MonthlyReport = {
    year,
    month,
    start,
    end,
    exercisesSolved: solved.map((s) => ({
      id: s.exerciseId,
      title: s.exercise.title,
      lessonTitle: s.exercise.lesson.title,
      hobby: hobbyRef(s.exercise.lesson.hobby),
      solvedAt: s.solvedAt!,
    })),
    attempts,
    hobbiesPractised,
    lessonsCompleted: lessons.map((l) => ({
      id: l.lessonId,
      title: l.lesson.title,
      hobby: hobbyRef(l.lesson.hobby),
      completedAt: l.completedAt!,
    })),
    projectsTouched: [...touched.values()],
    projectsFinished: finished,
    postsByType: POST_TYPES.filter((t) => typeCounts.has(t)).map((type) => ({ type, count: typeCounts.get(type)! })),
    postsTotal: posts.length,
    commentsGiven: comments,
    peopleHelped,
    milestones,
    images: images.slice(0, 6),
    total: 0,
  };
  report.total =
    report.attempts +
    report.lessonsCompleted.length +
    report.projectsTouched.length +
    report.projectsFinished.length +
    report.postsTotal +
    report.commentsGiven +
    report.milestones.length;
  return report;
}

/** Frase calorosa para o topo do relatório. Nunca culpabiliza. */
export function monthlySummaryLine(report: MonthlyReport) {
  if (report.total === 0) return "Meses calmos também fazem parte. Quando quiseres, estou aqui.";
  const parts: string[] = [];
  const n = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;
  if (report.exercisesSolved.length) parts.push(n(report.exercisesSolved.length, "exercício resolvido", "exercícios resolvidos"));
  if (report.lessonsCompleted.length) parts.push(n(report.lessonsCompleted.length, "lição concluída", "lições concluídas"));
  if (report.projectsFinished.length) parts.push(n(report.projectsFinished.length, "projeto terminado", "projetos terminados"));
  else if (report.projectsTouched.length) parts.push(n(report.projectsTouched.length, "projeto com novidades", "projetos com novidades"));
  if (report.postsTotal) parts.push(n(report.postsTotal, "partilha", "partilhas"));
  if (report.peopleHelped) parts.push(n(report.peopleHelped, "pessoa ajudada", "pessoas ajudadas"));
  const list = parts.slice(0, 3);
  const joined = list.length > 1 ? `${list.slice(0, -1).join(", ")} e ${list[list.length - 1]}` : (list[0] ?? "");
  if (report.milestones.length > 0 && joined) {
    return `Que mês! ${joined[0]!.toUpperCase()}${joined.slice(1)}, e ainda ${report.milestones.length === 1 ? "uma conquista nova" : `${report.milestones.length} conquistas novas`}. Olha só para o que construíste.`;
  }
  if (joined) return `Este mês contou: ${joined}. Cada passo destes faz diferença.`;
  if (report.attempts) {
    return `Este mês experimentaste ${n(report.attempts, "resposta", "respostas")}. Errar e tentar outra vez também é aprender.`;
  }
  if (report.commentsGiven) return "Este mês estiveste presente na comunidade. Isso também é crescer.";
  return "Houve movimento por aqui este mês. Cada passo pequeno conta.";
}

