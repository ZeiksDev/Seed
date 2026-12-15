"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

/** Botão de submissão com estado pendente. */
export function SubmitButton({ children, pendingLabel, className }: { children: ReactNode; pendingLabel: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? pendingLabel : children}
    </button>
  );
}
