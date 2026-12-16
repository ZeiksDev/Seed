import { z } from "zod";
import { matchesAny } from "./normalize";
import { parseExerciseData, type ExerciseDataMap, type ExerciseType } from "./schema";

// Correção 100% no servidor, a partir dos dados guardados. Nunca executa código.

export const answerSchemas = {
  multiple_choice: z.object({ selected: z.array(z.string().max(40)).min(1).max(6) }),
  order_steps: z.object({ order: z.array(z.string().max(40)).min(2).max(8) }),
  predict_output: z.object({ selected: z.string().max(40).optional(), text: z.string().max(300).optional() }),
  fix_snippet: z.object({ selected: z.string().max(40).optional(), text: z.string().max(300).optional() }),
  fill_blank: z.object({ values: z.array(z.string().max(300)).min(1).max(5) }),
} as const;

export type ExerciseAnswerMap = { [K in ExerciseType]: z.infer<(typeof answerSchemas)[K]> };
export type ExerciseAnswer = ExerciseAnswerMap[ExerciseType];

/**
 * Solução mostrada depois de acertar, ou a pedido depois de errar (ver `revealSolution`).
 * Em "ordenar passos", o que vai para o browser usa as fichas dos passos (ver ./tokens.ts).
 */
export type SolutionView =
  | { type: "multiple_choice"; correct: string[] }
  | { type: "order_steps"; order: string[] }
  | { type: "predict_output"; correctOptionId?: string; answerText?: string; output: string }
  | { type: "fix_snippet"; correctOptionId?: string; answerText?: string; line: number; fixedCode: string }
  | { type: "fill_blank"; values: string[] };

export type GradeResult = {
  correct: boolean;
  explanation: string;
  /** Explicação específica da opção escolhida, quando existe. */
  feedback: string | null;
  solution: SolutionView;
  /** fill_blank: certo/errado por lacuna; order_steps: posições certas. */
  parts: boolean[] | null;
};

export class InvalidAnswerError extends Error {}

type GradableExercise = { type: string; data: unknown; explanation: string };

export function parseAnswer<T extends ExerciseType>(type: T, raw: unknown): ExerciseAnswerMap[T] {
  const parsed = answerSchemas[type].safeParse(raw);
  if (!parsed.success) throw new InvalidAnswerError("Resposta inválida.");
  return parsed.data as ExerciseAnswerMap[T];
}

function sameSet(a: string[], b: string[]) {
  const sa = new Set(a);
  return sa.size === new Set(b).size && b.every((x) => sa.has(x));
}

function choiceOrText(
  data: { mode: "choice" | "text"; options?: { id: string; feedback?: string }[]; correct?: string; accepted?: string[]; caseSensitive?: boolean },
  answer: { selected?: string; text?: string },
  defaultCaseSensitive: boolean,
) {
  if (data.mode === "choice") {
    if (!answer.selected || !data.options?.some((o) => o.id === answer.selected)) throw new InvalidAnswerError("Escolhe uma opção.");
    const option = data.options.find((o) => o.id === answer.selected);
    return { correct: answer.selected === data.correct, feedback: option?.feedback ?? null };
  }
  if (!answer.text?.trim()) throw new InvalidAnswerError("Escreve a tua resposta.");
  return { correct: matchesAny(answer.text, data.accepted ?? [], data.caseSensitive ?? defaultCaseSensitive), feedback: null };
}

/** Solução de um exercício, a partir dos dados guardados (para mostrar depois de responder). */
export function solutionFor(exercise: { type: string; data: unknown }): SolutionView {
  const type = exercise.type as ExerciseType;
  switch (type) {
    case "multiple_choice": {
      const data = parseExerciseData(type, exercise.data);
      return { type, correct: data.correct };
    }
    case "order_steps": {
      const data = parseExerciseData(type, exercise.data);
      return { type, order: data.steps.map((s) => s.id) };
    }
    case "predict_output": {
      const data = parseExerciseData(type, exercise.data);
      return { type, correctOptionId: data.correct, answerText: data.accepted?.[0], output: data.output };
    }
    case "fix_snippet": {
      const data = parseExerciseData(type, exercise.data);
      return { type, correctOptionId: data.correct, answerText: data.accepted?.[0], line: data.line, fixedCode: data.fixedCode };
    }
    case "fill_blank": {
      const data = parseExerciseData(type, exercise.data);
      return { type, values: data.blanks.map((b) => b.accepted[0]!) };
    }
    default:
      throw new InvalidAnswerError("Tipo de exercício desconhecido.");
  }
}

export function gradeExercise(exercise: GradableExercise, rawAnswer: unknown): GradeResult {
  const type = exercise.type as ExerciseType;
  const base = { explanation: exercise.explanation };

  switch (type) {
    case "multiple_choice": {
      const data = parseExerciseData(type, exercise.data);
      const answer = parseAnswer(type, rawAnswer);
      const ids = new Set(data.options.map((o) => o.id));
      if (!answer.selected.every((s) => ids.has(s))) throw new InvalidAnswerError("Opção desconhecida.");
      if (!data.multiple && answer.selected.length !== 1) throw new InvalidAnswerError("Escolhe uma opção.");
      const correct = sameSet(answer.selected, data.correct);
      const wrongPick = answer.selected.find((s) => !data.correct.includes(s));
      const feedbackId = correct ? answer.selected[0] : wrongPick;
      const feedback = data.options.find((o) => o.id === feedbackId)?.feedback ?? null;
      return { ...base, correct, feedback, solution: solutionFor(exercise), parts: null };
    }
    case "order_steps": {
      const data = parseExerciseData(type, exercise.data);
      const answer = parseAnswer(type, rawAnswer);
      const expected = data.steps.map((s) => s.id);
      if (answer.order.length !== expected.length || !sameSet(answer.order, expected)) {
        throw new InvalidAnswerError("Ordena todos os passos.");
      }
      const parts = expected.map((id, i) => answer.order[i] === id);
      return { ...base, correct: parts.every(Boolean), feedback: null, solution: solutionFor(exercise), parts };
    }
    case "predict_output": {
      const data = parseExerciseData(type, exercise.data);
      const result = choiceOrText(data, parseAnswer(type, rawAnswer), false);
      return {
        ...base,
        ...result,
        solution: solutionFor(exercise),
        parts: null,
      };
    }
    case "fix_snippet": {
      const data = parseExerciseData(type, exercise.data);
      const result = choiceOrText(data, parseAnswer(type, rawAnswer), true);
      return {
        ...base,
        ...result,
        solution: solutionFor(exercise),
        parts: null,
      };
    }
    case "fill_blank": {
      const data: ExerciseDataMap["fill_blank"] = parseExerciseData(type, exercise.data);
      const answer = parseAnswer(type, rawAnswer);
      if (answer.values.length !== data.blanks.length) throw new InvalidAnswerError("Preenche todas as lacunas.");
      const caseSensitive = data.caseSensitive ?? true;
      const parts = data.blanks.map((b, i) => matchesAny(answer.values[i] ?? "", b.accepted, caseSensitive));
      return {
        ...base,
        correct: parts.every(Boolean),
        feedback: null,
        solution: solutionFor(exercise),
        parts,
      };
    }
    default:
      throw new InvalidAnswerError("Tipo de exercício desconhecido.");
  }
}
