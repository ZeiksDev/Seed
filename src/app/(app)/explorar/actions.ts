"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOnboardedUser } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { joinChallenge, leaveChallenge } from "@/lib/services/challenges";
import { followUser, unfollowUser } from "@/lib/services/follows";
import { refreshMilestones } from "@/lib/services/milestones";

export type ToggleResult = { ok: true } | { ok: false; error: string };

const TOO_FAST = "Estás a ir muito depressa. Espera um momento e tenta outra vez.";

// ---------- Seguir ----------
const followSchema = z.object({
  userId: z.string().trim().min(1).max(64),
  follow: z.boolean(),
});

export async function toggleFollow(input: { userId: string; follow: boolean }): Promise<ToggleResult> {
  const user = await requireOnboardedUser();
  const parsed = followSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Pedido inválido. Atualiza a página e tenta outra vez." };
  if (!rateLimit(`follow:${user.id}`, 40, 60_000).ok) return { ok: false, error: TOO_FAST };

  const { userId, follow } = parsed.data;
  const res = follow ? await followUser(user.id, userId) : await unfollowUser(user.id, userId);
  if (!res.ok) return res;

  revalidatePath("/explorar");
  revalidatePath(`/perfil/${userId}`);
  revalidatePath(`/perfil/${user.id}`);
  revalidatePath("/interesses/[slug]", "page");
  return { ok: true };
}

// ---------- Desafios Crescer Juntos ----------
const challengeSchema = z.object({
  slug: z.string().trim().min(1).max(120),
  join: z.boolean(),
});

export async function toggleChallenge(input: { slug: string; join: boolean }): Promise<ToggleResult> {
  const user = await requireOnboardedUser();
  const parsed = challengeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Pedido inválido. Atualiza a página e tenta outra vez." };
  if (!rateLimit(`challenge:${user.id}`, 30, 60_000).ok) return { ok: false, error: TOO_FAST };

  const { slug, join } = parsed.data;
  const res = join ? await joinChallenge(user.id, slug) : await leaveChallenge(user.id, slug);
  if (!res.ok) return res;
  if (join) await refreshMilestones(user.id);

  revalidatePath("/explorar");
  revalidatePath(`/desafios/${slug}`);
  revalidatePath(`/perfil/${user.id}`);
  revalidatePath("/crescer");
  return { ok: true };
}
