"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { Chip } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Experience, Goal, WeeklyTime } from "@/lib/types";
import { customNameOf, isCustomKey, type InterestOption } from "./draft";
import { ExperiencePicker } from "./experience-picker";
import { GOAL_OPTIONS, WEEKLY_TIME_OPTIONS } from "./options";

export function StepAbout({
  interests,
  picks,
  experience,
  weeklyTime,
  goals,
  onExperience,
  onWeeklyTime,
  onGoals,
}: {
  interests: InterestOption[];
  picks: string[];
  experience: Record<string, Experience>;
  weeklyTime: WeeklyTime | null;
  goals: Goal[];
  onExperience: (key: string, value: Experience) => void;
  onWeeklyTime: (value: WeeklyTime) => void;
  onGoals: (value: Goal[]) => void;
}) {
  const label = (key: string) => {
    if (isCustomKey(key)) return { emoji: "🌱", name: customNameOf(key) };
    const i = interests.find((x) => x.slug === key);
    return { emoji: i?.emoji ?? "🌱", name: i?.name ?? key };
  };
  const [active, setActive] = useState(() => picks.find((k) => !experience[k]) ?? picks[0] ?? "");
  const activeKey = picks.includes(active) ? active : (picks[0] ?? "");
  const several = picks.length > 1;

  function chooseExperience(key: string, value: Experience) {
    onExperience(key, value);
    // Com vários interesses, passa ao próximo que ainda não tem resposta.
    if (several && !experience[key]) {
      const next = picks.find((k) => k !== key && !experience[k]);
      if (next) setActive(next);
    }
  }

  function toggleGoal(goal: Goal) {
    onGoals(goals.includes(goal) ? goals.filter((g) => g !== goal) : [...goals, goal]);
  }

  const current = label(activeKey);

  return (
    <section aria-labelledby="step2-title">
      <h1 id="step2-title" className="text-[30px] leading-[1.12] font-bold tracking-tight text-ink">
        Conta-nos um pouco sobre ti
      </h1>

      {several && (
        <div className="mt-5 -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 no-scrollbar" role="tablist" aria-label="Os teus interesses">
          {picks.map((key) => {
            const l = label(key);
            const selected = key === activeKey;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActive(key)}
                className={cn(
                  "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-leaf",
                  selected ? "border-ink bg-ink text-white" : "border-line bg-white text-ink",
                )}
              >
                <span aria-hidden>{l.emoji}</span>
                {l.name}
                {experience[key] && <Check className={cn("size-4", selected ? "text-sprout" : "text-leaf")} aria-label="respondido" />}
              </button>
            );
          })}
        </div>
      )}

      {activeKey && (
        <div className="mt-5" role={several ? "tabpanel" : undefined}>
          <ExperiencePicker
            key={activeKey}
            name={`experience-${activeKey}`}
            legend={`Experiência em ${current.name}`}
            value={experience[activeKey]}
            onChange={(v) => chooseExperience(activeKey, v)}
          />
        </div>
      )}

      <fieldset className="mt-6">
        <legend className="text-[15px] font-semibold text-muted mb-2">Tempo disponível por semana</legend>
        <div className="flex flex-wrap gap-2">
          {WEEKLY_TIME_OPTIONS.map((o) => (
            <Chip key={o.value} selected={weeklyTime === o.value} onClick={() => onWeeklyTime(o.value)}>
              {o.label}
            </Chip>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-6">
        <legend className="text-[15px] font-semibold text-muted mb-2">O que gostarias de alcançar?</legend>
        <div className="flex flex-wrap gap-2">
          {GOAL_OPTIONS.map((o) => (
            <Chip key={o.value} selected={goals.includes(o.value)} onClick={() => toggleGoal(o.value)}>
              {o.label}
            </Chip>
          ))}
        </div>
      </fieldset>
    </section>
  );
}
