"use client";

import { useId, useMemo, useState, type FormEvent } from "react";
import { saveLessonAction } from "@/app/admin/passatempos/actions";
import { lessonFormSchema, validateForm } from "@/lib/admin/schemas";
import type { FieldErrors } from "@/lib/admin/zod-pt";
import { AdminField, adminInputClass, adminTextareaClass, describedBy } from "./fields";
import { FormFooter } from "./form-footer";
import { useAdminAction, useUnsavedWarning } from "./use-admin-action";

type Values = { title: string; summary: string; intro: string; estimatedMinutes: string };

export function LessonForm({
  hobbyId,
  lessonId,
  initial,
}: {
  /** Para criar: passatempo onde a lição é criada. */
  hobbyId?: string;
  /** Para editar. */
  lessonId?: string;
  initial?: { title: string; summary: string; intro: string; estimatedMinutes: number };
}) {
  const uid = useId();
  const start: Values = {
    title: initial?.title ?? "",
    summary: initial?.summary ?? "",
    intro: initial?.intro ?? "",
    estimatedMinutes: String(initial?.estimatedMinutes ?? 5),
  };
  const [values, setValues] = useState<Values>(start);
  const [saved, setSaved] = useState<Values>(start);
  const [submitted, setSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState<FieldErrors>({});
  const { run, pending, feedback } = useAdminAction();

  const payload = useMemo(
    () => ({ ...values, estimatedMinutes: values.estimatedMinutes.trim() === "" ? undefined : Number(values.estimatedMinutes) }),
    [values],
  );
  const check = useMemo(() => validateForm(lessonFormSchema, payload), [payload]);
  const errors: FieldErrors = { ...(submitted && !check.success ? check.errors : {}), ...serverErrors };
  const dirty = JSON.stringify(values) !== JSON.stringify(saved);
  useUnsavedWarning(dirty && !pending);

  function set<K extends keyof Values>(key: K, value: string) {
    setServerErrors({});
    setValues((v) => ({ ...v, [key]: value }));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    if (!check.success) return;
    const snapshot = values;
    run(
      () => saveLessonAction(lessonId ? { lessonId } : { hobbyId }, payload),
      (result) => {
        if (result.ok) setSaved(snapshot);
        else setServerErrors(result.fieldErrors ?? {});
      },
    );
  }

  const f = (name: string) => `${uid}-${name}`;
  return (
    <form onSubmit={submit} noValidate className="max-w-3xl">
      <AdminField id={f("title")} label="Título" error={errors.title} counter={{ value: values.title.length, max: 120 }}>
        <input
          id={f("title")}
          className={adminInputClass(!!errors.title)}
          value={values.title}
          onChange={(e) => set("title", e.target.value)}
          {...describedBy(f("title"), { error: errors.title })}
        />
      </AdminField>
      <div className="grid gap-x-4 sm:grid-cols-[1fr_160px]">
        <AdminField id={f("summary")} label="Resumo" optional error={errors.summary} counter={{ value: values.summary.length, max: 300 }}>
          <input
            id={f("summary")}
            className={adminInputClass(!!errors.summary)}
            value={values.summary}
            onChange={(e) => set("summary", e.target.value)}
            {...describedBy(f("summary"), { error: errors.summary })}
          />
        </AdminField>
        <AdminField id={f("minutes")} label="Minutos" error={errors.estimatedMinutes}>
          <input
            id={f("minutes")}
            type="number"
            inputMode="numeric"
            min={1}
            max={60}
            className={adminInputClass(!!errors.estimatedMinutes)}
            value={values.estimatedMinutes}
            onChange={(e) => set("estimatedMinutes", e.target.value)}
            {...describedBy(f("minutes"), { error: errors.estimatedMinutes })}
          />
        </AdminField>
      </div>
      <AdminField
        id={f("intro")}
        label="Introdução «Aprender»"
        optional
        hint="Texto curto mostrado antes dos exercícios. Explica a ideia principal em poucas frases."
        error={errors.intro}
        counter={{ value: values.intro.length, max: 3000 }}
      >
        <textarea
          id={f("intro")}
          rows={6}
          className={adminTextareaClass(!!errors.intro)}
          value={values.intro}
          onChange={(e) => set("intro", e.target.value)}
          {...describedBy(f("intro"), { error: errors.intro, hint: true })}
        />
      </AdminField>
      <FormFooter
        pending={pending}
        dirty={dirty}
        feedback={feedback}
        submitLabel={lessonId ? "Guardar alterações" : "Criar rascunho"}
        errorCount={Object.keys(errors).length}
      />
    </form>
  );
}
