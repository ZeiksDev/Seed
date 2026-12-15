"use client";

import { useActionState } from "react";
import { FileUploader, type UploadedFile } from "@/components/file-uploader";
import { Button, FormError, textareaClass } from "@/components/ui";
import { saveResult, type ExerciseFormState } from "./actions";
import { BottomBar } from "./bottom-bar";

/** Fase Criar: nota + um ficheiro opcional. */
export function CreateForm({
  exerciseId,
  initialNote,
  initialUpload,
  submitLabel,
}: {
  exerciseId: string;
  initialNote: string;
  initialUpload: UploadedFile | null;
  submitLabel: string;
}) {
  const [state, action, pending] = useActionState<ExerciseFormState, FormData>(saveResult, {});

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="id" value={exerciseId} />
      <FormError message={state.error} />
      <label className="block">
        <span className="mb-1.5 block text-[15px] font-semibold text-ink-soft">O que criaste? Conta um bocadinho</span>
        <textarea
          name="resultNote"
          rows={5}
          maxLength={2000}
          defaultValue={initialNote}
          placeholder="O que fizeste, o que correu bem, o que te surpreendeu…"
          className={textareaClass}
        />
      </label>
      <FileUploader
        name="resultUploadId"
        max={1}
        initial={initialUpload ? [initialUpload] : []}
        label="+ Juntar uma imagem, áudio ou ficheiro"
      />
      <p className="text-[14px] text-muted">Não precisa de estar perfeito. Inacabado também conta.</p>
      <BottomBar>
        <Button type="submit" disabled={pending} aria-busy={pending}>
          {pending ? "A guardar…" : submitLabel}
        </Button>
      </BottomBar>
    </form>
  );
}
