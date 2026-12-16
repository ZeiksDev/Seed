"use client";

import { Check } from "lucide-react";
import { EmptyState } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { InterestOption } from "./draft";

const TINT_BG: Record<string, string> = {
  peach: "bg-peach",
  purple: "bg-lilac",
  blue: "bg-sky",
  teal: "bg-teal",
  yellow: "bg-sun",
  pink: "bg-pink",
  green: "bg-leaf-soft",
};

/** Passo 1: escolher passatempos publicados (as lições e exercícios vêm da base de dados). */
export function StepInterests({
  interests,
  picks,
  onToggle,
}: {
  interests: InterestOption[];
  picks: string[];
  onToggle: (slug: string) => void;
}) {
  return (
    <section aria-labelledby="step1-title">
      <h1 id="step1-title" className="text-[30px] leading-[1.12] font-bold tracking-tight text-ink">
        O que te apetece aprender?
      </h1>
      <p className="mt-2 text-[16px] text-muted leading-snug">
        Escolhe um ou mais passatempos. Cada um tem lições curtas com exercícios para resolveres aqui mesmo, na app.
      </p>

      {interests.length === 0 ? (
        <div className="mt-6">
          <EmptyState emoji="🌱" title="Ainda não há passatempos disponíveis">
            A equipa está a preparar as primeiras lições. Volta daqui a pouco.
          </EmptyState>
        </div>
      ) : (
        <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
          {interests.map((i) => {
            const selected = picks.includes(i.slug);
            const order = picks.indexOf(i.slug);
            return (
              <li key={i.slug}>
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onToggle(i.slug)}
                  className={cn(
                    "motion-press flex w-full items-center gap-3 rounded-2xl border-2 p-3 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf",
                    selected ? "border-leaf bg-leaf-soft" : "border-transparent bg-white shadow-[var(--shadow-card)] hover:border-leaf/30",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn("flex size-12 shrink-0 items-center justify-center rounded-2xl text-[24px]", TINT_BG[i.tint] ?? "bg-leaf-soft")}
                  >
                    {i.emoji}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[16px] font-semibold leading-snug text-ink">{i.name}</span>
                    {i.tagline && <span className="mt-0.5 block line-clamp-2 text-[13px] leading-snug text-muted">{i.tagline}</span>}
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      "flex size-6 shrink-0 items-center justify-center rounded-full border-2 text-[12px] font-bold",
                      selected ? "border-leaf bg-leaf text-white" : "border-line",
                    )}
                  >
                    {selected && (picks.length > 1 ? order + 1 : <Check className="size-3.5" strokeWidth={3} />)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {picks.length > 1 && (
        <p className="mt-3 text-[13px] text-muted">O primeiro que escolheste fica como principal no teu início.</p>
      )}
    </section>
  );
}
