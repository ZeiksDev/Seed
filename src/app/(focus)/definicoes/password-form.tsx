"use client";

import { useActionState } from "react";
import { Field } from "@/components/ui";
import { PasswordInput, SubmitButton } from "@/app/entrar/form-parts";
import { changePassword, type SettingsState } from "./actions";
import { FormStatus } from "./form-status";

export function PasswordForm() {
  const [state, action] = useActionState<SettingsState, FormData>(changePassword, {});
  const errors = state.fieldErrors ?? {};
  return (
    <form action={action}>
      <FormStatus state={state} />
      <Field label="Palavra-passe atual" error={errors.current}>
        <PasswordInput name="current" autoComplete="current-password" required maxLength={200} aria-invalid={!!errors.current} />
      </Field>
      <Field label="Nova palavra-passe" error={errors.next}>
        <PasswordInput
          name="next"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={200}
          placeholder="Pelo menos 8 caracteres"
          aria-invalid={!!errors.next}
        />
      </Field>
      <Field label="Confirmar nova palavra-passe" error={errors.confirm}>
        <PasswordInput name="confirm" autoComplete="new-password" required maxLength={200} aria-invalid={!!errors.confirm} />
      </Field>
      <SubmitButton pendingText="A alterar…" size="md" variant="secondary" className="w-full">
        Alterar palavra-passe
      </SubmitButton>
    </form>
  );
}
