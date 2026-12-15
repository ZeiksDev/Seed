// Tipos do catálogo de conteúdo (dados estáticos curados, sem BD).

export type InterestTint = "peach" | "blue" | "purple" | "yellow" | "green" | "pink" | "teal";

export type Interest = {
  slug: string;
  name: string; // pt-PT, ex. "Arte Digital"
  emoji: string;
  tint: InterestTint;
  tagline: string; // uma frase curta para Explorar
};

export type RoadmapStageTemplate = {
  title: string;
  description: string;
};

export type RoadmapTemplate = {
  interestSlug: string;
  estimatedMonths: number;
  stages: RoadmapStageTemplate[]; // 5 a 7 etapas
};

export type ExerciseTemplate = {
  key: string; // único globalmente, ex. "digital-art.s2.light-sphere"
  interestSlug: string;
  stageIndex: number; // 0-based, etapa do RoadmapTemplate
  title: string;
  objective: string;
  learn: string; // explicação curta do conceito (2-5 frases)
  steps: string[]; // 3 a 4 passos de "Experimenta"
  createPrompt: string; // desafio para a fase Criar
  reflectPrompt: string; // pergunta para Refletir
  hints: [string, string, string]; // pistas progressivas: causa → pista → experiência
  durationMin: number;
  minExperience?: "none" | "some" | "experienced";
};

export type QuickActivity = {
  key: string;
  interestSlug: string;
  title: string; // ex. "Desenha 10 objetos da tua secretária"
  shortTitle: string; // ex. "Recria um som em 5 min"
  description: string; // porque é útil, tom leve
  emojis: string; // 2-3 emojis para a ilustração
  minutes: number; // 5 a 10
};

export type AchievementDef = {
  key: string;
  title: string;
  emoji: string;
  description: string;
};

/** Conteúdo completo de um interesse (um ficheiro por interesse em ./data). */
export type InterestContent = {
  roadmap: RoadmapTemplate;
  exercises: ExerciseTemplate[];
  activities: QuickActivity[];
};
