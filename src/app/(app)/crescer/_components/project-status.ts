import type { ProjectStatus } from "@/lib/types";

/** Etiquetas e tons dos estados de projeto (partilhado com /projetos). */
export const PROJECT_STATUS_META: Record<ProjectStatus, { label: string; tone: "leaf" | "sun" | "muted"; emoji: string }> = {
  in_progress: { label: "Em curso", tone: "leaf", emoji: "🌱" },
  paused: { label: "Pausado", tone: "muted", emoji: "⏸️" },
  finished: { label: "Terminado", tone: "sun", emoji: "🎉" },
};
