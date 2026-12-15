import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "../db";
import { getInterest } from "../content";
import { POST_TYPES, REACTION_KINDS, isOneOf, type PostType, type ReactionKind } from "../types";

// ---------- Tipos de publicação ----------

export type CommunityTone = "sky" | "sun" | "lilac" | "peach" | "leaf";

export type PostTypeMeta = {
  label: string; // singular, ex. "Pergunta"
  filterLabel: string; // plural para os filtros, ex. "Perguntas"
  emoji: string;
  tone: CommunityTone;
  placeholder: string; // sugestão para a caixa de texto
};

export const POST_TYPE_META: Record<PostType, PostTypeMeta> = {
  question: {
    label: "Pergunta",
    filterLabel: "Perguntas",
    emoji: "❓",
    tone: "sky",
    placeholder: "Em que estás com dificuldade? Conta o que já experimentaste.",
  },
  discovery: {
    label: "Descoberta",
    filterLabel: "Descobertas",
    emoji: "💡",
    tone: "sun",
    placeholder: "Que técnica ou solução descobriste? Partilha como chegaste lá.",
  },
  discussion: {
    label: "Discussão",
    filterLabel: "Discussões",
    emoji: "🗣️",
    tone: "lilac",
    placeholder: "Que ideia ou abordagem queres discutir com outras pessoas?",
  },
  showcase: {
    label: "Montra",
    filterLabel: "Montra",
    emoji: "🏆",
    tone: "sun",
    placeholder: "O que criaste? Conta um pouco do processo por trás.",
  },
  opportunity: {
    label: "Oportunidade",
    filterLabel: "Oportunidades",
    emoji: "🤝",
    tone: "peach",
    placeholder: "Procuras alguém para colaborar? Descreve o projeto e quem procuras.",
  },
  workshop: {
    label: "Workshop",
    filterLabel: "Workshop",
    emoji: "🛠️",
    tone: "leaf",
    placeholder: "Partilha algo inacabado: um esboço, uma ideia, uma experiência a meio.",
  },
};

export function postTypeMeta(type: string): PostTypeMeta {
  return isOneOf(POST_TYPES, type) ? POST_TYPE_META[type] : POST_TYPE_META.discussion;
}

/** Filtros do feed da Comunidade (valor de ?tipo=). */
export const FEED_FILTERS: { value: PostType | "grupo" | null; label: string }[] = [
  { value: null, label: "Tudo" },
  ...POST_TYPES.map((t) => ({ value: t, label: POST_TYPE_META[t].filterLabel })),
  { value: "grupo", label: "O meu grupo" },
];

// ---------- Reações significativas ----------

export type ReactionMeta = { label: string; emoji: string; description: string };

export const REACTION_META: Record<ReactionKind, ReactionMeta> = {
  useful: { label: "Útil", emoji: "💡", description: "Isto foi útil" },
  inspired: { label: "Inspirou-me", emoji: "✨", description: "Inspirou-me a criar" },
  helpful: { label: "Ajudou-me", emoji: "🙌", description: "Ajudou-me a aprender" },
  impressive: { label: "Impressionante", emoji: "👏", description: "Reconheço o esforço e o resultado" },
  improvement: { label: "Grande evolução", emoji: "📈", description: "É visível a evolução" },
};

export const REACTIONS_BY_TYPE: Record<PostType, ReactionKind[]> = {
  question: ["useful"],
  discovery: ["useful"],
  showcase: ["inspired", "impressive", "improvement"],
  workshop: ["inspired", "impressive", "improvement"],
  discussion: ["helpful", "inspired"],
  opportunity: ["helpful", "inspired"],
};

export function reactionsFor(type: string): ReactionKind[] {
  return isOneOf(POST_TYPES, type) ? REACTIONS_BY_TYPE[type] : REACTIONS_BY_TYPE.discussion;
}

export function isReactionKind(value: unknown): value is ReactionKind {
  return isOneOf(REACTION_KINDS, value);
}

// ---------- Limites ----------

export const POST_BODY_MAX = 2000;
export const COMMENT_BODY_MAX = 1500;
export const POST_MAX_ATTACHMENTS = 4;

/** Aceita apenas caminhos relativos internos (evita redirecionamentos para fora). */
export function safeReturnPath(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const v = value.trim();
  if (!v.startsWith("/") || v.startsWith("//") || v.startsWith("/\\") || v.length > 512) return null;
  return v;
}

// ---------- Feed ----------

const postInclude = {
  author: {
    select: {
      id: true,
      name: true,
      avatarColor: true,
      interests: { where: { customName: { not: null } }, select: { interestSlug: true, customName: true } },
    },
  },
  attachments: {
    orderBy: { id: "asc" },
    include: { upload: { select: { id: true, mimeType: true, originalName: true } } },
  },
  exercise: { select: { id: true, title: true, userId: true, stage: { select: { order: true } } } },
  project: { select: { id: true, title: true, userId: true } },
  challenge: { select: { slug: true, title: true, emoji: true } },
  group: { select: { id: true, name: true } },
  _count: { select: { comments: true } },
} satisfies Prisma.PostInclude;

type PostRow = Prisma.PostGetPayload<{ include: typeof postInclude }>;

export type FeedReaction = {
  kind: ReactionKind;
  label: string;
  emoji: string;
  description: string;
  count: number;
  mine: boolean;
};

