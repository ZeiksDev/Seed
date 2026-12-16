"use client";

import { useId, useMemo, useState, type FormEvent } from "react";
import { saveHobbyAction } from "@/app/admin/passatempos/actions";
import { hobbyFormSchema, validateForm, type HobbyFormInput } from "@/lib/admin/schemas";
import { TINT_STYLES, tintStyle } from "@/lib/admin/tints";
import type { FieldErrors } from "@/lib/admin/zod-pt";
import { cn } from "@/lib/cn";
import { TINTS } from "@/lib/types";
import { AdminField, adminInputClass, adminTextareaClass, describedBy } from "./fields";
import { FormFooter } from "./form-footer";
import { useAdminAction, useUnsavedWarning } from "./use-admin-action";

type Values = { slug: string; name: string; emoji: string; tint: (typeof TINTS)[number]; tagline: string; description: string };

/** Sugere um endereço a partir do nome (sem acentos, minúsculas e hífenes). */
function slugify(name: string) {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function HobbyForm({
  hobbyId,
  initial,
  slugLocked,
}: {
  hobbyId: string | null;
  initial?: HobbyFormInput;
  /** Endereço fixo (passatempo já publicado ou escolhido por alguém). */
  slugLocked?: boolean;
}) {
  const uid = useId();
  const start: Values = {
    slug: initial?.slug ?? "",
    name: initial?.name ?? "",
    emoji: initial?.emoji ?? "🌱",
    tint: (initial?.tint as Values["tint"]) ?? "green",
    tagline: initial?.tagline ?? "",
    description: initial?.description ?? "",
  };
  const [values, setValues] = useState<Values>(start);
  const [saved, setSaved] = useState<Values>(start);
  const [slugTouched, setSlugTouched] = useState(Boolean(hobbyId));
  const [submitted, setSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState<FieldErrors>({});
  const { run, pending, feedback } = useAdminAction();

  const check = useMemo(() => validateForm(hobbyFormSchema, values), [values]);
  const errors: FieldErrors = { ...(submitted && !check.success ? check.errors : {}), ...serverErrors };
  const dirty = JSON.stringify(values) !== JSON.stringify(saved);
  useUnsavedWarning(dirty && !pending);

  function set<K extends keyof Values>(key: K, value: Values[K]) {
    setServerErrors((e) => {
      const { [key]: _removed, ...rest } = e;
      void _removed;
      return rest;
    });
    setValues((v) => {
      const next = { ...v, [key]: value };
      if (key === "name" && !slugTouched && !slugLocked) next.slug = slugify(String(value));
      return next;
    });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    if (!check.success) return;
    const snapshot = values;
    run(
      () => saveHobbyAction(hobbyId, snapshot),
      (result) => {
        if (result.ok) {
          setSaved(snapshot);
          setServerErrors({});
        } else setServerErrors(result.fieldErrors ?? {});
      },
    );
  }

  const f = (name: string) => `${uid}-${name}`;
  const tint = tintStyle(values.tint);

  return (
    <form onSubmit={submit} noValidate className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="min-w-0">
        <div className="grid gap-x-4 sm:grid-cols-[1fr_120px]">
          <AdminField id={f("name")} label="Nome" error={errors.name} counter={{ value: values.name.length, max: 60 }}>
            <input
              id={f("name")}
              className={adminInputClass(!!errors.name)}
              value={values.name}
              onChange={(e) => set("name", e.target.value)}
              maxLength={80}
              autoComplete="off"
              {...describedBy(f("name"), { error: errors.name })}
            />
          </AdminField>
          <AdminField id={f("emoji")} label="Emoji" error={errors.emoji}>
            <input
              id={f("emoji")}
              className={adminInputClass(!!errors.emoji, "text-center text-xl")}
              value={values.emoji}
              onChange={(e) => set("emoji", e.target.value)}
              maxLength={16}
              autoComplete="off"
              {...describedBy(f("emoji"), { error: errors.emoji })}
            />
          </AdminField>
        </div>

        <AdminField
          id={f("slug")}
          label="Endereço (slug)"
          error={errors.slug}
          hint={
            slugLocked
              ? "Fixo: o passatempo já foi publicado ou escolhido por alguém, e mudar o endereço faria perder o progresso."
              : "Minúsculas sem acentos, números e hífenes. Identifica o passatempo nas ligações e no progresso das pessoas."
          }
        >
          <input
            id={f("slug")}
            className={adminInputClass(!!errors.slug, "font-mono text-[14px]")}
            value={values.slug}
            onChange={(e) => {
              setSlugTouched(true);
              set("slug", e.target.value.toLowerCase());
            }}
            readOnly={slugLocked}
            maxLength={80}
            autoComplete="off"
            spellCheck={false}
            {...describedBy(f("slug"), { error: errors.slug, hint: true })}
          />
        </AdminField>

        <fieldset className="mb-4">
          <legend className="mb-1.5 text-[14px] font-semibold text-ink-soft">Cor de destaque</legend>
          <div className="flex flex-wrap gap-2">
            {TINTS.map((t) => {
              const style = TINT_STYLES[t];
              const selected = values.tint === t;
              return (
                <label
                  key={t}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-[14px] transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-leaf",
                    selected ? "border-leaf bg-white font-semibold text-ink ring-2 ring-leaf/25" : "border-line bg-white text-ink-soft hover:border-leaf/40",
                  )}
                >
                  <input type="radio" name={f("tint")} value={t} checked={selected} onChange={() => set("tint", t)} className="sr-only" />
                  <span className={cn("size-4 rounded-full border border-black/5", style.bg)} aria-hidden />
                  {style.label}
                </label>
              );
            })}
          </div>
        </fieldset>

        <AdminField id={f("tagline")} label="Frase curta" optional error={errors.tagline} counter={{ value: values.tagline.length, max: 160 }}>
          <input
            id={f("tagline")}
            className={adminInputClass(!!errors.tagline)}
            value={values.tagline}
            onChange={(e) => set("tagline", e.target.value)}
            {...describedBy(f("tagline"), { error: errors.tagline })}
          />
        </AdminField>

        <AdminField id={f("description")} label="Descrição" optional error={errors.description} counter={{ value: values.description.length, max: 1000 }}>
          <textarea
            id={f("description")}
            rows={4}
            className={adminTextareaClass(!!errors.description)}
            value={values.description}
            onChange={(e) => set("description", e.target.value)}
            {...describedBy(f("description"), { error: errors.description })}
          />
        </AdminField>
      </div>

      <aside aria-label="Pré-visualização" className="lg:pt-6">
        <div className="text-[13px] font-bold uppercase tracking-wide text-muted mb-2">Pré-visualização</div>
        <div className={cn("rounded-[var(--radius-card)] p-5", tint.bg)}>
          <div className="text-4xl" aria-hidden>
            {values.emoji || "🌱"}
          </div>
          <div className="mt-3 text-[19px] font-bold text-ink break-words">{values.name || "Nome do passatempo"}</div>
          <p className={cn("mt-1 text-[14px] leading-snug", tint.ink)}>{values.tagline || "Frase curta que aparece no catálogo."}</p>
        </div>
        <p className="mt-2 text-[13px] text-muted">Assim aparece no catálogo da app depois de publicado.</p>
      </aside>

      <div className="lg:col-span-2">
        <FormFooter
          pending={pending}
          dirty={dirty}
          feedback={feedback}
          submitLabel={hobbyId ? "Guardar alterações" : "Criar rascunho"}
          errorCount={Object.keys(errors).length}
        />
      </div>
    </form>
  );
}
