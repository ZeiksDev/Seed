"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { EXPERIENCES, isOneOf } from "@/lib/types";
import { completeStage, createRoadmap } from "@/lib/services/roadmap";

export type ActionResult = { ok: boolean; error?: string };

const idSchema = z.string().trim().min(1).max(64);

function revalidateGrowth() {
  revalidatePath("/crescer");
  revalidatePath("/crescer/evolucao");
  revalidatePath("/inicio");
}

/** Conclui a etapa atual de um percurso (por escolha da pessoa — liberdade em vez de pressão). */
export async function completeStageAction(stageId: string): Promise<ActionResult> {
  const user = await requireOnboardedUser();
  const parsed = idSchema.safeParse(stageId);
  if (!parsed.success) return { ok: false, error: "Etapa inválida." };

  const stage = await db.roadmapStage.findUnique({
    where: { id: parsed.data },
    select: { status: true, roadmap: { select: { userId: true } } },
  });
  if (!stage || stage.roadmap.userId !== user.id) return { ok: false, error: "Não encontrámos esta etapa." };
  if (stage.status !== "current") return { ok: false, error: "Esta etapa já não está em curso." };

  await completeStage(user.id, parsed.data);
  revalidateGrowth();
  return { ok: true };
}

/** Prepara o percurso de um interesse que ainda não tem um. */
export async function prepareRoadmapAction(formData: FormData): Promise<void> {
  const user = await requireOnboardedUser();
  const slug = z.string().trim().min(1).max(80).safeParse(formData.get("interestSlug"));
  if (!slug.success) return;
  const interest = await db.userInterest.findUnique({
    where: { userId_interestSlug: { userId: user.id, interestSlug: slug.data } },
  });
  if (!interest) return;
  const experience = isOneOf(EXPERIENCES, interest.experience) ? interest.experience : "none";
  await createRoadmap(user.id, interest.interestSlug, experience, interest.customName);
  revalidateGrowth();
}
