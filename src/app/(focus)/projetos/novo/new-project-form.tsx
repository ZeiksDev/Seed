"use client";

import { useActionState, useState } from "react";
import { FileUploader } from "@/components/file-uploader";
import { Field, FormError, buttonClass, inputClass, textareaClass } from "@/components/ui";
import { createProject } from "../actions";
import { PROJECT_DESCRIPTION_MAX, PROJECT_TITLE_MAX, type ProjectFormState } from "../limits";

export type InterestOption = { slug: string; label: string };

export function NewProjectForm({ interests, defaultInterest }: { interests: InterestOption[]; defaultInterest: string }) {
  const [state, action, pending] = useActionState<ProjectFormState, FormData>(createProject, {});
  // Campos controlados: o React 19 repõe campos não controlados quando a ação termina, mesmo com erro.
  const [title, setTitle] = useState("");
  const [interestSlug, setInterestSlug] = useState(defaultInterest);
  const [description, setDescription] = useState("");

  return (
    <form action={action} className="flex flex-1 flex-col">
      <FormError message={state.error} />

      <Field label="Título">
        <input
          name="title"
          required
          maxLength={PROJECT_TITLE_MAX}
          autoComplete="off"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ex.: Uma ilustração do meu bairro"
          className={inputClass}
        />
      </Field>

      <Field label="Passatempo">
        <select
          name="interestSlug"
          required
          value={interestSlug}
          onChange={(e) => setInterestSlug(e.target.value)}
          className={`${inputClass} appearance-none`}
        >
          {interests.map((i) => (
            <option key={i.slug} value={i.slug}>
              {i.label}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Sobre o projeto (opcional)">
        <textarea
          name="description"
          rows={5}
          maxLength={PROJECT_DESCRIPTION_MAX}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="O que queres criar? O que te inspira? Não precisa de estar tudo decidido."
          className={textareaClass}
          aria-describedby="description-count"
        />
        <span id="description-count" className="mt-1 block text-right text-[12px] text-muted">
          {description.length}/{PROJECT_DESCRIPTION_MAX}
        </span>
      </Field>

      <div className="mb-4">
        <span className="mb-1.5 block text-[15px] font-semibold text-ink-soft">Capa (opcional)</span>
        <FileUploader name="coverUploadId" max={1} accept="image/*" label="+ Adicionar uma imagem de capa" />
      </div>

      <div className="mt-auto pt-4">
        <button type="submit" disabled={pending} className={buttonClass("primary", "lg")}>
          {pending ? "A criar…" : "Começar projeto"}
        </button>
      </div>
    </form>
  );
}
