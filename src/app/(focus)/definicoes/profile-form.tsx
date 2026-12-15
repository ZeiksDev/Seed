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
  // Campos controlados: o React 19 repõe os campos não controlados (defaultValue) quando a ação termina,
  // mesmo que devolva um erro — o que a pessoa escreveu perdia-se.
  const [nameValue, setNameValue] = useState(name);
  const [bioValue, setBioValue] = useState(bio);
  const [color, setColor] = useState(avatarColor);
  const errors = state.fieldErrors ?? {};
  return (
    <form action={action}>
      <FormStatus state={state} />
      <Field label="Nome" error={errors.name}>
        <input
          name="name"
          value={nameValue}
          onChange={(e) => setNameValue(e.target.value)}
          required
          maxLength={60}
          autoComplete="name"
          className={inputClass}
        />
      </Field>
      <div className="mb-4">
        <span className="block text-[15px] font-semibold text-ink-soft mb-1.5">Email</span>
        <p className="rounded-2xl bg-cream-dark/50 px-4 py-3.5 text-[16px] text-muted">{email}</p>
      </div>
      <Field label="Sobre ti" error={errors.bio}>
        <textarea
          name="bio"
          value={bioValue}
          rows={3}
          maxLength={280}
          placeholder="O que gostas de criar? O que estás a aprender?"
          onChange={(e) => setBioValue(e.target.value)}
          aria-describedby="bio-count"
          className={textareaClass}
        />
        <span id="bio-count" className="mt-1 block text-right text-xs text-muted">
          {bioValue.length}/280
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
              <input
                type="radio"
                name="avatarColor"
                value={c}
                checked={c === color}
                onChange={() => setColor(c)}
                className="sr-only"
              />
              <Avatar name={nameValue.trim() || name} color={c} size={44} />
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
