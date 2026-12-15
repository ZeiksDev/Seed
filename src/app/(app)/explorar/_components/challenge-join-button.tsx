"use client";

import { useOptimistic, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { toggleChallenge } from "../actions";

/**
 * Participar / A participar ✓ num desafio Crescer Juntos.
 * `tone="onGreen"` para o cartão verde de Explorar; `tone="default"` para fundos claros.
 */
export function ChallengeJoinButton({
  slug,
  title,
  joined,
  tone = "default",
  className,
}: {
  slug: string;
  title: string;
  joined: boolean;
  tone?: "onGreen" | "default";
  className?: string;
}) {
  const [optimistic, setOptimistic] = useOptimistic(joined);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function onClick() {
    const next = !optimistic;
    setError(null);
    startTransition(async () => {
      setOptimistic(next);
      try {
        const res = await toggleChallenge({ slug, join: next });
        if (!res.ok) setError(res.error);
      } catch {
        setError("Não foi possível atualizar. Verifica a ligação e tenta outra vez.");
      }
    });
  }

  const styles =
    tone === "onGreen"
      ? optimistic
        ? "border-white/60 bg-white/15 text-white hover:bg-white/25"
        : "border-white bg-white text-ink hover:bg-cream"
      : optimistic
        ? "border-leaf-soft bg-leaf-soft text-leaf hover:bg-leaf-mist"
        : "border-leaf bg-leaf text-white hover:bg-leaf-dark";

  return (
    <div className={className}>
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        aria-pressed={optimistic}
        aria-busy={pending}
        aria-label={optimistic ? `A participar em “${title}”. Carrega para sair do desafio.` : `Participar em “${title}”`}
        className={cn(
          "inline-flex h-12 items-center justify-center gap-2 rounded-full border px-6 text-[16px] font-semibold transition active:scale-[0.98] disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2",
          tone === "onGreen" ? "focus-visible:outline-white" : "focus-visible:outline-leaf",
          styles,
        )}
      >
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {optimistic ? "A participar ✓" : "Participar"}
      </button>
      {error && (
        <p role="alert" className={cn("mt-2 text-[14px]", tone === "onGreen" ? "text-white" : "text-red-700")}>
          {error}
        </p>
      )}
    </div>
  );
}
