import "server-only";
import { db } from "../db";
import { getInterest } from "../content";
import { findRelatedPost } from "./community";
import type { MentorInterest } from "./mentor";
import { MENTOR_ACTION_LABELS } from "./shared";

// Acesso a dados das conversas com o mentor (sempre filtrado pelo dono).

export const DEFAULT_CONVERSATION_TITLE = "Conversa com o mentor";

/** Interesses da pessoa, com nomes já resolvidos (incluindo personalizados). */
export async function getMentorInterests(userId: string): Promise<MentorInterest[]> {
  const rows = await db.userInterest.findMany({ where: { userId }, orderBy: { createdAt: "asc" } });
  return rows.map((r) => ({
    slug: r.interestSlug,
    name: getInterest(r.interestSlug, r.customName).name,
    experience: r.experience,
  }));
}

/** Título de uma conversa: o do exercício ou o início da primeira mensagem. */
export function conversationTitle(exerciseTitle: string | null | undefined, firstMessage: string) {
  if (exerciseTitle) return exerciseTitle.slice(0, 80);
  const clean = firstMessage.replace(/\s+/g, " ").trim();
  if (!clean) return DEFAULT_CONVERSATION_TITLE;
  return clean.length > 60 ? `${clean.slice(0, 59).trimEnd()}…` : clean;
}

const ACTION_LABEL_SET = new Set<string>(Object.values(MENTOR_ACTION_LABELS));

/** Publicação da comunidade relacionada com o tema da conversa. */
export async function relatedPostFor(input: {
  userId: string;
  exerciseTitle?: string | null;
  interestSlug?: string | null;
  userMessages: string[];
}) {
  const typed = input.userMessages.filter((m) => !ACTION_LABEL_SET.has(m)).slice(-3);
  const query = [input.exerciseTitle ?? "", ...typed].join(" ").trim();
  if (!query) return null;
  return findRelatedPost(query, input.interestSlug, { excludeAuthorId: input.userId });
}

/** Conversa mais recente sobre um exercício da pessoa (ou uma nova). Null se o exercício não for dela. */
export async function findOrCreateExerciseConversation(userId: string, exerciseId: string) {
  const exercise = await db.exercise.findFirst({ where: { id: exerciseId, userId }, select: { id: true, title: true } });
  if (!exercise) return null;
  const existing = await db.mentorConversation.findFirst({
    where: { userId, exerciseId: exercise.id },
    orderBy: { updatedAt: "desc" },
    select: { id: true },
  });
  if (existing) return existing.id;
  const created = await db.mentorConversation.create({
    data: { userId, exerciseId: exercise.id, title: conversationTitle(exercise.title, "") },
    select: { id: true },
  });
  return created.id;
}

/** Conversa livre nova (reaproveita uma vazia, para não acumular conversas sem mensagens). */
export async function createFreeConversation(userId: string) {
  const empty = await db.mentorConversation.findFirst({
    where: { userId, exerciseId: null, messages: { none: {} } },
    orderBy: { createdAt: "desc" },
    select: { id: true },
  });
  if (empty) return empty.id;
  const created = await db.mentorConversation.create({
    data: { userId, title: DEFAULT_CONVERSATION_TITLE },
    select: { id: true },
  });
  return created.id;
}
