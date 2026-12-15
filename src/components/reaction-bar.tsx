"use client";

import { useOptimistic, useState, useTransition, type ReactNode } from "react";
import { toggleReaction } from "@/app/(focus)/comunidade/actions";
import { cn } from "@/lib/cn";

export type ReactionItem = {
  kind: string;
  label: string;
  emoji: string;
  description: string;
  count: number;
  mine: boolean;
};

/**
 * Reações significativas de uma publicação, com atualização otimista.
 * `readOnly` mostra só as contagens (ex.: a própria publicação).
 */
export function ReactionBar({
  postId,
  items,
  readOnly = false,
  trailing,
  className,
}: {
  postId: string;
  items: ReactionItem[];
  readOnly?: boolean;
  trailing?: ReactNode;
  className?: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const [optimistic, applyToggle] = useOptimistic(items, (state, kind: string) =>
    state.map((i) => (i.kind === kind ? { ...i, mine: !i.mine, count: Math.max(0, i.count + (i.mine ? -1 : 1)) } : i)),
  );

  function toggle(kind: string) {
    setError(null);
    startTransition(async () => {
      applyToggle(kind);
      try {
        const res = await toggleReaction(postId, kind);
        if (!res.ok) setError(res.error ?? "Não foi possível reagir. Tenta outra vez.");
      } catch {
        setError("Não foi possível reagir. Verifica a ligação e tenta outra vez.");
      }
    });
  }

  const visible = readOnly ? optimistic.filter((i) => i.count > 0) : optimistic;

  return (
    <div className={cn("relative z-10", className)}>
      <div className="flex flex-wrap items-center gap-2">
        {visible.map((item) => {
          const text = item.count > 0 ? `${item.label} · ${item.count}` : item.label;
          const chip = cn(
            "inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-[15px] font-medium transition",
            item.mine ? "border-leaf bg-leaf-soft text-leaf" : "border-line bg-white text-ink",
          );
          if (readOnly) {
            return (
              <span key={item.kind} className={chip} title={item.description}>
                <span aria-hidden>{item.emoji}</span>
                {text}
              </span>
            );
          }
          return (
            <button
              key={item.kind}
              type="button"
              aria-pressed={item.mine}
              title={item.description}
              aria-label={`${item.label} (${item.description}), ${item.count} ${item.count === 1 ? "reação" : "reações"}`}
              onClick={() => toggle(item.kind)}
              className={cn(
                chip,
                "hover:border-leaf/50 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf",
              )}
            >
              <span aria-hidden>{item.emoji}</span>
              {text}
            </button>
          );
        })}
        {trailing}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
