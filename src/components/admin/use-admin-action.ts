"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { ActionResult } from "@/lib/admin/result";

export type Feedback = { tone: "ok" | "error"; text: string } | null;

const NETWORK = "Não foi possível contactar o servidor. Verifica a ligação e tenta outra vez.";

/**
 * Corre uma Server Action do backoffice numa transição e guarda a mensagem de resultado.
 * Se a ação devolver `href`, navega para lá (ex.: depois de criar).
 */
export function useAdminAction() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<Feedback>(null);

  const run = useCallback(
    (action: () => Promise<ActionResult>, onResult?: (result: ActionResult) => void) => {
      setFeedback(null);
      startTransition(async () => {
        try {
          const result = await action();
          setFeedback(result.ok ? { tone: "ok", text: result.message } : { tone: "error", text: result.error });
          onResult?.(result);
          if (result.ok && result.href) router.push(result.href);
        } catch {
          setFeedback({ tone: "error", text: NETWORK });
        }
      });
    },
    [router],
  );

  return { run, pending, feedback, setFeedback };
}

/** Avisa antes de sair da página com alterações por guardar. */
export function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);
}
