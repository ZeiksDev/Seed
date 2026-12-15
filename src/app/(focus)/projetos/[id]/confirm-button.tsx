"use client";

import { useState, useTransition } from "react";

function isRedirect(err: unknown) {
  return !!err && typeof err === "object" && "digest" in err && String((err as { digest: unknown }).digest).startsWith("NEXT_REDIRECT");
}

/** Botão com confirmação em linha antes de executar uma ação destrutiva. */
export function ConfirmButton({
  action,
  label,
  question,
  confirmLabel,
  pendingLabel,
  className,
  ariaLabel,
}: {
  action: () => Promise<void>;
  label: string;
  question: string;
  confirmLabel: string;
  pendingLabel: string;
  className?: string;
  ariaLabel?: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState(false);
  const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf";

  if (!confirming) {
    return (
      <button type="button" aria-label={ariaLabel} onClick={() => setConfirming(true)} className={`${className ?? ""} ${ring}`}>
        {label}
      </button>
    );
  }

  return (
    <div role="group" aria-label={question} className="rounded-2xl border border-red-200 bg-red-50/60 p-3">
      <p className="text-[14px] text-ink-soft">{question}</p>
      <div className="mt-2.5 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            setError(false);
            startTransition(async () => {
              try {
                await action();
                setConfirming(false);
              } catch (err) {
                if (isRedirect(err)) throw err;
                setError(true);
              }
            });
          }}
          className={`inline-flex h-9 items-center rounded-full bg-red-700 px-4 text-[14px] font-semibold text-white transition hover:bg-red-800 disabled:opacity-60 ${ring}`}
        >
          {pending ? pendingLabel : confirmLabel}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => setConfirming(false)}
          className={`inline-flex h-9 items-center rounded-full border border-line bg-white px-4 text-[14px] font-semibold text-ink disabled:opacity-60 ${ring}`}
        >
          Cancelar
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-[13px] text-red-700">
          Não foi possível concluir. Tenta outra vez.
        </p>
      )}
    </div>
  );
}
