import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "../db";
import { getInterest, isCustomInterest } from "../content";
import { notify } from "./notifications";

/** Tamanho máximo de um grupo "Crescer Juntos". */
export const GROUP_MAX_MEMBERS = 8;

/**
 * Coloca a pessoa num pequeno grupo de quem está no mesmo interesse e etapa.
 * Sai de grupos anteriores do mesmo interesse.
 * `customName`: nome (com acentos) de um interesse personalizado; se não vier, é lido do perfil.
 */
export async function placeInGroup(
  userId: string,
  interestSlug: string,
  stageOrder: number,
  stageTitle: string,
  customName?: string | null,
) {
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
  // Interesses personalizados: o nome vem do que a pessoa escreveu ("Cerâmica Criativa"),
  // não do slug ("ceramica-criativa"), que perdeu acentos e maiúsculas.
  let name = customName ?? null;
  if (name === null && isCustomInterest(interestSlug)) {
    const ui = await db.userInterest.findUnique({
      where: { userId_interestSlug: { userId, interestSlug } },
      select: { customName: true },
    });
    name = ui?.customName ?? null;
  }
  const groupName = `Crescer Juntos · ${getInterest(interestSlug, name).name}`;

  let group = candidates.find((g) => g._count.members < GROUP_MAX_MEMBERS) ?? null;
  if (group && name && group.name === `Crescer Juntos · ${getInterest(interestSlug).name}` && group.name !== groupName) {
    // Grupo criado antes com o nome reconstruído a partir do slug: corrige-o.
    group = { ...(await db.group.update({ where: { id: group.id }, data: { name: groupName } })), _count: group._count };
  }
  if (!group) {
    const created = await db.group.create({
      data: {
        interestSlug,
        stageOrder,
        name: groupName,
        goal: stageTitle,
      },
    });
    group = { ...created, _count: { members: 0 } };
  }
  try {
    await db.groupMember.create({ data: { groupId: group.id, userId } });
  } catch (e) {
    // Outro pedido em simultâneo já colocou a pessoa neste grupo (e avisou o grupo).
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return group;
    throw e;
  }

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
