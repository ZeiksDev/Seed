import "server-only";
import { db } from "../db";
import { getInterest } from "../content";
import { notify } from "./notifications";

/** Tamanho máximo de um grupo "Crescer Juntos". */
export const GROUP_MAX_MEMBERS = 8;

/**
 * Coloca a pessoa num pequeno grupo de quem está no mesmo interesse e etapa.
 * Sai de grupos anteriores do mesmo interesse.
 */
export async function placeInGroup(userId: string, interestSlug: string, stageOrder: number, stageTitle: string) {
  const current = await db.groupMember.findMany({
    where: { userId, group: { interestSlug } },
    include: { group: true },
  });
  const already = current.find((m) => m.group.stageOrder === stageOrder);
  if (already) return already.group;
  if (current.length > 0) {
    await db.groupMember.deleteMany({ where: { userId, groupId: { in: current.map((m) => m.groupId) } } });
  }

  const candidates = await db.group.findMany({
    where: { interestSlug, stageOrder },
    include: { _count: { select: { members: true } } },
    orderBy: { createdAt: "asc" },
  });
  let group = candidates.find((g) => g._count.members < GROUP_MAX_MEMBERS) ?? null;
  if (!group) {
    const interest = getInterest(interestSlug);
    const created = await db.group.create({
      data: {
        interestSlug,
        stageOrder,
        name: `Crescer Juntos · ${interest.name}`,
        goal: stageTitle,
      },
    });
    group = { ...created, _count: { members: 0 } };
  }
  await db.groupMember.create({ data: { groupId: group.id, userId } });

  const others = await db.groupMember.findMany({ where: { groupId: group.id, userId: { not: userId } } });
  for (const m of others) {
    await notify({ userId: m.userId, actorId: userId, type: "group", message: "Alguém novo juntou-se ao teu grupo Crescer Juntos." });
  }
  return group;
}

/** Grupos da pessoa com contagem de membros. */
export async function getUserGroups(userId: string) {
  return db.group.findMany({
    where: { members: { some: { userId } } },
    include: { _count: { select: { members: true } } },
    orderBy: { createdAt: "desc" },
  });
}
