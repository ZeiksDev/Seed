import "server-only";
import { db } from "../db";
import { EXERCISE_PHASES, isOneOf, parseJson, type ExercisePhase, type ExerciseStep } from "../types";

// Ciclo universal de um exercício: Aprender → Experimentar → Criar → Partilhar → Refletir (→ done).

/** As 5 fases visíveis (sem "done"). */
export const EXERCISE_STEPS = ["learn", "experiment", "create", "share", "reflect"] as const;
export type ExerciseStepPhase = (typeof EXERCISE_STEPS)[number];

export const PHASE_LABELS: Record<ExerciseStepPhase, string> = {
  learn: "Aprender",
  experiment: "Experimentar",
  create: "Criar",
  share: "Partilhar",
  reflect: "Refletir",
};

/** Normaliza um valor vindo da BD. */
export function asPhase(value: string | null | undefined): ExercisePhase {
  return isOneOf(EXERCISE_PHASES, value) ? value : "learn";
}

/** Índice 0..5 (done = 5). */
export function phaseIndex(phase: string): number {
  return EXERCISE_PHASES.indexOf(asPhase(phase));
}

/** A fase seguinte no ciclo (done mantém-se done). */
export function nextPhase(phase: string): ExercisePhase {
  const i = phaseIndex(phase);
  return EXERCISE_PHASES[Math.min(i + 1, EXERCISE_PHASES.length - 1)]!;
}

/** True se a pessoa já chegou (ou passou) à fase `target`. */
export function hasReached(current: string, target: string) {
  return phaseIndex(current) >= phaseIndex(target);
}

/** Estado de um passo do stepper em relação à fase atual. */
export function stepState(current: string, step: ExerciseStepPhase): "done" | "current" | "future" {
  const c = phaseIndex(current);
  const s = phaseIndex(step);
  if (s < c) return "done";
  if (s === c) return "current";
  return "future";
}

/** Transições permitidas por ação explícita da pessoa (avanço de uma fase de cada vez). */
const TRANSITIONS: Partial<Record<ExercisePhase, ExercisePhase>> = {
  learn: "experiment",
  experiment: "create",
  create: "share",
  share: "reflect",
  reflect: "done",
};

export function canAdvance(from: string, to: string) {
  return TRANSITIONS[asPhase(from)] === to;
}

/** Percentagem de progresso de um exercício: fases feitas + metade da atual. */
export function phaseProgress(phase: string) {
  const i = phaseIndex(phase);
  if (i >= EXERCISE_STEPS.length) return 100;
  return Math.round(((i + 0.5) / EXERCISE_STEPS.length) * 100);
}

export function parseSteps(raw: string): ExerciseStep[] {
  const list = parseJson<unknown>(raw, []);
  if (!Array.isArray(list)) return [];
  return list
    .filter((s): s is { text: unknown; done?: unknown } => typeof s === "object" && s !== null && "text" in s)
    .map((s) => ({ text: String(s.text), done: s.done === true }));
}

export function parseHints(raw: string): string[] {
  const list = parseJson<unknown>(raw, []);
  return Array.isArray(list) ? list.filter((h): h is string => typeof h === "string" && h.trim().length > 0) : [];
}

/** Primeira frase de um texto (para dicas curtas). */
export function firstSentence(text: string, max = 140) {
  const clean = text.trim().replace(/\s+/g, " ");
  if (!clean) return "";
  const match = clean.match(/^.+?[.!?](\s|$)/);
  const sentence = (match ? match[0] : clean).trim();
  return sentence.length > max ? `${sentence.slice(0, max - 1).trimEnd()}…` : sentence;
}

/** Versão curta do título de uma etapa ("Fundamentos de Arte Digital" → "Fundamentos"). */
export function shortStageTitle(title: string, max = 22) {
  const head = title.split(/\s[—–-]\s|:/)[0]!.trim();
  const base = head.replace(/\s+(de|da|do|das|dos|com|para)\s.*$/i, "").trim() || head;
  if (base.length <= max) return base;
  const words = base.split(/\s+/);
  let out = "";
  for (const w of words) {
    if ((out ? `${out} ${w}` : w).length > max) break;
    out = out ? `${out} ${w}` : w;
  }
  return out ? `${out}…` : `${base.slice(0, max - 1)}…`;
}

/** Exercício da pessoa (ou null se não existir / não for dela). */
export async function getOwnedExercise(userId: string, exerciseId: string) {
  if (!exerciseId) return null;
  return db.exercise.findFirst({ where: { id: exerciseId, userId } });
}

/**
 * Avança um exercício de `from` para a fase seguinte, só se estiver mesmo em `from`.
 * Idempotente: se já tiver avançado, não faz nada. Devolve a fase resultante ou null se não for da pessoa.
 */
export async function advanceExercisePhase(userId: string, exerciseId: string, from: ExercisePhase) {
  const exercise = await getOwnedExercise(userId, exerciseId);
  if (!exercise) return null;
  const to = nextPhase(from);
  if (to === "done" || !canAdvance(from, to)) return asPhase(exercise.phase);
  if (exercise.phase !== from) return asPhase(exercise.phase);
  const res = await db.exercise.updateMany({ where: { id: exercise.id, userId, phase: from }, data: { phase: to } });
  return res.count > 0 ? to : asPhase(exercise.phase);
}

/** Próximo exercício em aberto no mesmo interesse (para "Próximo exercício"). */
export async function nextOpenExercise(userId: string, interestSlug: string, excludeId?: string) {
  return db.exercise.findFirst({
    where: { userId, interestSlug, completedAt: null, ...(excludeId ? { id: { not: excludeId } } : {}) },
    orderBy: { startedAt: "asc" },
    select: { id: true, title: true },
  });
}

/**
 * "Crescer Juntos" num exercício: quantas outras pessoas estão a fazer o mesmo exercício,
 * ou, em alternativa, quantas pessoas do grupo da pessoa estão na mesma etapa.
 */
export async function exerciseCompanions(
  userId: string,
  exercise: { templateKey: string | null; interestSlug: string; stageOrder: number | null },
): Promise<{ count: number; kind: "exercise" | "group" | "none"; groupId: string | null }> {
  const group =
    exercise.stageOrder === null
      ? null
      : await db.group.findFirst({
          where: { interestSlug: exercise.interestSlug, stageOrder: exercise.stageOrder, members: { some: { userId } } },
          include: { _count: { select: { members: true } } },
        });
  const groupId = group?.id ?? null;

  if (exercise.templateKey) {
    const peers = await db.exercise.findMany({
      where: { templateKey: exercise.templateKey, completedAt: null, userId: { not: userId } },
      distinct: ["userId"],
      select: { userId: true },
      take: 500,
    });
    if (peers.length > 0) return { count: peers.length, kind: "exercise", groupId };
  }
  const others = group ? Math.max(0, group._count.members - 1) : 0;
  if (others > 0) return { count: others, kind: "group", groupId };
  return { count: 0, kind: "none", groupId };
}
