"use client";

import { useActionState } from "react";
import { Field, FormError, inputClass } from "@/components/ui";
import { login, type LoginState } from "./actions";
import { PasswordInput, SubmitButton } from "./form-parts";

export function LoginForm() {
  const [state, action] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} noValidate>
      <FormError message={state.error} />
      <Field label="Email">
        <input
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          maxLength={200}
          defaultValue={state.email ?? ""}
          key={state.email ?? ""}
          placeholder="o.teu@email.pt"
          className={inputClass}
        />
      </Field>
      <Field label="Palavra-passe">
        <PasswordInput name="password" autoComplete="current-password" required maxLength={200} placeholder="A tua palavra-passe" />
      </Field>
      <SubmitButton pendingText="A entrar…" className="mt-2">
        Entrar
      </SubmitButton>
    </form>
  );
}
