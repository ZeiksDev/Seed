import { Fragment, type ReactNode } from "react";

// Formatação mínima das respostas do assistente: parágrafos, quebras de linha, listas, **negrito**,
// `código` e blocos ``` (um bloco ainda por fechar durante o streaming é mostrado como código).

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|`[^`\n]+`)/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code key={i} className="rounded-md bg-cream-dark px-1 py-0.5 font-mono text-[0.9em] text-ink">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

function TextBlock({ block }: { block: string }) {
  const lines = block.split("\n");
  const isList = lines.length > 0 && lines.every((l) => /^\s*([-•*]|\d+[.)])\s+/.test(l));
  if (isList) {
    const ordered = /^\s*\d/.test(lines[0] ?? "");
    const items = lines.map((l) => l.replace(/^\s*([-•*]|\d+[.)])\s+/, ""));
    const ListTag = ordered ? "ol" : "ul";
    return (
      <ListTag className={ordered ? "list-decimal space-y-1 pl-5" : "list-disc space-y-1 pl-5"}>
        {items.map((item, j) => (
          <li key={j}>{inline(item)}</li>
        ))}
      </ListTag>
    );
  }
  return (
    <p>
      {lines.map((line, j) => (
        <Fragment key={j}>
          {j > 0 && <br />}
          {inline(line)}
        </Fragment>
      ))}
    </p>
  );
}

type Segment = { kind: "text"; text: string } | { kind: "code"; text: string };

function segments(text: string): Segment[] {
  const out: Segment[] = [];
  const parts = text.split(/```/);
  parts.forEach((part, i) => {
    if (i % 2 === 1) {
      // Primeira linha de um bloco pode ser a linguagem (ex.: ```lua).
      const body = part.replace(/^[a-zA-Z0-9+-]*\n/, "");
      out.push({ kind: "code", text: body.replace(/\n$/, "") });
    } else if (part.trim()) {
      out.push({ kind: "text", text: part });
    }
  });
  return out;
}

export function MessageText({ text }: { text: string }) {
  return (
    <div className="space-y-2 break-words">
      {segments(text.trim()).map((segment, i) =>
        segment.kind === "code" ? (
          <pre key={i} className="overflow-x-auto rounded-xl bg-ink px-3 py-2.5 font-mono text-[13px] leading-relaxed text-cream">
            <code>{segment.text}</code>
          </pre>
        ) : (
          segment.text
            .trim()
            .split(/\n{2,}/)
            .map((block, j) => <TextBlock key={`${i}-${j}`} block={block} />)
        ),
      )}
    </div>
  );
}
