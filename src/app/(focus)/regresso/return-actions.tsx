"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { buttonClass } from "@/components/ui";
import { cn } from "@/lib/cn";
import { leaveReturnScreen } from "./actions";

function IntentButton({ intent, label, variant }: { intent: string; label: string; variant: "primary" | "secondary" | "link" }) {
  const { pending, data } = useFormStatus();
  const mine = pending && data?.get("intent") === intent;
  return (
    <button
      type="submit"
      name="intent"
      value={intent}
      disabled={pending}
      aria-busy={mine}
      className={
        variant === "link"
          ? cn(
              "mx-auto block rounded-lg px-3 py-2 text-[15px] font-semibold text-leaf underline-offset-4 hover:underline disabled:opacity-60",
              "focus-visible:outline-2 focus-visible:outline-leaf",
            )
          : buttonClass(variant, "lg")
      }
    >
      {mine && <Loader2 className="size-5 animate-spin" aria-hidden />}
      {label}
    </button>
  );
}

/** Os três caminhos do regresso. Todos registam que as boas-vindas foram vistas. */
export function ReturnActions({ hasLastWork }: { hasLastWork: boolean }) {
  return (
    <form action={leaveReturnScreen} className="flex flex-col gap-3">
      {hasLastWork && <IntentButton intent="continuar" label="Continuar de onde parei" variant="primary" />}
      <IntentButton intent="novo" label="Um desafio curto agora" variant={hasLastWork ? "secondary" : "primary"} />
      <IntentButton intent="explorar" label="Só quero dar uma vista de olhos" variant="link" />
    </form>
  );
}
