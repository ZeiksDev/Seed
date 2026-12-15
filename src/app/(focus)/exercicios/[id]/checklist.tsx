"use client";

import { useOptimistic, useState, useTransition } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { toggleStep } from "./actions";

type Step = { text: string; done: boolean };

/** Checklist "Experimenta": cada toque fica guardado (com atualização otimista). */
export function Checklist({ exerciseId, steps }: { exerciseId: string; steps: Step[] }) {
  const [optimistic, setOptimistic] = useOptimistic(steps, (state, change: { index: number; done: boolean }) =>
    state.map((s, i) => (i === change.index ? { ...s, done: change.done } : s)),
  );
  const [, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function toggle(index: number, done: boolean) {
    setError(null);
    startTransition(async () => {
      setOptimistic({ index, done });
      const res = await toggleStep(exerciseId, index, done);
      if (res.error) setError(res.error);
    });
  }

  if (optimistic.length === 0) {
    return <p className="text-[15px] text-muted">Experimenta à tua maneira — não há passos fixos neste exercício.</p>;
  }

  return (
    <>
      <ul className="space-y-1">
        {optimistic.map((step, i) => (
          <li key={i}>
            <button
              type="button"
              role="checkbox"
              aria-checked={step.done}
              onClick={() => toggle(i, !step.done)}
              className="flex w-full items-start gap-3 rounded-xl px-1 py-1.5 text-left transition hover:bg-leaf-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
            >
              <span
                aria-hidden
                className={cn(
                  "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md border-2 transition",
                  step.done ? "border-leaf bg-leaf text-white" : "border-ink/40 bg-white",
                )}
              >
                {step.done && <Check className="size-4" strokeWidth={3} />}
              </span>
              <span className={cn("text-[16px] leading-snug", step.done ? "text-muted" : "text-ink")}>{step.text}</span>
            </button>
          </li>
        ))}
      </ul>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </>
  );
}
