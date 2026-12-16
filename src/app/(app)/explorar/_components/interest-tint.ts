import type { Tint } from "@/lib/types";

/** Cor de cartão (tints de <Card/>) para a cor de destaque de um passatempo. */
export function interestCardTint(tint: Tint | string) {
  const map: Record<Tint, "peach" | "sky" | "lilac" | "sun" | "leaf" | "pink" | "teal"> = {
    peach: "peach",
    blue: "sky",
    purple: "lilac",
    yellow: "sun",
    green: "leaf",
    pink: "pink",
    teal: "teal",
  };
  return map[tint as Tint] ?? "leaf";
}
