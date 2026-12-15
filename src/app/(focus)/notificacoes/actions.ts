"use server";

import { z } from "zod";
import { requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";

/**
 * Marca como lidas as notificações que a pessoa acabou de ver (criadas até `seenAt`).
 * Não revalida a página de propósito: o destaque das novas mantém-se até à próxima visita.
 */
export async function markNotificationsRead(seenAt: string): Promise<void> {
  const user = await requireOnboardedUser();
  const parsed = z.iso.datetime().safeParse(seenAt);
  const before = parsed.success ? new Date(parsed.data) : new Date();
  await db.notification.updateMany({
    where: { userId: user.id, readAt: null, createdAt: { lte: before } },
    data: { readAt: new Date() },
  });
}
