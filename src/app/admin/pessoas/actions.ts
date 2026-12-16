"use server";

import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { fail, ok, type ActionResult } from "@/lib/admin/result";
import { revalidateAdmin } from "@/lib/admin/revalidate";
import { roleChangeSchema } from "@/lib/admin/schemas";

class RoleChangeRefused extends Error {}

/** Promove ou retira o papel de administrador. Nunca a ti próprio nem ao último administrador. */
export async function setUserRoleAction(input: unknown): Promise<ActionResult> {
  const me = await requireAdmin();
  const parsed = roleChangeSchema.safeParse(input);
  if (!parsed.success) return fail("Pedido inválido.");
  const { userId, role } = parsed.data;
  if (userId === me.id) return fail("Não podes alterar o teu próprio papel. Pede a outra pessoa administradora.");

  try {
    const name = await db.$transaction(
      async (tx) => {
        const person = await tx.user.findUnique({ where: { id: userId }, select: { name: true, role: true } });
        if (!person) throw new RoleChangeRefused("Esta conta já não existe.");
        if (person.role === role) return person.name;
        if (role === "user") {
          const admins = await tx.user.count({ where: { role: "admin" } });
          if (admins <= 1) throw new RoleChangeRefused("Tem de existir pelo menos uma pessoa administradora.");
        }
        await tx.user.update({ where: { id: userId }, data: { role } });
        return person.name;
      },
      { isolationLevel: "Serializable" },
    );
    revalidateAdmin();
    return ok(role === "admin" ? `${name} é agora administrador(a).` : `${name} deixou de ser administrador(a).`);
  } catch (error) {
    if (error instanceof RoleChangeRefused) return fail(error.message);
    console.error("[admin] setUserRole", error);
    return fail("Não foi possível alterar o papel. Tenta outra vez.");
  }
}
