import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

// Campos de formulário do backoffice (mesmo estilo da app, um pouco mais compactos).

const base =
  "w-full rounded-xl border bg-white text-[15px] text-ink placeholder:text-muted/70 outline-none transition focus:border-leaf focus:ring-2 focus:ring-leaf/20 disabled:bg-cream-dark/40";

export function adminInputClass(invalid?: boolean, className?: string) {
  return cn(base, "h-11 px-3.5", invalid ? "border-red-400" : "border-line", className);
}

export function adminTextareaClass(invalid?: boolean, className?: string) {
  return cn(base, "px-3.5 py-2.5 resize-y min-h-[88px] leading-relaxed", invalid ? "border-red-400" : "border-line", className);
}

export function adminCodeClass(invalid?: boolean, className?: string) {
  return cn(
    base,
    "px-3.5 py-2.5 resize-y min-h-[120px] font-mono text-[13.5px] leading-relaxed whitespace-pre",
    invalid ? "border-red-400" : "border-line",
    className,
  );
}

export function adminSelectClass(invalid?: boolean, className?: string) {
  return cn(base, "h-11 px-3 pr-8", invalid ? "border-red-400" : "border-line", className);
}

export const errorId = (id: string) => `${id}-erro`;
export const hintId = (id: string) => `${id}-ajuda`;

/** Atributos de acessibilidade de um controlo com ajuda/erro. */
export function describedBy(id: string, { hint, error }: { hint?: ReactNode; error?: string }) {
  const ids = [hint ? hintId(id) : null, error ? errorId(id) : null].filter(Boolean).join(" ");
  return { "aria-describedby": ids || undefined, "aria-invalid": error ? true : undefined } as const;
}

export function AdminField({
  id,
  label,
  hint,
  error,
  optional,
  counter,
  children,
  className,
}: {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  counter?: { value: number; max: number };
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-4", className)}>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-[14px] font-semibold text-ink-soft">
          {label}
          {optional && <span className="ml-1 font-normal text-muted">(opcional)</span>}
        </label>
        {counter && (
          <span className={cn("text-[12px] tabular-nums", counter.value > counter.max ? "text-red-700 font-semibold" : "text-muted")}>
            {counter.value}/{counter.max}
          </span>
        )}
      </div>
      {children}
      {hint && (
        <p id={hintId(id)} className="mt-1.5 text-[13px] text-muted leading-snug">
          {hint}
        </p>
      )}
      <FieldError id={errorId(id)} message={error} />
    </div>
  );
}

export function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-[13px] font-medium text-red-700">
      {message}
    </p>
  );
}
