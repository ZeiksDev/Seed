import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "../db";
import { getHobbyMeta } from "../learning/catalog";
import { monthsBetween } from "../format";
import { notify } from "./notifications";

const DAY_MS = 24 * 60 * 60 * 1000;

export type FollowResult = { ok: true; following: boolean } | { ok: false; error: string };

/** Começa a seguir alguém (idempotente). Avisa a pessoa seguida, no máximo uma vez por dia. */
export async function followUser(followerId: string, followingId: string): Promise<FollowResult> {
  if (followerId === followingId) return { ok: false, error: "Não te podes seguir a ti própria/o." };
  const [target, follower] = await Promise.all([
    db.user.findUnique({ where: { id: followingId }, select: { id: true, onboardedAt: true } }),
    db.user.findUnique({ where: { id: followerId }, select: { name: true } }),
  ]);
  if (!target || !target.onboardedAt || !follower) return { ok: false, error: "Esta pessoa já não está na Seed." };

  let created = false;
  try {
    await db.follow.create({ data: { followerId, followingId } });
    created = true;
  } catch (e) {
    if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")) throw e;
  }

  if (created) {
    const recent = await db.notification.findFirst({
      where: { userId: followingId, actorId: followerId, type: "follow", createdAt: { gt: new Date(Date.now() - DAY_MS) } },
      select: { id: true },
    });
    if (!recent) {
      await notify({ userId: followingId, actorId: followerId, type: "follow", message: `${follower.name} começou a seguir-te` });
    }
  }
  return { ok: true, following: true };
}

export async function unfollowUser(followerId: string, followingId: string): Promise<FollowResult> {
  await db.follow.deleteMany({ where: { followerId, followingId } });
  return { ok: true, following: false };
}

export async function isFollowing(followerId: string, followingId: string) {
  if (followerId === followingId) return false;
  const row = await db.follow.findUnique({
    where: { followerId_followingId: { followerId, followingId } },
    select: { followerId: true },
  });
  return Boolean(row);
}

export async function followCounts(userId: string) {
  const [followers, following] = await Promise.all([
    db.follow.count({ where: { followingId: userId } }),
    db.follow.count({ where: { followerId: userId } }),
  ]);
  return { followers, following };
}

/** IDs que a pessoa segue (para marcar "A seguir" em listas). */
export async function followingIdSet(viewerId: string, among?: string[]) {
  const rows = await db.follow.findMany({
    where: { followerId: viewerId, ...(among ? { followingId: { in: among } } : {}) },
    select: { followingId: true },
  });
  return new Set(rows.map((r) => r.followingId));
}

/** Pessoas diferentes que cada utilizador ajudou (autores de publicações onde comentou). */
export async function helpedCounts(userIds: string[]) {
  const out = new Map<string, number>();
  if (userIds.length === 0) return out;
  const rows = await db.comment.findMany({
    where: { authorId: { in: userIds } },
    select: { authorId: true, post: { select: { authorId: true } } },
  });
  const sets = new Map<string, Set<string>>();
  for (const r of rows) {
    if (r.post.authorId === r.authorId) continue;
    const s = sets.get(r.authorId) ?? new Set<string>();
    s.add(r.post.authorId);
    sets.set(r.authorId, s);
  }
  for (const id of userIds) out.set(id, sets.get(id)?.size ?? 0);
  return out;
}

export async function helpedCount(userId: string) {
  return (await helpedCounts([userId])).get(userId) ?? 0;
}

/** "a começar agora", "3 meses de evolução", "2 anos de evolução". */
export function evolutionLabel(since: Date, now = new Date()) {
  const months = monthsBetween(since, now);
  if (months < 1) return "a começar agora";
  if (months < 12) return `${months} ${months === 1 ? "mês" : "meses"} de evolução`;
  const years = Math.floor(months / 12);
  return `${years} ${years === 1 ? "ano" : "anos"} de evolução`;
}

export function helpedLabel(n: number) {
  return `ajudou ${n} ${n === 1 ? "pessoa" : "pessoas"}`;
}

/** A partir de quantas pessoas ajudadas mostramos isso em vez do tempo de evolução. */
const HELPED_HIGHLIGHT = 5;

export type FollowSuggestion = {
  id: string;
  name: string;
  avatarColor: string;
  subtitle: string;
};

