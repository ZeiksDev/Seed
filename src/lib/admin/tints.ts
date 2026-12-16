import type { Tint } from "@/lib/types";

// Cores de destaque dos passatempos, mapeadas para os tons existentes no tema.

export const TINT_STYLES: Record<Tint, { label: string; bg: string; ink: string }> = {
  peach: { label: "Pêssego", bg: "bg-peach", ink: "text-peach-ink" },
  purple: { label: "Lilás", bg: "bg-lilac", ink: "text-lilac-ink" },
  blue: { label: "Azul", bg: "bg-sky", ink: "text-sky-ink" },
  teal: { label: "Verde-água", bg: "bg-teal", ink: "text-teal-ink" },
  yellow: { label: "Amarelo", bg: "bg-sun", ink: "text-sun-ink" },
  pink: { label: "Rosa", bg: "bg-pink", ink: "text-pink-ink" },
  green: { label: "Verde", bg: "bg-leaf-soft", ink: "text-leaf" },
};

export function tintStyle(tint: string) {
  return TINT_STYLES[(tint in TINT_STYLES ? tint : "green") as Tint];
}
