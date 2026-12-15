"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";

/** Linha com título, descrição e interruptor acessível (envia `name=on` quando ligado). */
export function SwitchRow({
  name,
  title,
  description,
  checked,
  onChange,
}: {
  name: string;
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center gap-4 py-3">
      <div className="min-w-0 flex-1">
        <div id={`${id}-t`} className="text-[16px] font-semibold text-ink">
          {title}
        </div>
        <div id={`${id}-d`} className="text-[14px] text-muted">
          {description}
        </div>
      </div>
      {checked && <input type="hidden" name={name} value="on" />}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-t`}
        aria-describedby={`${id}-d`}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf",
          checked ? "bg-leaf" : "bg-cream-dark",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "inline-block size-6 rounded-full bg-white shadow transition-transform",
            checked ? "translate-x-7" : "translate-x-1",
          )}
        />
      </button>
    </div>
  );
}
