"use client";

import { CheckCircle2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Feedback } from "./use-admin-action";

/** Região sempre presente (aria-live) para anunciar o resultado das ações. */
export function ActionFeedback({ feedback, className }: { feedback: Feedback; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={cn(!feedback && "sr-only", className)}>
      {feedback && (
        <p
          className={cn(
            "animate-pop inline-flex items-start gap-1.5 rounded-xl px-3 py-2 text-[14px] font-medium leading-snug",
            feedback.tone === "ok" ? "bg-leaf-soft text-leaf-dark" : "bg-red-50 text-red-800",
          )}
        >
          {feedback.tone === "ok" ? (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
          ) : (
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          )}
          <span>{feedback.text}</span>
        </p>
      )}
    </div>
  );
}
