import "server-only";
import { db } from "@/lib/db";

// Liga uma conversa do assistente à comunidade: só publicações REAIS de outras pessoas sobre o
// mesmo exercício (Post.exerciseId). Os exemplos do backoffice (tabela Example) nunca entram aqui.

export type RelatedPost = { id: string; excerpt: string };

export function excerpt(body: string, max = 90) {
  const firstLine = body.trim().split(/\n+/)[0] ?? "";
  const sentence = firstLine.match(/^.+?[.!?](\s|$)/)?.[0]?.trim() ?? firstLine;
  const text = sentence.length >= 20 ? sentence : firstLine;
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

/** Publicação recente de outra pessoa sobre este exercício (dá preferência a perguntas e descobertas). */
export async function findExercisePost(exerciseId: string, excludeAuthorId: string): Promise<RelatedPost | null> {
  const posts = await db.post.findMany({
    where: { exerciseId, groupId: null, authorId: { not: excludeAuthorId } },
    orderBy: { createdAt: "desc" },
    take: 20,
    select: { id: true, body: true, type: true },
  });
  const best = posts.find((p) => p.type === "question" || p.type === "discovery") ?? posts[0];
  return best ? { id: best.id, excerpt: excerpt(best.body) } : null;
}
