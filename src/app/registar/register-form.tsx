"use client";

import { useActionState } from "react";
import { Field, FormError, inputClass } from "@/components/ui";
import { PasswordField, SubmitButton } from "../entrar/form-parts";
import { register, type RegisterState } from "./actions";

export function RegisterForm() {
  const [state, action] = useActionState<RegisterState, FormData>(register, {});
  const errors = state.fieldErrors ?? {};
  const formKey = `${state.values?.name ?? ""}|${state.values?.email ?? ""}`;
  return (
    <form action={action} noValidate key={formKey}>
      <FormError message={state.error} />
      <Field label="Nome" error={errors.name}>
        <input
          name="name"
          autoComplete="name"
          required
          maxLength={60}
          defaultValue={state.values?.name ?? ""}
          placeholder="Como gostas de ser tratado/a"
          aria-invalid={!!errors.name}
          className={inputClass}
        />
      </Field>
      <Field label="Email" error={errors.email}>
        <input
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          maxLength={200}
          defaultValue={state.values?.email ?? ""}
          placeholder="o.teu@email.pt"
          aria-invalid={!!errors.email}
          className={inputClass}
        />
      </Field>
      <PasswordField
        label="Palavra-passe"
        error={errors.password}
        name="password"
        autoComplete="new-password"
        required
        minLength={8}
        maxLength={200}
        placeholder="Pelo menos 8 caracteres"
      />
      <PasswordField
        label="Confirmar palavra-passe"
        error={errors.confirm}
        name="confirm"
        autoComplete="new-password"
        required
        maxLength={200}
        placeholder="Repete a palavra-passe"
      />
      <SubmitButton pendingText="A criar a tua conta…" className="mt-2">
        Criar conta
      </SubmitButton>
    </form>
  );
}
