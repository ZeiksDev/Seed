"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOnboardedUser } from "@/lib/auth";
import { InvalidAnswerError } from "@/lib/exercises/grade";
import { ExerciseUnavailableError, revealSolution, SolutionLockedError, submitAnswer } from "@/lib/learning/progress";
import { rateLimit } from "@/lib/rate-limit";
import type { GradeActionResult, RevealActionResult } from "@/components/exercise/types";

const exerciseIdSchema = z.string().trim().min(1).max(64);

/**
 * Forma geral de uma resposta (o formato exato por tipo é validado em `gradeExercise`).
 * Só aceita as chaves conhecidas, para não guardar dados extra na tentativa.
 */
const answerShapeSchema = z
  .object({
    selected: z.union([z.string().max(40), z.array(z.string().max(40)).max(8)]).optional(),
    order: z.array(z.string().max(64)).max(8).optional(),
    text: z.string().max(300).optional(),
    values: z.array(z.string().max(300)).max(5).optional(),
  })
  .strict();

/** Respostas por pessoa por minuto (generoso para quem tenta várias vezes; trava automatismos). */
const SUBMIT_LIMIT = 40;
const SUBMIT_WINDOW_MS = 60_000;

/**
 * Corrige e guarda a resposta de quem tem sessão iniciada. A correção é sempre feita no servidor,
 * a partir da solução guardada; o browser só recebe a solução quando acerta (ou ao pedi-la,
 * com `revealSolutionAction`).
 */
export async function submitExerciseAction(exerciseId: string, answer: unknown): Promise<GradeActionResult> {
  const user = await requireOnboardedUser();

  const limit = rateLimit(`exercise-submit:${user.id}`, SUBMIT_LIMIT, SUBMIT_WINDOW_MS);
  if (!limit.ok) {
    return { ok: false, error: `Estás a responder muito depressa. Respira fundo e tenta outra vez daqui a ${limit.retryAfterSec} s.` };
  }

  const id = exerciseIdSchema.safeParse(exerciseId);
  if (!id.success) return { ok: false, error: "Este exercício não existe." };
  const shape = answerShapeSchema.safeParse(answer);
  if (!shape.success) return { ok: false, error: "Resposta inválida. Recarrega a página e tenta outra vez." };

  try {
    const result = await submitAnswer(user.id, id.data, shape.data);
    // O percurso, o início e o progresso mudam com cada resposta guardada.
    revalidatePath("/aprender/[slug]", "page");
    revalidatePath("/inicio");
    revalidatePath("/crescer");
    return { ok: true, result };
  } catch (error) {
    if (error instanceof InvalidAnswerError) return { ok: false, error: error.message || "Resposta inválida." };
    if (error instanceof ExerciseUnavailableError) return { ok: false, error: error.message };
    console.error("[licoes] Falha ao guardar a resposta", error);
    return { ok: false, error: "Não foi possível guardar a tua resposta. Tenta outra vez dentro de momentos." };
  }
}

/**
 * Mostra a solução depois de errar (botão «Mostrar a solução»). Só depois de pelo menos uma
 * tentativa guardada, e fica registado que a solução foi vista.
 */
export async function revealSolutionAction(exerciseId: string): Promise<RevealActionResult> {
  const user = await requireOnboardedUser();

  const limit = rateLimit(`exercise-reveal:${user.id}`, SUBMIT_LIMIT, SUBMIT_WINDOW_MS);
  if (!limit.ok) {
    return { ok: false, error: `Estás a pedir soluções muito depressa. Tenta outra vez daqui a ${limit.retryAfterSec} s.` };
  }

  const id = exerciseIdSchema.safeParse(exerciseId);
  if (!id.success) return { ok: false, error: "Este exercício não existe." };

  try {
    return { ok: true, solution: await revealSolution(user.id, id.data) };
  } catch (error) {
    if (error instanceof SolutionLockedError || error instanceof ExerciseUnavailableError) return { ok: false, error: error.message };
    console.error("[licoes] Falha ao mostrar a solução", error);
    return { ok: false, error: "Não foi possível mostrar a solução. Tenta outra vez dentro de momentos." };
  }
}
