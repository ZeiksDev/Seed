"use client";

import { useId, useMemo, useState, type FormEvent } from "react";
import { Lightbulb } from "lucide-react";
import { saveExampleAction } from "@/app/admin/exemplos/actions";
import { LANGUAGE_LABELS } from "@/lib/admin/exercise-draft";
import { exampleFormSchema, validateForm } from "@/lib/admin/schemas";
import { STATUS_LABELS, asStatus } from "@/lib/admin/status";
import type { FieldErrors } from "@/lib/admin/zod-pt";
import { CODE_LANGUAGES, type CodeLanguage } from "@/lib/exercises/schema";
import { AdminField, adminCodeClass, adminInputClass, adminSelectClass, adminTextareaClass, describedBy } from "./fields";
import { FormFooter } from "./form-footer";
import { useAdminAction, useUnsavedWarning } from "./use-admin-action";

export type ExampleTree = {
  id: string;
  name: string;
  emoji: string;
  status: string;
  lessons: { id: string; title: string; status: string; exercises: { id: string; title: string; status: string }[] }[];
}[];

type Values = {
  title: string;
  body: string;
  code: string;
  language: CodeLanguage | "";
  authorLabel: string;
  hobbyId: string;
  lessonId: string;
  exerciseId: string;
};

const statusSuffix = (status: string) => (asStatus(status) === "published" ? "" : ` (${STATUS_LABELS[asStatus(status)].toLowerCase()})`);

