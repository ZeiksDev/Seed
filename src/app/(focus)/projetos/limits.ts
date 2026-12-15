// Limites partilhados entre formulários (cliente) e validação (servidor).
export const PROJECT_TITLE_MAX = 80;
export const PROJECT_DESCRIPTION_MAX = 1000;
export const ENTRY_NOTE_MAX = 2000;

export type ProjectFormState = { ok?: boolean; error?: string | null; at?: number };
