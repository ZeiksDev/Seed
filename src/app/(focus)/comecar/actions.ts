"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getQuickActivity } from "@/lib/content";
import { refreshMilestones } from "@/lib/services/milestones";
import { getSeedProfile } from "@/lib/services/seed";
import { celebrateLine } from "@/lib/seed-voice";
import { rateLimit } from "@/lib/rate-limit";

export type LogActivityResult =
  | { ok: true; line: string; minutes: number; milestones: { id: string; emoji: string; title: string }[] }
  | { ok: false; error: string };

const MAX_DURATION_SEC = 6 * 60 * 60;

const schema = z.object({
  activityKey: z.string().trim().min(1).max(120),
  interestSlug: z.string().trim().min(1).max(80),
  durationSec: z.number().finite().min(0),
  note: z
    .string()
    .trim()
    .max(280, "A nota pode ter no máximo 280 caracteres.")
    .optional()
    .transform((v) => (v ? v : null)),
});

/** Regista uma pequena atividade terminada e devolve o que celebrar. */
export async function logQuickActivity(input: {
  activityKey: string;
  interestSlug: string;
  durationSec: number;
  note?: string;
}): Promise<LogActivityResult> {
  const user = await requireOnboardedUser();
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Não foi possível guardar a atividade." };
  const data = parsed.data;

  if (!rateLimit(`quick-activity:${user.id}`, 30, 60 * 60 * 1000).ok) {
    return { ok: false, error: "Já registaste muitas atividades seguidas. Tenta novamente daqui a pouco." };
  }

  const activity = getQuickActivity(data.activityKey);
  if (!activity) return { ok: false, error: "Esta atividade já não existe. Experimenta outra sugestão." };

  // A área tem de ser a da própria atividade ou um interesse da pessoa (atividades universais).
  if (data.interestSlug !== activity.interestSlug) {
    const mine = await db.userInterest.findUnique({
      where: { userId_interestSlug: { userId: user.id, interestSlug: data.interestSlug } },
      select: { id: true },
    });
    if (!mine) return { ok: false, error: "Não foi possível guardar a atividade." };
  }

  const startedAt = new Date(Date.now() - 1000);
  const durationSec = Math.min(MAX_DURATION_SEC, Math.round(data.durationSec));
  await db.quickActivityLog.create({
    data: {
      userId: user.id,
      activityKey: activity.key,
      interestSlug: data.interestSlug,
      durationSec,
      note: data.note,
    },
  });
  await refreshMilestones(user.id);

  const [milestones, profile] = await Promise.all([
    db.milestone.findMany({
      where: { userId: user.id, achievedAt: { gte: startedAt } },
      orderBy: { achievedAt: "asc" },
      select: { id: true, emoji: true, title: true },
    }),
    getSeedProfile(user.id),
  ]);

  revalidatePath("/inicio");
  revalidatePath("/crescer");
  revalidatePath("/crescer/evolucao");
  revalidatePath("/minha-seed");

  return {
    ok: true,
    line: celebrateLine(profile.seed.personality, durationSec),
    minutes: Math.max(1, Math.round(durationSec / 60)),
    milestones,
  };
}
