"use client";

import { useState, useTransition } from "react";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui";
import { addHobbyAction } from "../actions";

/** Adiciona o passatempo aos passatempos da pessoa (a página atualiza-se a seguir). */
export function AddHobbyButton({ slug, name }: { slug: string; name: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div>
      <Button
        onClick={() =>
          startTransition(async () => {
            setError(null);
            try {
              const result = await addHobbyAction(slug);
              if (!result.ok) setError(result.error);
            } catch {
              setError("Não foi possível adicionar o passatempo. Confirma a ligação e tenta outra vez.");
            }
          })
        }
        disabled={pending}
        aria-busy={pending}
      >
        {pending ? (
          <Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden />
        ) : (
          <Plus className="size-5" aria-hidden />
        )}
        {pending ? "A adicionar…" : "Adicionar aos meus passatempos"}
      </Button>
      <p className="sr-only" aria-live="polite">
        {pending ? `A adicionar ${name}…` : ""}
      </p>
      {error && (
        <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[15px] text-red-800">
          {error}
        </p>
      )}
    </div>
  );
}
