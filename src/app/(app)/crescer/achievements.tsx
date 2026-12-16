"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/cn";

export type AchievementItem = { id: string; emoji: string; title: string; date: string };
export type UpcomingAchievement = { key: string; emoji: string; title: string; description: string };

const TINTS = ["bg-sun", "bg-lilac", "bg-sky", "bg-peach", "bg-teal", "bg-pink"];
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf";

/** Conquistas reais (as 4 mais recentes, com opção de ver todas) e as que ainda estão por ganhar. */
export function Achievements({ items, upcoming }: { items: AchievementItem[]; upcoming: UpcomingAchievement[] }) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const visible = open ? items : items.slice(0, 4);

  return (
    <section aria-labelledby={`${listId}-title`} id="conquistas" className="scroll-mt-4">
      <div className="mt-6 mb-3 flex items-center justify-between">
        <h2 id={`${listId}-title`} className="text-[18px] font-bold text-ink">
          Conquistas
        </h2>
        {items.length > 4 && (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={listId}
            onClick={() => setOpen((v) => !v)}
            className={cn("rounded-md text-[14px] font-semibold text-leaf hover:underline", focusRing)}
          >
            {open ? "Ver menos" : `Ver todas (${items.length})`}
          </button>
        )}
      </div>
      {items.length === 0 ? (
        <p className="rounded-[var(--radius-card)] border border-dashed border-line bg-white/50 p-4 text-[15px] text-muted">
          As tuas conquistas vão aparecer aqui. Celebram o que aprendes e crias — nunca dias seguidos.
        </p>
      ) : (
        <ul id={listId} className="grid grid-cols-2 gap-3">
          {visible.map((m, i) => (
            <li key={m.id} className={cn("rounded-[var(--radius-card)] p-4", TINTS[i % TINTS.length])}>
              <div className="text-[24px] leading-none" aria-hidden>
                {m.emoji}
              </div>
              <div className="mt-2 text-[15px] font-semibold leading-snug text-ink">{m.title}</div>
              <div className="mt-1 text-[12px] text-ink-soft/80">{m.date}</div>
            </li>
          ))}
        </ul>
      )}

      {upcoming.length > 0 && (
        <details className="group mt-3 rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-card)]">
          <summary
            className={cn(
              "flex cursor-pointer list-none items-center justify-between gap-3 rounded-[var(--radius-card)] px-4 py-3 text-[15px] font-semibold text-ink [&::-webkit-details-marker]:hidden",
              focusRing,
            )}
          >
            Por conquistar ({upcoming.length})
            <span aria-hidden className="text-muted transition group-open:rotate-180 motion-reduce:transition-none">
              ▾
            </span>
          </summary>
          <ul className="space-y-2.5 px-4 pb-4">
            {upcoming.map((a) => (
              <li key={a.key} className="flex items-start gap-3">
                <span aria-hidden className="text-[20px] leading-none opacity-50 grayscale">
                  {a.emoji}
                </span>
                <span className="min-w-0">
                  <span className="block text-[14px] font-semibold text-ink-soft">{a.title}</span>
                  <span className="block text-[13px] text-muted">{a.description}</span>
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
