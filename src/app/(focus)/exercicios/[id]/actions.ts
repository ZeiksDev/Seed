"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { completeExercise } from "@/lib/services/roadmap";
import { advanceExercisePhase, getOwnedExercise, parseSteps } from "@/lib/services/exercise-progress";

export type ExerciseFormState = { error?: string | null; ok?: boolean; at?: number };

const RESULT_NOTE_MAX = 2000;
const REFLECTION_MAX = 2000;

const idSchema = z.string().trim().min(1).max(64);

function revalidateExercise(id: string) {
  revalidatePath(`/exercicios/${id}`);
  revalidatePath("/inicio");
  revalidatePath("/crescer");
}

// ---------- Avançar de fase (Aprender → Experimentar → Criar; Partilhar → Refletir) ----------

const advanceSchema = z.object({
  id: idSchema,
  from: z.enum(["learn", "experiment", "share"]),
});

/** Avança uma fase. Usado com `.bind(null, id, from)` num <form action>. */
export async function advancePhase(id: string, from: string): Promise<void> {
  const user = await requireOnboardedUser();
  const parsed = advanceSchema.safeParse({ id, from });
  if (!parsed.success) redirect("/inicio");
  const result = await advanceExercisePhase(user.id, parsed.data.id, parsed.data.from);
  if (!result) redirect("/inicio");
  revalidateExercise(parsed.data.id);
  redirect(`/exercicios/${parsed.data.id}`);
}

// ---------- Checklist "Experimenta" ----------

const toggleSchema = z.object({
  id: idSchema,
  index: z.number().int().min(0).max(50),
  done: z.boolean(),
});

export async function toggleStep(id: string, index: number, done: boolean): Promise<{ error?: string }> {
  const user = await requireOnboardedUser();
  const parsed = toggleSchema.safeParse({ id, index, done });
  if (!parsed.success) return { error: "Não foi possível atualizar este passo." };
  const exercise = await getOwnedExercise(user.id, parsed.data.id);
  if (!exercise) return { error: "Não encontrámos este exercício." };
  const steps = parseSteps(exercise.steps);
  const step = steps[parsed.data.index];
  if (!step) return { error: "Este passo já não existe." };
  steps[parsed.data.index] = { ...step, done: parsed.data.done };
  await db.exercise.update({ where: { id: exercise.id }, data: { steps: JSON.stringify(steps) } });
  revalidateExercise(exercise.id);
  return {};
}

// ---------- Criar: guardar o resultado ----------

const resultSchema = z.object({
  id: idSchema,
  resultNote: z
    .string()
    .trim()
    .max(RESULT_NOTE_MAX, `Podes escrever até ${RESULT_NOTE_MAX} caracteres.`)
    .transform((v) => (v ? v : null)),
  resultUploadId: z
    .string()
    .trim()
    .max(64)
    .optional()
    .transform((v) => (v ? v : null)),
});

export async function saveResult(_prev: ExerciseFormState, formData: FormData): Promise<ExerciseFormState> {
  const user = await requireOnboardedUser();
  const uploadIds = formData.getAll("resultUploadId").filter((v): v is string => typeof v === "string" && v.length > 0);
  if (uploadIds.length > 1) return { error: "Podes juntar apenas um ficheiro ao resultado." };
  const parsed = resultSchema.safeParse({
    id: formData.get("id"),
    resultNote: formData.get("resultNote") ?? "",
    resultUploadId: uploadIds[0],
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Verifica o que escreveste." };
  const data = parsed.data;

  const exercise = await getOwnedExercise(user.id, data.id);
  if (!exercise) return { error: "Não encontrámos este exercício." };
  if (exercise.phase === "learn" || exercise.phase === "experiment") {
    return { error: "Primeiro experimenta um bocadinho — depois chegamos à parte de criar." };
  }
  if (!data.resultNote && !data.resultUploadId) {
    return { error: "Conta um bocadinho do que criaste ou junta um ficheiro. Não precisa de estar perfeito." };
  }
  if (data.resultUploadId) {
    const upload = await db.upload.findFirst({ where: { id: data.resultUploadId, userId: user.id }, select: { id: true } });
    if (!upload) return { error: "Esse ficheiro já não está disponível. Volta a adicioná-lo." };
  }

  await db.exercise.update({
    where: { id: exercise.id },
    data: {
      resultNote: data.resultNote,
      resultUploadId: data.resultUploadId,
      ...(exercise.phase === "create" ? { phase: "share" } : {}),
    },
  });
  revalidateExercise(exercise.id);
  redirect(`/exercicios/${exercise.id}`);
}

// ---------- Refletir: concluir o exercício ----------

const reflectSchema = z.object({
  id: idSchema,
  reflection: z
    .string()
    .trim()
    .max(REFLECTION_MAX, `Podes escrever até ${REFLECTION_MAX} caracteres.`)
    .transform((v) => (v ? v : null)),
});

export async function finishExercise(_prev: ExerciseFormState, formData: FormData): Promise<ExerciseFormState> {
  const user = await requireOnboardedUser();
  const parsed = reflectSchema.safeParse({ id: formData.get("id"), reflection: formData.get("reflection") ?? "" });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Verifica o que escreveste." };

  const exercise = await getOwnedExercise(user.id, parsed.data.id);
  if (!exercise) return { error: "Não encontrámos este exercício." };
  if (exercise.phase === "done") {
    // Já concluído: apenas atualiza a reflexão.
    await db.exercise.update({ where: { id: exercise.id }, data: { reflection: parsed.data.reflection } });
    revalidateExercise(exercise.id);
    redirect(`/exercicios/${exercise.id}`);
  }
  if (exercise.phase !== "reflect") return { error: "Ainda faltam alguns passos antes de refletir." };

  await completeExercise(user.id, exercise.id, parsed.data.reflection);
  revalidateExercise(exercise.id);
  revalidatePath("/crescer/evolucao");
  revalidatePath("/minha-seed");
  redirect(`/exercicios/${exercise.id}?celebrar=1`);
}
