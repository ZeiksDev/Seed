"use client";

import { useActionState, useId, useState } from "react";
import { Plus } from "lucide-react";
import { Button, Chip, inputClass } from "@/components/ui";
import type { Experience } from "@/lib/types";
import { SubmitButton } from "@/app/entrar/form-parts";
import { ExperiencePicker } from "@/app/onboarding/experience-picker";
import { CUSTOM_INTEREST_MAX } from "@/app/onboarding/options";
import { addInterest, type SettingsState } from "./actions";
import { FormStatus } from "./form-status";

type Option = { slug: string; name: string; emoji: string };

export function AddInterestForm({ available }: { available: Option[] }) {
  const [state, action] = useActionState<SettingsState, FormData>(addInterest, {});
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<string | null>(null); // slug ou "custom"
  const [customName, setCustomName] = useState("");
  const [experience, setExperience] = useState<Experience | undefined>(undefined);
  const nameId = useId();

  // Depois de adicionar com sucesso, fecha e limpa o formulário.
  const [handled, setHandled] = useState<SettingsState | null>(null);
  if (state.ok && state !== handled) {
    setHandled(state);
    setOpen(false);
    setChoice(null);
    setCustomName("");
    setExperience(undefined);
  }

  if (!open) {
    return (
      <div>
        {state.ok && <FormStatus state={state} />}
        <Button type="button" variant="secondary" size="md" className="w-full" onClick={() => setOpen(true)}>
          <Plus className="size-4" aria-hidden /> Adicionar interesse
        </Button>
      </div>
    );
  }

  const isCustom = choice === "custom";
  const ready = choice !== null && experience !== undefined && (!isCustom || customName.trim().length >= 2);

  return (
    <form action={action} className="rounded-[var(--radius-card)] border border-line bg-cream/60 p-4">
      <FormStatus state={state.ok ? {} : state} />
      <input type="hidden" name="mode" value={isCustom ? "custom" : "catalog"} />
      {!isCustom && choice && <input type="hidden" name="slug" value={choice} />}
      {experience && <input type="hidden" name="experience" value={experience} />}

      <fieldset>
        <legend className="text-[15px] font-semibold text-muted mb-2">Que interesse queres plantar?</legend>
        <div className="flex flex-wrap gap-2">
          {available.map((o) => (
            <Chip key={o.slug} selected={choice === o.slug} onClick={() => setChoice(o.slug)}>
              <span aria-hidden>{o.emoji}</span> {o.name}
            </Chip>
          ))}
          <Chip selected={isCustom} onClick={() => setChoice("custom")}>
            + Outro
          </Chip>
        </div>
      </fieldset>

      {isCustom && (
        <div className="mt-4">
          <label htmlFor={nameId} className="block text-[15px] font-semibold text-ink-soft mb-1.5">
            Nome do interesse
          </label>
          <input
            id={nameId}
            name="name"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            maxLength={CUSTOM_INTEREST_MAX}
            placeholder="Ex.: Cerâmica, Caligrafia…"
            className={inputClass}
          />
        </div>
      )}

      {choice && (
        <div className="mt-5">
          <ExperiencePicker name="experience-choice" legend="A tua experiência" value={experience} onChange={setExperience} />
        </div>
      )}

      <div className="mt-5 flex gap-2">
        <Button type="button" variant="secondary" size="md" className="flex-1" onClick={() => setOpen(false)}>
          Cancelar
        </Button>
        <div className="flex-1">
          <AddButton disabled={!ready} />
        </div>
      </div>
    </form>
  );
}

function AddButton({ disabled }: { disabled: boolean }) {
  if (disabled) {
    return (
      <Button type="submit" size="md" className="w-full" disabled>
        Adicionar
      </Button>
    );
  }
  return (
    <SubmitButton pendingText="A plantar…" size="md" className="w-full">
      Adicionar
    </SubmitButton>
  );
}
