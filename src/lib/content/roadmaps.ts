import type { RoadmapTemplate } from "./types";

// Percursos por interesse. "universal" é usado para interesses personalizados ("Outro").
// {interest} é substituído pelo nome do interesse.
export const ROADMAPS: RoadmapTemplate[] = [
  {
    interestSlug: "universal",
    estimatedMonths: 12,
    stages: [
      { title: "Conhecer as ferramentas de {interest}", description: "Explorar o material e o software sem pressão." },
      { title: "Fundamentos", description: "Os conceitos base que tornam tudo o resto mais fácil." },
      { title: "Primeiros projetos completos", description: "Terminar coisas pequenas do início ao fim." },
      { title: "Desenvolver um estilo próprio", description: "Descobrir o que te distingue." },
      { title: "Um projeto mais ambicioso", description: "Juntar tudo num projeto de que te orgulhes." },
    ],
  },
];
