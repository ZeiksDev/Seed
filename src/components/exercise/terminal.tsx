"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Play, RotateCcw } from "lucide-react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "./use-reduced-motion";

// Terminal SIMULADO: mostra apenas texto controlado que vem do conteúdo (nunca executa código).

/** Intervalo entre linhas no "▶ Executar" (só estético; nada espera por isto). */
const LINE_MS = 110;
/** Teto para saídas longas: revela por blocos para nunca passar de ~1,2 s. */
const MAX_TOTAL_MS = 1200;

function RevealedOutput({ lines, instant }: { lines: string[]; instant: boolean }) {
  const [shown, setShown] = useState(instant ? lines.length : 0);
  useEffect(() => {
    if (instant || shown >= lines.length) return;
    const step = Math.max(1, Math.ceil((lines.length * LINE_MS) / MAX_TOTAL_MS));
    const timer = window.setTimeout(() => setShown((n) => Math.min(lines.length, n + step)), LINE_MS);
    return () => window.clearTimeout(timer);
  }, [instant, shown, lines.length]);
  const done = shown >= lines.length;
  return (
    <>
      {lines.slice(0, shown).map((line, i) => (
        <div key={i} className={cn("whitespace-pre-wrap break-words", !instant && "motion-fade-in")}>
          {line || " "}
        </div>
      ))}
      {!done && (
        <span className="inline-block h-4 w-2 translate-y-0.5 bg-cream/70" aria-hidden />
      )}
      {/* Para leitores de ecrã: a saída completa de uma vez, quando acaba de aparecer. */}
      <span className="sr-only" aria-live="polite">
        {done ? `Saída: ${lines.join(". ") || "(vazia)"}` : ""}
      </span>
    </>
  );
}

export function Terminal({
  title = "Terminal",
  command,
  output,
  input,
  placeholder = "A saída aparece aqui depois de responderes.",
  className,
}: {
  title?: string;
  command?: string | null;
  /** Saída a revelar (null = ainda não executado). */
  output?: string | null;
  /** Conteúdo extra no corpo antes da saída (ex.: campo para escrever a previsão). */
  input?: ReactNode;
  placeholder?: string;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const [runs, setRuns] = useState(0);
  const lines = output == null ? null : output.replace(/\r\n?/g, "\n").replace(/\n$/, "").split("\n");

  return (
    <figure className={cn("overflow-hidden rounded-2xl bg-ink text-cream shadow-[var(--shadow-card)]", className)} aria-label={`${title} (simulação)`}>
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2">
        <span className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-white/25" />
          <span className="size-2.5 rounded-full bg-white/25" />
          <span className="size-2.5 rounded-full bg-white/25" />
        </span>
        <span className="text-[13px] font-semibold text-cream/90">{title}</span>
        <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-cream/80">
          Simulação
        </span>
      </div>
      <div className="space-y-1 px-4 py-3 font-mono text-[14px] leading-6">
        {command && (
          <div className="whitespace-pre-wrap break-words">
            <span className="text-sprout" aria-hidden>
              ${" "}
            </span>
            <span className="sr-only">Comando: </span>
            {command}
          </div>
        )}
        {input}
        {lines == null ? (
          <div className="text-cream/70">{placeholder}</div>
        ) : (
          <>
            <div className="flex items-center gap-2 text-sprout">
              <Play className="size-3.5 fill-current" aria-hidden />
              <span>Executar</span>
              <button
                type="button"
                onClick={() => setRuns((n) => n + 1)}
                className="motion-press ml-auto inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-sans text-[12px] font-semibold text-cream/80 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-sprout"
              >
                <RotateCcw className="size-3" aria-hidden /> Repetir
              </button>
            </div>
            <RevealedOutput key={`${runs}:${output}`} lines={lines} instant={reduced} />
          </>
        )}
      </div>
      <figcaption className="sr-only">Simulação: nenhum código é executado.</figcaption>
    </figure>
  );
}
