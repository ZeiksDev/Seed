"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button, inputClass } from "@/components/ui";

/** Campo de palavra-passe com botão para mostrar/ocultar. */
export function PasswordInput(props: Omit<ComponentProps<"input">, "type" | "className">) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={visible ? "text" : "password"} className={`${inputClass} pr-14`} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Ocultar palavra-passe" : "Mostrar palavra-passe"}
        aria-pressed={visible}
        className="absolute inset-y-0 right-1 my-auto flex size-12 items-center justify-center rounded-xl text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-leaf"
      >
        {visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
      </button>
    </div>
  );
}

/** Botão de submissão com estado pendente (usa o formulário pai). */
export function SubmitButton({ children, pendingText, variant = "primary", size = "lg", className }: {
  children: ReactNode;
  pendingText: string;
  variant?: ComponentProps<typeof Button>["variant"];
  size?: ComponentProps<typeof Button>["size"];
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} size={size} disabled={pending} aria-busy={pending} className={className}>
      {pending && <Loader2 className="size-5 animate-spin" aria-hidden />}
      {pending ? pendingText : children}
    </Button>
  );
}
