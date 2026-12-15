"use client";

import { useActionState, useState } from "react";
import { Avatar, Field, inputClass, textareaClass } from "@/components/ui";
import { AVATAR_COLORS } from "@/lib/types";
import { SubmitButton } from "@/app/entrar/form-parts";
import { updateProfile, type SettingsState } from "./actions";
import { FormStatus } from "./form-status";

const COLOR_LABELS: Record<string, string> = { peach: "Pêssego", blue: "Azul", purple: "Roxo", yellow: "Amarelo", green: "Verde" };

export function ProfileForm({ name, bio, avatarColor, email }: { name: string; bio: string; avatarColor: string; email: string }) {
  const [state, action] = useActionState<SettingsState, FormData>(updateProfile, {});
  const [bioLength, setBioLength] = useState(bio.length);
  const errors = state.fieldErrors ?? {};
  return (
    <form action={action}>
      <FormStatus state={state} />
      <Field label="Nome" error={errors.name}>
        <input name="name" defaultValue={name} required maxLength={60} autoComplete="name" className={inputClass} />
      </Field>
      <div className="mb-4">
        <span className="block text-[15px] font-semibold text-ink-soft mb-1.5">Email</span>
        <p className="rounded-2xl bg-cream-dark/50 px-4 py-3.5 text-[16px] text-muted">{email}</p>
      </div>
      <Field label="Sobre ti" error={errors.bio}>
        <textarea
          name="bio"
          defaultValue={bio}
          rows={3}
          maxLength={280}
          placeholder="O que gostas de criar? O que estás a aprender?"
          onChange={(e) => setBioLength(e.target.value.length)}
          className={textareaClass}
        />
        <span className="mt-1 block text-right text-xs text-muted" aria-live="polite">
          {bioLength}/280
        </span>
      </Field>
      <fieldset className="mb-5">
        <legend className="block text-[15px] font-semibold text-ink-soft mb-2">Cor do avatar</legend>
        <div className="flex flex-wrap gap-3">
          {AVATAR_COLORS.map((c) => (
            <label
              key={c}
              className="cursor-pointer rounded-full p-0.5 ring-offset-2 ring-offset-white has-[:checked]:ring-2 has-[:checked]:ring-leaf has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-leaf"
            >
              <input type="radio" name="avatarColor" value={c} defaultChecked={c === avatarColor} className="sr-only" />
              <Avatar name={name} color={c} size={44} />
              <span className="sr-only">{COLOR_LABELS[c] ?? c}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <SubmitButton pendingText="A guardar…" size="md" className="w-full">
        Guardar perfil
      </SubmitButton>
    </form>
  );
}