export type FeedPost = {
  id: string;
  type: PostType;
  typeMeta: PostTypeMeta;
  body: string;
  createdAt: Date;
  wantsCritique: boolean;
  isMine: boolean;
  author: { id: string; name: string; avatarColor: string };
  interest: { slug: string; name: string; emoji: string } | null;
  attachments: { id: string; mimeType: string; originalName: string }[];
  commentCount: number;
  reactions: FeedReaction[];
  exercise: { id: string; title: string; stageNumber: number | null; isMine: boolean } | null;
  project: { id: string; title: string; isMine: boolean } | null;
  challenge: { slug: string; title: string; emoji: string } | null;
  group: { id: string; name: string } | null;
};

export type FeedQuery = {
  viewerId: string;
  type?: PostType | null;
  /** Só publicações partilhadas em grupos de que a pessoa faz parte. */
  groupOnly?: boolean;
  interestSlug?: string | null;
  authorId?: string | null;
  challengeId?: string | null;
  groupId?: string | null;
  /** ID da última publicação da página anterior. */
  cursor?: string | null;
  take?: number;
};

async function hydratePosts(viewerId: string, rows: PostRow[]): Promise<FeedPost[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const [grouped, mine] = await Promise.all([
    db.reaction.groupBy({ by: ["postId", "kind"], where: { postId: { in: ids } }, _count: { _all: true } }),
    db.reaction.findMany({ where: { postId: { in: ids }, userId: viewerId }, select: { postId: true, kind: true } }),
  ]);
  const counts = new Map<string, number>();
  for (const g of grouped) counts.set(`${g.postId}:${g.kind}`, g._count._all);
  const used = new Set(mine.map((m) => `${m.postId}:${m.kind}`));

  return rows.map((row) => {
    const type: PostType = isOneOf(POST_TYPES, row.type) ? row.type : "discussion";
    const customName = row.interestSlug
      ? (row.author.interests.find((i) => i.interestSlug === row.interestSlug)?.customName ?? null)
      : null;
    const interest = row.interestSlug ? getInterest(row.interestSlug, customName) : null;
    return {
      id: row.id,
      type,
      typeMeta: POST_TYPE_META[type],
      body: row.body,
      createdAt: row.createdAt,
      wantsCritique: row.wantsCritique,
      isMine: row.authorId === viewerId,
      author: { id: row.author.id, name: row.author.name, avatarColor: row.author.avatarColor },
      interest: interest ? { slug: interest.slug, name: interest.name, emoji: interest.emoji } : null,
      attachments: row.attachments.map((a) => a.upload),
      commentCount: row._count.comments,
      reactions: REACTIONS_BY_TYPE[type].map((kind) => ({
        kind,
        ...REACTION_META[kind],
        count: counts.get(`${row.id}:${kind}`) ?? 0,
        mine: used.has(`${row.id}:${kind}`),
      })),
      exercise: row.exercise
        ? {
            id: row.exercise.id,
            title: row.exercise.title,
            stageNumber: row.exercise.stage ? row.exercise.stage.order + 1 : null,
            isMine: row.exercise.userId === viewerId,
          }
        : null,
      project: row.project
        ? { id: row.project.id, title: row.project.title, isMine: row.project.userId === viewerId }
        : null,
      challenge: row.challenge,
      group: row.group,
    };
  });
}

/**
 * Feed de publicações (mais recentes primeiro) com paginação por cursor.
 * Reutilizável em Comunidade, Explorar, Perfil, Desafios e Grupos.
 */
export async function getFeed(query: FeedQuery): Promise<{ posts: FeedPost[]; nextCursor: string | null }> {
  const take = Math.min(Math.max(query.take ?? 15, 1), 50);
  const where: Prisma.PostWhereInput = {};
  if (query.type) where.type = query.type;
  if (query.interestSlug) where.interestSlug = query.interestSlug;
  if (query.authorId) where.authorId = query.authorId;
  if (query.challengeId) where.challengeId = query.challengeId;
  if (query.groupId) where.groupId = query.groupId;
  if (query.groupOnly) where.group = { members: { some: { userId: query.viewerId } } };

  let cursor: string | null = null;
  if (query.cursor) {
    const exists = await db.post.findUnique({ where: { id: query.cursor }, select: { id: true } });
    cursor = exists?.id ?? null;
  }

  const rows = await db.post.findMany({
    where,
    include: postInclude,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: take + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  });
  const page = rows.slice(0, take);
  const posts = await hydratePosts(query.viewerId, page);
  return { posts, nextCursor: rows.length > take ? (page[page.length - 1]?.id ?? null) : null };
}

/** Uma publicação completa, pronta para <PostCard/>. */
export async function getPostForViewer(postId: string, viewerId: string): Promise<FeedPost | null> {
  const row = await db.post.findUnique({ where: { id: postId }, include: postInclude });
  if (!row) return null;
  const [post] = await hydratePosts(viewerId, [row]);
  return post ?? null;
}

/** Comentários de uma publicação (mais antigos primeiro). */
export async function getPostComments(postId: string) {
  return db.comment.findMany({
    where: { postId },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    include: { author: { select: { id: true, name: true, avatarColor: true } } },
  });
}

/** Primeira letra em minúscula (para "5 pessoas a terminar a primeira ilustração"). */
export function lowerFirst(text: string) {
  return text ? text.charAt(0).toLowerCase() + text.slice(1) : text;
}
