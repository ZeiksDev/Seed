"use client";

import { cn } from "@/lib/cn";
import { useExerciseSession } from "./session";

/** Indicador de passos: um segmento por exercício (resolvido, atual, por fazer). Cada um leva ao exercício. */
export function StepIndicator() {
  const { lesson, index, phase, entries, goTo, total, solvedCount } = useExerciseSession();
  return (
    <nav aria-label="Exercícios da lição" className="mb-5">
      <div className="mb-2 flex items-baseline justify-between gap-3 text-[14px]">
        <span className="font-semibold text-ink">
          {phase === "exercise" ? `Exercício ${index + 1} de ${total}` : `${total} exercícios`}
        </span>
        <span className="text-muted">
          {solvedCount} de {total} resolvidos
        </span>
      </div>
      <ol className="flex gap-1.5">
        {lesson.exercises.map((ex, i) => {
          const solved = entries[ex.id]?.solved ?? false;
          const current = phase === "exercise" && i === index;
          return (
            <li key={ex.id} className="flex-1">
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-current={current ? "step" : undefined}
                aria-label={`Exercício ${i + 1}: ${ex.title}${solved ? " (resolvido)" : ""}`}
                className="group block w-full rounded-full py-2 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-leaf"
              >
                <span
                  className={cn(
                    "motion-press block h-2 rounded-full",
                    solved ? "bg-leaf" : current ? "bg-sprout/70" : "bg-cream-dark group-hover:bg-line",
                    current && "ring-2 ring-leaf ring-offset-2 ring-offset-cream",
                  )}
                />
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
