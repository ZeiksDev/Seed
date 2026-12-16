"use client";

import type { ExerciseType } from "@/lib/exercises/schema";
import { ChoiceCards } from "./choice-cards";
import { ExerciseCode } from "./exercise-code";
import { BLANK_TOKEN, terminalLabelFor } from "./highlight";
import { InlineInput, type PartState } from "./inline-input";
import { OrderStepsInput } from "./order-steps";
import { Terminal } from "./terminal";
import type { InputProps } from "./input-types";
import type { DraftAnswer, SessionExercise } from "./types";

// Um componente de resposta por tipo de exercício. Todos são controlados pela sessão
// (`draft` + `onChange`), por isso a resposta mantém-se ao tentar outra vez ou mudar de exercício.

function choiceMarks(selected: string[], correct: string[], full: boolean) {
  const marks: Record<string, "correct" | "wrong"> = {};
  for (const id of selected) if (!correct.includes(id)) marks[id] = "wrong";
  if (full) for (const id of correct) marks[id] = "correct";
  return marks;
}

export function MultipleChoiceInput({ exercise, draft, onChange, locked, result, showSolution }: InputProps<"multiple_choice">) {
  const correct = result?.solution?.type === "multiple_choice" ? result.solution.correct : [];
  return (
    <>
      <ExerciseCode exercise={exercise} />
      <ChoiceCards
        name={`ex-${exercise.id}`}
        legend={exercise.multiple ? "Escolhe as respostas certas" : "Escolhe a resposta certa"}
        options={exercise.options}
        multiple={exercise.multiple}
        selected={draft.selected}
        onChange={(selected) => onChange({ selected })}
        disabled={locked}
        marks={result ? choiceMarks(draft.selected, correct, result.correct || showSolution) : null}
      />
    </>
  );
}

export function PredictOutputInput({ exercise, draft, onChange, locked, result, showSolution, onSubmit }: InputProps<"predict_output">) {
  const solution = result?.solution?.type === "predict_output" ? result.solution : null;
  const label = terminalLabelFor(exercise.language);
  const selected = draft.selected ? [draft.selected] : [];
  const textState: PartState = !result ? "idle" : result.correct ? "correct" : "wrong";

  const textInput =
    exercise.mode === "text" ? (
      <label className="flex flex-wrap items-center gap-x-2 gap-y-1 py-1">
        <span className="font-sans text-[13px] font-semibold text-cream/80">A tua previsão:</span>
        <InlineInput
          value={draft.text ?? ""}
          onChange={(text) => onChange({ text })}
          label="O que aparece na saída?"
          state={textState}
          disabled={locked}
          minChars={12}
          dark
          placeholder="escreve aqui"
          onEnter={onSubmit}
        />
      </label>
    ) : null;

  return (
    <>
      {/* O código aparece sempre no editor; "terminal" só indica que a saída é mostrada num terminal simulado. */}
      <ExerciseCode exercise={exercise} />
      {exercise.mode === "choice" && exercise.options && (
        <div className="mb-4">
          <ChoiceCards
            name={`ex-${exercise.id}`}
            legend="O que aparece na saída?"
            options={exercise.options}
            selected={selected}
            onChange={([id]) => onChange({ selected: id })}
            disabled={locked}
            marks={result ? choiceMarks(selected, solution?.correctOptionId ? [solution.correctOptionId] : [], result.correct || showSolution) : null}
          />
        </div>
      )}
      <Terminal
        title={label.title}
        command={label.command}
        input={textInput}
        output={solution && (result?.correct || showSolution) ? solution.output : null}
        placeholder={result && !result.correct ? "Tenta outra vez ou mostra a solução para ver a saída." : "A saída aparece aqui depois de acertares."}
      />
    </>
  );
}

