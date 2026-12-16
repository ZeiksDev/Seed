"use server";

import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { nextPosition } from "@/lib/admin/content-service";
import { fail, ok, type ActionResult } from "@/lib/admin/result";
import { revalidateContent } from "@/lib/admin/revalidate";
import { exampleFormSchema, idSchema, validateForm } from "@/lib/admin/schemas";
import type { FieldErrors } from "@/lib/admin/zod-pt";

type Links = { hobbyId: string | null; lessonId: string | null; exerciseId: string | null };

// Exemplos do backoffice: conteúdo editorial, separado da atividade real e fora das métricas.

const CHECK_FIELDS = "Revê os campos assinalados.";

/** O vínculo mais específico manda: exercício → lição → passatempo (os pais vêm da BD). */
async function resolveLinks(refs: Links): Promise<{ links: Links } | { error: FieldErrors }> {
  if (refs.exerciseId) {
    const ex = await db.exercise.findUnique({ where: { id: refs.exerciseId }, select: { id: true, lessonId: true, lesson: { select: { hobbyId: true } } } });
    if (!ex) return { error: { exerciseId: "Este exercício já não existe." } };
    return { links: { exerciseId: ex.id, lessonId: ex.lessonId, hobbyId: ex.lesson.hobbyId } };
  }
  if (refs.lessonId) {
    const lesson = await db.lesson.findUnique({ where: { id: refs.lessonId }, select: { id: true, hobbyId: true } });
    if (!lesson) return { error: { lessonId: "Esta lição já não existe." } };
    return { links: { exerciseId: null, lessonId: lesson.id, hobbyId: lesson.hobbyId } };
  }
  if (refs.hobbyId) {
    const hobby = await db.hobby.findUnique({ where: { id: refs.hobbyId }, select: { id: true } });
    if (!hobby) return { error: { hobbyId: "Este passatempo já não existe." } };
    return { links: { exerciseId: null, lessonId: null, hobbyId: hobby.id } };
  }
  return { links: { exerciseId: null, lessonId: null, hobbyId: null } };
}

export async function saveExampleAction(exampleId: string | null, input: unknown): Promise<ActionResult> {
  await requireAdmin();
  let id: string | null = null;
  if (exampleId) {
    const parsedId = idSchema.safeParse(exampleId);
    if (!parsedId.success) return fail("Pedido inválido.");
    id = parsedId.data;
  }
  const parsed = validateForm(exampleFormSchema, input);
  if (!parsed.success) return fail(CHECK_FIELDS, parsed.errors);
  const { hobbyId, lessonId, exerciseId, ...fields } = parsed.data;

  try {
    const resolved = await resolveLinks({ hobbyId, lessonId, exerciseId });
    if ("error" in resolved) return fail(CHECK_FIELDS, resolved.error);
    const data = { ...fields, ...resolved.links };
    if (id) {
      const updated = await db.example.updateMany({ where: { id }, data });
      if (!updated.count) return fail("Este exemplo já não existe.");
      revalidateContent();
      return ok("Alterações guardadas.");
    }
    const created = await db.example.create({ data: { ...data, status: "draft", position: await nextPosition("example") } });
    revalidateContent();
    return ok("Exemplo criado como rascunho.", `/admin/exemplos/${created.id}`);
  } catch (error) {
    console.error("[admin] saveExample", error);
    return fail("Não foi possível guardar. Tenta outra vez.");
  }
}
