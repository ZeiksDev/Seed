"use client";

import { useFormStatus } from "react-dom";
import { Plus } from "lucide-react";
import { buttonClass } from "@/components/ui";

export function NewConversationButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className={buttonClass("primary", "lg")}>
      <Plus className="size-5" aria-hidden />
      {pending ? "A abrir…" : "Nova pergunta"}
    </button>
  );
}
