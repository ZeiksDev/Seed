import type { ExerciseTemplate } from "./types";

// Exercícios práticos por interesse e etapa. "universal" serve interesses personalizados.
export const EXERCISES: ExerciseTemplate[] = [
  {
    key: "universal.s0.explore-tools",
    interestSlug: "universal",
    stageIndex: 0,
    title: "Explora a tua ferramenta principal",
    objective: "Perder o medo da ferramenta: descobrir 3 funções sem procurar tutoriais primeiro.",
    learn: "Antes de aprender regras, vale a pena brincar. Quando exploras livremente, o cérebro cria um mapa da ferramenta que torna os tutoriais muito mais fáceis de perceber depois.",
    steps: ["Abre a ferramenta e cria algo vazio", "Experimenta 3 funções que nunca usaste", "Anota uma que te surpreendeu"],
    createPrompt: "Cria algo pequeno usando as 3 funções que descobriste.",
    reflectPrompt: "O que foi mais fácil do que esperavas? E o que ainda te confunde?",
    hints: [
      "Começa pelos menus: muitas vezes as funções mais úteis estão escondidas à vista.",
      "Experimenta desfazer (Ctrl/Cmd+Z) sem medo — errar faz parte da exploração.",
      "Escolhe uma função e tenta usá-la de 3 maneiras diferentes. O que muda?",
    ],
    durationMin: 20,
  },
];
