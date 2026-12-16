import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "../db";
import { getHobbyMeta, getHobbyPath, getPublishedHobby, getUserHobbies, type HobbySummary, type PathLesson } from "../learning/catalog";
import { notify } from "./notifications";

// ---------- Grupos "Crescer Juntos" ----------
// Pequenos grupos de pessoas no mesmo passatempo e na mesma lição do percurso
// (Group.stageOrder = posição da lição). Cada pessoa mantém o seu próprio ritmo.

/** Tamanho máximo de um grupo "Crescer Juntos". */
export const GROUP_MAX_MEMBERS = 8;

export function groupName(hobbyName: string) {
  return `Crescer Juntos · ${hobbyName}`;
}

/** Objetivo do grupo, a partir do título da lição ("concluir a lição “Variáveis”"). */
export function groupGoal(lessonTitle: string) {
  return `concluir a lição “${lessonTitle}”`;
}

/** Primeira letra em maiúscula (o objetivo guarda-se em minúscula para frases como "3 pessoas a …"). */
export function capitalize(text: string) {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
}

/**
 * Lição que define o grupo da pessoa num passatempo: a lição atual do percurso
 * ou, com o percurso concluído, a última.
 */
export function groupLessonOf(lessons: PathLesson[]): PathLesson | null {
  return lessons.find((l) => l.state === "current") ?? lessons[lessons.length - 1] ?? null;
}

export type PlaceResult = { ok: true; groupId: string } | { ok: false; error: string };

/**
 * Coloca a pessoa num pequeno grupo de quem está no mesmo passatempo e na mesma lição.
 * Sai de grupos anteriores do mesmo passatempo. Idempotente.
 */
export async function placeInGroup(userId: string, hobbySlug: string): Promise<PlaceResult> {
  const path = await getHobbyPath(userId, hobbySlug);
  if (!path) return { ok: false, error: "Este passatempo já não está disponível." };
  const lesson = groupLessonOf(path.lessons);
  if (!lesson) return { ok: false, error: "Este passatempo ainda não tem lições publicadas." };
  const stageOrder = lesson.position;

  const current = await db.groupMember.findMany({
    where: { userId, group: { interestSlug: hobbySlug } },
    include: { group: true },
  });
  const already = current.find((m) => m.group.stageOrder === stageOrder);
  if (already) return { ok: true, groupId: already.groupId };
  if (current.length > 0) {
    await db.groupMember.deleteMany({ where: { userId, groupId: { in: current.map((m) => m.groupId) } } });
  }

  const candidates = await db.group.findMany({
    where: { interestSlug: hobbySlug, stageOrder },
    include: { _count: { select: { members: true } } },
    orderBy: { createdAt: "asc" },
  });
  // Grupos vazios (toda a gente avançou) são reaproveitados antes de se criar outro.
  const group =
    candidates.find((g) => g._count.members > 0 && g._count.members < GROUP_MAX_MEMBERS) ??
    candidates.find((g) => g._count.members === 0) ??
    (await db.group.create({
      data: { interestSlug: hobbySlug, stageOrder, name: groupName(path.hobby.name), goal: groupGoal(lesson.title) },
    }));
  // Mantém nome e objetivo alinhados com o conteúdo atual (o backoffice pode ter mudado títulos).
  if (group.name !== groupName(path.hobby.name) || group.goal !== groupGoal(lesson.title)) {
    await db.group.update({ where: { id: group.id }, data: { name: groupName(path.hobby.name), goal: groupGoal(lesson.title) } });
  }

  try {
    await db.groupMember.create({ data: { groupId: group.id, userId } });
  } catch (e) {
    // Outro pedido em simultâneo já colocou a pessoa neste grupo (e avisou o grupo).
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { ok: true, groupId: group.id };
    throw e;
  }

  const [others, me] = await Promise.all([
    db.groupMember.findMany({ where: { groupId: group.id, userId: { not: userId } }, select: { userId: true } }),
    db.user.findUnique({ where: { id: userId }, select: { name: true } }),
  ]);
  for (const m of others) {
    await notify({
      userId: m.userId,
      actorId: userId,
      type: "group",
      message: `${me?.name ?? "Alguém"} juntou-se ao teu grupo Crescer Juntos de ${path.hobby.name}.`,
    });
  }
  return { ok: true, groupId: group.id };
}

/** Sai de um grupo (idempotente). */
export async function leaveGroup(userId: string, groupId: string) {
  await db.groupMember.deleteMany({ where: { userId, groupId } });
}

/** Grupos da pessoa com contagem de membros. */
export async function getUserGroups(userId: string) {
  return db.group.findMany({
    where: { members: { some: { userId } } },
    include: { _count: { select: { members: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export type GroupOverview = {
  hobby: HobbySummary;
  /** Lição atual da pessoa (define o grupo certo para ela). */
  lesson: { id: string; title: string; position: number; index: number } | null;
  percent: number;
  group: { id: string; name: string; goal: string; memberCount: number; stageOrder: number } | null;
  /** True se o grupo atual é de outra lição (a pessoa avançou ou recuou no percurso). */
  outdated: boolean;
};

/** Para cada passatempo da pessoa: lição atual, progresso e grupo (se tiver). */
export async function getGroupOverview(userId: string): Promise<GroupOverview[]> {
  const [hobbies, groups] = await Promise.all([getUserHobbies(userId), getUserGroups(userId)]);
  const out: GroupOverview[] = [];
  for (const hobby of hobbies) {
    const path = await getHobbyPath(userId, hobby.slug);
    if (!path) continue;
    const lesson = groupLessonOf(path.lessons);
    const g = groups.find((x) => x.interestSlug === hobby.slug) ?? null;
    out.push({
      hobby,
      lesson: lesson ? { id: lesson.id, title: lesson.title, position: lesson.position, index: path.lessons.indexOf(lesson) } : null,
      percent: path.percent,
      group: g ? { id: g.id, name: g.name, goal: g.goal, memberCount: g._count.members, stageOrder: g.stageOrder } : null,
      outdated: Boolean(g && lesson && g.stageOrder !== lesson.position),
    });
  }
  return out;
}

export type GroupMemberProgress = {
  id: string;
  name: string;
  avatarColor: string;
  joinedAt: Date;
  percent: number;
  /** "Lição 2 · Variáveis" ou "Percurso concluído". */
  where: string;
};

/** Grupo com membros e o progresso real de cada um no passatempo. Null se não existir. */
export async function getGroupDetail(groupId: string) {
  if (!groupId || groupId.length > 64) return null;
  const group = await db.group.findUnique({
    where: { id: groupId },
    include: {
      members: {
        orderBy: { joinedAt: "asc" },
        include: { user: { select: { id: true, name: true, avatarColor: true } } },
      },
    },
  });
  if (!group) return null;
  const hobby = (await getPublishedHobby(group.interestSlug)) ?? (await getHobbyMeta(group.interestSlug));
  const members: GroupMemberProgress[] = [];
  for (const m of group.members) {
    const path = await getHobbyPath(m.userId, group.interestSlug);
    let where = "A seguir o seu próprio ritmo";
    if (path) {
      const current = path.lessons.find((l) => l.state === "current");
      if (current) where = `Lição ${path.lessons.indexOf(current) + 1} · ${current.title}`;
      else if (path.total > 0 && path.solved === path.total) where = "Percurso concluído";
    }
    members.push({ ...m.user, joinedAt: m.joinedAt, percent: path?.percent ?? 0, where });
  }
  return { group, hobby, members };
}
