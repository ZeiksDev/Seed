"use server";

import { requireAdmin } from "@/lib/auth";
import { changeStatus, deleteContent, moveContent } from "@/lib/admin/content-service";
import { fail, ok, type ActionResult } from "@/lib/admin/result";
import { revalidateContent } from "@/lib/admin/revalidate";
import { deleteSchema, moveSchema, statusChangeSchema } from "@/lib/admin/schemas";

// Ações editoriais comuns a passatempos, lições, exercícios e exemplos.
// Cada ação verifica a permissão de administrador no servidor (não confia no layout).

const INVALID = "Pedido inválido.";
const FAILED = "Não foi possível concluir a ação. Tenta outra vez.";

export async function changeStatusAction(input: unknown): Promise<ActionResult> {
  await requireAdmin();
  const parsed = statusChangeSchema.safeParse(input);
  if (!parsed.success) return fail(INVALID);
  try {
    const result = await changeStatus(parsed.data.kind, parsed.data.id, parsed.data.transition);
    if (!result.ok) return fail(result.error);
    revalidateContent();
    return ok(result.message);
  } catch (error) {
    console.error("[admin] changeStatus", error);
    return fail(FAILED);
  }
}

export async function deleteContentAction(input: unknown, redirectTo?: string): Promise<ActionResult> {
  await requireAdmin();
  const parsed = deleteSchema.safeParse(input);
  if (!parsed.success) return fail(INVALID);
  try {
    const result = await deleteContent(parsed.data.kind, parsed.data.id);
    if (!result.ok) return fail(result.error);
    revalidateContent();
    const href = typeof redirectTo === "string" && /^\/admin(?:[/?]|$)/.test(redirectTo) ? redirectTo : undefined;
    return ok(result.message, href);
  } catch (error) {
    console.error("[admin] deleteContent", error);
    return fail(FAILED);
  }
}

export async function moveContentAction(input: unknown): Promise<ActionResult> {
  await requireAdmin();
  const parsed = moveSchema.safeParse(input);
  if (!parsed.success) return fail(INVALID);
  try {
    const result = await moveContent(parsed.data.kind, parsed.data.id, parsed.data.direction);
    if (!result.ok) return fail(result.error);
    revalidateContent();
    return ok(result.message);
  } catch (error) {
    console.error("[admin] moveContent", error);
    return fail(FAILED);
  }
}
