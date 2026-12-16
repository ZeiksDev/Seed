"use server";

import { Prisma } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { nextPosition } from "@/lib/admin/content-service";
import { fail, ok, type ActionResult } from "@/lib/admin/result";
import { revalidateContent } from "@/lib/admin/revalidate";
import { hobbyFormSchema, idSchema, lessonFormSchema, validateExercise, validateForm } from "@/lib/admin/schemas";

// Criar e editar passatempos, lições e exercícios. Validação repetida no servidor (zod).

const CHECK_FIELDS = "Revê os campos assinalados.";
const SAVE_FAILED = "Não foi possível guardar. Tenta outra vez.";
const SLUG_TAKEN = "Já existe um passatempo com este endereço.";

function optionalId(value: unknown): string | null | "invalid" {
  if (value === null || value === undefined || value === "") return null;
  const parsed = idSchema.safeParse(value);
  return parsed.success ? parsed.data : "invalid";
}

export async function saveHobbyAction(hobbyId: string | null, input: unknown): Promise<ActionResult> {
  await requireAdmin();
  const id = optionalId(hobbyId);
  if (id === "invalid") return fail("Pedido inválido.");
  const parsed = validateForm(hobbyFormSchema, input);
  if (!parsed.success) return fail(CHECK_FIELDS, parsed.errors);
  const data = parsed.data;

  try {
    const sameSlug = await db.hobby.findUnique({ where: { slug: data.slug }, select: { id: true } });
    if (sameSlug && sameSlug.id !== id) return fail(CHECK_FIELDS, { slug: SLUG_TAKEN });

    if (!id) {
      const created = await db.hobby.create({ data: { ...data, status: "draft", position: await nextPosition("hobby") } });
      revalidateContent();
      return ok("Passatempo criado como rascunho.", `/admin/passatempos/${created.id}`);
    }

    const current = await db.hobby.findUnique({ where: { id }, select: { slug: true, publishedAt: true } });
    if (!current) return fail("Este passatempo já não existe.");
    if (current.slug !== data.slug) {
      const chosen = await db.userInterest.count({ where: { interestSlug: current.slug } });
      if (current.publishedAt || chosen > 0) {
        return fail(CHECK_FIELDS, {
          slug: "O endereço fica fixo depois de publicado ou escolhido por alguém, para não perder o progresso das pessoas.",
        });
      }
    }
    await db.hobby.update({ where: { id }, data });
    revalidateContent();
    return ok("Alterações guardadas.");
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return fail(CHECK_FIELDS, { slug: SLUG_TAKEN });
    console.error("[admin] saveHobby", error);
    return fail(SAVE_FAILED);
  }
}

export async function saveLessonAction(target: { hobbyId?: string; lessonId?: string }, input: unknown): Promise<ActionResult> {
  await requireAdmin();
  const lessonId = optionalId(target?.lessonId);
  const hobbyId = optionalId(target?.hobbyId);
  if (lessonId === "invalid" || hobbyId === "invalid" || (!lessonId && !hobbyId)) return fail("Pedido inválido.");
  const parsed = validateForm(lessonFormSchema, input);
  if (!parsed.success) return fail(CHECK_FIELDS, parsed.errors);

  try {
    if (lessonId) {
      const updated = await db.lesson.updateMany({ where: { id: lessonId }, data: parsed.data });
      if (!updated.count) return fail("Esta lição já não existe.");
      revalidateContent();
      return ok("Alterações guardadas.");
    }
    const hobby = await db.hobby.findUnique({ where: { id: hobbyId! }, select: { id: true } });
    if (!hobby) return fail("Este passatempo já não existe.");
    const created = await db.lesson.create({
      data: { ...parsed.data, hobbyId: hobby.id, status: "draft", position: await nextPosition("lesson", hobby.id) },
    });
    revalidateContent();
    return ok("Lição criada como rascunho.", `/admin/licoes/${created.id}`);
  } catch (error) {
    console.error("[admin] saveLesson", error);
    return fail(SAVE_FAILED);
  }
}

export async function saveExerciseAction(target: { lessonId?: string; exerciseId?: string }, input: unknown): Promise<ActionResult> {
  await requireAdmin();
  const exerciseId = optionalId(target?.exerciseId);
  const lessonId = optionalId(target?.lessonId);
  if (exerciseId === "invalid" || lessonId === "invalid" || (!exerciseId && !lessonId)) return fail("Pedido inválido.");
  const parsed = validateExercise(input);
  if (!parsed.success) return fail(CHECK_FIELDS, parsed.errors);
  const ex = parsed.data;
  const data = {
    type: ex.type,
    title: ex.title,
    prompt: ex.prompt,
    code: ex.code ?? null,
    language: ex.language ?? null,
    presentation: ex.presentation,
    data: ex.data as Prisma.InputJsonValue,
    explanation: ex.explanation,
    hints: ex.hints as Prisma.InputJsonValue,
  };

  try {
    if (exerciseId) {
      const updated = await db.exercise.updateMany({ where: { id: exerciseId }, data });
      if (!updated.count) return fail("Este exercício já não existe.");
      revalidateContent();
      return ok("Alterações guardadas.");
    }
    const lesson = await db.lesson.findUnique({ where: { id: lessonId! }, select: { id: true } });
    if (!lesson) return fail("Esta lição já não existe.");
    const created = await db.exercise.create({
      data: { ...data, lessonId: lesson.id, status: "draft", position: await nextPosition("exercise", lesson.id) },
    });
    revalidateContent();
    return ok("Exercício criado como rascunho.", `/admin/exercicios/${created.id}`);
  } catch (error) {
    console.error("[admin] saveExercise", error);
    return fail(SAVE_FAILED);
  }
}
