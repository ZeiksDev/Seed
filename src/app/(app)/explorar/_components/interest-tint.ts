import type { InterestTint } from "@/lib/content";

/** Cor de cartão (tints de <Card/>) para a cor de um interesse do catálogo. */
export function interestCardTint(tint: InterestTint) {
  const map = {
    peach: "peach",
    blue: "sky",
    purple: "lilac",
    yellow: "sun",
    green: "leaf",
    pink: "pink",
    teal: "teal",
  } as const;
  return map[tint];
}
