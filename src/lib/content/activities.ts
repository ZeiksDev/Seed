import type { QuickActivity } from "./types";

// Botão "Começar": atividades de 5 a 10 minutos. Um convite, nunca uma obrigação.
export const QUICK_ACTIVITIES: QuickActivity[] = [
  {
    key: "universal.observe",
    interestSlug: "universal",
    title: "Observa e anota 5 detalhes",
    shortTitle: "Observa 5 detalhes em 5 min",
    description: "Treina o olhar. Não precisa de ficar bonito.",
    emojis: "👀 📝 ✨",
    minutes: 5,
  },
];
