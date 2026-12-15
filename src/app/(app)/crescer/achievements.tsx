"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/cn";

export type AchievementItem = { id: string; emoji: string; title: string; date: string };

const TINTS = ["bg-sun", "bg-lilac", "bg-sky", "bg-peach", "bg-teal", "bg-pink"];

/** Conquistas recentes (2) com opção de ver todas. */
export function Achievements({ items }: { items: AchievementItem[] }) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const visible = open ? items : items.slice(0, 2);

  return (
    <section aria-labelledby={`${listId}-title`}>
      <div className="mt-6 mb-3 flex items-center justify-between">
        <h2 id={`${listId}-title`} className="text-[18px] font-bold text-ink">
          Conquistas recentes
        </h2>
        {items.length > 2 && (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={listId}
            onClick={() => setOpen((v) => !v)}
            className="rounded-md text-[14px] font-semibold text-leaf hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
          >
            {open ? "Ver menos" : `Ver todas (${items.length})`}
          </button>
        )}
      </div>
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
    </section>
  );
}
