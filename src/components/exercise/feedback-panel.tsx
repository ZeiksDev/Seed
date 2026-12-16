"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { CheckCircle2, Eye, Lightbulb, Loader2, RotateCcw, XCircle } from "lucide-react";
import type { SolutionView } from "@/lib/exercises/grade";
import { cn } from "@/lib/cn";
import { CodeDiff } from "./code-editor";
import { RichText } from "./rich-text";
import type { ExerciseEntry } from "./session";
import type { PlayerResult, SessionExercise } from "./types";
import { useReducedMotion } from "./use-reduced-motion";

const CORRECT_TITLES = ["Certo!", "Muito bem!", "Exatamente!", "Isso mesmo!"];

function partsSummary(exercise: SessionExercise, result: PlayerResult): string | null {
  if (!result.parts) return null;
  const right = result.parts.filter(Boolean).length;
  const total = result.parts.length;
  if (exercise.type === "order_steps") return `${right} de ${total} passos estão na posição certa.`;
  if (exercise.type === "fill_blank") return total > 1 ? `${right} de ${total} lacunas estão certas.` : null;
  return null;
}

/** Solução e explicação, adaptadas ao tipo de exercício. */
function SolutionDetails({ exercise, result, solution: s }: { exercise: SessionExercise; result: PlayerResult; solution: SolutionView }) {
  let detail: ReactNode = null;
  if (s.type === "order_steps" && exercise.type === "order_steps") {
    const text = (id: string) => exercise.steps.find((x) => x.id === id)?.text ?? id;
    detail = (
      <div>
        <p className="mb-1.5 text-[14px] font-semibold text-ink">Ordem certa</p>
        <ol className="list-decimal space-y-1 pl-5 text-[15px] text-ink-soft marker:font-semibold marker:text-leaf">
          {s.order.map((id) => (
            <li key={id}>{text(id)}</li>
          ))}
        </ol>
      </div>
    );
  } else if (s.type === "fix_snippet" && exercise.code) {
    detail = (
      <div>
        <p className="mb-1.5 text-[14px] font-semibold text-ink">Código corrigido</p>
        <CodeDiff before={exercise.code} after={s.fixedCode} language={exercise.language} />
      </div>
    );
  } else if (s.type === "fill_blank") {
    detail = (
      <div>
        <p className="mb-1.5 text-[14px] font-semibold text-ink">{s.values.length > 1 ? "Respostas certas" : "Resposta certa"}</p>
        <ul className="flex flex-wrap gap-2">
          {s.values.map((v, i) => (
            <li key={i} className="rounded-lg bg-white px-2 py-1 font-mono text-[14px] text-ink">
              {s.values.length > 1 && <span className="mr-1.5 font-sans text-[12px] font-semibold text-muted">{i + 1}.</span>}
              {v}
            </li>
          ))}
        </ul>
      </div>
    );
  } else if (s.type === "predict_output" && s.answerText) {
    detail = (
      <p className="text-[15px] text-ink-soft">
        Resposta esperada: <code className="rounded-md bg-white px-1.5 py-0.5 font-mono text-[14px] text-ink">{s.answerText}</code>
      </p>
    );
  } else if (s.type === "multiple_choice" || s.type === "predict_output" || s.type === "fix_snippet") {
    detail = <p className="text-[14px] text-muted">A resposta certa está marcada a verde no exercício.</p>;
  }

  return (
    <div className="mt-4 space-y-4 border-t border-ink/10 pt-4">
      <div>
        <p className="mb-1 text-[14px] font-semibold text-ink">Porquê?</p>
        <RichText text={result.explanation} className="text-[15px]" />
      </div>
      {detail}
    </div>
  );
}

/**
 * Feedback imediato depois de responder: certo/errado, explicação da opção escolhida,
 * explicação geral e solução (à primeira se acertou; a pedido se errou).
 * Usar com `key={entry.resultKey}` para a animação correr a cada resposta.
 */
