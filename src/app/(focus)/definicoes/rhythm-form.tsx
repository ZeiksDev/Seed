"use client";

import { useActionState, useState } from "react";
import { Chip } from "@/components/ui";
import type { Goal } from "@/lib/types";
import { SubmitButton } from "@/app/entrar/form-parts";
import { GOAL_OPTIONS, WEEKLY_TIME_OPTIONS } from "@/app/onboarding/options";
import { updateRhythm, type SettingsState } from "./actions";
import { FormStatus } from "./form-status";

export function RhythmForm({ weeklyTime: initialTime, goals: initialGoals }: { weeklyTime: string | null; goals: Goal[] }) {
  const [state, action] = useActionState<SettingsState, FormData>(updateRhythm, {});
  const [weeklyTime, setWeeklyTime] = useState(initialTime);
  const [goals, setGoals] = useState<Goal[]>(initialGoals);

  return (
    <form action={action}>
      <FormStatus state={state} />
      {weeklyTime && <input type="hidden" name="weeklyTime" value={weeklyTime} />}
      {goals.map((g) => (
        <input key={g} type="hidden" name="goals" value={g} />
      ))}
      <fieldset>
        <legend className="text-[15px] font-semibold text-muted mb-2">Tempo disponível por semana</legend>
        <div className="flex flex-wrap gap-2">
          {WEEKLY_TIME_OPTIONS.map((o) => (
            <Chip key={o.value} selected={weeklyTime === o.value} onClick={() => setWeeklyTime(o.value)}>
              {o.label}
            </Chip>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-5 mb-5">
        <legend className="text-[15px] font-semibold text-muted mb-2">O que gostarias de alcançar?</legend>
        <div className="flex flex-wrap gap-2">
          {GOAL_OPTIONS.map((o) => {
            const selected = goals.includes(o.value);
            return (
              <Chip
                key={o.value}
                selected={selected}
                onClick={() => setGoals(selected ? goals.filter((g) => g !== o.value) : [...goals, o.value])}
              >
                {o.label}
              </Chip>
            );
          })}
        </div>
      </fieldset>
      <SubmitButton pendingText="A guardar…" size="md" className="w-full">
        Guardar ritmo
      </SubmitButton>
    </form>
  );
}
