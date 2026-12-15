import "server-only";
import { db } from "../db";
import type { RelatedPost } from "./shared";

// Liga o mentor à comunidade: encontra uma publicação recente sobre o mesmo tema.
// Pontuação simples por palavras-chave (sem dependências), suficiente para sugerir uma conversa.

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

const STOPWORDS = new Set(
  normalize(
    "a ao aos aquela aquele aquilo as ate com como da das de dela dele deles depois do dos e ela ele eles em entre era essa esse " +
    "esta estas este estou eu foi for ha isso isto ja la lhe mais mas me mesmo meu minha muito na nao nas nem no nos nossa nosso " +
    "num numa o os ou para pela pelas pelo pelos por porque qual quando que quem se sem ser seu sua so sobre tambem te tem tenho " +
    "ter teu tua tu um uma umas uns voce vou vai sao estar esta fazer faz fiz consigo coisa coisas algo alguem acho parece ainda " +
    "assim aqui ali bem bom boa onde quero queria posso pode podes porque porquê porque sim agora sempre nunca tudo todo toda " +
    "todos todas outra outro outras outros cada pouco muita muitos muitas dar dá dei the and " +
    // Verbos e palavras genéricas de quem pede ajuda: aparecem em qualquer tema e não dizem nada sobre ele.
    "olá ola começar comecar comecei comeco começo começa inicio início iniciar aprender aprendi aprendo tentar tentei tento " +
    "perceber percebo percebi entender entendo saber sei sabes conseguir consegui consigo ajuda ajudar ajudas preciso precisava " +
    "gostava gosto gostei ideia ideias forma maneira jeito melhor melhores primeiro primeira começo fazer fazes fiz feito " +
    "experimentar experimentei dica dicas pista pistas exemplo exemplos dúvida duvida duvidas problema problemas hoje ontem " +
    "querer quer queres vez vezes tipo"
  )
    .split(/\s+/)
    .filter(Boolean),
);

/** Palavras relevantes, reduzidas a um radical simples (5 letras) para tolerar plurais e flexões. */
export function keywords(text: string): Set<string> {
  const out = new Set<string>();
  for (const word of normalize(text).split(/[^a-z0-9]+/)) {
    if (word.length < 3 || STOPWORDS.has(word) || /^\d+$/.test(word)) continue;
    out.add(word.length > 5 ? word.slice(0, 5) : word.replace(/s$/, ""));
  }
  return out;
}

function weight(stem: string) {
  // Palavras mais longas são mais específicas.
  return stem.length >= 5 ? 1.5 : stem.length === 4 ? 1 : 0.6;
}

export function excerpt(body: string, max = 90) {
  const firstLine = body.trim().split(/\n+/)[0] ?? "";
  const sentence = firstLine.match(/^.+?[.!?](\s|$)/)?.[0]?.trim() ?? firstLine;
  const text = sentence.length >= 20 ? sentence : firstLine;
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

/** Mínimos para sugerir uma publicação de outro interesse (ou quando não sabemos o interesse). */
const OTHER_INTEREST_MIN_MATCHES = 2;
const OTHER_INTEREST_MIN_SCORE = 3;

/**
 * A publicação recente mais relevante para `text` (ou null se nada for suficientemente parecido).
 * Dá preferência ao mesmo interesse e a perguntas/descobertas.
 */
export async function findRelatedPost(
  text: string,
  interestSlug?: string | null,
  options: { excludeAuthorId?: string } = {},
): Promise<RelatedPost | null> {
  const query = keywords(text);
  if (query.size === 0) return null;

  const posts = await db.post.findMany({
    where: options.excludeAuthorId ? { authorId: { not: options.excludeAuthorId } } : undefined,
    orderBy: { createdAt: "desc" },
    take: 300,
    select: { id: true, body: true, type: true, interestSlug: true },
  });

  let best: { id: string; body: string; score: number } | null = null;
  for (const post of posts) {
    const words = keywords(post.body);
    let score = 0;
    let matches = 0;
    for (const stem of query) {
      if (words.has(stem)) {
        score += weight(stem);
        matches += 1;
      }
    }
    if (matches === 0 || score < 1.5) continue;
    // Uma só palavra em comum chega dentro do mesmo interesse; fora dele é preciso mais coincidência
    // (senão "começar a desenhar" acaba a sugerir uma publicação de programação).
    const sameInterest = Boolean(interestSlug) && post.interestSlug === interestSlug;
    if (!sameInterest && (matches < OTHER_INTEREST_MIN_MATCHES || score < OTHER_INTEREST_MIN_SCORE)) continue;
    if (sameInterest) score += 1.5;
    if (post.type === "question" || post.type === "discovery") score += 0.75;
    if (!best || score > best.score) best = { id: post.id, body: post.body, score };
  }
  return best ? { id: best.id, excerpt: excerpt(best.body) } : null;
}
