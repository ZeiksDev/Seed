"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireOnboardedUser } from "@/lib/auth";
import { findLastWork } from "./last-work";

const intentSchema = z.enum(["continuar", "novo", "explorar"]);

/** Regista que a pessoa já viu as boas-vindas de regresso e leva-a para onde escolheu. */
export async function leaveReturnScreen(formData: FormData) {
  const user = await requireOnboardedUser();
  const parsed = intentSchema.safeParse(formData.get("intent"));
  const intent = parsed.success ? parsed.data : "explorar";

  await db.user.update({ where: { id: user.id }, data: { welcomedBackAt: new Date() } });
  revalidatePath("/inicio");

  let target = "/inicio";
  if (intent === "novo") target = "/comecar";
  if (intent === "continuar") target = (await findLastWork(user.id))?.href ?? "/inicio";
  redirect(target);
}
