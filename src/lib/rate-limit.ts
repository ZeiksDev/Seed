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

/**
 * Consulta `key` SEM contar uma tentativa: `ok: false` se já foram gastas `limit` tentativas na janela atual.
 * Útil para limites que só contam falhas (consultar antes, contar com `rateLimit` depois de falhar).
 */
export function peekRateLimit(key: string, limit: number): RateLimitResult {
  const now = Date.now();
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) return { ok: true, remaining: limit, retryAfterSec: 0 };
  if (current.count >= limit) {
    return { ok: false, remaining: 0, retryAfterSec: Math.max(1, Math.ceil((current.resetAt - now) / 1000)) };
  }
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

/** Nome do cabeçalho interno com o endereço do socket (ver `@/lib/peer-address`, instalado em `src/instrumentation.ts`). */
function peerHeaderName() {
  return (globalThis as unknown as { seedPeerHeader?: string }).seedPeerHeader;
}

/**
 * IP do cliente para limitar pedidos.
 *
 * - Base: o endereço do socket (quem abriu a ligação), copiado para um cabeçalho interno que o cliente
 *   não consegue escrever. Sem proxy, é este o IP usado — `X-Forwarded-For` é ignorado, porque vem do cliente.
 * - Com `TRUST_PROXY=N`: o socket é o proxy mais interior; a cadeia `X-Forwarded-For + socket` é lida da
 *   direita e usamos a entrada acrescentada pelo proxy de confiança mais exterior. As entradas à esquerda
 *   vêm do cliente e são ignoradas.
 * - Só se o endereço do socket não estiver disponível (pedidos no arranque, antes de `register()`) é que
 *   recorremos à entrada mais à direita de `X-Forwarded-For`, que o Next preenche com o socket quando o
 *   cliente não a envia.
 */
export async function clientIp() {
  const h = await headers();
  const hops = trustedProxyHops();
  const forwarded = (h.get("x-forwarded-for") ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const header = peerHeaderName();
  const peer = header ? h.get(header)?.trim() : undefined;

  if (peer) {
    if (hops === 0) return peer.slice(0, 64);
    const chain = [...forwarded, peer];
    return chain[Math.max(0, chain.length - 1 - hops)]!.slice(0, 64);
  }
  if (forwarded.length === 0) return "desconhecido";
  if (hops > 0) return forwarded[Math.max(0, forwarded.length - hops)]!.slice(0, 64);
  return forwarded[forwarded.length - 1]!.slice(0, 64);
}

/**
 * Chave de limite para um IP: IPv4 tal como está; IPv6 agrupado pelo prefixo /64 (quem controla um /64
 * tem milhares de milhões de endereços, por isso contar por endereço não limitaria nada).
 */
export function ipRateKey(ip: string): string {
  const value = ip.trim().toLowerCase().replace(/^\[|\]$/g, "").split("%")[0]!;
  if (!value.includes(":")) return value;
  const mapped = value.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return mapped[1]!;
  const [head, tail] = value.split("::", 2) as [string, string | undefined];
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const groups = tail === undefined ? left : [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right];
  return `${groups.slice(0, 4).map((g) => (g || "0").replace(/^0+(?=.)/, "")).join(":")}::/64`;
}

/**
 * Limite "suave" para tetos partilhados por todos (ex.: falhas de login no servidor inteiro).
 * Conta a tentativa e, acima do limite, ATRASA a resposta em vez de a recusar: um cliente sozinho
 * não consegue bloquear os outros gastando o teto, apenas os torna (e se torna) um pouco mais lentos.
 */
export async function slowDownWhenOver(key: string, limit: number, windowMs: number, delayMs = 2000) {
  const result = rateLimit(key, limit, windowMs);
  if (result.ok) return;
  await new Promise((resolve) => setTimeout(resolve, delayMs));
}

/** Mensagem pt-PT para quando o limite foi atingido. */
export function rateLimitMessage(retryAfterSec: number) {
  const minutes = Math.ceil(retryAfterSec / 60);
  if (minutes <= 1) return "Demasiadas tentativas. Espera um minuto e tenta outra vez.";
  return `Demasiadas tentativas. Tenta outra vez daqui a ${minutes} minutos.`;
}
