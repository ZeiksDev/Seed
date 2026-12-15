// Definições do mentor partilhadas entre servidor e cliente (sem dependências de servidor).

export const MENTOR_ACTIONS = ["hint", "example", "solution", "start", "suggest"] as const;
export type MentorAction = (typeof MENTOR_ACTIONS)[number];

/** Texto dos botões de resposta rápida (também guardado como mensagem da pessoa). */
export const MENTOR_ACTION_LABELS: Record<MentorAction, string> = {
  hint: "Dá-me outra pista",
  example: "Mostra-me um exemplo",
  solution: "Explica a solução",
  start: "Ajuda-me a começar",
  suggest: "Sugere um exercício",
};

/** Ações disponíveis numa conversa sobre um exercício vs. numa conversa livre. */
export const EXERCISE_ACTIONS: MentorAction[] = ["hint", "example", "solution"];
export const FREE_ACTIONS: MentorAction[] = ["start", "suggest"];

/** Número de pistas da escada de ajuda. */
export const MAX_HINTS = 3;

export const MENTOR_MESSAGE_MAX = 2000;

/** Marcadores no fluxo de texto: o cliente apaga o que recebeu até aqui. */
export const STREAM_RESET = "\u001e";
/** Igual a STREAM_RESET, mas o resto da resposta vem do mentor offline. */
export const STREAM_RESET_OFFLINE = "\u001f";

export const MENTOR_HEADERS = {
  conversationId: "X-Conversation-Id",
  hintLevel: "X-Hint-Level",
  mode: "X-Mentor-Mode",
  relatedPost: "X-Related-Post",
} as const;

export type MentorMode = "ai" | "offline";

/** Publicação da comunidade relacionada com a conversa. */
export type RelatedPost = { id: string; excerpt: string };

/**
 * Junta um pedaço do fluxo ao texto já recebido, respeitando os marcadores de reinício.
 * `offline` fica true se o resto da resposta passou para o mentor offline.
 */
export function appendStreamChunk(current: string, chunk: string): { text: string; offline: boolean } {
  const combined = current + chunk;
  const reset = Math.max(combined.lastIndexOf(STREAM_RESET), combined.lastIndexOf(STREAM_RESET_OFFLINE));
  if (reset === -1) return { text: combined, offline: false };
  return { text: combined.slice(reset + 1), offline: combined.includes(STREAM_RESET_OFFLINE) };
}
