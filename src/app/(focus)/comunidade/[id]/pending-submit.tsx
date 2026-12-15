"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

/** Botão de submissão com estado pendente (para formulários com Server Actions). */
export function PendingSubmit({
  children,
  pendingLabel,
  className,
  pressed,
}: {
  children: ReactNode;
  pendingLabel: string;
  className?: string;
  pressed?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-pressed={pressed} className={className}>
      {pending ? pendingLabel : children}
    </button>
  );
}
