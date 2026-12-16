"use server";

import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { gradeExercise, InvalidAnswerError } from "@/lib/exercises/grade";
import { isExerciseType } from "@/lib/exercises/schema";
import { rateLimit, rateLimitMessage } from "@/lib/rate-limit";
import type { GradeActionResult } from "@/components/exercise/types";

const exerciseIdSchema = z.string().trim().min(1).max(64);

/**
 * Correção na pré-visualização do backoffice: funciona com qualquer estado (rascunho,
 * publicado ou arquivado) e NÃO guarda nada — nem tentativas, nem progresso, nem métricas.
 */
export async function previewGradeAction(exerciseId: string, answer: unknown): Promise<GradeActionResult> {
  const admin = await requireAdmin();

  const limit = rateLimit(`preview-grade:${admin.id}`, 120, 60_000);
  if (!limit.ok) return { ok: false, error: rateLimitMessage(limit.retryAfterSec) };

  const id = exerciseIdSchema.safeParse(exerciseId);
  if (!id.success) return { ok: false, error: "Este exercício não existe." };

  const exercise = await db.exercise.findUnique({
    where: { id: id.data },
    select: { type: true, data: true, explanation: true },
  });
  if (!exercise || !isExerciseType(exercise.type)) return { ok: false, error: "Este exercício já não existe." };

  try {
    return { ok: true, result: gradeExercise(exercise, answer) };
  } catch (error) {
    if (error instanceof InvalidAnswerError) return { ok: false, error: error.message || "Resposta inválida." };
    // Dados do exercício inválidos (ex.: editados à mão): mostrar no backoffice para corrigir.
    console.error("[admin/preview] Falha ao corrigir", error);
    return { ok: false, error: "Os dados deste exercício não são válidos. Revê-os no editor do exercício." };
  }
}
