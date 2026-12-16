"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireOnboardedUser } from "@/lib/auth";
import { getUserHobbies } from "@/lib/learning/catalog";
import { rateLimit } from "@/lib/rate-limit";
import { leaveGroup, placeInGroup } from "@/lib/services/groups";

export type GroupActionState = { error?: string | null };

const slugSchema = z.string().trim().min(1).max(80);
const idSchema = z.string().trim().min(1).max(64);

/** Junta a pessoa ao grupo da sua lição atual num dos seus passatempos e abre o grupo. */
export async function joinGroup(_prev: GroupActionState, formData: FormData): Promise<GroupActionState> {
  const user = await requireOnboardedUser();
  const slug = slugSchema.safeParse(formData.get("hobby"));
  if (!slug.success) return { error: "Escolhe um passatempo." };
  if (!rateLimit(`group:${user.id}`, 20, 60_000).ok) return { error: "Estás a ir muito depressa. Espera um momento e tenta outra vez." };

  const hobbies = await getUserHobbies(user.id);
  if (!hobbies.some((h) => h.slug === slug.data)) {
    return { error: "Adiciona primeiro este passatempo ao teu percurso." };
  }
  const res = await placeInGroup(user.id, slug.data);
  if (!res.ok) return { error: res.error };

  revalidatePath("/grupo");
  revalidatePath("/comunidade");
  revalidatePath("/inicio");
  redirect(`/grupo/${res.groupId}`);
}

/** Sai de um grupo e volta à lista de grupos. */
export async function leaveGroupAction(groupId: string): Promise<void> {
  const user = await requireOnboardedUser();
  const id = idSchema.safeParse(groupId);
  if (!id.success) return;
  await leaveGroup(user.id, id.data);
  revalidatePath("/grupo");
  revalidatePath("/comunidade");
  revalidatePath("/inicio");
  redirect("/grupo");
}
