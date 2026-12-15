import type { InterestContent } from "../types";
import universal from "./universal";

// TODO(conteúdo): substituir pelo percurso, exercícios e atividades próprios deste interesse.
const content: InterestContent = {
  roadmap: { ...universal.roadmap, interestSlug: "game-development" },
  exercises: [],
  activities: [],
};

export default content;
