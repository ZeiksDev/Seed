import type { ExerciseTemplate, InterestContent, QuickActivity, RoadmapTemplate } from "./types";
import universal from "./data/universal";
import digitalArt from "./data/digital-art";
import musicProduction from "./data/music-production";
import programming from "./data/programming";
import d3dModelling from "./data/3d-modelling";
import photography from "./data/photography";
import videoEditing from "./data/video-editing";
import gameDevelopment from "./data/game-development";
import woodworking from "./data/woodworking";
import writing from "./data/writing";

// Registo de todo o conteúdo curado. Cada interesse tem o seu ficheiro em ./data.
const ALL: InterestContent[] = [universal, digitalArt, musicProduction, programming, d3dModelling, photography, videoEditing, gameDevelopment, woodworking, writing];

export const ROADMAPS: RoadmapTemplate[] = ALL.map((c) => c.roadmap);
export const EXERCISES: ExerciseTemplate[] = ALL.flatMap((c) => c.exercises);
export const QUICK_ACTIVITIES: QuickActivity[] = ALL.flatMap((c) => c.activities);
