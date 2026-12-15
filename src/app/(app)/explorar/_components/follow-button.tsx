"use client";

import { useOptimistic, useState, useTransition } from "react";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { toggleFollow } from "../actions";

/** Botão Seguir / A seguir com atualização otimista. */
export function FollowButton({
  userId,
  name,
  following,
  size = "sm",
  fullWidth = false,
  className,
}: {
  userId: string;
  name: string;
  following: boolean;
  size?: "sm" | "md";
  fullWidth?: boolean;
  className?: string;
}) {
  const [optimistic, setOptimistic] = useOptimistic(following);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function onClick() {
    const next = !optimistic;
    setError(null);
    startTransition(async () => {
      setOptimistic(next);
      try {
        const res = await toggleFollow({ userId, follow: next });
        if (!res.ok) setError(res.error);
      } catch {
        setError("Não foi possível atualizar. Verifica a ligação e tenta outra vez.");
      }
    });
  }

  return (
    <div className={cn("flex shrink-0 flex-col", fullWidth ? "items-stretch" : "items-end", className)}>
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        aria-pressed={optimistic}
        aria-busy={pending}
        aria-label={optimistic ? `Deixar de seguir ${name}` : `Seguir ${name}`}
        className={cn(
          "inline-flex items-center justify-center gap-1.5 rounded-full border font-semibold transition active:scale-[0.98] disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf",
          size === "sm" ? "h-11 px-5 text-[15px]" : "h-12 px-6 text-[16px]",
          fullWidth && "w-full",
          optimistic
            ? "border-leaf-soft bg-leaf-soft text-leaf hover:bg-leaf-mist"
            : "border-line bg-white text-ink shadow-[var(--shadow-card)] hover:border-leaf/40",
        )}
      >
        {pending ? (
          <Loader2 className="size-4 animate-spin" aria-hidden />
        ) : (
          optimistic && <Check className="size-4" aria-hidden />
        )}
        {optimistic ? "A seguir" : "Seguir"}
      </button>
      {error && (
        <p role="alert" className={cn("mt-1 text-[13px] text-red-700", fullWidth ? "text-center" : "max-w-[220px] text-right")}>
          {error}
        </p>
      )}
    </div>
  );
}
