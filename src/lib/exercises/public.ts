import { BLANK_TOKEN, parseExerciseData, type CodeLanguage, type ExerciseType, type Presentation } from "./schema";
import { stepTokens } from "./tokens";

// Versão do exercício que pode ir para o browser: sem soluções nem explicações.
// Em "ordenar passos", os ids dos passos são substituídos por fichas opacas (ver ./tokens.ts).

export type PublicOption = { id: string; text: string };

export type PlayerExercise = {
  id: string;
  type: ExerciseType;
  title: string;
  prompt: string;
  code: string | null;
  language: CodeLanguage | null;
  presentation: Presentation;
  hints: string[];
} & (
  | { type: "multiple_choice"; options: PublicOption[]; multiple: boolean }
  | { type: "order_steps"; steps: PublicOption[] }
  | { type: "predict_output"; mode: "choice" | "text"; options: PublicOption[] | null }
  | { type: "fix_snippet"; mode: "choice" | "text"; options: PublicOption[] | null; line: number }
  | { type: "fill_blank"; blanks: number }
);

type StoredExercise = {
  id: string;
  type: string;
  title: string;
  prompt: string;
  code: string | null;
  language: string | null;
  presentation: string;
  data: unknown;
  hints: unknown;
};

/** Hash FNV-1a de 32 bits — baralhar de forma estável por pessoa e exercício. */
function hash(input: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function seededShuffle<T>(items: T[], seed: string): T[] {
  const out = [...items];
  let state = hash(seed) || 1;
  const next = () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 0x100000000;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** Baralha garantindo que o resultado não fica já na ordem certa. */
function shuffleNotSorted<T extends { id: string }>(items: T[], seed: string): T[] {
  for (let attempt = 0; attempt < 8; attempt++) {
    const out = seededShuffle(items, `${seed}:${attempt}`);
    if (out.some((item, i) => item.id !== items[i]!.id)) return out;
  }
  return [...items.slice(1), items[0]!];
}

const strip = (options: { id: string; text: string }[]) => options.map(({ id, text }) => ({ id, text }));

function stringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
}

/**
 * `viewerKey` torna a ordem baralhada (e as fichas dos passos) estável para a mesma pessoa
 * (ex.: id da pessoa). A correção tem de usar a mesma chave (ver `decodeAnswer`).
 */
export function toPlayerExercise(exercise: StoredExercise, viewerKey: string): PlayerExercise {
  const common = {
    id: exercise.id,
    title: exercise.title,
    prompt: exercise.prompt,
    code: exercise.code,
    language: (exercise.language as CodeLanguage | null) ?? null,
    presentation: (exercise.presentation as Presentation) ?? "plain",
    hints: stringList(exercise.hints),
  };
  const type = exercise.type as ExerciseType;
  switch (type) {
    case "multiple_choice": {
      const data = parseExerciseData(type, exercise.data);
      return { ...common, type, options: strip(data.options), multiple: data.multiple };
    }
    case "order_steps": {
      const data = parseExerciseData(type, exercise.data);
      const tokens = stepTokens(exercise.id, viewerKey, data.steps.map((s) => s.id));
      const shuffled = shuffleNotSorted(data.steps, `${exercise.id}:${viewerKey}`);
      return { ...common, type, steps: shuffled.map((s) => ({ id: tokens.get(s.id)!, text: s.text })) };
    }
    case "predict_output": {
      const data = parseExerciseData(type, exercise.data);
      return { ...common, type, mode: data.mode, options: data.options ? strip(data.options) : null };
    }
    case "fix_snippet": {
      const data = parseExerciseData(type, exercise.data);
      return { ...common, type, mode: data.mode, options: data.options ? strip(data.options) : null, line: data.line };
    }
    case "fill_blank": {
      const data = parseExerciseData(type, exercise.data);
      return { ...common, type, blanks: data.blanks.length };
    }
    default:
      throw new Error(`Tipo de exercício desconhecido: ${exercise.type}`);
  }
}

/** Divide o texto com lacunas em segmentos (para o editor de preencher). */
export function splitBlanks(source: string) {
  return source.split(BLANK_TOKEN);
}