type Candidate = {
  id: string;
  name: string;
  avatarColor: string;
  shared: number;
  interestSlug: string | null;
};

/**
 * Atividade real que torna alguém sugerível: pelo menos um exercício resolvido, uma publicação
 * ou uma resposta na comunidade. Contas sem atividade nunca aparecem como sugestão.
 */
export const realActivityWhere = {
  onboardedAt: { not: null },
  OR: [{ exerciseProgress: { some: { solvedAt: { not: null } } } }, { posts: { some: {} } }, { comments: { some: {} } }],
} satisfies Prisma.UserWhereInput;

/** Exercícios resolvidos (reais) por pessoa. */
export async function solvedCounts(userIds: string[]) {
  const out = new Map<string, number>();
  if (userIds.length === 0) return out;
  const rows = await db.exerciseProgress.groupBy({
    by: ["userId"],
    where: { userId: { in: userIds }, solvedAt: { not: null } },
    _count: { _all: true },
  });
  for (const r of rows) out.set(r.userId, r._count._all);
  return out;
}

export function solvedLabel(n: number) {
  return `${n} ${n === 1 ? "exercício resolvido" : "exercícios resolvidos"}`;
}

/**
 * Criadores para seguir: pessoas reais com atividade real, primeiro as que partilham passatempos
 * (excluindo quem já se segue). Se houver poucas, completa com quem participou recentemente.
 */
export async function getFollowSuggestions(viewerId: string, limit = 4): Promise<FollowSuggestion[]> {
  const [mine, followed] = await Promise.all([
    db.userInterest.findMany({ where: { userId: viewerId }, select: { interestSlug: true } }),
    db.follow.findMany({ where: { followerId: viewerId }, select: { followingId: true } }),
  ]);
  const exclude = [viewerId, ...followed.map((f) => f.followingId)];
  const slugs = mine.map((m) => m.interestSlug);

  const candidates = new Map<string, Candidate>();
  if (slugs.length > 0) {
    const rows = await db.userInterest.findMany({
      where: { interestSlug: { in: slugs }, userId: { notIn: exclude }, user: realActivityWhere },
      orderBy: { createdAt: "asc" },
      take: 200,
      select: { interestSlug: true, user: { select: { id: true, name: true, avatarColor: true } } },
    });
    for (const r of rows) {
      const c = candidates.get(r.user.id);
      if (c) c.shared += 1;
      else candidates.set(r.user.id, { ...r.user, shared: 1, interestSlug: r.interestSlug });
    }
  }

  if (candidates.size < limit) {
    const recent = await db.user.findMany({
      where: { id: { notIn: [...exclude, ...candidates.keys()] }, ...realActivityWhere },
      orderBy: [{ lastSeenAt: "desc" }, { id: "asc" }],
      take: limit * 3,
      select: {
        id: true,
        name: true,
        avatarColor: true,
        interests: { orderBy: { createdAt: "asc" }, take: 1, select: { interestSlug: true } },
      },
    });
    for (const u of recent) {
      candidates.set(u.id, { id: u.id, name: u.name, avatarColor: u.avatarColor, shared: 0, interestSlug: u.interests[0]?.interestSlug ?? null });
    }
  }

  const list = [...candidates.values()];
  const ids = list.map((c) => c.id);
  const [helped, solved] = await Promise.all([helpedCounts(ids), solvedCounts(ids)]);
  list.sort(
    (a, b) =>
      b.shared - a.shared ||
      (helped.get(b.id) ?? 0) - (helped.get(a.id) ?? 0) ||
      (solved.get(b.id) ?? 0) - (solved.get(a.id) ?? 0),
  );

  return Promise.all(
    list.slice(0, limit).map(async (c) => {
      const n = helped.get(c.id) ?? 0;
      const s = solved.get(c.id) ?? 0;
      const parts: string[] = [];
      if (c.interestSlug) {
        const hobby = await getHobbyMeta(c.interestSlug);
        if (hobby.id) parts.push(hobby.name);
      }
      if (n >= HELPED_HIGHLIGHT) parts.push(helpedLabel(n));
      else if (s > 0) parts.push(solvedLabel(s));
      else if (n > 0) parts.push(helpedLabel(n));
      return { id: c.id, name: c.name, avatarColor: c.avatarColor, subtitle: parts.join(" · ") };
    }),
  );
}
