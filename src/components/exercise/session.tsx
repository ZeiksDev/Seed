"use client";

import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useReducer, useRef, type ReactNode } from "react";
import type { SolutionView } from "@/lib/exercises/grade";
import type { DraftAnswer, GradeAction, LessonExample, PlayerLessonView, PlayerResult, RevealAction, SessionExercise } from "./types";

// Estado da sessão de exercícios de uma lição, num único sítio.
// Qualquer painel (pistas, assistente…) dentro do <ExerciseSessionProvider> pode ler o exercício
// atual, a última resposta enviada, o último resultado e as tentativas com `useExerciseSession()`.

export type SessionPhase = "intro" | "exercise" | "done";
export type EntryStatus = "idle" | "submitting" | "answered";

export type ExerciseEntry = {
  /** Resposta que a pessoa está a construir (mantida ao "Tentar outra vez" e ao mudar de exercício). */
  draft: DraftAnswer;
  /** Última resposta enviada para correção. */
  lastAnswer: DraftAnswer | null;
  /** Último resultado recebido do servidor. */
  result: PlayerResult | null;
  /** idle = a responder; submitting = à espera da correção; answered = resultado visível. */
  status: EntryStatus;
  error: string | null;
  /** Tentativas totais (inclui as de sessões anteriores, quando guardadas). */
  attempts: number;
  /** Tentativas feitas nesta visita. */
  sessionAttempts: number;
  solved: boolean;
  /** Já estava resolvido antes desta visita. */
  solvedBefore: boolean;
  /** Pistas reveladas pela pessoa (0..hints.length). */
  revealedHints: number;
  /** A pessoa pediu para ver a solução depois de errar (repõe-se ao tentar outra vez). */
  solutionShown: boolean;
  /** À espera da solução pedida ao servidor. */
  revealing: boolean;
  /** Erro ao pedir a solução (ex.: sem ligação). */
  revealError: string | null;
  /** Solução já recebida nesta visita (pedir outra vez não volta ao servidor). */
  revealedSolution: SolutionView | null;
  /** Muda a cada resultado novo (útil para reagir/animar uma vez por resposta). */
  resultKey: number;
};

export type NewMilestone = { key: string; title: string; emoji: string };

type State = {
  phase: SessionPhase;
  index: number;
  entries: Record<string, ExerciseEntry>;
  /** Avisos de conquistas por fechar. */
  milestones: NewMilestone[];
  /** Todas as conquistas ganhas nesta visita (para o resumo final). */
  earned: NewMilestone[];
  lessonCompleted: boolean;
  nextLessonId: string | null;
  /** Exemplos da equipa (chegam com a página, ou com a resposta que conclui a lição). */
  examples: LessonExample[];
};

type Action =
  | { type: "goto"; index: number }
  | { type: "phase"; phase: SessionPhase }
  | { type: "draft"; id: string; draft: DraftAnswer }
  | { type: "submitting"; id: string; answer: DraftAnswer }
  | { type: "result"; id: string; result: PlayerResult }
  | { type: "error"; id: string; error: string }
  | { type: "retry"; id: string }
  | { type: "redo"; id: string; draft: DraftAnswer }
  | { type: "hint"; id: string; max: number }
  | { type: "show-solution"; id: string }
  | { type: "revealing"; id: string }
  | { type: "revealed"; id: string; solution: SolutionView }
  | { type: "reveal-error"; id: string; error: string }
  | { type: "dismiss-milestone"; key: string };

/** Resposta inicial vazia (ou pré-preenchida) para cada tipo. */
export function initialDraft(exercise: SessionExercise): DraftAnswer {
  switch (exercise.type) {
    case "multiple_choice":
      return { selected: [] };
    case "order_steps":
      return { order: exercise.steps.map((s) => s.id) };
    case "predict_output":
      return exercise.mode === "choice" ? {} : { text: "" };
    case "fix_snippet": {
      if (exercise.mode === "choice") return {};
      const line = (exercise.code ?? "").split("\n")[exercise.line - 1] ?? "";
      return { text: line.trim() };
    }
    case "fill_blank":
      return { values: Array.from({ length: exercise.blanks }, () => "") };
  }
}

/** True quando a resposta está completa o suficiente para ser enviada. */
export function isAnswerComplete(exercise: SessionExercise, draft: DraftAnswer): boolean {
  const d = draft as Partial<{ selected: string | string[]; order: string[]; text: string; values: string[] }>;
  switch (exercise.type) {
    case "multiple_choice":
      return Array.isArray(d.selected) && d.selected.length > 0;
    case "order_steps":
      return Array.isArray(d.order) && d.order.length === exercise.steps.length;
    case "predict_output":
    case "fix_snippet":
      return exercise.mode === "choice" ? typeof d.selected === "string" && d.selected.length > 0 : Boolean(d.text?.trim());
    case "fill_blank":
      return Array.isArray(d.values) && d.values.length === exercise.blanks && d.values.every((v) => v.trim().length > 0);
  }
}

