"use client";

import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui";
import { ActionFeedback } from "./action-feedback";
import type { Feedback } from "./use-admin-action";

/** Rodapé fixo dos formulários: guardar, estado de alterações e mensagem de resultado. */
export function FormFooter({
  pending,
  dirty,
  feedback,
  submitLabel,
  errorCount,
}: {
  pending: boolean;
  dirty: boolean;
  feedback: Feedback;
  submitLabel: string;
  errorCount: number;
}) {
  return (
    <div className="sticky bottom-0 z-20 -mx-4 mt-6 border-t border-line bg-cream/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:px-4 pb-safe">
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="md" disabled={pending}>
          {pending ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : <Save className="size-4" aria-hidden />}
          {pending ? "A guardar…" : submitLabel}
        </Button>
        <span className="text-[13px] text-muted" aria-live="polite">
          {errorCount > 0
            ? `${errorCount} ${errorCount === 1 ? "campo precisa" : "campos precisam"} de atenção.`
            : dirty
              ? "Alterações por guardar."
              : ""}
        </span>
        <ActionFeedback feedback={feedback} className="basis-full sm:basis-auto" />
      </div>
    </div>
  );
}
