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

/**
 * Número de proxies de confiança à frente da app (env `TRUST_PROXY`: "1", "2"… ou "true" = 1).
 * Só nesse caso lemos `X-Forwarded-For`; caso contrário o valor pode ter sido escrito pelo cliente.
 */
function trustedProxyHops() {
  const raw = (process.env.TRUST_PROXY ?? "").trim().toLowerCase();
  if (raw === "true" || raw === "yes") return 1;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) && n > 0 ? Math.min(n, 10) : 0;
}

/**
 * IP do cliente para limitar pedidos (melhor esforço).
 *
 * - Com `TRUST_PROXY=N`: usa a entrada de `X-Forwarded-For` acrescentada pelo proxy mais exterior
 *   de confiança (a N-ésima a contar da direita). As entradas à esquerda vêm do cliente e são ignoradas.
 * - Sem proxy: o Next só preenche `X-Forwarded-For` com o endereço do socket quando o cabeçalho
 *   não vem no pedido, por isso um cliente pode falsificá-lo. Usamos a entrada mais à direita, mas
 *   este valor NUNCA deve ser a única proteção: os limites por conta e os limites globais
 *   (ver `entrar/actions.ts` e `registar/actions.ts`) não dependem do IP.
 */
export async function clientIp() {
  const h = await headers();
  const hops = trustedProxyHops();
  const forwarded = (h.get("x-forwarded-for") ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  if (forwarded.length === 0) return "desconhecido";
  if (hops > 0) return forwarded[Math.max(0, forwarded.length - hops)]!.slice(0, 64);
  return forwarded[forwarded.length - 1]!.slice(0, 64);
}

/** Mensagem pt-PT para quando o limite foi atingido. */
export function rateLimitMessage(retryAfterSec: number) {
  const minutes = Math.ceil(retryAfterSec / 60);
  if (minutes <= 1) return "Demasiadas tentativas. Espera um minuto e tenta outra vez.";
  return `Demasiadas tentativas. Tenta outra vez daqui a ${minutes} minutos.`;
}
