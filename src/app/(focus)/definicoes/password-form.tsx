"use client";

import { useActionState } from "react";
import { PasswordField, SubmitButton } from "@/app/entrar/form-parts";
import { changePassword, type SettingsState } from "./actions";
import { FormStatus } from "./form-status";

export function PasswordForm() {
  const [state, action] = useActionState<SettingsState, FormData>(changePassword, {});
  const errors = state.fieldErrors ?? {};
  return (
    <form action={action}>
      <FormStatus state={state} />
      <PasswordField label="Palavra-passe atual" error={errors.current} name="current" autoComplete="current-password" required maxLength={200} />
      <PasswordField
        label="Nova palavra-passe"
        error={errors.next}
        name="next"
        autoComplete="new-password"
        required
        minLength={8}
        maxLength={200}
        placeholder="Pelo menos 8 caracteres"
      />
      <PasswordField label="Confirmar nova palavra-passe" error={errors.confirm} name="confirm" autoComplete="new-password" required maxLength={200} />
      <SubmitButton pendingText="A alterar…" size="md" variant="secondary" className="w-full">
        Alterar palavra-passe
      </SubmitButton>
    </form>
  );
}