export function FixSnippetInput({ exercise, draft, onChange, locked, result, showSolution, onSubmit }: InputProps<"fix_snippet">) {
  const solution = result?.solution?.type === "fix_snippet" ? result.solution : null;
  const code = exercise.code ?? "";
  const original = code.split("\n")[exercise.line - 1] ?? "";
  const indent = original.match(/^\s*/)?.[0] ?? "";
  const selected = draft.selected ? [draft.selected] : [];
  const lineState: PartState = !result ? "idle" : result.correct ? "correct" : "wrong";

  const replaceLine =
    exercise.mode === "text"
      ? {
          line: exercise.line,
          node: (
            <span className="inline-flex items-center">
              <span className="whitespace-pre">{indent}</span>
              <InlineInput
                value={draft.text ?? ""}
                onChange={(text) => onChange({ text })}
                label={`Linha ${exercise.line} corrigida`}
                state={lineState}
                disabled={locked}
                minChars={Math.max(12, original.trim().length + 2)}
                onEnter={onSubmit}
              />
            </span>
          ),
        }
      : undefined;

  return (
    <>
      <ExerciseCode exercise={exercise} marks={{ [exercise.line]: result?.correct ? "ok" : "bug" }} replaceLine={replaceLine} />
      {exercise.mode === "text" ? (
        <p className="-mt-2 mb-2 text-[14px] text-muted">
          Edita a linha {exercise.line} diretamente no editor.
        </p>
      ) : (
        exercise.options && (
          <ChoiceCards
            name={`ex-${exercise.id}`}
            legend={`Como deve ficar a linha ${exercise.line}?`}
            options={exercise.options}
            selected={selected}
            onChange={([id]) => onChange({ selected: id })}
            disabled={locked}
            marks={result ? choiceMarks(selected, solution?.correctOptionId ? [solution.correctOptionId] : [], result.correct || showSolution) : null}
          />
        )
      )}
    </>
  );
}

export function FillBlankInput({ exercise, draft, onChange, locked, result, showSolution, onSubmit }: InputProps<"fill_blank">) {
  const solution = result?.solution?.type === "fill_blank" ? result.solution : null;
  const parts = result?.parts ?? null;
  const total = exercise.blanks;

  const setValue = (index: number, value: string) => {
    const values = [...draft.values];
    values[index] = value;
    onChange({ values });
  };

  const blank = (index: number) => {
    const state: PartState = !parts ? "idle" : parts[index] ? "correct" : "wrong";
    const shown = showSolution && parts && !parts[index] && solution ? solution.values[index] : null;
    return (
      <span className="inline-flex flex-wrap items-center gap-1 align-middle">
        <InlineInput
          value={draft.values[index] ?? ""}
          onChange={(v) => setValue(index, v)}
          label={total > 1 ? `Lacuna ${index + 1} de ${total}` : "Lacuna"}
          state={state}
          disabled={locked}
          onEnter={onSubmit}
        />
        {shown && (
          <span className="rounded-md bg-leaf-soft px-1.5 font-mono text-[13px] text-leaf-dark">
            <span className="sr-only">Resposta certa: </span>
            {shown}
          </span>
        )}
      </span>
    );
  };

  if (exercise.code) return <ExerciseCode exercise={exercise} blank={blank} />;

  // Sem código: as lacunas estão no próprio enunciado.
  const segments = exercise.prompt.split(BLANK_TOKEN);
  return (
    <p className="rounded-2xl border border-line bg-white p-4 text-[17px] leading-9 text-ink shadow-[var(--shadow-card)]">
      {segments.map((segment, i) => (
        <span key={i}>
          <span className="whitespace-pre-wrap">{segment}</span>
          {i < segments.length - 1 && blank(i)}
        </span>
      ))}
    </p>
  );
}

/** Escolhe o componente de resposta certo para o tipo do exercício. */
export function ExerciseInput(props: Omit<InputProps<ExerciseType>, "exercise" | "draft" | "onChange"> & {
  exercise: SessionExercise;
  draft: DraftAnswer;
  onChange: (draft: DraftAnswer) => void;
}) {
  const { exercise, draft, onChange, ...rest } = props;
  switch (exercise.type) {
    case "multiple_choice":
      return <MultipleChoiceInput exercise={exercise} draft={draft as DraftAnswer<"multiple_choice">} onChange={onChange} {...rest} />;
    case "order_steps":
      return <OrderStepsInput exercise={exercise} draft={draft as DraftAnswer<"order_steps">} onChange={onChange} {...rest} />;
    case "predict_output":
      return <PredictOutputInput exercise={exercise} draft={draft as DraftAnswer<"predict_output">} onChange={onChange} {...rest} />;
    case "fix_snippet":
      return <FixSnippetInput exercise={exercise} draft={draft as DraftAnswer<"fix_snippet">} onChange={onChange} {...rest} />;
    case "fill_blank":
      return <FillBlankInput exercise={exercise} draft={draft as DraftAnswer<"fill_blank">} onChange={onChange} {...rest} />;
  }
}

/** True se o enunciado deste exercício já é mostrado dentro da resposta (lacunas no texto). */
export function promptIsInline(exercise: SessionExercise) {
  return exercise.type === "fill_blank" && !exercise.code;
}