function makeEntry(exercise: SessionExercise): ExerciseEntry {
  return {
    draft: initialDraft(exercise),
    lastAnswer: null,
    result: null,
    status: "idle",
    error: null,
    attempts: exercise.attempts,
    sessionAttempts: 0,
    solved: exercise.solved,
    solvedBefore: exercise.solved,
    revealedHints: 0,
    solutionShown: false,
    revealing: false,
    revealError: null,
    revealedSolution: null,
    resultKey: 0,
  };
}

/** Junta exemplos novos aos que já existem (sem repetir). */
function mergeExamples(current: LessonExample[], incoming: LessonExample[] | undefined): LessonExample[] {
  if (!incoming?.length) return current;
  const known = new Set(current.map((x) => x.id));
  const fresh = incoming.filter((x) => !known.has(x.id));
  return fresh.length ? [...current, ...fresh] : current;
}

function update(state: State, id: string, patch: (e: ExerciseEntry) => Partial<ExerciseEntry>): State {
  const entry = state.entries[id];
  if (!entry) return state;
  return { ...state, entries: { ...state.entries, [id]: { ...entry, ...patch(entry) } } };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "goto":
      return { ...state, phase: "exercise", index: action.index };
    case "phase":
      return { ...state, phase: action.phase };
    case "draft":
      return update(state, action.id, (e) => (e.status === "idle" ? { draft: action.draft, error: null } : {}));
    case "submitting":
      return update(state, action.id, () => ({ status: "submitting", lastAnswer: action.answer, error: null }));
    case "result": {
      const r = action.result;
      const next = update(state, action.id, (e) => ({
        status: "answered",
        result: r,
        error: null,
        attempts: r.attempts ?? e.attempts + 1,
        sessionAttempts: e.sessionAttempts + 1,
        solved: e.solved || r.correct,
        solutionShown: false,
        revealing: false,
        revealError: null,
        resultKey: e.resultKey + 1,
      }));
      const fresh = (r.newMilestones ?? []).filter((m) => !next.earned.some((x) => x.key === m.key));
      return {
        ...next,
        milestones: [...next.milestones, ...fresh],
        earned: [...next.earned, ...fresh],
        lessonCompleted: next.lessonCompleted || Boolean(r.lessonCompleted),
        nextLessonId: r.nextLessonId ?? next.nextLessonId,
        examples: mergeExamples(next.examples, r.examples),
      };
    }
    case "error":
      return update(state, action.id, () => ({ status: "idle", error: action.error }));
    case "retry":
      return update(state, action.id, () => ({ status: "idle", error: null, solutionShown: false, revealError: null }));
    case "redo":
      return update(state, action.id, () => ({
        status: "idle",
        error: null,
        solutionShown: false,
        revealError: null,
        result: null,
        draft: action.draft,
      }));
    case "show-solution":
      return update(state, action.id, (e) => (e.status === "answered" ? { solutionShown: true } : {}));
    case "revealing":
      return update(state, action.id, () => ({ revealing: true, revealError: null }));
    case "revealed":
      return update(state, action.id, (e) => ({
        revealing: false,
        revealError: null,
        revealedSolution: action.solution,
        result: e.result ? { ...e.result, solution: action.solution } : e.result,
        solutionShown: e.status === "answered",
      }));
    case "reveal-error":
      return update(state, action.id, () => ({ revealing: false, revealError: action.error }));
    case "hint":
      return update(state, action.id, (e) => ({ revealedHints: Math.min(action.max, e.revealedHints + 1) }));
    case "dismiss-milestone":
      return { ...state, milestones: state.milestones.filter((m) => m.key !== action.key) };
  }
}