export function ExampleForm({
  exampleId,
  initial,
  tree,
}: {
  exampleId: string | null;
  initial?: Partial<Values>;
  tree: ExampleTree;
}) {
  const uid = useId();
  const start: Values = {
    title: initial?.title ?? "",
    body: initial?.body ?? "",
    code: initial?.code ?? "",
    language: initial?.language ?? "",
    authorLabel: initial?.authorLabel ?? "Equipa Seed",
    hobbyId: initial?.hobbyId ?? "",
    lessonId: initial?.lessonId ?? "",
    exerciseId: initial?.exerciseId ?? "",
  };
  const [values, setValues] = useState<Values>(start);
  const [saved, setSaved] = useState<Values>(start);
  const [submitted, setSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState<FieldErrors>({});
  const { run, pending, feedback } = useAdminAction();

  const payload = useMemo(() => ({ ...values, language: values.language || null }), [values]);
  const check = useMemo(() => validateForm(exampleFormSchema, payload), [payload]);
  const errors: FieldErrors = { ...(submitted && !check.success ? check.errors : {}), ...serverErrors };
  const dirty = JSON.stringify(values) !== JSON.stringify(saved);
  useUnsavedWarning(dirty && !pending);

  const hobby = tree.find((h) => h.id === values.hobbyId);
  const lesson = hobby?.lessons.find((l) => l.id === values.lessonId);

  function set(patch: Partial<Values>) {
    setServerErrors({});
    setValues((v) => ({ ...v, ...patch }));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    if (!check.success) return;
    const snapshot = values;
    run(
      () => saveExampleAction(exampleId, payload),
      (result) => {
        if (result.ok) setSaved(snapshot);
        else setServerErrors(result.fieldErrors ?? {});
      },
    );
  }

  const f = (name: string) => `${uid}-${name}`;
  return (
    <form onSubmit={submit} noValidate className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0">
        <AdminField id={f("title")} label="Título" error={errors.title} counter={{ value: values.title.length, max: 120 }}>
          <input
            id={f("title")}
            className={adminInputClass(!!errors.title)}
            value={values.title}
            onChange={(e) => set({ title: e.target.value })}
            {...describedBy(f("title"), { error: errors.title })}
          />
        </AdminField>
        <AdminField id={f("body")} label="Texto" error={errors.body} counter={{ value: values.body.length, max: 4000 }} hint="Explica a solução ou a ideia, passo a passo.">
          <textarea
            id={f("body")}
            rows={6}
            className={adminTextareaClass(!!errors.body)}
            value={values.body}
            onChange={(e) => set({ body: e.target.value })}
            {...describedBy(f("body"), { error: errors.body, hint: true })}
          />
        </AdminField>
        <div className="grid gap-x-4 sm:grid-cols-2">
          <AdminField id={f("language")} label="Linguagem do código" optional error={errors.language}>
            <select
              id={f("language")}
              className={adminSelectClass(!!errors.language)}
              value={values.language}
              onChange={(e) => set({ language: e.target.value as Values["language"] })}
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
            id={f("author")}
            label="Assinatura"
            error={errors.authorLabel}
            hint="Mostrada no exemplo. Não associa o exemplo a nenhuma conta real."
          >
            <input
              id={f("author")}
              className={adminInputClass(!!errors.authorLabel)}
              value={values.authorLabel}
              onChange={(e) => set({ authorLabel: e.target.value })}
              {...describedBy(f("author"), { error: errors.authorLabel, hint: true })}
            />
          </AdminField>
        </div>
        <AdminField id={f("code")} label="Código" optional error={errors.code} counter={{ value: values.code.length, max: 4000 }}>
          <textarea
            id={f("code")}
            rows={6}
            spellCheck={false}
            className={adminCodeClass(!!errors.code)}
            value={values.code}
            onChange={(e) => set({ code: e.target.value })}
            {...describedBy(f("code"), { error: errors.code })}
          />
        </AdminField>

        <fieldset className="rounded-[var(--radius-card)] bg-white p-4 shadow-[var(--shadow-card)]">
          <legend className="sr-only">Onde aparece</legend>
          <div className="mb-3 text-[15px] font-bold text-ink">Onde aparece</div>
          <p className="mb-3 text-[13px] text-muted">
            Liga o exemplo a um exercício para aparecer depois de o resolver, ou a uma lição. Sem ligação, só fica no backoffice.
          </p>
          <div className="grid gap-x-4 sm:grid-cols-3">
            <AdminField id={f("hobby")} label="Passatempo" optional error={errors.hobbyId}>
              <select
                id={f("hobby")}
                className={adminSelectClass(!!errors.hobbyId)}
                value={values.hobbyId}
                onChange={(e) => set({ hobbyId: e.target.value, lessonId: "", exerciseId: "" })}
              >
                <option value="">Nenhum</option>
                {tree.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.emoji} {h.name}
                    {statusSuffix(h.status)}
                  </option>
                ))}
              </select>
            </AdminField>
            <AdminField id={f("lesson")} label="Lição" optional error={errors.lessonId}>
              <select
                id={f("lesson")}
                className={adminSelectClass(!!errors.lessonId)}
                value={values.lessonId}
                disabled={!hobby}
                onChange={(e) => set({ lessonId: e.target.value, exerciseId: "" })}
              >
                <option value="">Nenhuma</option>
                {hobby?.lessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title}
                    {statusSuffix(l.status)}
                  </option>
                ))}
              </select>
            </AdminField>
            <AdminField id={f("exercise")} label="Exercício" optional error={errors.exerciseId}>
              <select
                id={f("exercise")}
                className={adminSelectClass(!!errors.exerciseId)}
                value={values.exerciseId}
                disabled={!lesson}
                onChange={(e) => set({ exerciseId: e.target.value })}
              >
                <option value="">Nenhum</option>
                {lesson?.exercises.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.title}
                    {statusSuffix(x.status)}
                  </option>
                ))}
              </select>
            </AdminField>
          </div>
        </fieldset>
      </div>

      <aside aria-label="Pré-visualização" className="xl:pt-1">
        <div className="mb-2 text-[13px] font-bold uppercase tracking-wide text-muted">Pré-visualização</div>
        <article className="rounded-[var(--radius-card)] border border-dashed border-sun-ink/30 bg-sun/50 p-4">
          <div className="mb-2 flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-sun px-2.5 py-0.5 text-[12px] font-bold text-sun-ink">
              <Lightbulb className="size-3.5" aria-hidden /> Exemplo
            </span>
            <span className="text-[13px] text-muted">{values.authorLabel || "Equipa Seed"}</span>
          </div>
          <h3 className="text-[16px] font-bold text-ink break-words">{values.title || "Título do exemplo"}</h3>
          <p className="mt-1 whitespace-pre-line text-[14px] text-ink-soft break-words">{values.body || "O texto do exemplo aparece aqui."}</p>
          {values.code.trim() && (
            <pre className="mt-3 overflow-x-auto rounded-xl bg-ink p-3 text-[12.5px] leading-relaxed text-white/90">
              <code>{values.code}</code>
            </pre>
          )}
        </article>
        <p className="mt-2 text-[13px] text-muted">
          Na app aparece sempre identificado como «Exemplo». Nunca conta para métricas nem para a atividade da comunidade.
        </p>
      </aside>

      <div className="xl:col-span-2">
        <FormFooter
          pending={pending}
          dirty={dirty}
          feedback={feedback}
          submitLabel={exampleId ? "Guardar alterações" : "Criar rascunho"}
          errorCount={Object.keys(errors).length}
        />
      </div>
    </form>
  );
}
