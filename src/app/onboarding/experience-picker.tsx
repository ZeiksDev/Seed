"use client";

import { cn } from "@/lib/cn";
import type { Experience } from "@/lib/types";
import { EXPERIENCE_OPTIONS } from "./options";

/** Grupo de cartões-rádio "Nunca experimentei / Já experimentei um pouco / Tenho alguma experiência". */
export function ExperiencePicker({
  name,
  legend,
  value,
  onChange,
}: {
  name: string;
  legend: string;
  value: Experience | undefined;
  onChange: (value: Experience) => void;
}) {
  return (
    <fieldset>
      <legend className="text-[15px] font-semibold text-muted mb-2">{legend}</legend>
      <div className="space-y-2.5">
        {EXPERIENCE_OPTIONS.map((o) => {
          const checked = value === o.value;
          return (
            <label
              key={o.value}
              className={cn(
                "flex cursor-pointer items-center gap-3.5 rounded-2xl border-2 px-4 py-3.5 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-leaf/40",
                checked ? "border-leaf bg-leaf-soft" : "border-transparent bg-white shadow-[var(--shadow-card)] hover:border-leaf/30",
              )}
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={checked}
                onChange={() => onChange(o.value)}
                className="sr-only"
              />
              <span
                aria-hidden
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full border-2",
                  checked ? "border-leaf" : "border-line",
                )}
              >
                {checked && <span className="size-2.5 rounded-full bg-leaf" />}
              </span>
              <span className="min-w-0">
                <span className="block text-[16px] font-semibold text-ink">{o.title}</span>
                <span className="block text-[14px] text-muted">{o.hint}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
