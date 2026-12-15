"use client";

import { useActionState, useState } from "react";
import { FileUploader } from "@/components/file-uploader";
import { Field, FormError, buttonClass, inputClass, textareaClass } from "@/components/ui";
import { updateProject } from "../actions";
import { PROJECT_DESCRIPTION_MAX, PROJECT_TITLE_MAX, type ProjectFormState } from "../limits";

/** Editar título, descrição e capa do projeto (só para quem o criou). */
export function EditProject({
  projectId,
  title,
  description,
  hasCover,
}: {
  projectId: string;
  title: string;
  description: string;
  hasCover: boolean;
}) {
  const [state, action, pending] = useActionState<ProjectFormState, FormData>(updateProject, {});
  const [open, setOpen] = useState(false);
  const [savedAt, setSavedAt] = useState<number | undefined>(undefined);

  if (state.ok && state.at !== savedAt) {
    setSavedAt(state.at);
    setOpen(false);
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={buttonClass("secondary", "sm")}>
        ✏️ Editar
      </button>
    );
  }

  return (
    <form action={action} className="mt-3 w-full rounded-[var(--radius-card)] bg-white p-4 shadow-[var(--shadow-card)]">
      <input type="hidden" name="projectId" value={projectId} />
      <FormError message={state.ok ? null : state.error} />
      <Field label="Título">
        <input name="title" required maxLength={PROJECT_TITLE_MAX} defaultValue={title} className={inputClass} />
      </Field>
      <Field label="Sobre o projeto">
        <textarea name="description" rows={5} maxLength={PROJECT_DESCRIPTION_MAX} defaultValue={description} className={textareaClass} />
      </Field>
      <div className="mb-4">
        <span className="mb-1.5 block text-[15px] font-semibold text-ink-soft">{hasCover ? "Trocar a capa" : "Capa"}</span>
        <FileUploader name="coverUploadId" max={1} accept="image/*" label="+ Escolher imagem de capa" />
        {hasCover && (
          <label className="mt-2 flex items-center gap-2 text-[14px] text-ink-soft">
            <input type="checkbox" name="removeCover" className="size-4 accent-leaf" />
            Remover a capa atual
          </label>
        )}
      </div>
      <div className="flex gap-2">
        <button type="submit" disabled={pending} className={buttonClass("primary", "md", "flex-1")}>
          {pending ? "A guardar…" : "Guardar alterações"}
        </button>
        <button type="button" disabled={pending} onClick={() => setOpen(false)} className={buttonClass("secondary", "md")}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