export function FeedbackPanel({
  exercise,
  entry,
  onShowSolution,
  hintsLeft,
  onHint,
  onRedo,
}: {
  exercise: SessionExercise;
  entry: ExerciseEntry;
  onShowSolution: () => void;
  hintsLeft: number;
  onHint?: () => void;
  /** Recomeçar o exercício (só depois de acertar). */
  onRedo?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const result = entry.result;

  // Traz o feedback para a vista (útil no telemóvel, onde fica abaixo da resposta).
  useEffect(() => {
    ref.current?.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
  }, [entry.resultKey, reduced]);

  if (!result) return null;
  const correct = result.correct;
  const summary = partsSummary(exercise, result);
  const title = correct ? CORRECT_TITLES[entry.resultKey % CORRECT_TITLES.length] : "Ainda não está certo";

  return (
    <div
      ref={ref}
      className={cn(
        "mt-5 scroll-mb-40 rounded-[var(--radius-card)] p-5",
        correct ? "motion-correct bg-leaf-soft" : "motion-wrong bg-peach",
      )}
    >
      <div role="status" aria-live="polite" aria-atomic="true">
        <p className={cn("flex items-center gap-2 text-[19px] font-bold", correct ? "text-leaf-dark" : "text-peach-ink")}>
          {correct ? <CheckCircle2 className="size-6" aria-hidden /> : <XCircle className="size-6" aria-hidden />}
          {title}
        </p>
        {result.feedback && <p className="mt-2 text-[15.5px] leading-snug text-ink">{result.feedback}</p>}
        {summary && <p className="mt-2 text-[15px] text-ink-soft">{summary}</p>}
        {correct && entry.sessionAttempts > 1 && (
          <p className="mt-2 text-[15px] text-ink-soft">Acertaste à {entry.sessionAttempts}.ª tentativa — boa persistência.</p>
        )}
        {correct && result.firstSolve === false && entry.solvedBefore && (
          <p className="mt-2 text-[14px] text-muted">Já tinhas resolvido este exercício; a revisão também conta para fixar.</p>
        )}
        {!correct && !entry.solutionShown && (
          <p className="mt-2 text-[15px] text-ink-soft">
            Corrige a tua resposta e tenta outra vez{hintsLeft > 0 ? ", ou pede uma pista" : ""}. Se preferires, podes ver a solução.
          </p>
        )}
      </div>

      {!correct && !entry.solutionShown && (
        <div className="mt-3 flex flex-wrap gap-2">
          {hintsLeft > 0 && onHint && (
            <button
              type="button"
              onClick={onHint}
              className="motion-press inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-[14px] font-semibold text-ink hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
            >
              <Lightbulb className="size-4 text-sun-ink" aria-hidden /> Ver uma pista
            </button>
          )}
          <button
            type="button"
            onClick={onShowSolution}
            disabled={entry.revealing}
            aria-busy={entry.revealing}
            className="motion-press inline-flex h-9 items-center gap-1.5 rounded-full bg-white/60 px-3.5 text-[14px] font-semibold text-ink-soft hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf disabled:cursor-wait disabled:opacity-70"
          >
            {entry.revealing ? (
              <>
                <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> A carregar a solução…
              </>
            ) : (
              <>
                <Eye className="size-4" aria-hidden /> Mostrar a solução
              </>
            )}
          </button>
        </div>
      )}
      {!correct && !entry.solutionShown && entry.revealError && (
        <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[14px] text-red-800">
          {entry.revealError}
        </p>
      )}

      {(correct || entry.solutionShown) && result.solution && <SolutionDetails exercise={exercise} result={result} solution={result.solution} />}

      {correct && onRedo && (
        <button
          type="button"
          onClick={onRedo}
          className="motion-press mt-4 inline-flex h-9 items-center gap-1.5 rounded-full bg-white/70 px-3.5 text-[14px] font-semibold text-ink-soft hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
        >
          <RotateCcw className="size-4" aria-hidden /> Refazer este exercício
        </button>
      )}
    </div>
  );
}
