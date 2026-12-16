"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getPublishedHobby } from "@/lib/learning/catalog";
import { awardMilestone } from "@/lib/services/milestones";
import { rateLimit, rateLimitMessage } from "@/lib/rate-limit";

const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(80)
  .regex(/^[a-z0-9][a-z0-9-]*[a-z0-9]$/);

export type AddHobbyResult = { ok: true } | { ok: false; error: string };

/** Junta um passatempo publicado aos passatempos da pessoa (idempotente). */
export async function addHobbyAction(slug: string): Promise<AddHobbyResult> {
  const user = await requireOnboardedUser();

  const limit = rateLimit(`add-hobby:${user.id}`, 20, 60_000);
  if (!limit.ok) return { ok: false, error: rateLimitMessage(limit.retryAfterSec) };

  const parsed = slugSchema.safeParse(slug);
  if (!parsed.success) return { ok: false, error: "Este passatempo não existe." };
  const hobby = await getPublishedHobby(parsed.data);
  if (!hobby) return { ok: false, error: "Este passatempo não está disponível." };

  const existing = await db.userInterest.findUnique({
    where: { userId_interestSlug: { userId: user.id, interestSlug: hobby.slug } },
    select: { id: true },
  });
  if (!existing) {
    const before = await db.userInterest.count({ where: { userId: user.id } });
    try {
      await db.userInterest.create({ data: { userId: user.id, interestSlug: hobby.slug } });
      // O primeiro passatempo faz parte do onboarding; os seguintes são uma conquista.
      if (before > 0) await awardMilestone(user.id, "new-interest", hobby.slug);
    } catch (error) {
      // Pedido duplicado em paralelo: o passatempo já ficou adicionado.
      if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")) {
        console.error("[aprender] Falha ao adicionar passatempo", error);
        return { ok: false, error: "Não foi possível adicionar o passatempo. Tenta outra vez." };
      }
    }
  }

  revalidatePath(`/aprender/${hobby.slug}`);
  revalidatePath("/inicio");
  revalidatePath("/explorar");
  return { ok: true };
}