export type ExerciseSession = {
  mode: "app" | "preview";
  lesson: PlayerLessonView;
  phase: SessionPhase;
  /** Índice do exercício atual (válido mesmo fora da fase "exercise"). */
  index: number;
  total: number;
  /** Exercício atual quando a fase é "exercise"; null nas outras fases. */
  exercise: SessionExercise | null;
  entry: ExerciseEntry | null;
  entries: Record<string, ExerciseEntry>;
  solvedCount: number;
  allSolved: boolean;
  /** A lição foi concluída nesta visita (o servidor confirmou). */
  lessonCompleted: boolean;
  nextLessonId: string | null;
  /**
   * Exemplos da equipa que a pessoa já pode ver: na app, o servidor só os envia depois de a lição
   * estar concluída (com a página, ou com a resposta que a conclui).
   */
  examples: LessonExample[];
  /** Avisos de conquistas por fechar. */
  milestones: NewMilestone[];
  /** Conquistas ganhas nesta visita. */
  earnedMilestones: NewMilestone[];
  canSubmit: boolean;
  start: () => void;
  goTo: (index: number) => void;
  setDraft: (draft: DraftAnswer) => void;
  submit: () => Promise<void>;
  retry: () => void;
  /** Recomeça o exercício atual com a resposta vazia (para rever um exercício já resolvido). */
  redo: () => void;
  /** Avança para o próximo exercício por resolver (ou para o fim). */
  next: () => void;
  finish: () => void;
  backToIntro: () => void;
  revealHint: () => void;
  /**
   * Mostra a solução e a explicação depois de uma resposta errada. Na app pede-a ao servidor
   * (fica registado); na pré-visualização já veio com a correção.
   */
  showSolution: () => void;
  dismissMilestone: (key: string) => void;
};

const SessionContext = createContext<ExerciseSession | null>(null);

const NETWORK_ERROR = "Não foi possível verificar a resposta. Confirma a ligação e tenta outra vez.";
const REVEAL_NETWORK_ERROR = "Não foi possível mostrar a solução. Confirma a ligação e tenta outra vez.";

function syncUrl(exerciseId: string | null) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (exerciseId) url.searchParams.set("exercicio", exerciseId);
  else url.searchParams.delete("exercicio");
  window.history.replaceState(window.history.state, "", url);
}

