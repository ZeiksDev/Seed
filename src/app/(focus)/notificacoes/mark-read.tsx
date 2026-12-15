"use client";

import { useEffect } from "react";
import { markNotificationsRead } from "./actions";

/** Marca as notificações como lidas assim que a lista é vista. */
export function MarkRead({ seenAt }: { seenAt: string }) {
  useEffect(() => {
    markNotificationsRead(seenAt).catch(() => {
      // Sem ligação: ficam por ler e serão marcadas na próxima visita.
    });
  }, [seenAt]);
  return null;
}
