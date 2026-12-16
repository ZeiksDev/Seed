"use client";

import type { ReactNode } from "react";
import { AlertCircle, Loader2, RotateCcw, Square } from "lucide-react";
import { cn } from "@/lib/cn";
import { MessageText } from "./message-text";
import { isActive, type Exchange } from "./use-assistant";

/** Aviso da app (não é texto do assistente): visualmente distinto das respostas. */
function Notice({ children, alert = false }: { children: ReactNode; alert?: boolean }) {
  return (
    <p
      role={alert ? "alert" : undefined}
      className={cn(
        "flex items-start gap-2 rounded-xl border border-dashed px-3 py-2 text-[14px] leading-snug",
        alert ? "border-pink-ink/40 bg-pink/40 text-pink-ink" : "border-line bg-cream/60 text-muted",
      )}
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

export function ExchangeView({
  exchange,
  onStop,
  onRetry,
  canRetry,
}: {
  exchange: Exchange;
  onStop: () => void;
  onRetry: (id: string) => void;
  canRetry: boolean;
}) {
  const { phase, text } = exchange;
  const active = isActive(phase);
  const showText = text.trim().length > 0 && phase !== "refused";

  return (
    <li className="space-y-2">
      <div className="flex justify-end pl-8">
        <p className="rounded-2xl rounded-br-md bg-leaf px-3.5 py-2 text-[15px] leading-snug break-words text-white">
          <span className="sr-only">Tu: </span>
          {exchange.question}
        </p>
      </div>

      <div className="pr-4">
        <div
          aria-busy={active}
          className="space-y-2 rounded-2xl rounded-bl-md bg-white px-4 py-3 text-[15px] leading-snug text-ink shadow-[var(--shadow-card)]"
        >
          <span className="sr-only">Assistente: </span>
          {phase === "waiting" && (
            <p className="flex items-center gap-2 text-[14px] text-muted">
              <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />A preparar a resposta…
            </p>
          )}
          {showText && <MessageText text={text} />}

          {phase === "refused" && (
            <Notice>O assistente não pode responder a este pedido. Experimenta perguntar de outra forma, sobre o exercício.</Notice>
          )}
          {phase === "truncated" && <Notice>A resposta ficou incompleta.</Notice>}
          {phase === "stopped" && <Notice>{showText ? "Paraste a resposta." : "Pedido cancelado."}</Notice>}
          {(phase === "error" || phase === "rate_limited") && <Notice alert>{exchange.error}</Notice>}

          {(active || exchange.hintLevel || phase === "error" || phase === "rate_limited") && (
            <div className="flex flex-wrap items-center gap-2">
              {exchange.hintLevel && !active ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-sun px-2.5 py-0.5 text-[12px] font-semibold text-sun-ink">
                  <span aria-hidden>💡</span> Pista {exchange.hintLevel}
                </span>
              ) : null}
              {active && (
                <button
                  type="button"
                  onClick={onStop}
                  className="motion-press inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-white px-3 text-[13px] font-semibold text-ink hover:bg-cream-dark/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
                >
                  <Square className="size-3.5 fill-current" aria-hidden />
                  Parar
                </button>
              )}
              {(phase === "error" || phase === "rate_limited") && (
                <button
                  type="button"
                  onClick={() => onRetry(exchange.id)}
                  disabled={!canRetry}
                  className="motion-press inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-white px-3 text-[13px] font-semibold text-ink hover:bg-cream-dark/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf disabled:opacity-50"
                >
                  <RotateCcw className="size-3.5" aria-hidden />
                  Tentar outra vez
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </li>
  );
}
