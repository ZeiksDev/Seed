"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireOnboardedUser } from "@/lib/auth";
import { SEED_NAME_LIMIT } from "@/lib/mascot";
import { SEED_CHARACTERS, SEED_COLORS, SEED_PERSONALITIES } from "@/lib/types";

export type SeedFormState = { error?: string; fieldErrors?: Record<string, string> };

const NAME_MAX = SEED_NAME_LIMIT;
const HEX = /^#[0-9a-fA-F]{6}$/;

const seedSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Dá um nome à tua Seed.")
      .max(NAME_MAX, `O nome pode ter no máximo ${NAME_MAX} caracteres.`),
    character: z.enum(SEED_CHARACTERS, "Escolhe uma personagem da lista."),
    color: z.enum(SEED_COLORS, "Escolhe uma cor da lista."),
    customColor: z.string().trim(),
    personality: z.enum(SEED_PERSONALITIES, "Escolhe uma personalidade da lista."),
  })
  .superRefine((data, ctx) => {
    if (data.color === "custom" && !HEX.test(data.customColor)) {
      ctx.addIssue({ code: "custom", path: ["customColor"], message: "Escolhe uma cor personalizada válida (por exemplo #F2A0B5)." });
    }
  });

/** Guarda nome, personagem, cor e personalidade da Seed da pessoa autenticada. */
export async function saveSeed(_prev: SeedFormState, formData: FormData): Promise<SeedFormState> {
  const user = await requireOnboardedUser();
  const parsed = seedSchema.safeParse({
    name: formData.get("name") ?? "",
    character: formData.get("character") ?? "",
    color: formData.get("color") ?? "",
    customColor: formData.get("customColor") ?? "",
    personality: formData.get("personality") ?? "",
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return { error: parsed.error.issues[0]?.message ?? "Verifica os dados e tenta outra vez.", fieldErrors };
  }

  const { name, character, color, customColor, personality } = parsed.data;
  const data = {
    name,
    character,
    color,
    customColor: color === "custom" ? customColor.toLowerCase() : null,
    personality,
  };

  try {
    // A Seed é sempre a da própria pessoa: a chave é o userId da sessão.
    await db.seed.upsert({ where: { userId: user.id }, create: { userId: user.id, ...data }, update: data });
  } catch {
    return { error: "Não foi possível guardar agora. Tenta outra vez daqui a pouco." };
  }

  revalidatePath("/", "layout");
  redirect("/minha-seed");
}
