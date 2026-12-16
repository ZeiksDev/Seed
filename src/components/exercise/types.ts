import type { ExerciseAnswerMap, GradeResult, SolutionView } from "@/lib/exercises/grade";
import type { PlayerExercise } from "@/lib/exercises/public";
import type { ExerciseType } from "@/lib/exercises/schema";
import type { SubmitResult } from "@/lib/learning/progress";
import type { MascotProps } from "@/components/mascot";

// Tipos partilhados pelo leitor de lições (cliente) e pelas páginas/ações (servidor).
// Só tipos: este ficheiro não leva código para o browser.

/** Exercício como o leitor o recebe: versão pública (sem solução) + estado da pessoa. */
export type SessionExercise = PlayerExercise & {
  /** Estado editorial (só relevante na pré-visualização do backoffice). */
  status: string;
  solved: boolean;
  attempts: number;
  /** Rótulo pt-PT do tipo (ex.: "Escolha múltipla"). */
  typeLabel: string;
};

export type LessonExample = {
  id: string;
  title: string;
  body: string;
  code: string | null;
  language: string | null;
  authorLabel: string;
};

/** Lição pronta para o leitor (serializável). */
export type PlayerLessonView = {
  id: string;
  title: string;
  summary: string;
  intro: string;
  estimatedMinutes: number;
  status: string;
  hobby: { slug: string; name: string; emoji: string; status?: string };
  exercises: SessionExercise[];
  examples: LessonExample[];
};

/** Resposta em rascunho/enviada — o mesmo formato que o servidor valida. */
export type DraftAnswer<T extends ExerciseType = ExerciseType> = ExerciseAnswerMap[T];

/**
 * Resultado de uma resposta. Na app vem de `submitAnswer` (com progresso guardado);
 * na pré-visualização só tem a correção (nada é guardado).
 * `solution` é null na app depois de errar: pede-se com a `RevealAction`.
 */
export type PlayerResult = Omit<GradeResult, "solution"> & { solution: SolutionView | null } & Partial<Omit<SubmitResult, keyof GradeResult>>;

export type GradeActionResult = { ok: true; result: PlayerResult } | { ok: false; error: string };

/** Função (Server Action) que corrige uma resposta. */
export type GradeAction = (exerciseId: string, answer: unknown) => Promise<GradeActionResult>;

export type RevealActionResult = { ok: true; solution: SolutionView } | { ok: false; error: string };

/** Função (Server Action) que mostra a solução depois de errar (fica registado). */
export type RevealAction = (exerciseId: string) => Promise<RevealActionResult>;

export type CompletionInfo = {
  /** Lição seguinte do percurso (aparece quando esta lição está concluída). */
  nextLesson: { id: string; title: string } | null;
  /** Para onde voltar (percurso do passatempo ou backoffice). */
  backHref: string;
  backLabel: string;
  mascot?: MascotProps;
  seedName?: string;
  /** Frase da mascote no ecrã final (calculada no servidor). */
  celebrateLine?: string;
};
