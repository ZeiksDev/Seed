import type { Prisma } from "@prisma/client";

// Quem pode ver uma publicação. Regra única, usada em todo o lado onde se listam ou abrem publicações:
// - publicações sem grupo são da comunidade (todas as pessoas com sessão iniciada as veem);
// - publicações partilhadas "com o meu grupo" (groupId definido) só são vistas por quem faz parte
//   desse grupo e por quem as escreveu.
// Sem dependências do servidor, para poder ser testado diretamente.

/** Filtro Prisma das publicações que `viewerId` pode ver. Combinar com AND (nunca substituir outros filtros). */
export function postVisibleTo(viewerId: string): Prisma.PostWhereInput {
  return {
    OR: [{ groupId: null }, { authorId: viewerId }, { group: { members: { some: { userId: viewerId } } } }],
  };
}

/** A mesma regra para uma publicação já carregada (`memberGroupIds`: grupos de que a pessoa faz parte). */
export function isPostVisibleTo(
  post: { groupId: string | null; authorId: string },
  viewerId: string,
  memberGroupIds: Iterable<string>,
): boolean {
  if (post.groupId === null || post.authorId === viewerId) return true;
  for (const id of memberGroupIds) if (id === post.groupId) return true;
  return false;
}

/** Junta o filtro de visibilidade a outro filtro de publicações. */
export function withPostVisibility(viewerId: string, where: Prisma.PostWhereInput = {}): Prisma.PostWhereInput {
  return { AND: [where, postVisibleTo(viewerId)] };
}
