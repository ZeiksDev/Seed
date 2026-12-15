import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "../db";
import { getInterest } from "../content";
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
  interest: { slug: string; customName: string | null; since: Date } | null;
};

/**
 * Criadores para seguir: pessoas com interesses em comum (excluindo quem já se segue).
 * Se houver poucas, completa com quem partilhou algo recentemente.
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
      where: { interestSlug: { in: slugs }, userId: { notIn: exclude }, user: { onboardedAt: { not: null } } },
      orderBy: { createdAt: "asc" },
      take: 200,
      select: {
        interestSlug: true,
        customName: true,
        createdAt: true,
        user: { select: { id: true, name: true, avatarColor: true } },
      },
    });
    for (const r of rows) {
      const c = candidates.get(r.user.id);
      if (c) {
        c.shared += 1;
      } else {
        candidates.set(r.user.id, {
          ...r.user,
          shared: 1,
          interest: { slug: r.interestSlug, customName: r.customName, since: r.createdAt },
        });
      }
    }
  }

  if (candidates.size < limit) {
    const recent = await db.post.findMany({
      where: { authorId: { notIn: [...exclude, ...candidates.keys()] }, author: { onboardedAt: { not: null } } },
      orderBy: { createdAt: "desc" },
      take: 40,
      select: {
        author: {
          select: {
            id: true,
            name: true,
            avatarColor: true,
            interests: { orderBy: { createdAt: "asc" }, take: 1, select: { interestSlug: true, customName: true, createdAt: true } },
          },
        },
      },
    });
    for (const { author } of recent) {
      if (candidates.size >= limit * 3) break;
      if (candidates.has(author.id)) continue;
      const first = author.interests[0];
      candidates.set(author.id, {
        id: author.id,
        name: author.name,
        avatarColor: author.avatarColor,
        shared: 0,
        interest: first ? { slug: first.interestSlug, customName: first.customName, since: first.createdAt } : null,
      });
    }
  }

  const list = [...candidates.values()];
  const helped = await helpedCounts(list.map((c) => c.id));
  list.sort(
    (a, b) =>
      b.shared - a.shared ||
      (helped.get(b.id) ?? 0) - (helped.get(a.id) ?? 0) ||
      (a.interest?.since.getTime() ?? Infinity) - (b.interest?.since.getTime() ?? Infinity),
  );

  return list.slice(0, limit).map((c) => {
    const n = helped.get(c.id) ?? 0;
    const parts: string[] = [];
    if (c.interest) parts.push(getInterest(c.interest.slug, c.interest.customName).name);
    if (n >= HELPED_HIGHLIGHT) parts.push(helpedLabel(n));
    else if (c.interest) parts.push(evolutionLabel(c.interest.since));
    else if (n > 0) parts.push(helpedLabel(n));
    return { id: c.id, name: c.name, avatarColor: c.avatarColor, subtitle: parts.join(" · ") || "Criador/a na Seed" };
  });
}
