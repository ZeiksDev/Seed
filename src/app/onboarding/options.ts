import type { Experience, Goal, WeeklyTime } from "@/lib/types";

// Rótulos pt-PT das escolhas do onboarding (usados também em Definições).

export const EXPERIENCE_OPTIONS: { value: Experience; title: string; hint: string }[] = [
  { value: "none", title: "Nunca experimentei", hint: "Começar do zero, sem pressa." },
  { value: "some", title: "Já experimentei um pouco", hint: "Fiz algumas coisas, sem método." },
  { value: "experienced", title: "Tenho alguma experiência", hint: "Quero ir mais longe." },
];

export const WEEKLY_TIME_OPTIONS: { value: WeeklyTime; label: string }[] = [
  { value: "1-2", label: "1–2 h" },
  { value: "3-5", label: "3–5 h" },
  { value: "6-10", label: "6–10 h" },
  { value: "10+", label: "Mais de 10 h" },
];

export const GOAL_OPTIONS: { value: Goal; label: string }[] = [
  { value: "fun", label: "Criar por diversão" },
  { value: "finish_project", label: "Terminar um projeto" },
  { value: "portfolio", label: "Construir um portefólio" },
  { value: "career", label: "Trabalhar na área" },
];

export function experienceTitle(value: string) {
  return EXPERIENCE_OPTIONS.find((o) => o.value === value)?.title ?? EXPERIENCE_OPTIONS[0]!.title;
}

/** Limites partilhados entre cliente e servidor. */
export const CUSTOM_INTEREST_MIN = 2;
export const CUSTOM_INTEREST_MAX = 40;
export const MAX_CUSTOM_INTERESTS = 5;
export const SEED_NAME_MAX = 24;
