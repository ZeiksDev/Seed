import { CUSTOM_PREFIX } from "./interests";

// Módulo leve (sem o catálogo) para poder ser usado também em componentes cliente.

/** Slug estável de um interesse personalizado: ignora acentos, maiúsculas e pontuação. */
export function slugifyCustomInterest(name: string) {
  const base = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  return `${CUSTOM_PREFIX}${base || "outro"}`;
}
