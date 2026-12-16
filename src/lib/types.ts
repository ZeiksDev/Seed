// Tipos de domínio partilhados. Os campos "enum" da BD são Strings validadas aqui.

export const EXPERIENCES = ["none", "some", "experienced"] as const;
export type Experience = (typeof EXPERIENCES)[number];

export const WEEKLY_TIMES = ["1-2", "3-5", "6-10", "10+"] as const;
export type WeeklyTime = (typeof WEEKLY_TIMES)[number];

export const GOALS = ["fun", "finish_project", "portfolio", "career"] as const;
export type Goal = (typeof GOALS)[number];

export const SEED_CHARACTERS = ["seed", "fox", "robot", "mushroom", "creature"] as const;
export type SeedCharacter = (typeof SEED_CHARACTERS)[number];

export const SEED_COLORS = ["green", "blue", "purple", "orange", "custom"] as const;
export type SeedColor = (typeof SEED_COLORS)[number];

export const SEED_PERSONALITIES = ["curious", "fun", "calm", "energetic"] as const;
export type SeedPersonality = (typeof SEED_PERSONALITIES)[number];

export const SEED_ACCESSORIES = ["hat", "glasses", "scarf", "flower", "headphones"] as const;
export type SeedAccessory = (typeof SEED_ACCESSORIES)[number];

export const SEED_ENVIRONMENTS = ["garden", "bedroom", "workshop", "studio"] as const;
export type SeedEnvironment = (typeof SEED_ENVIRONMENTS)[number];

export const USER_ROLES = ["user", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

/** Estado editorial do conteúdo gerido no backoffice. Só "published" aparece na app. */
export const CONTENT_STATUSES = ["draft", "published", "archived"] as const;
export type ContentStatus = (typeof CONTENT_STATUSES)[number];

/** Cores de destaque disponíveis para passatempos (classes `bg-tint-*` no tema). */
export const TINTS = ["peach", "purple", "blue", "teal", "yellow", "pink", "green"] as const;
export type Tint = (typeof TINTS)[number];

/** Estado de uma lição no percurso de uma pessoa (derivado do progresso real). */
export const LESSON_STATES = ["locked", "current", "done"] as const;
export type LessonState = (typeof LESSON_STATES)[number];

export const PROJECT_STATUSES = ["in_progress", "finished", "paused"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const POST_TYPES = ["question", "discovery", "discussion", "showcase", "opportunity", "workshop"] as const;
export type PostType = (typeof POST_TYPES)[number];

// "useful" = Útil (perguntas/descobertas); restantes = reconhecimento significativo
export const REACTION_KINDS = ["useful", "inspired", "helpful", "impressive", "improvement"] as const;
export type ReactionKind = (typeof REACTION_KINDS)[number];

export const NOTIFICATION_TYPES = [
  "comment",
  "reaction",
  "follow",
  "solution",
  "milestone",
  "group",
  "challenge",
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const AVATAR_COLORS = ["peach", "blue", "purple", "yellow", "green"] as const;
export type AvatarColor = (typeof AVATAR_COLORS)[number];


export function isOneOf<T extends readonly string[]>(list: T, value: unknown): value is T[number] {
  return typeof value === "string" && (list as readonly string[]).includes(value);
}

export function parseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
