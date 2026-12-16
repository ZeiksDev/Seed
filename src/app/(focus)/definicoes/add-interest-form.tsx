"use client";

import { useActionState, useState } from "react";
import { Plus } from "lucide-react";
import { Button, Chip } from "@/components/ui";
import type { Experience } from "@/lib/types";
import { SubmitButton } from "@/app/entrar/form-parts";
import { ExperiencePicker } from "@/app/onboarding/experience-picker";
import { addInterest, type SettingsState } from "./actions";
import { FormStatus } from "./form-status";

type Option = { slug: string; name: string; emoji: string };

/** Junta um passatempo publicado (as lições vêm do backoffice; não há passatempos inventados). */
export function AddInterestForm({ available }: { available: Option[] }) {
  const [state, action] = useActionState<SettingsState, FormData>(addInterest, {});
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<string | null>(null);
  const [experience, setExperience] = useState<Experience | undefined>(undefined);

  // Depois de adicionar com sucesso, fecha e limpa o formulário.
  const [handled, setHandled] = useState<SettingsState | null>(null);
  if (state.ok && state !== handled) {
    setHandled(state);
    setOpen(false);
    setChoice(null);
    setExperience(undefined);
  }

  if (available.length === 0) {
    return (
      <div>
        {state.ok && <FormStatus state={state} />}
        <p className="text-[14px] text-muted">Já tens todos os passatempos disponíveis. Quando a equipa publicar novos, aparecem aqui.</p>
      </div>
    );
  }

  if (!open) {
    return (
      <div>
        {state.ok && <FormStatus state={state} />}
        <Button type="button" variant="secondary" size="md" className="w-full" onClick={() => setOpen(true)}>
          <Plus className="size-4" aria-hidden /> Adicionar passatempo
        </Button>
      </div>
    );
  }

  const ready = choice !== null && experience !== undefined;

  return (
    <form action={action} className="rounded-[var(--radius-card)] border border-line bg-cream/60 p-4">
      <FormStatus state={state.ok ? {} : state} />
      {choice && <input type="hidden" name="slug" value={choice} />}
      {experience && <input type="hidden" name="experience" value={experience} />}

      <fieldset>
        <legend className="mb-2 text-[15px] font-semibold text-muted">Que passatempo queres juntar?</legend>
        <div className="flex flex-wrap gap-2">
          {available.map((o) => (
            <Chip key={o.slug} selected={choice === o.slug} onClick={() => setChoice(o.slug)}>
              <span aria-hidden>{o.emoji}</span> {o.name}
            </Chip>
          ))}
        </div>
      </fieldset>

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
          {ready ? (
            <SubmitButton pendingText="A adicionar…" size="md" className="w-full">
              Adicionar
            </SubmitButton>
          ) : (
            <Button type="submit" size="md" className="w-full" disabled>
              Adicionar
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}
