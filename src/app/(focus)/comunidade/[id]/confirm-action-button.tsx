"use client";

import { useState, useTransition } from "react";

/** Botão que pede confirmação antes de chamar uma Server Action (ex.: apagar). */
export function ConfirmActionButton({
  action,
  confirmText,
  label,
  pendingLabel,
  ariaLabel,
  className,
}: {
  action: () => Promise<void>;
  confirmText: string;
  label: string;
  pendingLabel: string;
  ariaLabel?: string;
  className?: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState(false);

  return (
    <>
      <button
        type="button"
        disabled={pending}
        aria-label={ariaLabel}
        onClick={() => {
          if (!window.confirm(confirmText)) return;
          setError(false);
          startTransition(async () => {
            try {
              await action();
            } catch (err) {
              // redirect() lança uma exceção de controlo que deve seguir o seu caminho
              if (err && typeof err === "object" && "digest" in err && String(err.digest).startsWith("NEXT_REDIRECT")) throw err;
              setError(true);
            }
          });
        }}
        className={`${className ?? ""} transition disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf`}
      >
        {pending ? pendingLabel : label}
      </button>
      {error && (
        <span role="alert" className="text-[13px] text-red-700">
          Não foi possível concluir. Tenta outra vez.
        </span>
      )}
    </>
  );
}
