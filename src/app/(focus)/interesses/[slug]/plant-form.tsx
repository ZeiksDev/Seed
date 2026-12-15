"use client";

import { useActionState, useState } from "react";
import { FormError } from "@/components/ui";
import type { Experience } from "@/lib/types";
import { SubmitButton } from "@/app/entrar/form-parts";
import { ExperiencePicker } from "@/app/onboarding/experience-picker";
import { plantInterest, type PlantState } from "./actions";

/** Plantar um interesse do catálogo: experiência + criar percurso. */
export function PlantForm({ slug, name }: { slug: string; name: string }) {
  const [state, action] = useActionState<PlantState, FormData>(plantInterest, {});
  const [experience, setExperience] = useState<Experience | undefined>(undefined);

  return (
    <form action={action} className="rounded-[var(--radius-card)] bg-white p-5 shadow-[var(--shadow-card)]">
      <h2 className="text-[18px] font-bold text-ink">Queres crescer em {name}?</h2>
      <p className="mt-1 mb-4 text-[15px] text-muted">Preparamos um percurso à tua medida. Sem prazos — avanças ao teu ritmo.</p>
      <FormError message={state.error} />
      <input type="hidden" name="slug" value={slug} />
      <ExperiencePicker name="experience" legend="A tua experiência" value={experience} onChange={setExperience} />
      <div className="mt-5">
        <SubmitButton pendingText="A plantar…">🌱 Plantar este interesse</SubmitButton>
      </div>
    </form>
  );
}
