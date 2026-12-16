import {
  ASSISTANT_HEADERS,
  splitStreamStatus,
  type AssistantAction,
  type AssistantErrorBody,
  type AssistantErrorCode,
} from "@/lib/ai/shared";

// Pedido ao assistente a partir do browser (POST /api/mentor) com leitura do texto em streaming.

export type AssistantRequest = {
  action: AssistantAction;
  exerciseId?: string | null;
  conversationId?: string | null;
  message?: string;
};

export type AssistantMeta = { conversationId: string | null; hintLevel: number | null };

/** Como terminou uma resposta que chegou a começar. */
export type AssistantOutcome = "complete" | "refusal" | "truncated" | "error" | "stopped";

export type AssistantResult = AssistantMeta & { text: string; outcome: AssistantOutcome };

/** Erro antes de a resposta começar (vem do servidor em JSON, ou falta de ligação). */
export class AssistantRequestError extends Error {
  constructor(
    message: string,
    readonly code: AssistantErrorCode,
    readonly retryAfter: number | null = null,
  ) {
    super(message);
  }
}

const FALLBACK_MESSAGES: Partial<Record<number, string>> = {
  401: "A tua sessão terminou. Entra outra vez para continuar.",
  404: "Não encontrámos este exercício.",
  429: "Fizeste muitos pedidos ao assistente. Espera um pouco e tenta outra vez.",
};

const CODES: AssistantErrorCode[] = [
  "unauthenticated",
  "forbidden",
  "invalid",
  "not_found",
  "precondition",
  "rate_limited",
  "busy",
  "unavailable",
  "failed",
];

function codeFor(status: number): AssistantErrorCode {
  if (status === 401) return "unauthenticated";
  if (status === 403) return "forbidden";
  if (status === 404) return "not_found";
  if (status === 409) return "precondition";
  if (status === 429) return "rate_limited";
  if (status === 400) return "invalid";
  return "failed";
}

/**
 * Envia o pedido e chama `onText` com o texto acumulado à medida que chega.
 * Lança AssistantRequestError se a resposta não chegar a começar.
 * Se `signal` for abortado depois de começar, devolve o texto recebido com outcome "stopped".
 */
export async function requestAssistant(
  request: AssistantRequest,
  handlers: { signal: AbortSignal; onOpen?: (meta: AssistantMeta) => void; onText: (text: string) => void },
): Promise<AssistantResult> {
  let response: Response;
  try {
    response = await fetch("/api/mentor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
      signal: handlers.signal,
    });
  } catch {
    if (handlers.signal.aborted) return { text: "", outcome: "stopped", conversationId: null, hintLevel: null };
    throw new AssistantRequestError("Sem ligação. Confirma a internet e tenta outra vez.", "failed");
  }

  if (!response.ok || !response.body) {
    const data = (await response.json().catch(() => null)) as Partial<AssistantErrorBody> | null;
    const code = data?.code && CODES.includes(data.code) ? data.code : codeFor(response.status);
    const retryHeader = Number(response.headers.get("Retry-After"));
    const retryAfter = typeof data?.retryAfter === "number" ? data.retryAfter : Number.isFinite(retryHeader) && retryHeader > 0 ? retryHeader : null;
    throw new AssistantRequestError(
      data?.error ?? FALLBACK_MESSAGES[response.status] ?? "Não foi possível falar com o assistente. Tenta outra vez.",
      code,
      retryAfter,
    );
  }

  const hint = Number(response.headers.get(ASSISTANT_HEADERS.hintLevel));
  const meta: AssistantMeta = {
    conversationId: response.headers.get(ASSISTANT_HEADERS.conversationId),
    hintLevel: Number.isInteger(hint) && hint > 0 ? hint : null,
  };
  handlers.onOpen?.(meta);

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let raw = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      raw += decoder.decode(value, { stream: true });
      const { text, status } = splitStreamStatus(raw);
      if (status !== "refusal") handlers.onText(text);
    }
    raw += decoder.decode();
  } catch {
    const { text } = splitStreamStatus(raw);
    return { ...meta, text, outcome: handlers.signal.aborted ? "stopped" : "error" };
  }

  const { text, status } = splitStreamStatus(raw);
  if (status === "refusal") return { ...meta, text: "", outcome: "refusal" };
  if (status) return { ...meta, text, outcome: status };
  if (!text.trim()) return { ...meta, text, outcome: "error" };
  return { ...meta, text, outcome: "complete" };
}
