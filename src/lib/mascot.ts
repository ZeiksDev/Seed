import type { SeedAccessory, SeedCharacter, SeedColor, SeedEnvironment, SeedPersonality } from "./types";

// Catálogo de personalização da mascote ("A Minha Seed").

/**
 * Limite do nome da Seed (onboarding, editor e validação no servidor).
 * Vive aqui (e não no editor, que é "use client") para poder ser usado em Server Components:
 * valores importados de um módulo cliente chegam ao servidor como referências, não como valores.
 */
export const SEED_NAME_LIMIT = 24;

/** Cor inicial do seletor de cor personalizada. */
export const DEFAULT_CUSTOM_COLOR = "#f2a0b5";

export const CHARACTER_OPTIONS: { value: SeedCharacter; label: string; emoji: string }[] = [
  { value: "seed", label: "Semente", emoji: "🌱" },
  { value: "fox", label: "Raposa", emoji: "🦊" },
  { value: "robot", label: "Robô", emoji: "🤖" },
  { value: "mushroom", label: "Cogumelo", emoji: "🍄" },
  { value: "creature", label: "Criatura", emoji: "🐉" },
];

export const COLOR_OPTIONS: { value: SeedColor; label: string; hex: string }[] = [
  { value: "green", label: "Verde", hex: "#8dcb7a" },
  { value: "blue", label: "Azul", hex: "#7fb0e6" },
  { value: "purple", label: "Roxo", hex: "#b39de8" },
  { value: "orange", label: "Laranja", hex: "#f0a45a" },
  { value: "custom", label: "Personalizada", hex: "#ffffff" },
];

export const PERSONALITY_OPTIONS: { value: SeedPersonality; label: string; adjective: string }[] = [
  { value: "curious", label: "Curiosa", adjective: "Curiosa" },
  { value: "fun", label: "Divertida", adjective: "Divertida" },
  { value: "calm", label: "Calma", adjective: "Calma" },
  { value: "energetic", label: "Energética", adjective: "Energética" },
];

export const ACCESSORY_OPTIONS: { value: SeedAccessory; label: string; emoji: string }[] = [
  { value: "hat", label: "Chapéu", emoji: "🎩" },
  { value: "glasses", label: "Óculos", emoji: "👓" },
  { value: "scarf", label: "Cachecol", emoji: "🧣" },
  { value: "flower", label: "Flor", emoji: "🌼" },
  { value: "headphones", label: "Auscultadores", emoji: "🎧" },
];

export const ENVIRONMENT_OPTIONS: { value: SeedEnvironment; label: string; emoji: string; bg: string }[] = [
  { value: "garden", label: "Jardim", emoji: "🌿", bg: "from-leaf-soft to-leaf-mist" },
  { value: "bedroom", label: "Quarto", emoji: "🛏️", bg: "from-lilac to-sky" },
  { value: "workshop", label: "Oficina", emoji: "🛠️", bg: "from-sun to-peach" },
  { value: "studio", label: "Estúdio", emoji: "🎙️", bg: "from-sky to-teal" },
];

export function seedHex(color: string, customColor?: string | null) {
  if (color === "custom" && customColor && /^#[0-9a-fA-F]{6}$/.test(customColor)) return customColor;
  return COLOR_OPTIONS.find((c) => c.value === color)?.hex ?? COLOR_OPTIONS[0]!.hex;
}

export function characterLabel(c: string) {
  return CHARACTER_OPTIONS.find((o) => o.value === c)?.label ?? "Semente";
}

export function personalityLabel(p: string) {
  return PERSONALITY_OPTIONS.find((o) => o.value === p)?.label ?? "Curiosa";
}

export function environmentOption(e: string) {
  return ENVIRONMENT_OPTIONS.find((o) => o.value === e) ?? ENVIRONMENT_OPTIONS[0]!;
}
