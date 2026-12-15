import "server-only";
import { headers } from "next/headers";

// Limitador de pedidos simples, em memória (por processo).
// Suficiente para uma única instância; para várias instâncias usar um armazenamento partilhado.

type Bucket = { count: number; resetAt: number };

const globalForRateLimit = globalThis as unknown as { seedRateLimit?: Map<string, Bucket> };
const buckets = globalForRateLimit.seedRateLimit ?? new Map<string, Bucket>();
globalForRateLimit.seedRateLimit = buckets;

const MAX_KEYS = 10_000;

function sweep(now: number) {
  if (buckets.size < MAX_KEYS) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export type RateLimitResult = { ok: boolean; remaining: number; retryAfterSec: number };

/**
 * Conta uma tentativa para `key`. Permite `limit` tentativas por janela de `windowMs`.
 * Devolve `ok: false` (e quantos segundos esperar) quando o limite foi ultrapassado.
 */
export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  sweep(now);
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1, retryAfterSec: 0 };
  }
  current.count += 1;
  const retryAfterSec = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
  if (current.count > limit) return { ok: false, remaining: 0, retryAfterSec };
  return { ok: true, remaining: limit - current.count, retryAfterSec: 0 };
}

/** Esquece as tentativas de uma chave (ex.: depois de um login com sucesso). */
export function resetRateLimit(key: string) {
  buckets.delete(key);
}

/** IP do cliente a partir dos cabeçalhos do pedido (melhor esforço). */
export async function clientIp() {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim() || "desconhecido";
  return h.get("x-real-ip")?.trim() || "desconhecido";
}

/** Mensagem pt-PT para quando o limite foi atingido. */
export function rateLimitMessage(retryAfterSec: number) {
  const minutes = Math.ceil(retryAfterSec / 60);
  if (minutes <= 1) return "Demasiadas tentativas. Espera um minuto e tenta outra vez.";
  return `Demasiadas tentativas. Tenta outra vez daqui a ${minutes} minutos.`;
}
