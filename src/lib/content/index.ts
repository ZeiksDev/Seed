import { INTERESTS, CUSTOM_PREFIX } from "./interests";
import { ROADMAPS } from "./roadmaps";
import { EXERCISES } from "./exercises";
import { QUICK_ACTIVITIES } from "./activities";
import type { ExerciseTemplate, Interest, QuickActivity, RoadmapTemplate } from "./types";

export * from "./types";
export { INTERESTS, CUSTOM_PREFIX } from "./interests";
export { ACHIEVEMENTS, getAchievement } from "./achievements";

const UNIVERSAL = "universal";

export function isCustomInterest(slug: string) {
  return slug.startsWith(CUSTOM_PREFIX);
}

export function slugifyCustomInterest(name: string) {
  const base = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  return `${CUSTOM_PREFIX}${base || "outro"}`;
}

/** Resolve um interesse (catálogo ou personalizado). Nunca devolve undefined. */
export function getInterest(slug: string, customName?: string | null): Interest {
  const found = INTERESTS.find((i) => i.slug === slug);
  if (found) return found;
  const fallbackName =
    customName ??
    slug
      .replace(CUSTOM_PREFIX, "")
      .split("-")
      .filter(Boolean)
      .map((w) => w[0]!.toUpperCase() + w.slice(1))
      .join(" ");
  return { slug, name: fallbackName || "Outro", emoji: "🌱", tint: "green", tagline: "Um interesse teu." };
}

function fill(text: string, interest: Interest) {
  return text.replaceAll("{interest}", interest.name);
}

export function getRoadmapTemplate(slug: string, customName?: string | null): RoadmapTemplate {
  const interest = getInterest(slug, customName);
  const tpl = ROADMAPS.find((r) => r.interestSlug === slug) ?? ROADMAPS.find((r) => r.interestSlug === UNIVERSAL)!;
  return {
    interestSlug: slug,
    estimatedMonths: tpl.estimatedMonths,
    stages: tpl.stages.map((s) => ({ title: fill(s.title, interest), description: fill(s.description, interest) })),
  };
}

function fillExercise(t: ExerciseTemplate, interest: Interest): ExerciseTemplate {
  return {
    ...t,
    interestSlug: interest.slug,
    title: fill(t.title, interest),
    objective: fill(t.objective, interest),
    learn: fill(t.learn, interest),
    steps: t.steps.map((s) => fill(s, interest)),
    createPrompt: fill(t.createPrompt, interest),
    reflectPrompt: fill(t.reflectPrompt, interest),
    hints: t.hints.map((h) => fill(h, interest)) as [string, string, string],
  };
}

/** Exercícios de uma etapa (0-based). Recorre aos universais se o interesse não tiver. */
export function getExerciseTemplates(slug: string, stageIndex: number, customName?: string | null): ExerciseTemplate[] {
  const interest = getInterest(slug, customName);
  let list = EXERCISES.filter((e) => e.interestSlug === slug && e.stageIndex === stageIndex);
  if (list.length === 0) list = EXERCISES.filter((e) => e.interestSlug === UNIVERSAL && e.stageIndex === stageIndex);
  if (list.length === 0) list = EXERCISES.filter((e) => e.interestSlug === UNIVERSAL);
  return list.map((t) => fillExercise(t, interest));
}

export function getExerciseTemplate(key: string): ExerciseTemplate | undefined {
  return EXERCISES.find((e) => e.key === key);
}

/** Atividades rápidas de um interesse (ou universais). */
export function getQuickActivities(slug?: string | null, customName?: string | null): QuickActivity[] {
  if (!slug) return QUICK_ACTIVITIES;
  const interest = getInterest(slug, customName);
  const own = QUICK_ACTIVITIES.filter((a) => a.interestSlug === slug);
  const list = own.length > 0 ? own : QUICK_ACTIVITIES.filter((a) => a.interestSlug === UNIVERSAL);
  return list.map((a) => ({
    ...a,
    interestSlug: interest.slug,
    title: fill(a.title, interest),
    shortTitle: fill(a.shortTitle, interest),
    description: fill(a.description, interest),
  }));
}

export function getQuickActivity(key: string): QuickActivity | undefined {
  return QUICK_ACTIVITIES.find((a) => a.key === key);
}
