"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Button, FormError } from "@/components/ui";
import { SeedEditor, type SeedEditorValue } from "@/components/seed-editor";
import { saveSeed, type SeedFormState } from "./actions";

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} aria-busy={pending}>
      {pending ? "A guardar…" : "Guardar alterações"}
    </Button>
  );
}

export function SeedForm({
  defaultValue,
  accessories,
  environment,
}: {
  defaultValue: SeedEditorValue;
  accessories: string[];
  environment: string;
}) {
  const [state, formAction] = useActionState<SeedFormState, FormData>(saveSeed, {});

  return (
    <form action={formAction} className="flex flex-1 flex-col">
      <SeedEditor defaultValue={defaultValue} accessories={accessories} environment={environment} errors={state.fieldErrors} />
      <p className="mt-6 text-[14px] leading-snug text-muted">
        Muda-a sempre que quiseres. A tua Seed continua a lembrar-se de tudo o que já criaste.
      </p>
      <div className="sticky bottom-0 -mx-5 mt-auto bg-gradient-to-t from-cream via-cream to-cream/0 px-5 pt-6 pb-safe">
        <FormError message={state.fieldErrors ? undefined : state.error} />
        {state.fieldErrors && state.error && (
          <p role="alert" className="mb-3 text-center text-sm text-red-700">
            {state.error}
          </p>
        )}
        <SaveButton />
      </div>
    </form>
  );
}
