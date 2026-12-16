"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { buttonClass } from "@/components/ui";
import { joinGroup, type GroupActionState } from "./actions";

/** Botão que junta a pessoa ao grupo Crescer Juntos da sua lição atual num passatempo. */
export function JoinGroupButton({
  hobbySlug,
  label,
  variant = "primary",
  className,
}: {
  hobbySlug: string;
  label: string;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  const [state, action, pending] = useActionState<GroupActionState, FormData>(joinGroup, {});
  return (
    <form action={action} className={className}>
      <input type="hidden" name="hobby" value={hobbySlug} />
      <button type="submit" disabled={pending} aria-busy={pending} className={buttonClass(variant, "md", undefined, { fullWidth: true })}>
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {pending ? "A procurar grupo…" : label}
      </button>
      {state.error && (
        <p role="alert" className="mt-2 text-[14px] text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}
