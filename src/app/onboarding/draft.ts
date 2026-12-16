import { EXPERIENCES, GOALS, SEED_CHARACTERS, SEED_COLORS, SEED_PERSONALITIES, WEEKLY_TIMES, isOneOf } from "@/lib/types";
import type { Experience, Goal, SeedCharacter, SeedColor, SeedPersonality, WeeklyTime } from "@/lib/types";

// Rascunho do onboarding, guardado em localStorage para sobreviver a um refresh.

/** Passatempo publicado que se pode escolher (vem da base de dados). */
export type InterestOption = { slug: string; name: string; emoji: string; tint: string; tagline: string };

export type SeedDraft = {
  name: string;
  character: SeedCharacter;
  color: SeedColor;
  customColor: string;
  personality: SeedPersonality;
};

export type Draft = {
  step: 1 | 2 | 3;
  /** Slugs dos passatempos publicados, por ordem de escolha (o primeiro é o principal). */
  picks: string[];
  experience: Record<string, Experience>;
  weeklyTime: WeeklyTime | null;
  goals: Goal[];
  seed: SeedDraft;
};

export const DEFAULT_DRAFT: Draft = {
  step: 1,
  picks: [],
  experience: {},
  weeklyTime: null,
  goals: [],
  seed: { name: "Broto", character: "seed", color: "green", customColor: "#ffb4c8", personality: "curious" },
};

function storageKey(userId: string) {
  return `seed:onboarding:${userId}`;
}

/** Lê o rascunho e descarta qualquer valor inválido. */
export function loadDraft(userId: string, validSlugs: string[]): Draft {
  if (typeof window === "undefined") return DEFAULT_DRAFT;
  try {
    const raw = window.localStorage.getItem(storageKey(userId));
    if (!raw) return DEFAULT_DRAFT;
    const d = JSON.parse(raw) as Partial<Draft>;
    // Só passatempos ainda publicados (um rascunho antigo pode referir algo que deixou de existir).
    const picks = Array.isArray(d.picks)
      ? [...new Set(d.picks.filter((k): k is string => typeof k === "string" && validSlugs.includes(k)))]
      : [];
    const experience: Record<string, Experience> = {};
    for (const k of picks) {
      const v = d.experience?.[k];
      if (isOneOf(EXPERIENCES, v)) experience[k] = v;
    }
    const s: Partial<SeedDraft> = d.seed ?? {};
    const seed: SeedDraft = {
      name: typeof s.name === "string" ? s.name.slice(0, 24) : DEFAULT_DRAFT.seed.name,
      character: isOneOf(SEED_CHARACTERS, s.character) ? s.character : DEFAULT_DRAFT.seed.character,
      color: isOneOf(SEED_COLORS, s.color) ? s.color : DEFAULT_DRAFT.seed.color,
      customColor: typeof s.customColor === "string" && /^#[0-9a-fA-F]{6}$/.test(s.customColor) ? s.customColor : DEFAULT_DRAFT.seed.customColor,
      personality: isOneOf(SEED_PERSONALITIES, s.personality) ? s.personality : DEFAULT_DRAFT.seed.personality,
    };
    let step: Draft["step"] = d.step === 2 || d.step === 3 ? d.step : 1;
    if (picks.length === 0) step = 1;
    return {
      step,
      picks,
      experience,
      weeklyTime: isOneOf(WEEKLY_TIMES, d.weeklyTime) ? d.weeklyTime : null,
      goals: Array.isArray(d.goals) ? d.goals.filter((g): g is Goal => isOneOf(GOALS, g)) : [],
      seed,
    };
  } catch {
    return DEFAULT_DRAFT;
  }
}

export function saveDraft(userId: string, draft: Draft) {
  try {
    window.localStorage.setItem(storageKey(userId), JSON.stringify(draft));
  } catch {
    // Armazenamento indisponível (modo privado, quota): o onboarding continua a funcionar.
  }
}

export function clearDraft(userId: string) {
  try {
    window.localStorage.removeItem(storageKey(userId));
  } catch {
    // ignorar
  }
}
