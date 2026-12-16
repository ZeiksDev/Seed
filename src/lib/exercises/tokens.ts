import { createHash, createHmac } from "node:crypto";
import { InvalidAnswerError, type SolutionView } from "./grade";

// Fichas opacas para os passos de "ordenar passos". Os ids guardados (ex.: p1, p2, p3) podem
// revelar a ordem certa; o browser só recebe fichas derivadas por HMAC, estáveis por pessoa e
// exercício, e o servidor converte-as de volta antes de corrigir.
// Só para o servidor (usa node:crypto e segredos do ambiente). Não leva "server-only" porque
// também é usado pelos testes e pelo script de validação de conteúdo (tsx).

const TOKEN_LENGTH = 12;
const COLLISION_TOKEN_LENGTH = 24;
let warnedMissingSecret = false;

/** Chave HMAC: SEED_SECRET, ou (se não existir) derivada de DATABASE_URL — estável e só no servidor. */
function tokenKey(): Buffer {
  const secret = process.env.SEED_SECRET?.trim();
  if (secret) return Buffer.from(secret, "utf8");
  if (process.env.NODE_ENV === "production" && !warnedMissingSecret) {
    warnedMissingSecret = true;
    console.warn("[seed] SEED_SECRET não está definido: as fichas dos exercícios usam uma chave derivada de DATABASE_URL. Define SEED_SECRET em produção.");
  }
  return createHash("sha256")
    .update(`seed-step-tokens:${process.env.DATABASE_URL ?? ""}`)
    .digest();
}

function digest(key: Buffer, exerciseId: string, viewerKey: string, stepId: string) {
  return createHmac("sha256", key).update(`${exerciseId}:${viewerKey}:${stepId}`).digest("hex");
}

/** Ficha opaca de um passo (primeiros 12 caracteres hex do HMAC). */
export function stepToken(exerciseId: string, viewerKey: string, stepId: string): string {
  return digest(tokenKey(), exerciseId, viewerKey, stepId).slice(0, TOKEN_LENGTH);
}

/**
 * Fichas de todos os passos de um exercício (id real → ficha). Numa colisão (muito improvável)
 * usa fichas mais longas, para que sejam sempre distintas.
 */
export function stepTokens(exerciseId: string, viewerKey: string, stepIds: string[]): Map<string, string> {
  const key = tokenKey();
  const full = stepIds.map((id) => [id, digest(key, exerciseId, viewerKey, id)] as const);
  const short = new Set(full.map(([, h]) => h.slice(0, TOKEN_LENGTH)));
  const length = short.size === full.length ? TOKEN_LENGTH : COLLISION_TOKEN_LENGTH;
  return new Map(full.map(([id, h]) => [id, h.slice(0, length)]));
}

type TokenExercise = { id: string; type: string; data: unknown };

function storedStepIds(data: unknown): string[] {
  const steps = (data as { steps?: unknown } | null)?.steps;
  if (!Array.isArray(steps)) return [];
  return steps.map((s) => (s as { id?: unknown })?.id).filter((id): id is string => typeof id === "string");
}

/**
 * Converte a resposta vinda do browser (fichas) para os ids reais dos passos, antes de corrigir.
 * Fichas desconhecidas (página antiga, resposta forjada) → InvalidAnswerError.
 * Outros tipos de exercício passam sem alterações.
 */
export function decodeAnswer(exercise: TokenExercise, viewerKey: string, raw: unknown): unknown {
  if (exercise.type !== "order_steps") return raw;
  const order = (raw as { order?: unknown } | null)?.order;
  if (!Array.isArray(order) || !order.every((t): t is string => typeof t === "string")) {
    throw new InvalidAnswerError("Resposta inválida.");
  }
  const byToken = new Map<string, string>();
  for (const [id, token] of stepTokens(exercise.id, viewerKey, storedStepIds(exercise.data))) byToken.set(token, id);
  const ids = order.map((token) => byToken.get(token));
  if (ids.some((id) => id === undefined)) {
    throw new InvalidAnswerError("Os passos deste exercício mudaram. Recarrega a página e tenta outra vez.");
  }
  return { order: ids as string[] };
}

/** Solução tal como o browser a pode ver: em "ordenar passos" usa as mesmas fichas do exercício. */
export function encodeSolution(solution: SolutionView, exerciseId: string, viewerKey: string): SolutionView {
  if (solution.type !== "order_steps") return solution;
  const tokens = stepTokens(exerciseId, viewerKey, solution.order);
  return { type: "order_steps", order: solution.order.map((id) => tokens.get(id)!) };
}
