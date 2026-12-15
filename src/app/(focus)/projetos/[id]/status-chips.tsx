"use client";

import { useOptimistic, useState, useTransition } from "react";
import { chipClass } from "@/components/ui";
import { setProjectStatus } from "../actions";

const OPTIONS = [
  { value: "in_progress", label: "Em curso", emoji: "🌱" },
  { value: "paused", label: "Pausado", emoji: "⏸️" },
  { value: "finished", label: "Terminado", emoji: "🎉" },
] as const;

/** Estado do projeto (só para quem o criou). Pausar é tão válido como terminar. */
export function StatusChips({ projectId, status }: { projectId: string; status: string }) {
  const [pending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(status);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  function choose(value: string) {
    if (value === optimistic || pending) return;
    setMessage(null);
    startTransition(async () => {
      setOptimistic(value);
      const res = await setProjectStatus(projectId, value);
      if (!res.ok) {
        setMessage({ tone: "error", text: res.error ?? "Não foi possível mudar o estado. Tenta outra vez." });
        return;
      }
      if (value === "finished") setMessage({ tone: "ok", text: "Terminaste! Do início ao fim — isso é enorme. 🎉" });
      else if (value === "paused") setMessage({ tone: "ok", text: "Fica aqui guardado, à espera de quando te apetecer voltar." });
    });
  }

  return (
    <div>
      <div role="group" aria-label="Estado do projeto" className="flex flex-wrap gap-2">
        {OPTIONS.map((o) => {
          const selected = o.value === optimistic;
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={selected}
              disabled={pending && !selected}
              onClick={() => choose(o.value)}
              className={chipClass(selected, "h-10 px-3.5 text-[14px] disabled:opacity-60")}
            >
              <span aria-hidden>{o.emoji}</span> {o.label}
            </button>
          );
        })}
      </div>
      {message && (
        <p role={message.tone === "error" ? "alert" : "status"} className={`mt-2 text-[14px] ${message.tone === "error" ? "text-red-700" : "text-leaf"}`}>
          {message.text}
        </p>
      )}
    </div>
  );
}
