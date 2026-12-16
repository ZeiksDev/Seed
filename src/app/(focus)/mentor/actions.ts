"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireOnboardedUser } from "@/lib/auth";
import { isAIEnabled } from "@/lib/ai/client";
import { createFreeConversation } from "@/lib/ai/conversations";

/** "Nova pergunta": abre (ou reaproveita) uma conversa livre vazia e vai para ela. Só com a IA ativa. */
export async function startFreeConversation(): Promise<void> {
  const user = await requireOnboardedUser();
  if (!isAIEnabled()) redirect("/mentor");
  const id = await createFreeConversation(user.id);
  revalidatePath("/mentor");
  redirect(`/mentor/${id}`);
}
