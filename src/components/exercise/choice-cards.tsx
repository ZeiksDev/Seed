"use client";

import type { CSSProperties } from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { PublicOption } from "@/lib/exercises/public";

/**
 * Opções em cartões, com inputs nativos (rádio ou caixa de seleção) para teclado e leitores de ecrã.
 * Depois da correção, `marks` indica as opções certas/erradas a destacar.
 */
export function ChoiceCards({
  name,
  legend,
  options,
  multiple = false,
  selected,
  onChange,
  disabled = false,
  marks,
  mono = false,
}: {
  name: string;
  legend: string;
  options: PublicOption[];
  multiple?: boolean;
  selected: string[];
  onChange: (ids: string[]) => void;
  disabled?: boolean;
  /** Marcação depois da correção (por id de opção). */
  marks?: Record<string, "correct" | "wrong"> | null;
  /** Texto das opções em letra de código (ex.: linhas de código). */
  mono?: boolean;
}) {
  const toggle = (id: string) => {
    if (!multiple) return onChange([id]);
    onChange(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);
  };

  return (
    <fieldset className="space-y-2.5" disabled={disabled}>
      <legend className="mb-2 text-[14px] font-semibold text-muted">
        {legend}
        {multiple && <span className="font-normal"> (podes escolher mais do que uma)</span>}
      </legend>
      {options.map((option, i) => {
        const isSelected = selected.includes(option.id);
        const mark = marks?.[option.id];
        const state = mark ?? (isSelected ? "selected" : "idle");
        return (
          <label
            key={option.id}
            className={cn(
              "motion-press motion-slide-up motion-stagger flex min-h-14 cursor-pointer items-start gap-3 rounded-2xl border-2 px-4 py-3.5 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-leaf",
              state === "idle" && "border-line bg-white hover:border-leaf/40",
              state === "selected" && "border-leaf bg-leaf-mist",
              state === "correct" && "border-leaf bg-leaf-soft",
              state === "wrong" && "border-red-300 bg-red-50",
              disabled && "cursor-default hover:border-line",
              disabled && state === "idle" && "opacity-70",
            )}
            style={{ "--motion-delay": `${i * 35}ms` } as CSSProperties}
          >
            <input
              type={multiple ? "checkbox" : "radio"}
              name={name}
              value={option.id}
              checked={isSelected}
              onChange={() => toggle(option.id)}
              className="sr-only"
            />
            <span
              aria-hidden
              className={cn(
                "mt-0.5 flex size-6 shrink-0 items-center justify-center border-2 transition-colors",
                multiple ? "rounded-md" : "rounded-full",
                state === "idle" && "border-line bg-white",
                state === "selected" && "border-leaf bg-leaf text-white",
                state === "correct" && "border-leaf bg-leaf text-white",
                state === "wrong" && "border-red-600 bg-red-600 text-white",
              )}
            >
              {(state === "selected" || state === "correct") && <Check className="size-3.5" strokeWidth={3} />}
              {state === "wrong" && <X className="size-3.5" strokeWidth={3} />}
            </span>
            <span className={cn("min-w-0 flex-1 text-[16px] leading-snug text-ink", mono && "font-mono text-[14.5px] whitespace-pre-wrap break-words")}>
              {option.text}
            </span>
            {state === "correct" && <span className="sr-only">(resposta certa)</span>}
            {state === "wrong" && <span className="sr-only">(escolha errada)</span>}
          </label>
        );
      })}
    </fieldset>
  );
}
