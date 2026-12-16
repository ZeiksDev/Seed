import { Badge } from "@/components/ui";
import { CodeEditor } from "./code-editor";
import { RichText } from "./rich-text";
import type { LessonExample } from "./types";

/**
 * Exemplos criados pela equipa no backoffice. São sempre identificados como exemplo e
 * nunca se misturam com atividade da comunidade.
 */
export function ExamplesList({ examples, headingLevel = 3 }: { examples: LessonExample[]; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <ul className="space-y-3">
      {examples.map((example) => (
        <li key={example.id}>
          <article className="rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-[var(--shadow-card)]">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge tone="sky">Exemplo</Badge>
              <span className="text-[13px] font-medium text-muted">por {example.authorLabel}</span>
            </div>
            <Heading className="text-[17px] font-bold leading-snug text-ink">{example.title}</Heading>
            <RichText text={example.body} className="mt-2 text-[15px]" />
            {example.code && (
              <CodeEditor code={example.code} language={example.language} className="mt-3" label={`Código do exemplo: ${example.title}`} />
            )}
          </article>
        </li>
      ))}
    </ul>
  );
}