export function ExerciseSessionProvider({
  lesson,
  grade,
  reveal,
  mode,
  initialExerciseId,
  children,
}: {
  lesson: PlayerLessonView;
  grade: GradeAction;
  /** Pede a solução depois de errar (app). Sem ela, só se mostra a solução que veio na correção. */
  reveal?: RevealAction;
  mode: "app" | "preview";
  /** Começa diretamente neste exercício (ex.: `?exercicio=<id>`). */
  initialExerciseId?: string | null;
  children: ReactNode;
}) {
  const exercises = lesson.exercises;
  const [state, dispatch] = useReducer(reducer, null, (): State => {
    const startIndex = initialExerciseId ? exercises.findIndex((e) => e.id === initialExerciseId) : -1;
    return {
      phase: startIndex >= 0 ? "exercise" : "intro",
      index: Math.max(0, startIndex),
      entries: Object.fromEntries(exercises.map((e) => [e.id, makeEntry(e)])),
      milestones: [],
      earned: [],
      lessonCompleted: false,
      nextLessonId: null,
      examples: lesson.examples,
    };
  });

  // Referência estável ao estado mais recente, para as callbacks assíncronas.
  const stateRef = useRef(state);
  useLayoutEffect(() => {
    stateRef.current = state;
  }, [state]);
  // Evita enviar duas vezes a mesma resposta (ex.: duplo clique antes de o botão ficar desativado).
  const inFlight = useRef(false);
  const revealInFlight = useRef(false);

  const exercise = state.phase === "exercise" ? (exercises[state.index] ?? null) : null;
  const entry = exercise ? (state.entries[exercise.id] ?? null) : null;
  const solvedCount = exercises.filter((e) => state.entries[e.id]?.solved).length;
  const allSolved = exercises.length > 0 && solvedCount === exercises.length;

  const goTo = useCallback(
    (index: number) => {
      const target = exercises[index];
      if (!target) return;
      dispatch({ type: "goto", index });
      syncUrl(target.id);
    },
    [exercises],
  );

  const start = useCallback(() => {
    const firstOpen = exercises.findIndex((e) => !stateRef.current.entries[e.id]?.solved);
    goTo(firstOpen >= 0 ? firstOpen : 0);
  }, [exercises, goTo]);

  const finish = useCallback(() => {
    dispatch({ type: "phase", phase: "done" });
    syncUrl(null);
  }, []);

  const backToIntro = useCallback(() => {
    dispatch({ type: "phase", phase: "intro" });
    syncUrl(null);
  }, []);

  const next = useCallback(() => {
    const s = stateRef.current;
    const n = exercises.length;
    for (let step = 1; step < n; step++) {
      const i = (s.index + step) % n;
      if (!s.entries[exercises[i]!.id]?.solved) {
        goTo(i);
        return;
      }
    }
    // Tudo resolvido. Se a pessoa está a rever exercícios já feitos, segue para o próximo da lista.
    const current = exercises[s.index];
    if (current && s.entries[current.id]?.solvedBefore && s.index < n - 1) goTo(s.index + 1);
    else finish();
  }, [exercises, goTo, finish]);

  const setDraft = useCallback(
    (draft: DraftAnswer) => {
      const current = exercises[stateRef.current.index];
      if (current) dispatch({ type: "draft", id: current.id, draft });
    },
    [exercises],
  );

  const submit = useCallback(async () => {
    const s = stateRef.current;
    const current = exercises[s.index];
    const currentEntry = current ? s.entries[current.id] : undefined;
    if (!current || !currentEntry || s.phase !== "exercise" || currentEntry.status !== "idle") return;
    if (!isAnswerComplete(current, currentEntry.draft) || inFlight.current) return;
    inFlight.current = true;
    const answer = currentEntry.draft;
    dispatch({ type: "submitting", id: current.id, answer });
    try {
      const response = await grade(current.id, answer);
      if (response.ok) dispatch({ type: "result", id: current.id, result: response.result });
      else dispatch({ type: "error", id: current.id, error: response.error });
    } catch {
      dispatch({ type: "error", id: current.id, error: NETWORK_ERROR });
    } finally {
      inFlight.current = false;
    }
  }, [exercises, grade]);

  const retry = useCallback(() => {
    const current = exercises[stateRef.current.index];
    if (current) dispatch({ type: "retry", id: current.id });
  }, [exercises]);

  const redo = useCallback(() => {
    const current = exercises[stateRef.current.index];
    if (current) dispatch({ type: "redo", id: current.id, draft: initialDraft(current) });
  }, [exercises]);

  const revealHint = useCallback(() => {
    const current = exercises[stateRef.current.index];
    if (current) dispatch({ type: "hint", id: current.id, max: current.hints.length });
  }, [exercises]);

  const showSolution = useCallback(() => {
    const current = exercises[stateRef.current.index];
    const currentEntry = current ? stateRef.current.entries[current.id] : undefined;
    if (!current || !currentEntry || currentEntry.status !== "answered" || !currentEntry.result) return;
    // A correção já trouxe a solução (acertou, ou pré-visualização).
    if (currentEntry.result.solution) {
      dispatch({ type: "show-solution", id: current.id });
      return;
    }
    // Já foi pedida nesta visita.
    if (currentEntry.revealedSolution) {
      dispatch({ type: "revealed", id: current.id, solution: currentEntry.revealedSolution });
      return;
    }
    if (!reveal) {
      dispatch({ type: "reveal-error", id: current.id, error: REVEAL_NETWORK_ERROR });
      return;
    }
    if (revealInFlight.current) return;
    revealInFlight.current = true;
    dispatch({ type: "revealing", id: current.id });
    void reveal(current.id)
      .then((response) => {
        if (response.ok) dispatch({ type: "revealed", id: current.id, solution: response.solution });
        else dispatch({ type: "reveal-error", id: current.id, error: response.error });
      })
      .catch(() => dispatch({ type: "reveal-error", id: current.id, error: REVEAL_NETWORK_ERROR }))
      .finally(() => {
        revealInFlight.current = false;
      });
  }, [exercises, reveal]);

  const dismissMilestone = useCallback((key: string) => dispatch({ type: "dismiss-milestone", key }), []);

  const value = useMemo<ExerciseSession>(
    () => ({
      mode,
      lesson,
      phase: state.phase,
      index: state.index,
      total: exercises.length,
      exercise,
      entry,
      entries: state.entries,
      solvedCount,
      allSolved,
      lessonCompleted: state.lessonCompleted,
      nextLessonId: state.nextLessonId,
      examples: state.examples,
      milestones: state.milestones,
      earnedMilestones: state.earned,
      canSubmit: Boolean(exercise && entry && entry.status === "idle" && isAnswerComplete(exercise, entry.draft)),
      start,
      goTo,
      setDraft,
      submit,
      retry,
      redo,
      next,
      finish,
      backToIntro,
      revealHint,
      showSolution,
      dismissMilestone,
    }),
    [
      mode,
      lesson,
      state,
      exercises.length,
      exercise,
      entry,
      solvedCount,
      allSolved,
      start,
      goTo,
      setDraft,
      submit,
      retry,
      redo,
      next,
      finish,
      backToIntro,
      revealHint,
      showSolution,
      dismissMilestone,
    ],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

/** Estado da sessão de exercícios. Tem de ser usado dentro de <ExerciseSessionProvider>. */
export function useExerciseSession(): ExerciseSession {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useExerciseSession tem de ser usado dentro de <ExerciseSessionProvider>.");
  return ctx;
}

/** Igual a useExerciseSession, mas devolve null fora de uma lição (para painéis partilhados). */
export function useOptionalExerciseSession(): ExerciseSession | null {
  return useContext(SessionContext);
}
