"use client";

import { cn } from "@/lib/cn";

export type PartState = "idle" | "correct" | "wrong";

/** Campo de texto em linha (lacunas e linha a corrigir), com largura ajustada ao conteúdo. */
export function InlineInput({
  value,
  onChange,
  label,
  state = "idle",
  disabled = false,
  minChars = 6,
  dark = false,
  placeholder = "…",
  onEnter,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  state?: PartState;
  disabled?: boolean;
  minChars?: number;
  dark?: boolean;
  placeholder?: string;
  onEnter?: () => void;
}) {
  const width = `${Math.min(60, Math.max(minChars, value.length + 2))}ch`;
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && onEnter) {
          e.preventDefault();
          onEnter();
        }
      }}
      aria-label={label}
      aria-invalid={state === "wrong" || undefined}
      disabled={disabled}
      placeholder={placeholder}
      autoComplete="off"
      autoCapitalize="off"
      autoCorrect="off"
      spellCheck={false}
      style={{ width }}
      className={cn(
        "motion-press mx-0.5 inline-block h-7 max-w-full rounded-md border-2 px-1.5 align-middle font-mono text-[14px] outline-none focus-visible:ring-2 focus-visible:ring-leaf/40 disabled:opacity-100",
        dark ? "text-cream placeholder:text-cream/50" : "text-ink placeholder:text-muted/60",
        state === "idle" && (dark ? "border-white/30 bg-white/10 focus:border-sprout" : "border-leaf/50 border-dashed bg-leaf-mist focus:border-leaf focus:border-solid"),
        state === "correct" && (dark ? "border-sprout bg-sprout/20" : "border-leaf bg-leaf-soft"),
        state === "wrong" && (dark ? "border-red-300 bg-red-400/20" : "border-red-400 bg-red-50"),
      )}
    />
  );
}
