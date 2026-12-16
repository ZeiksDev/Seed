import "server-only";
import Anthropic from "@anthropic-ai/sdk";

// Cliente da Claude API — só existe no servidor. A chave nunca chega ao browser.

/** Modelo usado pelo assistente. */
export const MENTOR_MODEL = process.env.MENTOR_MODEL?.trim() || "claude-opus-5-5";

/** Beta necessária para `fallbacks: "default"` (recuperação automática de recusas no servidor). */
export const FALLBACK_BETA = "server-side-fallback-2026-07-01";

const globalForAI = globalThis as unknown as { seedAnthropic?: Anthropic };

/**
 * True quando há chave configurada. Sem chave o assistente fica "indisponível": a app mostra só
 * as pistas escritas pela equipa e nunca simula respostas.
 */
export function isAIEnabled() {
  return Boolean(process.env.ANTHROPIC_API_KEY?.trim());
}

/** Cliente singleton, criado só quando é preciso. Lança erro se a IA estiver desligada. */
export function getAnthropic(): Anthropic {
  if (!isAIEnabled()) throw new Error("ANTHROPIC_API_KEY não está configurada.");
  if (!globalForAI.seedAnthropic) {
    globalForAI.seedAnthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
      maxRetries: 2,
      timeout: 90_000,
    });
  }
  return globalForAI.seedAnthropic;
}

/** Descreve um erro da API para os logs do servidor (sem dados sensíveis). */
export function describeAIError(error: unknown): string {
  if (error instanceof Anthropic.RateLimitError) return "limite de pedidos da API (429)";
  if (error instanceof Anthropic.AuthenticationError) return "chave da API inválida (401)";
  if (error instanceof Anthropic.PermissionDeniedError) return "sem permissão (403)";
  if (error instanceof Anthropic.BadRequestError) return `pedido inválido (400): ${error.message}`;
  if (error instanceof Anthropic.APIConnectionError) return "falha de ligação à API";
  if (error instanceof Anthropic.APIError) return `erro da API ${error.status ?? "?"}: ${error.message}`;
  if (error instanceof Error) return error.message;
  return "erro desconhecido";
}

/** Como o erro deve ser apresentado à pessoa (o detalhe técnico fica só nos logs). */
export type AIErrorKind = "busy" | "unavailable" | "failed";

export function classifyAIError(error: unknown): AIErrorKind {
  if (error instanceof Anthropic.RateLimitError) return "busy";
  if (error instanceof Anthropic.APIError && (error.status === 529 || error.status === 503)) return "busy";
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) return "unavailable";
  return "failed";
}
