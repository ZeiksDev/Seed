import "server-only";
import { BLANK_TOKEN as SCHEMA_BLANK_TOKEN, EXERCISE_TYPE_LABELS } from "@/lib/exercises/schema";
import type { PlayerLesson } from "@/lib/learning/catalog";
import { BLANK_TOKEN } from "./highlight";
import type { PlayerLessonView } from "./types";

// Garante, em tempo de compilação, que o marcador de lacuna do cliente é o mesmo do esquema.
const blankTokensMatch: typeof BLANK_TOKEN extends typeof SCHEMA_BLANK_TOKEN ? true : never = true;
void blankTokensMatch;

/** Converte a lição do catálogo para o formato do leitor (só dados públicos, serializáveis). */
export function toPlayerLessonView(lesson: PlayerLesson, hobbyStatus?: string): PlayerLessonView {
  return {
    id: lesson.id,
    title: lesson.title,
    summary: lesson.summary,
    intro: lesson.intro,
    estimatedMinutes: lesson.estimatedMinutes,
    status: lesson.status,
    hobby: { slug: lesson.hobby.slug, name: lesson.hobby.name, emoji: lesson.hobby.emoji, status: hobbyStatus },
    exercises: lesson.exercises.map((e) => ({ ...e, typeLabel: EXERCISE_TYPE_LABELS[e.type] })),
    examples: lesson.examples,
  };
}
