"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { moveContentAction } from "@/app/admin/actions";
import { cn } from "@/lib/cn";
import { useAdminAction } from "./use-admin-action";

const btn =
  "inline-flex size-9 items-center justify-center rounded-lg border border-line bg-white text-ink-soft transition hover:bg-cream-dark/40 active:scale-[0.96] disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf";

/** Mover para cima/baixo (reordena numa transação no servidor). */
export function MoveButtons({
  kind,
  id,
  label,
  isFirst,
  isLast,
}: {
  kind: "hobby" | "lesson" | "exercise";
  id: string;
  label: string;
  isFirst: boolean;
  isLast: boolean;
}) {
  const { run, pending, feedback } = useAdminAction();
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        className={btn}
        aria-label={`Mover «${label}» para cima`}
        disabled={pending || isFirst}
        onClick={() => run(() => moveContentAction({ kind, id, direction: "up" }))}
      >
        <ArrowUp className="size-4" aria-hidden />
      </button>
      <button
        type="button"
        className={btn}
        aria-label={`Mover «${label}» para baixo`}
        disabled={pending || isLast}
        onClick={() => run(() => moveContentAction({ kind, id, direction: "down" }))}
      >
        <ArrowDown className="size-4" aria-hidden />
      </button>
      <span role="status" aria-live="polite" className={cn(feedback?.tone === "error" ? "text-[12px] text-red-700" : "sr-only")}>
        {feedback?.tone === "error" ? feedback.text : feedback?.text ?? ""}
      </span>
    </div>
  );
}
