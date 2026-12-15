"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { INTERESTS } from "@/lib/content";
import { awardMilestone } from "@/lib/services/milestones";
import { createRoadmap } from "@/lib/services/roadmap";
import { EXPERIENCES } from "@/lib/types";

export type PlantState = { error?: string };

/** Igual ao limite de Definições: mais do que isto dispersa mais do que ajuda. */
const MAX_INTERESTS = 15;
const catalogSlugs = new Set(INTERESTS.map((i) => i.slug));

const plantSchema = z.object({
  slug: z.string().refine((s) => catalogSlugs.has(s), "Este interesse não está disponível."),
  experience: z.enum(EXPERIENCES, "Escolhe a tua experiência para prepararmos o percurso certo."),
});

export async function plantInterest(_prev: PlantState, formData: FormData): Promise<PlantState> {
  const user = await requireOnboardedUser();
  const parsed = plantSchema.safeParse({ slug: formData.get("slug") ?? "", experience: formData.get("experience") ?? "" });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Verifica os dados e tenta outra vez." };
  const { slug, experience } = parsed.data;

  const [existing, count] = await Promise.all([
    db.userInterest.findUnique({ where: { userId_interestSlug: { userId: user.id, interestSlug: slug } } }),
    db.userInterest.count({ where: { userId: user.id } }),
  ]);
  if (!existing) {
    if (count >= MAX_INTERESTS) {
      return { error: `Podes ter até ${MAX_INTERESTS} interesses. Que tal cuidares dos que já tens antes de plantar outro?` };
    }
    try {
      await db.userInterest.create({ data: { userId: user.id, interestSlug: slug, experience } });
    } catch (e) {
      if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")) throw e;
    }
    await createRoadmap(user.id, slug, experience);
    await awardMilestone(user.id, "new-interest", slug);
  }

  revalidatePath("/", "layout");
  redirect("/crescer");
}
