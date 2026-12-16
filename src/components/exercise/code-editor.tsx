import type { ReactNode } from "react";
import { AlertTriangle, Check, Minus, Plus, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { BLANK_TOKEN, diffLines, fileNameFor, highlightLines, TOKEN_CLASS, type Token } from "./highlight";

// Editor de código SIMULADO: só mostra texto com realce. Nunca executa nada.

export type LineMark = "bug" | "add" | "del" | "ok" | "wrong";

const MARK_ROW: Record<LineMark, string> = {
  bug: "bg-sun/70",
  add: "bg-leaf-soft",
  del: "bg-red-50",
  ok: "bg-leaf-soft",
  wrong: "bg-red-50",
};

const MARK_LABEL: Record<LineMark, string> = {
  bug: "linha com erro",
  add: "linha corrigida",
  del: "linha removida",
  ok: "certo",
  wrong: "por corrigir",
};

function MarkIcon({ mark }: { mark: LineMark }) {
  const cls = "size-3.5 shrink-0";
  switch (mark) {
    case "bug":
      return <AlertTriangle className={cn(cls, "text-sun-ink")} aria-hidden />;
    case "add":
      return <Plus className={cn(cls, "text-leaf-dark")} aria-hidden />;
    case "del":
      return <Minus className={cn(cls, "text-red-700")} aria-hidden />;
    case "ok":
      return <Check className={cn(cls, "text-leaf-dark")} aria-hidden />;
    case "wrong":
      return <X className={cn(cls, "text-red-700")} aria-hidden />;
  }
}

/** Moldura de editor: separador com nome do ficheiro e corpo com scroll horizontal. */
export function CodeFrame({
  fileName,
  chrome = "editor",
  badge,
  children,
  className,
  label,
}: {
  fileName?: string;
  chrome?: "editor" | "plain";
  badge?: ReactNode;
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  return (
    <figure
      className={cn("overflow-hidden rounded-2xl border border-line bg-white shadow-[var(--shadow-card)]", className)}
      aria-label={label}
    >
      {chrome === "editor" && (
        <div className="flex items-center gap-2 border-b border-line bg-cream-dark/60 px-3 pt-2">
          <span className="flex gap-1.5 pb-2" aria-hidden>
            <span className="size-2.5 rounded-full bg-[#e8a7a0]" />
            <span className="size-2.5 rounded-full bg-[#f2d48a]" />
            <span className="size-2.5 rounded-full bg-sprout" />
          </span>
          <span className="-mb-px rounded-t-lg border border-b-0 border-line bg-white px-3 py-1.5 font-mono text-[12.5px] font-medium text-ink-soft">
            {fileName}
          </span>
          <span className="ml-auto pb-2">{badge}</span>
        </div>
      )}
      <div className="overflow-x-auto py-2">{children}</div>
    </figure>
  );
}

function Row({ number, mark, children }: { number: number | null; mark?: LineMark; children: ReactNode }) {
  return (
    <div className={cn("flex min-w-max items-stretch", mark && MARK_ROW[mark])}>
      <span
        className={cn(
          "sticky left-0 flex w-12 shrink-0 select-none items-center justify-end gap-1 pr-3 text-right font-mono text-[12.5px] tabular-nums",
          mark ? MARK_ROW[mark] : "bg-white",
          mark === "bug" || mark === "wrong" || mark === "del" ? "text-ink-soft" : "text-muted/80",
        )}
        aria-hidden
      >
        {mark && <MarkIcon mark={mark} />}
        {number ?? ""}
      </span>
      {mark && <span className="sr-only">({MARK_LABEL[mark]}) </span>}
      <code className="block whitespace-pre py-[3px] pr-4 font-mono text-[14px] leading-6">{children}</code>
    </div>
  );
}

function renderTokens(tokens: Token[], blank?: () => ReactNode): ReactNode[] {
  const nodes: ReactNode[] = [];
  tokens.forEach((t, i) => {
    if (blank && t.text.includes(BLANK_TOKEN)) {
      const parts = t.text.split(BLANK_TOKEN);
      parts.forEach((part, j) => {
        if (part) nodes.push(<span key={`${i}-${j}`} className={TOKEN_CLASS[t.kind]}>{part}</span>);
        if (j < parts.length - 1) nodes.push(<span key={`${i}-${j}-b`}>{blank()}</span>);
      });
    } else {
      nodes.push(
        <span key={i} className={TOKEN_CLASS[t.kind]}>
          {t.text}
        </span>,
      );
    }
  });
  return nodes;
}

/**
 * Código com números de linha e realce de sintaxe.
 * - `marks`: marcação por linha (1-based), ex.: a linha com erro.
 * - `replaceLine`: troca o conteúdo de uma linha (ex.: campo editável no "corrigir o excerto").
 * - `blank`: desenha cada lacuna `___` (preencher a linha em falta), pela ordem em que aparecem.
 */
export function CodeEditor({
  code,
  language,
  fileName,
  chrome = "editor",
  marks,
  replaceLine,
  blank,
  badge,
  className,
  label = "Excerto de código",
}: {
  code: string;
  language: string | null;
  fileName?: string;
  chrome?: "editor" | "plain";
  marks?: Partial<Record<number, LineMark>>;
  replaceLine?: { line: number; node: ReactNode };
  blank?: (index: number) => ReactNode;
  badge?: ReactNode;
  className?: string;
  label?: string;
}) {
  const lines = highlightLines(code, language);
  let blankIndex = 0;
  const nextBlank = blank ? () => blank(blankIndex++) : undefined;
  return (
    <CodeFrame fileName={fileName ?? fileNameFor(language)} chrome={chrome} badge={badge} className={className} label={label}>
      <pre className="m-0">
        {lines.map((tokens, i) => {
          const n = i + 1;
          return (
            <Row key={n} number={n} mark={marks?.[n]}>
              {replaceLine && replaceLine.line === n ? replaceLine.node : tokens.length ? renderTokens(tokens, nextBlank) : " "}
            </Row>
          );
        })}
      </pre>
    </CodeFrame>
  );
}

/** Mostra a correção como diferença: linhas removidas (−) e acrescentadas (+). */
export function CodeDiff({ before, after, language, fileName }: { before: string; after: string; language: string | null; fileName?: string }) {
  const diff = diffLines(before, after);
  let lineNo = 0;
  return (
    <CodeFrame fileName={fileName ?? fileNameFor(language)} label="Código corrigido">
      <pre className="m-0">
        {diff.map((d, i) => {
          if (d.kind !== "del") lineNo++;
          const tokens = highlightLines(d.text, language)[0] ?? [];
          return (
            <Row key={i} number={d.kind === "del" ? null : lineNo} mark={d.kind === "same" ? undefined : d.kind}>
              <span className={cn(d.kind === "del" && "line-through decoration-red-700/50")}>
                {tokens.length ? renderTokens(tokens) : " "}
              </span>
            </Row>
          );
        })}
      </pre>
    </CodeFrame>
  );
}
