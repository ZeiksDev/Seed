"use client";

import { useActionState, useState } from "react";
import { Button, FormError, textareaClass } from "@/components/ui";
import { finishExercise, type ExerciseFormState } from "./actions";
import { BottomBar } from "./bottom-bar";

/** Fase Refletir: uma pergunta, uma resposta livre, concluir. */
export function ReflectForm({
  exerciseId,
  prompt,
  initialReflection,
  submitLabel,
}: {
  exerciseId: string;
  prompt: string;
  initialReflection: string;
  submitLabel: string;
}) {
  const [state, action, pending] = useActionState<ExerciseFormState, FormData>(finishExercise, {});
  // Controlado: o React 19 repõe campos com defaultValue quando a ação termina, mesmo com erro.
  const [reflection, setReflection] = useState(initialReflection);

  return (
    <form action={action}>
      <input type="hidden" name="id" value={exerciseId} />
      <FormError message={state.error} />
      <label className="block">
        <span className="mb-1.5 block text-[16px] font-semibold leading-snug text-ink">{prompt}</span>
        <textarea
          name="reflection"
          rows={6}
          maxLength={2000}
          value={reflection}
          onChange={(e) => setReflection(e.target.value)}
          placeholder="Escreve o que te vier à cabeça. Ninguém mais vê isto."
          className={textareaClass}
        />
      </label>
      <p className="mt-2 text-[14px] text-muted">Refletir ajuda a lembrar o que aprendeste. Uma frase já chega.</p>
      <BottomBar>
        <Button type="submit" disabled={pending} aria-busy={pending}>
          {pending ? "A concluir…" : submitLabel}
        </Button>
      </BottomBar>
    </form>
  );
}
