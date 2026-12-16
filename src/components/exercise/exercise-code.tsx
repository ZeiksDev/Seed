import type { ReactNode } from "react";
import { CodeEditor, type LineMark } from "./code-editor";
import type { SessionExercise } from "./types";

/** Código do exercício na moldura pedida no backoffice (editor ou bloco simples). */
export function ExerciseCode({
  exercise,
  marks,
  replaceLine,
  blank,
}: {
  exercise: SessionExercise;
  marks?: Partial<Record<number, LineMark>>;
  replaceLine?: { line: number; node: ReactNode };
  blank?: (index: number) => ReactNode;
}) {
  if (!exercise.code) return null;
  return (
    <CodeEditor
      code={exercise.code}
      language={exercise.language}
      chrome={exercise.presentation === "plain" ? "plain" : "editor"}
      marks={marks}
      replaceLine={replaceLine}
      blank={blank}
      className="mb-4"
    />
  );
}
