import type { ExerciseTemplate, InterestContent, QuickActivity, RoadmapTemplate } from "./types";
import universal from "./data/universal";

// Registo de todo o conteúdo curado. Cada interesse tem o seu ficheiro em ./data.
const ALL: InterestContent[] = [universal];

export const ROADMAPS: RoadmapTemplate[] = ALL.map((c) => c.roadmap);
export const EXERCISES: ExerciseTemplate[] = ALL.flatMap((c) => c.exercises);
export const QUICK_ACTIVITIES: QuickActivity[] = ALL.flatMap((c) => c.activities);
