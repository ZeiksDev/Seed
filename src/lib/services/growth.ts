import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "../db";
import { getInterest, getQuickActivity } from "../content";
import { POST_TYPES, isOneOf, type PostType } from "../types";
import { addMonths, calendarParts, monthStart, monthsBetween } from "../format";

// ---------------------------------------------------------------------------
// Crescer — evolução real ao longo do tempo (nunca dias seguidos).
// ---------------------------------------------------------------------------

export type GrowthCounts = {
  projects: number;
  finishedProjects: number;
  exercisesCompleted: number;
  quickActivities: number;
  posts: number;
  peopleHelped: number;
  newTechniques: number;
  milestones: number;
};

export type Creation = {
  id: string;
  source: "exercise" | "project-entry" | "project-cover" | "post";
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
  /** "6 meses" quando a conta tem pelo menos 6 meses; caso contrário compara com o início. */
  since: Date;
  sinceLabel: string;
  rows: ComparisonRow[];
  /** O que aprendeste desde então (títulos de exercícios concluídos). */
  learned: { id: string; title: string }[];
};

export type YearlyRetrospective = {
  from: Date;
  to: Date;
  exercisesCompleted: number;
  projectsStarted: number;
  projectsFinished: number;
  posts: number;
  peopleHelped: number;
  milestones: { id: string; emoji: string; title: string; achievedAt: Date }[];
  favouriteInterest: { slug: string; name: string; emoji: string; exercises: number } | null;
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

function snippet(text: string, max = 60) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

async function customNames(userId: string) {
  const list = await db.userInterest.findMany({ where: { userId }, select: { interestSlug: true, customName: true } });
  return new Map(list.map((i) => [i.interestSlug, i.customName]));
}

/** Número de pessoas diferentes ajudadas (comentários em publicações de outras pessoas). */
async function countPeopleHelped(userId: string, range?: Prisma.DateTimeFilter) {
  const rows = await db.comment.findMany({
    where: { authorId: userId, post: { authorId: { not: userId } }, ...(range ? { createdAt: range } : {}) },
    select: { post: { select: { authorId: true } } },
  });
  return new Set(rows.map((r) => r.post.authorId)).size;
}

function techniqueKey(e: { templateKey: string | null; title: string }) {
  return e.templateKey ?? `title:${e.title.toLowerCase()}`;
}

// ---------- Criações (primeira vs mais recente) ----------

async function findCreation(userId: string, order: "asc" | "desc", imagesOnly: boolean): Promise<Creation | null> {
  const uploadFilter = imagesOnly ? IMAGE_UPLOAD : {};
  const [exercise, entry, cover, attachment] = await Promise.all([
    db.exercise.findFirst({
      where: { userId, completedAt: { not: null }, ...(imagesOnly ? { resultUpload: IMAGE_UPLOAD } : {}) },
      orderBy: { completedAt: order },
      select: { id: true, title: true, interestSlug: true, completedAt: true, resultUpload: { select: UPLOAD_SELECT } },
    }),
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

  const isImage = (u: { mimeType: string } | null | undefined) => !!u && u.mimeType.startsWith("image/");
  const ownedImage = <T extends { mimeType: string; userId: string; id: string; originalName: string }>(u: T | null) =>
    u && isImage(u) && u.userId === userId ? { id: u.id, mimeType: u.mimeType, originalName: u.originalName } : null;

  const candidates: Creation[] = [];
  if (exercise?.completedAt) {
    candidates.push({
      id: `exercise:${exercise.id}`,
      source: "exercise",
      date: exercise.completedAt,
      label: exercise.title,
      interestSlug: exercise.interestSlug,
      upload: isImage(exercise.resultUpload) ? exercise.resultUpload : null,
      href: `/exercicios/${exercise.id}`,
    });
  }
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
const TIMELINE_SKIP_MILESTONES = new Set(["planted", "first-project", "first-project-finished", "first-stage"]);

export async function getTimeline(userId: string, createdAt: Date): Promise<TimelineEvent[]> {
  const [milestones, projects, stages] = await Promise.all([
    db.milestone.findMany({ where: { userId }, orderBy: { achievedAt: "asc" } }),
    db.project.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" },
      select: { id: true, title: true, createdAt: true, finishedAt: true, status: true },
    }),
    db.roadmapStage.findMany({
      where: { roadmap: { userId }, status: "done", completedAt: { not: null }, startedAt: { not: null } },
      select: { id: true, title: true, completedAt: true, roadmap: { select: { interestSlug: true } } },
    }),
  ]);
  const names = await customNames(userId);

  const events: TimelineEvent[] = [
    { id: "planted", date: createdAt, emoji: "🌱", text: "Plantaste a semente 🌱" },
  ];
  for (const m of milestones) {
    if (TIMELINE_SKIP_MILESTONES.has(m.key)) continue;
    events.push({ id: `m:${m.id}`, date: m.achievedAt, emoji: m.emoji, text: m.title });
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
  const finished = projects
    .filter((p) => p.status === "finished" && p.finishedAt)
    .sort((a, b) => a.finishedAt!.getTime() - b.finishedAt!.getTime());
  finished.forEach((p, i) => {
    events.push({
      id: `f:${p.id}`,
      date: p.finishedAt!,
      emoji: "🎉",
      text: i === 0 ? `Terminaste o teu primeiro projeto: “${p.title}”` : `Terminaste “${p.title}”`,
      href: `/projetos/${p.id}`,
    });
  });
  for (const s of stages) {
    const interest = getInterest(s.roadmap.interestSlug, names.get(s.roadmap.interestSlug));
    events.push({
      id: `s:${s.id}`,
      date: s.completedAt!,
      emoji: "🪜",
      text: `Concluíste a etapa “${s.title}” em ${interest.name}`,
      href: `/crescer?tab=percurso&interesse=${encodeURIComponent(interest.slug)}`,
    });
  }
  return events.sort((a, b) => b.date.getTime() - a.date.getTime() || a.id.localeCompare(b.id));
}

// ---------- Comparações ----------

async function cumulativeAt(userId: string, at: Date | null) {
  const before = at ? { lte: at } : undefined;
  const [exercises, projects, finished, posts, activities, helped, techniques] = await Promise.all([
    db.exercise.count({ where: { userId, completedAt: before ?? { not: null } } }),
    db.project.count({ where: { userId, ...(before ? { createdAt: before } : {}) } }),
    db.project.count({ where: { userId, status: "finished", finishedAt: before ?? { not: null } } }),
    db.post.count({ where: { authorId: userId, ...(before ? { createdAt: before } : {}) } }),
    db.quickActivityLog.count({ where: { userId, ...(before ? { createdAt: before } : {}) } }),
    countPeopleHelped(userId, before),
    db.exercise.findMany({
      where: { userId, completedAt: before ?? { not: null } },
      select: { templateKey: true, title: true },
    }),
  ]);
  return {
    exercises,
    projects,
    finished,
    posts,
    activities,
    helped,
    techniques: new Set(techniques.map(techniqueKey)).size,
  };
}

async function getComparison(userId: string, createdAt: Date, now: Date): Promise<PeriodComparison> {
  const sixMonthsAgo = addMonths(now, -6);
  const hasSixMonths = createdAt <= sixMonthsAgo;
  const since = hasSixMonths ? sixMonthsAgo : createdAt;
  const [then, current, learned] = await Promise.all([
    cumulativeAt(userId, hasSixMonths ? since : new Date(createdAt.getTime() - 1)),
    cumulativeAt(userId, null),
    db.exercise.findMany({
      where: { userId, completedAt: { gt: since } },
      orderBy: { completedAt: "desc" },
      take: 5,
      select: { id: true, title: true },
    }),
  ]);
  const rows: ComparisonRow[] = [
    { key: "exercises", label: "Exercícios completos", then: then.exercises, now: current.exercises },
    { key: "techniques", label: "Técnicas diferentes", then: then.techniques, now: current.techniques },
    { key: "projects", label: "Projetos começados", then: then.projects, now: current.projects },
    { key: "finished", label: "Projetos terminados", then: then.finished, now: current.finished },
    { key: "posts", label: "Partilhas na comunidade", then: then.posts, now: current.posts },
    { key: "helped", label: "Pessoas que ajudaste", then: then.helped, now: current.helped },
  ];
  return { since, sinceLabel: hasSixMonths ? "Há 6 meses" : "No início", rows, learned };
}

async function getYearly(userId: string, createdAt: Date, now: Date): Promise<YearlyRetrospective | null> {
  if (monthsBetween(createdAt, now) < 12) return null;
  const from = addMonths(now, -12);
  const range = { gte: from, lte: now };
  const [exercises, projectsStarted, projectsFinished, posts, activities, peopleHelped, milestones] = await Promise.all([
    db.exercise.findMany({ where: { userId, completedAt: range }, select: { interestSlug: true, completedAt: true } }),
    db.project.count({ where: { userId, createdAt: range } }),
    db.project.count({ where: { userId, status: "finished", finishedAt: range } }),
    db.post.findMany({ where: { authorId: userId, createdAt: range }, select: { createdAt: true } }),
    db.quickActivityLog.findMany({ where: { userId, createdAt: range }, select: { createdAt: true } }),
    countPeopleHelped(userId, { gte: from }),
    db.milestone.findMany({
      where: { userId, achievedAt: range },
      orderBy: { achievedAt: "asc" },
      select: { id: true, emoji: true, title: true, achievedAt: true },
    }),
  ]);

  const byInterest = new Map<string, number>();
  for (const e of exercises) byInterest.set(e.interestSlug, (byInterest.get(e.interestSlug) ?? 0) + 1);
  let favouriteInterest: YearlyRetrospective["favouriteInterest"] = null;
  const top = [...byInterest.entries()].sort((a, b) => b[1] - a[1])[0];
  if (top) {
    const names = await customNames(userId);
    const interest = getInterest(top[0], names.get(top[0]));
    favouriteInterest = { slug: interest.slug, name: interest.name, emoji: interest.emoji, exercises: top[1] };
  }

  const byMonth = new Map<string, number>();
  const bump = (d: Date | null) => {
    if (!d) return;
    const { year, month } = calendarParts(d);
    const key = `${year}-${month}`;
    byMonth.set(key, (byMonth.get(key) ?? 0) + 1);
  };
  exercises.forEach((e) => bump(e.completedAt));
  posts.forEach((p) => bump(p.createdAt));
  activities.forEach((a) => bump(a.createdAt));
  const busiest = [...byMonth.entries()].sort((a, b) => b[1] - a[1])[0];
  const busiestMonth = busiest
    ? { year: Number(busiest[0].split("-")[0]), month: Number(busiest[0].split("-")[1]), total: busiest[1] }
    : null;

  return {
    from,
    to: now,
    exercisesCompleted: exercises.length,
    projectsStarted,
    projectsFinished,
    posts: posts.length,
    peopleHelped,
    milestones,
    favouriteInterest,
    busiestMonth,
  };
}

// ---------- Resumo ----------

export async function getGrowthCounts(userId: string): Promise<GrowthCounts> {
  const [projects, finishedProjects, exercises, quickActivities, posts, peopleHelped, milestones] = await Promise.all([
    db.project.count({ where: { userId } }),
    db.project.count({ where: { userId, status: "finished" } }),
    db.exercise.findMany({ where: { userId, completedAt: { not: null } }, select: { templateKey: true, title: true } }),
    db.quickActivityLog.count({ where: { userId } }),
    db.post.count({ where: { authorId: userId } }),
    countPeopleHelped(userId),
    db.milestone.count({ where: { userId } }),
  ]);
  return {
    projects,
    finishedProjects,
    exercisesCompleted: exercises.length,
    quickActivities,
    posts,
    peopleHelped,
    newTechniques: new Set(exercises.map(techniqueKey)).size,
    milestones,
  };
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
  exercises: { id: string; title: string; interestSlug: string; completedAt: Date }[];
  activities: { total: number; minutes: number; byTitle: { title: string; count: number }[] };
  projectsTouched: { id: string; title: string; status: string; entries: number }[];
  projectsFinished: { id: string; title: string }[];
  postsByType: { type: PostType; count: number }[];
  postsTotal: number;
  commentsGiven: number;
  peopleHelped: number;
  milestones: { id: string; emoji: string; title: string; achievedAt: Date }[];
  stagesCompleted: { id: string; title: string; interestSlug: string }[];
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

export async function getMonthlyReport(userId: string, year: number, month: number): Promise<MonthlyReport> {
  // Limites do mês no calendário de Lisboa (o servidor corre em UTC).
  const start = monthStart(year, month);
  const end = monthStart(year, month + 1);
  const range = { gte: start, lt: end };

  const [exercises, activityLogs, entries, createdProjects, finished, posts, comments, peopleHelped, milestones, stages] =
    await Promise.all([
      db.exercise.findMany({
        where: { userId, completedAt: range },
        orderBy: { completedAt: "asc" },
        select: { id: true, title: true, interestSlug: true, completedAt: true, resultUpload: { select: UPLOAD_SELECT } },
      }),
      db.quickActivityLog.findMany({
        where: { userId, createdAt: range },
        select: { activityKey: true, interestSlug: true, durationSec: true },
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
      db.roadmapStage.findMany({
        where: { roadmap: { userId }, status: "done", completedAt: range, startedAt: { not: null } },
        orderBy: { completedAt: "asc" },
        select: { id: true, title: true, roadmap: { select: { interestSlug: true } } },
      }),
    ]);

  const names = await customNames(userId);
  const activityCounts = new Map<string, number>();
  let seconds = 0;
  for (const log of activityLogs) {
    const def = getQuickActivity(log.activityKey);
    const interestName = getInterest(log.interestSlug, names.get(log.interestSlug)).name;
    const title = def ? def.shortTitle.replaceAll("{interest}", interestName) : "Pequena atividade";
    activityCounts.set(title, (activityCounts.get(title) ?? 0) + 1);
    seconds += log.durationSec;
  }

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
  const pushImage = (u: { id: string; mimeType: string; originalName: string; userId?: string } | null) => {
    if (!u || !u.mimeType.startsWith("image/") || seen.has(u.id)) return;
    if (u.userId !== undefined && u.userId !== userId) return;
    seen.add(u.id);
    images.push({ id: u.id, mimeType: u.mimeType, originalName: u.originalName });
  };
  exercises.forEach((e) => pushImage(e.resultUpload));
  entries.forEach((e) => pushImage(e.upload));
  posts.forEach((p) => p.attachments.forEach((a) => pushImage(a.upload)));

  const report: MonthlyReport = {
    year,
    month,
    start,
    end,
    exercises: exercises.map((e) => ({ id: e.id, title: e.title, interestSlug: e.interestSlug, completedAt: e.completedAt! })),
    activities: {
      total: activityLogs.length,
      minutes: Math.round(seconds / 60),
      byTitle: [...activityCounts.entries()].map(([title, count]) => ({ title, count })).sort((a, b) => b.count - a.count),
    },
    projectsTouched: [...touched.values()],
    projectsFinished: finished,
    postsByType: POST_TYPES.filter((t) => typeCounts.has(t)).map((type) => ({ type, count: typeCounts.get(type)! })),
    postsTotal: posts.length,
    commentsGiven: comments,
    peopleHelped,
    milestones,
    stagesCompleted: stages.map((s) => ({ id: s.id, title: s.title, interestSlug: s.roadmap.interestSlug })),
    images: images.slice(0, 6),
    total: 0,
  };
  report.total =
    report.exercises.length +
    report.activities.total +
    report.projectsTouched.length +
    report.projectsFinished.length +
    report.postsTotal +
    report.commentsGiven +
    report.milestones.length +
    report.stagesCompleted.length;
  return report;
}

/** Frase calorosa para o topo do relatório. Nunca culpabiliza. */
export function monthlySummaryLine(report: MonthlyReport) {
  if (report.total === 0) return "Meses calmos também fazem parte. Quando quiseres, estou aqui.";
  const parts: string[] = [];
  const n = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;
  if (report.exercises.length) parts.push(n(report.exercises.length, "exercício completo", "exercícios completos"));
  if (report.projectsFinished.length) parts.push(n(report.projectsFinished.length, "projeto terminado", "projetos terminados"));
  else if (report.projectsTouched.length) parts.push(n(report.projectsTouched.length, "projeto com novidades", "projetos com novidades"));
  if (report.activities.total) parts.push(n(report.activities.total, "pequena atividade", "pequenas atividades"));
  if (report.postsTotal) parts.push(n(report.postsTotal, "partilha", "partilhas"));
  if (report.peopleHelped) parts.push(n(report.peopleHelped, "pessoa ajudada", "pessoas ajudadas"));
  const list = parts.slice(0, 3);
  const joined = list.length > 1 ? `${list.slice(0, -1).join(", ")} e ${list[list.length - 1]}` : (list[0] ?? "");
  if (report.milestones.length > 0 && joined) {
    return `Que mês! ${joined[0]!.toUpperCase()}${joined.slice(1)}, e ainda ${report.milestones.length === 1 ? "uma conquista nova" : `${report.milestones.length} conquistas novas`}. Olha só para o que construíste.`;
  }
  if (joined) {
    return `Este mês contou: ${joined}. Cada passo destes faz diferença.`;
  }
  if (report.commentsGiven) return "Este mês estiveste presente na comunidade. Isso também é crescer.";
  return "Houve movimento por aqui este mês. Cada passo pequeno conta.";
}

/** Nome do interesse com o nome personalizado da pessoa. */
export async function interestResolver(userId: string) {
  const names = await customNames(userId);
  return (slug: string) => getInterest(slug, names.get(slug));
}
