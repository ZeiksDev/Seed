"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ChevronRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { removeInterest, type SettingsState } from "./actions";
import { FormStatus } from "./form-status";

export type HobbyRow = {
  slug: string;
  name: string;
  emoji: string;
  tintClass: string;
  detail: string;
  /** Null quando o passatempo deixou de estar publicado. */
  href: string | null;
};

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf";

/** Passatempos da pessoa, com opção de os tirar da lista (o progresso fica guardado). */
export function HobbyList({ rows }: { rows: HobbyRow[] }) {
  const [confirming, setConfirming] = useState<string | null>(null);
  const [status, setStatus] = useState<SettingsState>({});
  const [pending, startTransition] = useTransition();

  function remove(slug: string) {
    startTransition(async () => {
      try {
        const res = await removeInterest(slug);
        setStatus(res);
        if (res.ok) setConfirming(null);
      } catch {
        setStatus({ error: "Não foi possível remover agora. Tenta outra vez." });
      }
    });
  }

  return (
    <div>
      <div aria-live="polite">
        <FormStatus state={status} />
      </div>
      {rows.length === 0 ? (
        <p className="mb-4 text-[15px] text-muted">Ainda não tens passatempos. Junta o primeiro quando te apetecer.</p>
      ) : (
        <ul className="mb-4 divide-y divide-line">
          {rows.map((row) => {
            const content = (
              <>
                <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-2xl text-xl", row.tintClass)} aria-hidden>
                  {row.emoji}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-ink">{row.name}</span>
                  <span className="block truncate text-[14px] text-muted">{row.detail}</span>
                </span>
              </>
            );
            const isConfirming = confirming === row.slug;
            return (
              <li key={row.slug} className="py-3">
                <div className="flex items-center gap-2">
                  {row.href ? (
                    <Link href={row.href} className={cn("flex min-w-0 flex-1 items-center gap-3 rounded-xl hover:opacity-80", focusRing)}>
                      {content}
                      <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden />
                    </Link>
                  ) : (
                    <div className="flex min-w-0 flex-1 items-center gap-3">{content}</div>
                  )}
                  {!isConfirming && (
                    <button
                      type="button"
                      onClick={() => {
                        setStatus({});
                        setConfirming(row.slug);
                      }}
                      className={cn("min-h-11 shrink-0 rounded-lg px-2 text-[14px] font-semibold text-muted hover:text-red-700", focusRing)}
                      aria-label={`Remover ${row.name}`}
                    >
                      Remover
                    </button>
                  )}
                </div>
                {isConfirming && (
                  <div role="group" aria-label={`Confirmar remoção de ${row.name}`} className="mt-3 rounded-2xl bg-cream p-3.5">
                    <p className="text-[14px] leading-snug text-ink-soft">
                      Tirar {row.name} da tua lista? O teu progresso fica guardado: se voltares a adicioná-lo, continuas onde estavas.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => remove(row.slug)}
                        aria-busy={pending}
                        className={cn(
                          "inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-4 text-[14px] font-semibold text-white transition hover:bg-ink-soft disabled:opacity-60",
                          focusRing,
                        )}
                      >
                        {pending && <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />}
                        {pending ? "A remover…" : "Sim, remover"}
                      </button>
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => setConfirming(null)}
                        className={cn(
                          "inline-flex h-9 items-center rounded-full border border-line bg-white px-4 text-[14px] font-semibold text-ink transition hover:bg-cream-dark/40 disabled:opacity-60",
                          focusRing,
                        )}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
