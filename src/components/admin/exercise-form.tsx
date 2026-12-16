"use client";

import Link from "next/link";
import { useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Plus, Trash2 } from "lucide-react";
import { saveExerciseAction } from "@/app/admin/passatempos/actions";
import {
  convertData,
  countBlanks,
  emptyDraft,
  fromStored,
  LANGUAGE_LABELS,
  MAX_HINTS,
  nextId,
  PRESENTATION_LABELS,
  toPayload,
  type DataDraft,
  type ExerciseDraft,
  type OptionDraft,
  type StepDraft,
  type StoredExerciseLike,
} from "@/lib/admin/exercise-draft";
import { exerciseFieldLabel, validateExercise } from "@/lib/admin/schemas";
import type { FieldErrors } from "@/lib/admin/zod-pt";
import { cn } from "@/lib/cn";
import { BLANK_TOKEN, CODE_LANGUAGES, EXERCISE_TYPE_LABELS, EXERCISE_TYPES, PRESENTATIONS, type ExerciseType } from "@/lib/exercises/schema";
import { buttonClass } from "@/components/ui";
import { AdminField, adminCodeClass, adminInputClass, adminSelectClass, adminTextareaClass, describedBy, FieldError } from "./fields";
import { FormFooter } from "./form-footer";
import { useAdminAction, useUnsavedWarning } from "./use-admin-action";

const TYPE_DESCRIPTIONS: Record<ExerciseType, string> = {
  multiple_choice: "Uma ou várias opções certas.",
  order_steps: "Pôr passos pela ordem certa.",
  predict_output: "Ler código e prever o que aparece.",
  fix_snippet: "Encontrar e corrigir o erro de um excerto.",
  fill_blank: `Completar o que falta (${BLANK_TOKEN}).`,
};

const MAX_OPTIONS = 6;
const MIN_OPTIONS = 2;
const MAX_STEPS = 8;
const MIN_STEPS = 3;
const MAX_BLANKS = 5;

/** Primeira mensagem de erro para um caminho ou qualquer sub-caminho. */
function errorAt(errors: FieldErrors, key: string, { deep = true } = {}) {
  if (errors[key]) return errors[key];
  if (!deep) return undefined;
  const found = Object.keys(errors).find((k) => k.startsWith(`${key}.`));
  return found ? errors[found] : undefined;
}

const smallBtn =
  "inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-line bg-white text-ink-soft transition hover:bg-cream-dark/40 active:scale-[0.96] disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf";

function move<T>(list: T[], index: number, delta: number): T[] {
  const target = index + delta;
  if (target < 0 || target >= list.length) return list;
  const out = [...list];
  [out[index], out[target]] = [out[target]!, out[index]!];
  return out;
}

