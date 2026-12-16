// Definições do assistente partilhadas entre servidor e cliente (sem dependências de servidor).

export const ASSISTANT_ACTIONS = ["hint", "explain", "next", "ask"] as const;
export type AssistantAction = (typeof ASSISTANT_ACTIONS)[number];
export type AssistantQuickAction = Exclude<AssistantAction, "ask">;

/** Texto dos botões de ação rápida (também guardado como mensagem da pessoa no histórico). */
export const ASSISTANT_ACTION_LABELS: Record<AssistantQuickAction, string> = {
  hint: "Dá-me uma pista",
  explain: "Explica o meu erro",
  next: "Qual é o próximo passo?",
};

/** Tamanho máximo de uma pergunta escrita. */
export const ASSISTANT_MESSAGE_MAX = 1000;

export const ASSISTANT_HEADERS = {
  conversationId: "X-Conversation-Id",
  /** Ação a que a resposta corresponde (hint | explain | next | ask). */
  mode: "X-Assistant-Mode",
  /** Nível da pista (1, 2, 3…) quando a ação é "hint". */
  hintLevel: "X-Hint-Level",
} as const;

/**
 * A resposta chega em text/plain. Se não terminar normalmente, o servidor acrescenta este
 * marcador seguido do estado final (ver StreamStatus). O texto antes do marcador é a resposta.
 */
export const STREAM_STATUS_MARK = "\u001e";

/** refusal: o modelo recusou (o texto parcial deve ser descartado); truncated: cortada pelo limite; error: falhou a meio. */
export const STREAM_STATUSES = ["refusal", "truncated", "error"] as const;
export type StreamStatus = (typeof STREAM_STATUSES)[number];

export function splitStreamStatus(raw: string): { text: string; status: StreamStatus | null } {
  const at = raw.indexOf(STREAM_STATUS_MARK);
  if (at === -1) return { text: raw, status: null };
  const value = raw.slice(at + 1).trim();
  const status = (STREAM_STATUSES as readonly string[]).includes(value) ? (value as StreamStatus) : "error";
  return { text: raw.slice(0, at), status };
}

/** Códigos de erro devolvidos em JSON (`{ error, code, retryAfter? }`) antes de a resposta começar. */
export type AssistantErrorCode =
  | "unauthenticated"
  | "forbidden"
  | "invalid"
  | "not_found"
  | "precondition"
  | "rate_limited"
  | "busy"
  | "unavailable"
  | "failed";

export type AssistantErrorBody = { error: string; code: AssistantErrorCode; retryAfter?: number };
