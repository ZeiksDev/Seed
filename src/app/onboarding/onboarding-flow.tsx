"use client";

import { useEffect, useState, useTransition } from "react";
import { ArrowLeft } from "lucide-react";
import { Button, ButtonLink, ProgressBar } from "@/components/ui";
import { MascotBubble } from "@/components/mascot-bubble";
import type { MascotProps } from "@/components/mascot";
import { onboardingInterestLine } from "@/lib/seed-voice";
import { slugifyCustomInterest } from "@/lib/content/custom-slug";
import { completeOnboarding, signOutFromOnboarding, type OnboardingInput, type OnboardingResult } from "./actions";
import { clearDraft, customKey, customNameOf, isCustomKey, loadDraft, saveDraft, type Draft, type InterestOption } from "./draft";
import { CUSTOM_INTEREST_MAX, CUSTOM_INTEREST_MIN, MAX_CUSTOM_INTERESTS } from "./options";
import { StepInterests } from "./step-interests";
import { StepAbout } from "./step-about";
import { StepSeed } from "./step-seed";
import { StepReady } from "./step-ready";

type Success = Extract<OnboardingResult, { ok: true }>;

export function OnboardingFlow({ userId, interests }: { userId: string; interests: InterestOption[] }) {
  const [draft, setDraft] = useState<Draft>(() => loadDraft(userId, interests.map((i) => i.slug)));
  const [final, setFinal] = useState(false);
  const [result, setResult] = useState<Success | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!result) saveDraft(userId, draft);
  }, [draft, userId, result]);

  const update = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));
  const step = final ? 4 : draft.step;

  const mascot: MascotProps = {
    character: draft.seed.character,
    color: draft.seed.color,
    customColor: draft.seed.color === "custom" ? draft.seed.customColor : null,
  };

  function goTo(next: Draft["step"]) {
    update({ step: next });
    window.scrollTo({ top: 0 });
  }

  // ---------- Passo 1: interesses ----------
  function toggleInterest(key: string) {
    setDraft((d) => {
      if (d.picks.includes(key)) {
        const experience = { ...d.experience };
        delete experience[key];
        return { ...d, picks: d.picks.filter((k) => k !== key), experience };
      }
      return { ...d, picks: [...d.picks, key] };
    });
  }

  function addCustom(rawName: string): string | null {
    const name = rawName.replace(/\s+/g, " ").trim();
    if (name.length < CUSTOM_INTEREST_MIN) return "Escreve um nome um pouco maior.";
    if (name.length > CUSTOM_INTEREST_MAX) return `Usa no máximo ${CUSTOM_INTEREST_MAX} caracteres.`;
    // Compara como o servidor (sem acentos, maiúsculas nem pontuação): "Cerâmica" e "Ceramica!" são o mesmo.
    const slug = slugifyCustomInterest(name);
    const catalog = interests.find((i) => slugifyCustomInterest(i.name) === slug);
    if (catalog) {
      if (!draft.picks.includes(catalog.slug)) toggleInterest(catalog.slug);
      return null;
    }
    const customs = draft.picks.filter(isCustomKey);
    if (customs.some((k) => slugifyCustomInterest(customNameOf(k)) === slug)) return "Já acrescentaste esse interesse.";
    if (customs.length >= MAX_CUSTOM_INTERESTS) return `Podes acrescentar até ${MAX_CUSTOM_INTERESTS} interesses teus.`;
    update({ picks: [...draft.picks, customKey(name)] });
    return null;
  }

  // ---------- Passo 4: submeter ----------
  function submit() {
    const weeklyTime = draft.weeklyTime;
    if (!weeklyTime || !draft.picks.every((k) => draft.experience[k])) return;
    const payload: OnboardingInput = {
      interests: draft.picks.map((key) =>
        isCustomKey(key)
          ? { kind: "custom" as const, name: customNameOf(key), experience: draft.experience[key] }
          : { kind: "catalog" as const, slug: key, experience: draft.experience[key] },
      ),
      weeklyTime,
      goals: draft.goals,
      seed: {
        name: draft.seed.name,
        character: draft.seed.character,
        color: draft.seed.color,
        customColor: draft.seed.color === "custom" ? draft.seed.customColor : null,
        personality: draft.seed.personality,
      },
    };

    setError(null);
    setFinal(true);
    window.scrollTo({ top: 0 });
    startTransition(async () => {
      try {
        const res = await completeOnboarding(payload);
        if (res.ok) {
          clearDraft(userId);
          setResult(res);
        } else {
          setError(res.error);
        }
      } catch {
        setError("Não conseguimos falar com a Seed. Verifica a tua ligação e tenta outra vez.");
      }
    });
  }

  const allAnswered = draft.picks.length > 0 && draft.picks.every((k) => draft.experience[k]);
  const canContinue =
    step === 1 ? draft.picks.length > 0 : step === 2 ? allAnswered && draft.weeklyTime !== null : step === 3 ? draft.seed.name.trim().length > 0 : true;

  const showBack = step > 1 && !result && !pending;
  function back() {
    if (final) {
      setFinal(false);
      setError(null);
      goTo(3);
    } else if (draft.step > 1) {
      goTo((draft.step - 1) as Draft["step"]);
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col px-5 pt-[max(env(safe-area-inset-top),0.5rem)]">
      <div className="flex items-center gap-4 pt-4 pb-2">
        {showBack ? (
          <button
            type="button"
            onClick={back}
            aria-label="Passo anterior"
            className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-ink shadow-[var(--shadow-card)] hover:bg-cream-dark/40 focus-visible:outline-2 focus-visible:outline-leaf"
          >
            <ArrowLeft className="size-5" />
          </button>
        ) : (
          <div className="size-12 shrink-0" aria-hidden />
        )}
        <div className="flex-1">
          <ProgressBar value={(step / 4) * 100} />
        </div>
        <span className="text-sm font-semibold text-muted whitespace-nowrap" aria-live="polite">
          {step} de 4
        </span>
      </div>

      <div key={step} className="flex-1 pt-3 animate-pop">
        {step === 1 && (
          <StepInterests
            interests={interests}
            picks={draft.picks}
            onToggle={toggleInterest}
            onAddCustom={addCustom}
            onRemoveCustom={toggleInterest}
          />
        )}
        {step === 2 && (
          <StepAbout
            interests={interests}
            picks={draft.picks}
            experience={draft.experience}
            weeklyTime={draft.weeklyTime}
            goals={draft.goals}
            onExperience={(key, value) => update({ experience: { ...draft.experience, [key]: value } })}
            onWeeklyTime={(weeklyTime) => update({ weeklyTime })}
            onGoals={(goals) => update({ goals })}
          />
        )}
        {step === 3 && <StepSeed seed={draft.seed} onChange={(patch) => update({ seed: { ...draft.seed, ...patch } })} />}
        {step === 4 && <StepReady mascot={mascot} seedName={draft.seed.name.trim()} result={result} pending={pending} error={error} />}
      </div>

      <div className="sticky bottom-0 -mx-5 mt-6 bg-gradient-to-t from-cream via-cream to-cream/0 px-5 pt-4 pb-safe">
        {step === 1 && draft.picks.length > 0 && (
          <MascotBubble seed={mascot} size={52} className="mb-4">
            {onboardingInterestLine(draft.seed.personality)}
          </MascotBubble>
        )}
        {step < 4 && (
          <Button type="button" disabled={!canContinue} onClick={() => (step === 3 ? submit() : goTo((step + 1) as Draft["step"]))}>
            Continuar
          </Button>
        )}
        {step === 4 && result && <ButtonLink href="/inicio">Entrar na Seed</ButtonLink>}
        {step === 4 && !result && error && (
          <Button type="button" onClick={submit}>
            Tentar outra vez
          </Button>
        )}
        {step === 4 && pending && (
          <Button type="button" disabled aria-busy>
            A preparar…
          </Button>
        )}
        {step === 1 && (
          <form action={signOutFromOnboarding} className="mt-3 text-center">
            <button type="submit" className="text-[13px] text-muted underline-offset-2 hover:text-ink hover:underline">
              Não és tu? Terminar sessão
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
