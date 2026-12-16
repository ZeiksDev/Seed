"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { useExerciseSession, type NewMilestone } from "./session";

const AUTO_DISMISS_MS = 7000;

function Toast({ milestone, onClose }: { milestone: NewMilestone; onClose: (key: string) => void }) {
  const { key } = milestone;
  useEffect(() => {
    const timer = window.setTimeout(() => onClose(key), AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [onClose, key]);
  return (
    <li className="motion-slide-up pointer-events-auto flex items-center gap-3 rounded-2xl border border-line bg-white py-3 pl-4 pr-2 shadow-[0_12px_32px_-12px_rgb(29_42_33/0.35)]">
      <span className="text-2xl" aria-hidden>
        {milestone.emoji}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[12px] font-bold uppercase tracking-wide text-leaf">Nova conquista</span>
        <span className="block text-[15px] font-semibold leading-snug text-ink">{milestone.title}</span>
      </span>
      <button
        type="button"
        onClick={() => onClose(key)}
        aria-label={`Fechar aviso: ${milestone.title}`}
        className="motion-press inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted hover:bg-cream-dark/60 focus-visible:outline-2 focus-visible:outline-leaf"
      >
        <X className="size-4" aria-hidden />
      </button>
    </li>
  );
}

/** Avisos de conquistas novas (no topo do ecrã; fecham sozinhos e não bloqueiam nada). */
export function MilestoneToasts() {
  const { milestones, dismissMilestone } = useExerciseSession();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[max(env(safe-area-inset-top),0.75rem)] z-50 flex justify-center px-4">
      <ul className="w-full max-w-[420px] space-y-2" aria-live="polite" aria-label="Conquistas">
        {milestones.map((m) => (
          <Toast key={m.key} milestone={m} onClose={dismissMilestone} />
        ))}
      </ul>
    </div>
  );
}
