import "server-only";
import Anthropic from "@anthropic-ai/sdk";

// Cliente da Claude API — só existe no servidor. A chave nunca chega ao browser.

/** Modelo usado pelo mentor e pela geração de conteúdo. */
export const MENTOR_MODEL = process.env.MENTOR_MODEL?.trim() || "claude-opus-5-5";

/** Beta necessária para `fallbacks: "default"` (recuperação automática de recusas no servidor). */
export const FALLBACK_BETA = "server-side-fallback-2026-07-01";

const globalForAI = globalThis as unknown as { seedAnthropic?: Anthropic };

/** True quando há chave configurada. Sem chave, a Seed usa o mentor offline. */
export function isAIEnabled() {
  return Boolean(process.env.ANTHROPIC_API_KEY?.trim());
}

/**
 * Opções por pedido para chamadas feitas enquanto alguém espera (onboarding, concluir um exercício):
 * sem novas tentativas e com um limite curto — se a IA estiver lenta ou em baixo, usamos o conteúdo
 * curado em segundos, em vez de deixar a pessoa minutos à espera (90 s × 3 tentativas).
 */
export const INTERACTIVE_REQUEST = { timeout: 25_000, maxRetries: 0 } as const;

/** Tempo máximo à espera do primeiro pedaço da resposta do mentor antes de passar ao mentor offline. */
export const MENTOR_FIRST_CHUNK_MS = 20_000;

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
