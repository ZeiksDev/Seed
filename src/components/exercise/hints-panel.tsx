"use client";

import { Lightbulb } from "lucide-react";
import { useExerciseSession } from "./session";

/**
 * "Pistas do exercício": as pistas escritas no backoffice, reveladas uma a uma pela pessoa.
 * Não é um assistente — só mostra o conteúdo que já existe no exercício.
 */
export function HintsPanel() {
  const { exercise, entry, revealHint, phase } = useExerciseSession();

  return (
    <section aria-labelledby="pistas-titulo" className="rounded-[var(--radius-card)] bg-white p-5 shadow-[var(--shadow-card)]">
      <h2 id="pistas-titulo" className="flex items-center gap-2 text-[16px] font-bold text-ink">
        <Lightbulb className="size-5 text-sun-ink" aria-hidden />
        Pistas do exercício
      </h2>

      {phase !== "exercise" || !exercise || !entry ? (
        <p className="mt-2 text-[14.5px] leading-snug text-muted">Quando estiveres num exercício, as pistas aparecem aqui, uma de cada vez.</p>
      ) : exercise.hints.length === 0 ? (
        <p className="mt-2 text-[14.5px] leading-snug text-muted">Este exercício não tem pistas. Lê o enunciado com calma e experimenta.</p>
      ) : (
        <>
          <ol className="mt-3 space-y-2" aria-live="polite">
            {exercise.hints.slice(0, entry.revealedHints).map((hint, i) => (
              <li key={`${exercise.id}-${i}`} className="motion-slide-up rounded-2xl bg-sun px-4 py-3">
                <span className="mb-1 inline-flex rounded-full bg-white/70 px-2.5 py-0.5 text-[12px] font-semibold text-sun-ink">
                  Pista {i + 1} de {exercise.hints.length}
                </span>
                <p className="text-[15px] leading-snug text-ink">{hint}</p>
              </li>
            ))}
          </ol>
          {entry.revealedHints < exercise.hints.length ? (
            <button
              type="button"
              onClick={revealHint}
              className="motion-press mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 text-[15px] font-semibold text-ink hover:bg-cream-dark/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
            >
              {entry.revealedHints === 0 ? "Mostrar a primeira pista" : "Mostrar outra pista"}
              <span className="text-[13px] font-medium text-muted">
                ({entry.revealedHints + 1} de {exercise.hints.length})
              </span>
            </button>
          ) : (
            <p className="mt-3 text-[14px] text-muted">Já viste todas as pistas deste exercício.</p>
          )}
        </>
      )}
    </section>
  );
}
