import type { ContentStatus } from "@/lib/types";
import type { StatusTransition } from "./schemas";

// Estados editoriais e transições permitidas no backoffice.

export const STATUS_LABELS: Record<ContentStatus, string> = {
  draft: "Rascunho",
  published: "Publicado",
  archived: "Arquivado",
};

export const STATUS_TONES: Record<ContentStatus, "sun" | "leaf" | "muted"> = {
  draft: "sun",
  published: "leaf",
  archived: "muted",
};

export const TRANSITION_LABELS: Record<StatusTransition, string> = {
  publish: "Publicar",
  unpublish: "Voltar a rascunho",
  archive: "Arquivar",
  restore: "Restaurar",
};

const RULES: Record<StatusTransition, { from: ContentStatus[]; to: ContentStatus }> = {
  publish: { from: ["draft"], to: "published" },
  unpublish: { from: ["published"], to: "draft" },
  archive: { from: ["draft", "published"], to: "archived" },
  restore: { from: ["archived"], to: "draft" },
};

export function asStatus(value: string): ContentStatus {
  return value === "published" || value === "archived" ? value : "draft";
}

export function transitionTarget(from: string, transition: StatusTransition): ContentStatus | null {
  const rule = RULES[transition];
  return rule.from.includes(asStatus(from)) ? rule.to : null;
}

export function allowedTransitions(status: string): StatusTransition[] {
  return (Object.keys(RULES) as StatusTransition[]).filter((t) => transitionTarget(status, t) !== null);
}