export function ExerciseForm({
  lessonId,
  exerciseId,
  initial,
  previewHref,
  hasAttempts = false,
}: {
  lessonId: string;
  exerciseId?: string;
  initial?: StoredExerciseLike;
  previewHref?: string;
  /** Já há respostas reais: avisar antes de mudar o tipo. */
  hasAttempts?: boolean;
}) {
  const uid = useId();
  const startDraft = useMemo(() => (initial ? fromStored(initial) : emptyDraft()), [initial]);
  const [draft, setDraft] = useState<ExerciseDraft>(startDraft);
  const [savedJson, setSavedJson] = useState(() => JSON.stringify(startDraft));
  const [submitted, setSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState<FieldErrors>({});
  const [typeNote, setTypeNote] = useState<string | null>(null);
  const codeRef = useRef<HTMLTextAreaElement>(null);
  const { run, pending, feedback } = useAdminAction();

  const payload = useMemo(() => toPayload(draft), [draft]);
  const check = useMemo(() => validateExercise(payload), [payload]);
  const clientErrors = !check.success ? check.errors : {};
  const errors: FieldErrors = submitted ? { ...clientErrors, ...serverErrors } : serverErrors;
  const dirty = JSON.stringify(draft) !== savedJson;
  useUnsavedWarning(dirty && !pending);

  const id = (key: string) => `${uid}-${key.replace(/\./g, "-")}`;
  const type = draft.data.type;

  function update(patch: Partial<ExerciseDraft>) {
    setServerErrors({});
    setDraft((d) => ({ ...d, ...patch }));
  }
  function updateData(data: DataDraft) {
    update({ data });
  }

  function changeType(next: ExerciseType) {
    if (next === type) return;
    const converted = convertData(draft.data, next);
    update({ data: converted });
    setTypeNote(
      `Tipo alterado para «${EXERCISE_TYPE_LABELS[next]}». ${
        converted === draft.data ? "" : "As respostas foram adaptadas ao novo tipo — revê-as antes de guardar."
      }${hasAttempts ? " Atenção: já há respostas de pessoas a este exercício." : ""}`,
    );
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    if (!check.success) {
      requestAnimationFrame(() => document.getElementById(`${uid}-resumo`)?.focus());
      return;
    }
    const snapshot = JSON.stringify(draft);
    run(
      () => saveExerciseAction(exerciseId ? { exerciseId } : { lessonId }, payload),
      (result) => {
        if (result.ok) {
          setSavedJson(snapshot);
          setServerErrors({});
        } else setServerErrors(result.fieldErrors ?? {});
      },
    );
  }

  function insertBlank() {
    const el = codeRef.current;
    const start = el?.selectionStart ?? draft.code.length;
    const end = el?.selectionEnd ?? draft.code.length;
    update({ code: draft.code.slice(0, start) + BLANK_TOKEN + draft.code.slice(end) });
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + BLANK_TOKEN.length, start + BLANK_TOKEN.length);
    });
  }

  const errorEntries = Object.entries(errors);
  const blanks = countBlanks(draft);
  const visibleHints = draft.hints;
  // Índices das pistas não vazias (os erros do contrato referem-se só a estas).
  const hintIndex = visibleHints.map((h, i) => (h.trim() ? i : -1)).filter((i) => i >= 0);
  const hintError = (draftIndex: number) => {
    const k = hintIndex.indexOf(draftIndex);
    return k >= 0 ? errors[`hints.${k}`] : undefined;
  };

  return (
    <form onSubmit={submit} noValidate className="max-w-3xl">
      {submitted && errorEntries.length > 0 && (
        <div
          id={`${uid}-resumo`}
          tabIndex={-1}
          role="alert"
          className="animate-pop mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-800 outline-none focus-visible:ring-2 focus-visible:ring-red-300"
        >
          <p className="font-semibold">Ainda não dá para guardar. Revê:</p>
          <ul className="mt-1.5 list-disc space-y-0.5 pl-5">
            {errorEntries.slice(0, 8).map(([key, message]) => (
              <li key={key}>
                <button
                  type="button"
                  className="text-left underline-offset-2 hover:underline"
                  onClick={() => {
                    const parts = key.split(".");
                    for (let n = parts.length; n > 0; n--) {
                      const el = document.getElementById(id(parts.slice(0, n).join(".")));
                      if (el) {
                        el.focus();
                        el.scrollIntoView({ block: "center", behavior: "smooth" });
                        return;
                      }
                    }
                  }}
                >
                  <span className="font-semibold">{exerciseFieldLabel(key)}:</span> {message}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ---------- Tipo ---------- */}
      <fieldset className="mb-6">
        <legend className="mb-2 text-[14px] font-semibold text-ink-soft">Tipo de exercício</legend>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {EXERCISE_TYPES.map((t) => {
            const selected = t === type;
            return (
              <label
                key={t}
                className={cn(
                  "flex cursor-pointer flex-col rounded-2xl border bg-white px-3.5 py-3 transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-leaf",
                  selected ? "border-leaf ring-2 ring-leaf/25" : "border-line hover:border-leaf/40",
                )}
              >
                <input type="radio" name={`${uid}-type`} className="sr-only" checked={selected} onChange={() => changeType(t)} />
                <span className={cn("text-[15px] font-semibold", selected ? "text-leaf-dark" : "text-ink")}>{EXERCISE_TYPE_LABELS[t]}</span>
                <span className="text-[13px] text-muted leading-snug">{TYPE_DESCRIPTIONS[t]}</span>
              </label>
            );
          })}
        </div>
        <div aria-live="polite">{typeNote && <p className="animate-pop mt-2 rounded-xl bg-sky px-3 py-2 text-[13px] text-sky-ink">{typeNote}</p>}</div>
      </fieldset>

      {/* ---------- Enunciado ---------- */}
      <AdminField id={id("title")} label="Título" error={errors.title} counter={{ value: draft.title.length, max: 120 }}>
        <input
          id={id("title")}
          className={adminInputClass(!!errors.title)}
          value={draft.title}
          onChange={(e) => update({ title: e.target.value })}
          {...describedBy(id("title"), { error: errors.title })}
        />
      </AdminField>

      <AdminField
        id={id("prompt")}
        label="Enunciado"
        error={errors.prompt}
        counter={{ value: draft.prompt.length, max: 2000 }}
        hint={type === "fill_blank" && !draft.code.trim() ? `Sem código, as lacunas ${BLANK_TOKEN} ficam no enunciado.` : undefined}
      >
        <textarea
          id={id("prompt")}
          rows={3}
          className={adminTextareaClass(!!errors.prompt)}
          value={draft.prompt}
          onChange={(e) => update({ prompt: e.target.value })}
          {...describedBy(id("prompt"), { error: errors.prompt, hint: type === "fill_blank" && !draft.code.trim() })}
        />
      </AdminField>

      <div className="grid gap-x-4 sm:grid-cols-2">
        <AdminField id={id("language")} label="Linguagem do código" optional error={errors.language}>
          <select
            id={id("language")}
            className={adminSelectClass(!!errors.language)}
            value={draft.language}
            onChange={(e) => update({ language: e.target.value as ExerciseDraft["language"] })}
          >
            <option value="">Sem linguagem</option>
            {CODE_LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {LANGUAGE_LABELS[l]}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField
          id={id("presentation")}
          label="Apresentação"
          error={errors.presentation}
          hint="Moldura visual simulada. Nunca executa código: mostra apenas o conteúdo que defines aqui."
        >
          <select
            id={id("presentation")}
            className={adminSelectClass(!!errors.presentation)}
            value={draft.presentation}
            onChange={(e) => update({ presentation: e.target.value as ExerciseDraft["presentation"] })}
            {...describedBy(id("presentation"), { hint: true })}
          >
            {PRESENTATIONS.map((p) => (
              <option key={p} value={p}>
                {PRESENTATION_LABELS[p]}
              </option>
            ))}
          </select>
        </AdminField>
      </div>

      <AdminField
        id={id("code")}
        label="Código ou texto mostrado"
        optional={type !== "predict_output" && type !== "fix_snippet"}
        error={errors.code}
        counter={{ value: draft.code.length, max: 4000 }}
        hint={
          type === "fix_snippet"
            ? "Escreve o excerto com o erro. Indica abaixo a linha do erro."
            : type === "fill_blank"
              ? `Marca cada lacuna com ${BLANK_TOKEN}.`
              : undefined
        }
      >
        <textarea
          id={id("code")}
          ref={codeRef}
          rows={7}
          spellCheck={false}
          className={adminCodeClass(!!errors.code)}
          value={draft.code}
          onChange={(e) => update({ code: e.target.value })}
          {...describedBy(id("code"), { error: errors.code, hint: type === "fix_snippet" || type === "fill_blank" })}
        />
        {type === "fill_blank" && (
          <button type="button" onClick={insertBlank} className={buttonClass("ghost", "sm", "mt-1.5")}>
            <Plus className="size-4" aria-hidden /> Inserir lacuna {BLANK_TOKEN}
          </button>
        )}
      </AdminField>

      {/* ---------- Resposta ---------- */}
      <section
        id={id("data")}
        tabIndex={-1}
        aria-labelledby={`${uid}-answer-title`}
        className="mb-6 rounded-[var(--radius-card)] bg-white p-4 shadow-[var(--shadow-card)] outline-none sm:p-5"
      >
        <h2 id={`${uid}-answer-title`} className="text-[17px] font-bold text-ink">
          Resposta certa
        </h2>
        <p className="mb-4 text-[13px] text-muted">A solução fica só no servidor: a app recebe o exercício sem a resposta e corrige no servidor.</p>
        <FieldError message={errorAt(errors, "data", { deep: false })} />

        {draft.data.type === "multiple_choice" && (
          <MultipleChoiceEditor data={draft.data} onChange={updateData} errors={errors} id={id} />
        )}
        {draft.data.type === "order_steps" && <StepsEditor data={draft.data} onChange={updateData} errors={errors} id={id} />}
        {(draft.data.type === "predict_output" || draft.data.type === "fix_snippet") && (
          <ChoiceOrTextEditor data={draft.data} onChange={updateData} errors={errors} id={id} code={draft.code} uid={uid} />
        )}
        {draft.data.type === "fill_blank" && (
          <FillBlankEditor data={draft.data} onChange={updateData} errors={errors} id={id} blanks={blanks} />
        )}
      </section>

      {/* ---------- Explicação e pistas ---------- */}
      <AdminField
        id={id("explanation")}
        label="Explicação"
        error={errors.explanation}
        counter={{ value: draft.explanation.length, max: 3000 }}
        hint="Mostrada depois de responder, certo ou errado. Explica o porquê."
      >
        <textarea
          id={id("explanation")}
          rows={4}
          className={adminTextareaClass(!!errors.explanation)}
          value={draft.explanation}
          onChange={(e) => update({ explanation: e.target.value })}
          {...describedBy(id("explanation"), { error: errors.explanation, hint: true })}
        />
      </AdminField>

      <fieldset className="mb-2">
        <legend className="mb-1 text-[14px] font-semibold text-ink-soft">
          Pistas <span className="font-normal text-muted">(opcional, até {MAX_HINTS})</span>
        </legend>
        <p className="mb-2 text-[13px] text-muted">O assistente mostra-as uma de cada vez, da mais leve para a mais direta.</p>
        <div className="space-y-2">
          {visibleHints.map((hint, i) => (
            <div key={i}>
              <div className="flex items-center gap-2">
                <input
                  id={id(`hints.${i}`)}
                  aria-label={`Pista ${i + 1}`}
                  className={adminInputClass(!!hintError(i))}
                  value={hint}
                  onChange={(e) => update({ hints: draft.hints.map((h, j) => (j === i ? e.target.value : h)) })}
                />
                <button
                  type="button"
                  className={smallBtn}
                  aria-label={`Remover pista ${i + 1}`}
                  onClick={() => update({ hints: draft.hints.filter((_, j) => j !== i) })}
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </div>
              <FieldError message={hintError(i)} />
            </div>
          ))}
        </div>
        {visibleHints.length < MAX_HINTS && (
          <button type="button" className={buttonClass("ghost", "sm", "mt-2")} onClick={() => update({ hints: [...draft.hints, ""] })}>
            <Plus className="size-4" aria-hidden /> Adicionar pista
          </button>
        )}
      </fieldset>

      <FormFooter
        pending={pending}
        dirty={dirty}
        feedback={feedback}
        submitLabel={exerciseId ? "Guardar alterações" : "Criar rascunho"}
        errorCount={submitted ? errorEntries.length : 0}
      />
      {previewHref && (
        <p className="mt-3 text-[13px] text-muted">
          <Link href={previewHref} className="inline-flex items-center gap-1 font-semibold text-leaf hover:underline">
            <ExternalLink className="size-3.5" aria-hidden /> Pré-visualizar como na app
          </Link>
          {dirty && " — mostra a última versão guardada."}
        </p>
      )}
    </form>
  );
}

// ---------------------------------------------------------------------------
// Editores específicos de cada tipo
// ---------------------------------------------------------------------------

type EditorProps<T extends DataDraft["type"]> = {
  data: Extract<DataDraft, { type: T }>;
  onChange: (data: DataDraft) => void;
  errors: FieldErrors;
  id: (key: string) => string;
};

function OptionsList({
  options,
  correct,
  multiple,
  onChange,
  errors,
  id,
  groupName,
}: {
  options: OptionDraft[];
  correct: string[];
  multiple: boolean;
  onChange: (options: OptionDraft[], correct: string[]) => void;
  errors: FieldErrors;
  id: (key: string) => string;
  groupName: string;
}) {
  const letter = (i: number) => String.fromCharCode(65 + i);
  return (
    <fieldset id={id("data.options")} tabIndex={-1} className="outline-none">
      <legend className="mb-1 text-[14px] font-semibold text-ink-soft">Opções</legend>
      <p className="mb-3 text-[13px] text-muted">
        Marca {multiple ? "todas as opções certas" : "a opção certa"}. A explicação de cada opção aparece a quem a escolher — útil para os erros comuns.
        A app baralha a ordem.
      </p>
      <FieldError message={errors["data.options"] ?? errors["data.correct"]} />
      <ol className="space-y-3">
        {options.map((o, i) => {
          const isCorrect = correct.includes(o.id);
          const textErr = errors[`data.options.${i}.text`];
          const feedbackErr = errors[`data.options.${i}.feedback`];
          return (
            <li key={o.id} className={cn("rounded-2xl border p-3 transition", isCorrect ? "border-leaf bg-leaf-mist" : "border-line bg-cream/40")}>
              <div className="flex items-start gap-2">
                <label className="mt-2.5 flex shrink-0 cursor-pointer items-center gap-1.5 text-[13px] font-semibold text-ink-soft">
                  <input
                    type={multiple ? "checkbox" : "radio"}
                    name={groupName}
                    checked={isCorrect}
                    className="size-4 accent-[var(--color-leaf)]"
                    onChange={() => {
                      const next = multiple ? (isCorrect ? correct.filter((c) => c !== o.id) : [...correct, o.id]) : [o.id];
                      onChange(options, next);
                    }}
                  />
                  <span aria-hidden>{letter(i)}</span>
                  <span className="sr-only">Marcar opção {letter(i)} como certa</span>
                </label>
                <div className="min-w-0 flex-1 space-y-2">
                  <input
                    id={id(`data.options.${i}.text`)}
                    aria-label={`Texto da opção ${letter(i)}`}
                    className={adminInputClass(!!textErr)}
                    value={o.text}
                    placeholder="Texto da opção"
                    onChange={(e) => onChange(options.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)), correct)}
                  />
                  <FieldError message={textErr} />
                  <input
                    id={id(`data.options.${i}.feedback`)}
                    aria-label={`Explicação da opção ${letter(i)} (opcional)`}
                    className={adminInputClass(!!feedbackErr, "h-10 text-[14px]")}
                    value={o.feedback}
                    placeholder={isCorrect ? "Porque está certa (opcional)" : "Porque não está certa (opcional)"}
                    onChange={(e) => onChange(options.map((x, j) => (j === i ? { ...x, feedback: e.target.value } : x)), correct)}
                  />
                  <FieldError message={feedbackErr} />
                </div>
                <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                  <button type="button" className={smallBtn} aria-label={`Subir opção ${letter(i)}`} disabled={i === 0} onClick={() => onChange(move(options, i, -1), correct)}>
                    <ArrowUp className="size-4" aria-hidden />
                  </button>
                  <button
                    type="button"
                    className={smallBtn}
                    aria-label={`Descer opção ${letter(i)}`}
                    disabled={i === options.length - 1}
                    onClick={() => onChange(move(options, i, 1), correct)}
                  >
                    <ArrowDown className="size-4" aria-hidden />
                  </button>
                  <button
                    type="button"
                    className={smallBtn}
                    aria-label={`Remover opção ${letter(i)}`}
                    disabled={options.length <= MIN_OPTIONS}
                    onClick={() =>
                      onChange(
                        options.filter((_, j) => j !== i),
                        correct.filter((c) => c !== o.id),
                      )
                    }
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      {options.length < MAX_OPTIONS && (
        <button
          type="button"
          className={buttonClass("ghost", "sm", "mt-2")}
          onClick={() => onChange([...options, { id: nextId(options.map((o) => o.id), "option"), text: "", feedback: "" }], correct)}
        >
          <Plus className="size-4" aria-hidden /> Adicionar opção
        </button>
      )}
    </fieldset>
  );
}

function MultipleChoiceEditor({ data, onChange, errors, id }: EditorProps<"multiple_choice">) {
  return (
    <div>
      <label className="mb-4 flex cursor-pointer items-center gap-2 text-[14px] text-ink-soft">
        <input
          type="checkbox"
          className="size-4 accent-[var(--color-leaf)]"
          checked={data.multiple}
          onChange={(e) => onChange({ ...data, multiple: e.target.checked, correct: e.target.checked ? data.correct : data.correct.slice(0, 1) })}
        />
        Há mais do que uma resposta certa (a pessoa escolhe várias)
      </label>
      <OptionsList
        options={data.options}
        correct={data.correct}
        multiple={data.multiple}
        groupName={id("mc-correct")}
        errors={errors}
        id={id}
        onChange={(options, correct) => onChange({ ...data, options, correct })}
      />
    </div>
  );
}

function StepsEditor({ data, onChange, errors, id }: EditorProps<"order_steps">) {
  const setSteps = (steps: StepDraft[]) => onChange({ ...data, steps });
  return (
    <fieldset id={id("data.steps")} tabIndex={-1} className="outline-none">
      <legend className="mb-1 text-[14px] font-semibold text-ink-soft">Passos pela ordem certa</legend>
      <p className="mb-3 text-[13px] text-muted">Escreve-os pela ordem correta ({MIN_STEPS} a {MAX_STEPS}). A app mostra-os baralhados.</p>
      <FieldError message={errors["data.steps"]} />
      <ol className="space-y-2">
        {data.steps.map((s, i) => {
          const err = errors[`data.steps.${i}.text`];
          return (
            <li key={s.id}>
              <div className="flex items-center gap-2">
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-leaf-soft text-[14px] font-bold text-leaf" aria-hidden>
                  {i + 1}
                </span>
                <input
                  id={id(`data.steps.${i}.text`)}
                  aria-label={`Passo ${i + 1}`}
                  className={adminInputClass(!!err)}
                  value={s.text}
                  onChange={(e) => setSteps(data.steps.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))}
                />
                <button type="button" className={smallBtn} aria-label={`Subir passo ${i + 1}`} disabled={i === 0} onClick={() => setSteps(move(data.steps, i, -1))}>
                  <ArrowUp className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  className={smallBtn}
                  aria-label={`Descer passo ${i + 1}`}
                  disabled={i === data.steps.length - 1}
                  onClick={() => setSteps(move(data.steps, i, 1))}
                >
                  <ArrowDown className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  className={smallBtn}
                  aria-label={`Remover passo ${i + 1}`}
                  disabled={data.steps.length <= MIN_STEPS}
                  onClick={() => setSteps(data.steps.filter((_, j) => j !== i))}
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </div>
              <FieldError message={err} />
            </li>
          );
        })}
      </ol>
      {data.steps.length < MAX_STEPS && (
        <button
          type="button"
          className={buttonClass("ghost", "sm", "mt-2")}
          onClick={() => setSteps([...data.steps, { id: nextId(data.steps.map((s) => s.id), "step"), text: "" }])}
        >
          <Plus className="size-4" aria-hidden /> Adicionar passo
        </button>
      )}
    </fieldset>
  );
}

function AcceptedAnswers({
  fieldId,
  label,
  value,
  caseSensitive,
  onChange,
  error,
  hint,
}: {
  fieldId: string;
  label: ReactNode;
  value: string;
  caseSensitive: boolean;
  onChange: (value: string, caseSensitive: boolean) => void;
  error?: string;
  hint?: ReactNode;
}) {
  return (
    <AdminField
      id={fieldId}
      label={label}
      error={error}
      hint={hint ?? "Uma resposta aceite por linha. Espaços a mais e o tipo de aspas são ignorados na correção."}
    >
      <textarea
        id={fieldId}
        rows={3}
        spellCheck={false}
        className={adminCodeClass(!!error, "min-h-[80px]")}
        value={value}
        onChange={(e) => onChange(e.target.value, caseSensitive)}
        {...describedBy(fieldId, { error, hint: true })}
      />
      <label className="mt-2 flex cursor-pointer items-center gap-2 text-[13px] text-ink-soft">
        <input type="checkbox" className="size-4 accent-[var(--color-leaf)]" checked={caseSensitive} onChange={(e) => onChange(value, e.target.checked)} />
        Distinguir maiúsculas de minúsculas
      </label>
    </AdminField>
  );
}

function ChoiceOrTextEditor({
  data,
  onChange,
  errors,
  id,
  code,
  uid,
}: {
  data: Extract<DataDraft, { type: "predict_output" | "fix_snippet" }>;
  onChange: (data: DataDraft) => void;
  errors: FieldErrors;
  id: (key: string) => string;
  code: string;
  uid: string;
}) {
  const codeLines = code.split("\n");
  const selectedLine = data.type === "fix_snippet" ? Number(data.line) : 0;
  return (
    <div>
      {data.type === "fix_snippet" && (
        <div className="mb-5">
          <AdminField id={id("data.line")} label="Linha com o erro" error={errors["data.line"]} hint="Fica destacada no editor simulado. Também podes clicar numa linha abaixo.">
            <input
              id={id("data.line")}
              type="number"
              inputMode="numeric"
              min={1}
              max={200}
              className={adminInputClass(!!errors["data.line"], "w-32")}
              value={data.line}
              onChange={(e) => onChange({ ...data, line: e.target.value })}
              {...describedBy(id("data.line"), { error: errors["data.line"], hint: true })}
            />
          </AdminField>
          {code.trim() ? (
            <div className="overflow-x-auto rounded-xl bg-ink py-2 text-[13px] font-mono text-white/90" role="group" aria-label="Escolher a linha do erro">
              {codeLines.map((line, i) => (
                <button
                  key={i}
                  type="button"
                  aria-pressed={selectedLine === i + 1}
                  aria-label={`Linha ${i + 1}: ${line.trim() || "vazia"}`}
                  onClick={() => onChange({ ...data, line: String(i + 1) })}
                  className={cn(
                    "flex w-full min-w-max items-start gap-3 px-3 text-left whitespace-pre transition focus-visible:outline-2 focus-visible:outline-sprout",
                    selectedLine === i + 1 ? "bg-red-500/25" : "hover:bg-white/10",
                  )}
                >
                  <span className="w-6 shrink-0 select-none text-right text-white/45" aria-hidden>
                    {i + 1}
                  </span>
                  <span aria-hidden>{line || " "}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-[13px] text-muted">Escreve o código acima para escolher a linha.</p>
          )}
          <AdminField
            id={id("data.fixedCode")}
            label="Código corrigido"
            error={errors["data.fixedCode"]}
            hint="Mostrado na explicação, depois de responder."
            className="mt-4"
          >
            <textarea
              id={id("data.fixedCode")}
              rows={6}
              spellCheck={false}
              className={adminCodeClass(!!errors["data.fixedCode"])}
              value={data.fixedCode}
              onChange={(e) => onChange({ ...data, fixedCode: e.target.value })}
              {...describedBy(id("data.fixedCode"), { error: errors["data.fixedCode"], hint: true })}
            />
            {!data.fixedCode && code.trim() && (
              <button type="button" className={buttonClass("ghost", "sm", "mt-1.5")} onClick={() => onChange({ ...data, fixedCode: code })}>
                Copiar o código original para corrigir
              </button>
            )}
          </AdminField>
        </div>
      )}

      {data.type === "predict_output" && (
        <AdminField
          id={id("data.output")}
          label="Resultado mostrado no terminal simulado"
          optional
          error={errors["data.output"]}
          hint="Aparece depois de responder. É texto fixo — o código nunca é executado."
        >
          <textarea
            id={id("data.output")}
            rows={3}
            spellCheck={false}
            className={adminCodeClass(!!errors["data.output"], "min-h-[80px]")}
            value={data.output}
            onChange={(e) => onChange({ ...data, output: e.target.value })}
            {...describedBy(id("data.output"), { error: errors["data.output"], hint: true })}
          />
        </AdminField>
      )}

      <fieldset id={id("data.mode")} tabIndex={-1} className="mb-4 outline-none">
        <legend className="mb-1.5 text-[14px] font-semibold text-ink-soft">Como responde a pessoa?</legend>
        <div className="inline-flex rounded-full border border-line bg-cream/60 p-1">
          {(
            [
              ["choice", "Escolhe entre opções"],
              ["text", "Escreve a resposta"],
            ] as const
          ).map(([mode, label]) => (
            <label
              key={mode}
              className={cn(
                "cursor-pointer rounded-full px-3.5 py-1.5 text-[14px] transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-leaf",
                data.mode === mode ? "bg-leaf font-semibold text-white" : "text-ink-soft hover:text-ink",
              )}
            >
              <input type="radio" name={`${uid}-mode`} className="sr-only" checked={data.mode === mode} onChange={() => onChange({ ...data, mode })} />
              {label}
            </label>
          ))}
        </div>
        <FieldError message={errors["data.mode"]} />
      </fieldset>

      {data.mode === "choice" ? (
        <OptionsList
          options={data.options}
          correct={data.correct ? [data.correct] : []}
          multiple={false}
          groupName={id("cot-correct")}
          errors={errors}
          id={id}
          onChange={(options, correct) => onChange({ ...data, options, correct: correct[0] ?? "" })}
        />
      ) : (
        <AcceptedAnswers
          fieldId={id("data.accepted")}
          label={data.type === "fix_snippet" ? "Linha corrigida aceite" : "Respostas aceites"}
          hint={
            data.type === "fix_snippet"
              ? "A pessoa reescreve a linha com o erro. Uma versão aceite por linha."
              : "O que a pessoa deve escrever. Uma resposta aceite por linha."
          }
          value={data.accepted}
          caseSensitive={data.caseSensitive}
          error={errorAt(errors, "data.accepted")}
          onChange={(accepted, caseSensitive) => onChange({ ...data, accepted, caseSensitive })}
        />
      )}
    </div>
  );
}

function FillBlankEditor({
  data,
  onChange,
  errors,
  id,
  blanks,
}: EditorProps<"fill_blank"> & { blanks: { count: number; inCode: boolean } }) {
  const defined = data.blanks.length;
  const mismatch = blanks.count !== defined;
  const target = Math.min(MAX_BLANKS, Math.max(1, blanks.count));
  return (
    <fieldset id={id("data.blanks")} tabIndex={-1} className="outline-none">
      <legend className="mb-1 text-[14px] font-semibold text-ink-soft">Respostas de cada lacuna</legend>
      <p
        className={cn("mb-3 rounded-xl px-3 py-2 text-[13px]", mismatch ? "bg-sun text-sun-ink" : "bg-leaf-mist text-leaf-dark")}
        aria-live="polite"
      >
        O {blanks.inCode ? "código" : "enunciado"} tem <strong>{blanks.count}</strong> {blanks.count === 1 ? "lacuna" : "lacunas"} {BLANK_TOKEN} e há{" "}
        <strong>{defined}</strong> {defined === 1 ? "resposta definida" : "respostas definidas"}.
        {mismatch && blanks.count > 0 && blanks.count <= MAX_BLANKS && (
          <button
            type="button"
            className="ml-2 font-semibold underline underline-offset-2"
            onClick={() =>
              onChange({
                ...data,
                blanks: Array.from({ length: target }, (_, i) => data.blanks[i] ?? { accepted: "" }),
              })
            }
          >
            Ajustar para {target}
          </button>
        )}
      </p>
      <FieldError message={errors["data.blanks"]} />
      <ol className="space-y-3">
        {data.blanks.map((b, i) => (
          <li key={i} className="rounded-2xl border border-line bg-cream/40 p-3">
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <AcceptedAnswers
                  fieldId={id(`data.blanks.${i}.accepted`)}
                  label={`Lacuna ${i + 1}`}
                  value={b.accepted}
                  caseSensitive={data.caseSensitive}
                  error={errorAt(errors, `data.blanks.${i}`)}
                  onChange={(accepted, caseSensitive) =>
                    onChange({ ...data, caseSensitive, blanks: data.blanks.map((x, j) => (j === i ? { accepted } : x)) })
                  }
                />
              </div>
              <button
                type="button"
                className={smallBtn}
                aria-label={`Remover lacuna ${i + 1}`}
                disabled={data.blanks.length <= 1}
                onClick={() => onChange({ ...data, blanks: data.blanks.filter((_, j) => j !== i) })}
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
          </li>
        ))}
      </ol>
      {data.blanks.length < MAX_BLANKS && (
        <button type="button" className={buttonClass("ghost", "sm", "mt-2")} onClick={() => onChange({ ...data, blanks: [...data.blanks, { accepted: "" }] })}>
          <Plus className="size-4" aria-hidden /> Adicionar lacuna
        </button>
      )}
    </fieldset>
  );
}
