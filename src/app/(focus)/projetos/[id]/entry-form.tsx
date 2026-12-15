"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { FileUploader } from "@/components/file-uploader";
import { FormError, buttonClass, textareaClass } from "@/components/ui";
import { addEntry } from "../actions";
import { ENTRY_NOTE_MAX, type ProjectFormState } from "../limits";

/** "Adicionar entrada ao diário": uma nota e, se quiseres, um ficheiro. */
export function EntryForm({ projectId }: { projectId: string }) {
  const [state, action, pending] = useActionState<ProjectFormState, FormData>(addEntry, {});
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [savedAt, setSavedAt] = useState<number | undefined>(undefined);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Depois de guardar, limpa o formulário (o FileUploader é recriado pela key).
  if (state.ok && state.at !== savedAt) {
    setSavedAt(state.at);
    setNote("");
    setOpen(false);
  }

  useEffect(() => {
    if (open) textareaRef.current?.focus();
  }, [open]);

  if (!open) {
    return (
      <div>
        <button type="button" onClick={() => setOpen(true)} className={buttonClass("primary", "md", "w-full")}>
          ＋ Adicionar entrada ao diário
        </button>
        {state.ok && (
          <p role="status" className="mt-2 text-center text-[14px] text-leaf">
            Guardado no diário. Mais um passo registado.
          </p>
        )}
      </div>
    );
  }

  return (
    <form action={action} className="rounded-[var(--radius-card)] bg-white p-4 shadow-[var(--shadow-card)]">
      <input type="hidden" name="projectId" value={projectId} />
      <FormError message={state.ok ? null : state.error} />
      <label htmlFor="entry-note" className="mb-1.5 block text-[15px] font-semibold text-ink-soft">
        O que fizeste ou descobriste?
      </label>
      <textarea
        ref={textareaRef}
        id="entry-note"
        name="note"
        rows={4}
        maxLength={ENTRY_NOTE_MAX}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Ex.: Experimentei uma paleta nova e gostei mais das sombras."
        className={textareaClass}
      />
      <div className="mt-1 mb-3 text-right text-[12px] text-muted">
        {note.length}/{ENTRY_NOTE_MAX}
      </div>
      <FileUploader key={savedAt ?? "novo"} name="uploadId" max={1} label="+ Juntar imagem, áudio ou ficheiro" />
      <div className="mt-4 flex gap-2">
        <button type="submit" disabled={pending} className={buttonClass("primary", "md", "flex-1")}>
          {pending ? "A guardar…" : "Guardar no diário"}
        </button>
        <button type="button" disabled={pending} onClick={() => setOpen(false)} className={buttonClass("secondary", "md")}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
