"use client";

import Link from "next/link";
import { useState } from "react";
import { buttonClass } from "@/components/ui";

/** "Pedir pista" revela as pistas uma a uma; "Perguntar" abre o mentor. */
export function HintsPanel({ exerciseId, hints }: { exerciseId: string; hints: string[] }) {
  const [revealed, setRevealed] = useState(0);
  const total = hints.length;
  const mentorHref = `/mentor?exercicio=${exerciseId}`;
  const allShown = revealed >= total;

  if (total === 0) {
    return (
      <div className="mb-4">
        <Link href={mentorHref} className={buttonClass("secondary", "lg")}>
          <span aria-hidden>❓</span> Perguntar ao mentor
        </Link>
      </div>
    );
  }

  return (
    <div className="mb-4">
      <div className="grid grid-cols-2 gap-3">
        {allShown ? (
          <Link href={mentorHref} className={buttonClass("secondary", "lg", "px-3")}>
            <span aria-hidden>💬</span> Falar com o mentor
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => setRevealed((r) => Math.min(total, r + 1))}
            className={buttonClass("secondary", "lg", "px-3")}
            aria-controls={`hints-${exerciseId}`}
          >
            <span aria-hidden>💡</span> {revealed === 0 ? "Pedir pista" : "Outra pista"}
          </button>
        )}
        <Link href={mentorHref} className={buttonClass("secondary", "lg", "px-3")}>
          <span aria-hidden>❓</span> Perguntar
        </Link>
      </div>

      <div id={`hints-${exerciseId}`} aria-live="polite" className="mt-3 space-y-2 empty:hidden">
        {hints.slice(0, revealed).map((hint, i) => (
          <div key={i} className="animate-pop rounded-2xl bg-sun px-4 py-3">
            <span className="mb-1.5 inline-flex rounded-full bg-white/70 px-2.5 py-0.5 text-[12px] font-semibold text-sun-ink">
              Pista {i + 1} de {total}
            </span>
            <p className="text-[15px] leading-snug text-ink">{hint}</p>
          </div>
        ))}
        {allShown && total > 0 && (
          <p className="px-1 text-[14px] text-muted">
            Ainda encravado? O mentor ajuda-te a pensar no problema — sem te dar a resposta feita.
          </p>
        )}
      </div>
    </div>
  );
}
