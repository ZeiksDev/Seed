import "server-only";
import { revalidatePath } from "next/cache";

/** Conteúdo mudou: atualiza o backoffice e a app (só o publicado é lido pela app). */
export function revalidateContent() {
  revalidatePath("/", "layout");
}

/** Mudanças só do backoffice (ex.: papéis). */
export function revalidateAdmin() {
  revalidatePath("/admin", "layout");
}
