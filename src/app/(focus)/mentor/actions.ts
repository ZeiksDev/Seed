"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireOnboardedUser } from "@/lib/auth";
import { createFreeConversation } from "@/lib/ai/conversations";

/** "Nova conversa": abre (ou reaproveita) uma conversa livre vazia e vai para ela. */
export async function startFreeConversation(): Promise<void> {
  const user = await requireOnboardedUser();
  const id = await createFreeConversation(user.id);
  revalidatePath("/mentor");
  redirect(`/mentor/${id}`);
}
