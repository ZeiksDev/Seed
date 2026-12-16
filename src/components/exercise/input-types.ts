import type { ExerciseType } from "@/lib/exercises/schema";
import type { DraftAnswer, PlayerResult, SessionExercise } from "./types";

export type ExerciseOf<T extends ExerciseType> = Extract<SessionExercise, { type: T }>;

export type InputProps<T extends ExerciseType> = {
  exercise: ExerciseOf<T>;
  draft: DraftAnswer<T>;
  onChange: (draft: DraftAnswer<T>) => void;
  /** Bloqueado enquanto espera a correção ou enquanto o resultado está visível. */
  locked: boolean;
  /** Resultado visível (null enquanto a pessoa responde). */
  result: PlayerResult | null;
  /** Mostrar a solução no próprio exercício (resposta certa, ou pedida depois de errar). */
  showSolution: boolean;
  /** Enviar a resposta (ex.: Enter num campo de texto). */
  onSubmit: () => void;
};
