"use client";

import { useState, useTransition } from "react";
import { completeStageAction } from "./actions";

/**
 * "Concluir esta etapa": a pessoa decide quando avançar.
 * Pede confirmação em linha (sem janelas bruscas) antes de chamar a Server Action.
 */
export function CompleteStageButton({ stageId, stageTitle }: { stageId: string; stageTitle: string }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => {
          setError(null);
          setConfirming(true);
        }}
        className="rounded-md text-[14px] font-semibold text-leaf underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
      >
        Concluir esta etapa
      </button>
    );
  }

  return (
    <div role="group" aria-label="Confirmar conclusão da etapa" className="rounded-2xl bg-leaf-mist p-3.5">
      <p className="text-[14px] leading-snug text-ink-soft">
        Sentes que já podes seguir em frente depois de “{stageTitle}”? Podes sempre voltar aos exercícios desta etapa.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const res = await completeStageAction(stageId);
              if (!res.ok) setError(res.error ?? "Não foi possível concluir a etapa. Tenta outra vez.");
              else setConfirming(false);
            })
          }
          className="inline-flex h-9 items-center rounded-full bg-leaf px-4 text-[14px] font-semibold text-white transition hover:bg-leaf-dark disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
        >
          {pending ? "A concluir…" : "Sim, avançar"}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => setConfirming(false)}
          className="inline-flex h-9 items-center rounded-full border border-line bg-white px-4 text-[14px] font-semibold text-ink transition hover:bg-cream-dark/40 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
        >
          Ainda não
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-[13px] text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
