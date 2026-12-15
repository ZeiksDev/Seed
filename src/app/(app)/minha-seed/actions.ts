"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireOnboardedUser } from "@/lib/auth";
import { SEED_ACCESSORIES, SEED_ENVIRONMENTS } from "@/lib/types";

export type SeedQuickResult = { ok: true } | { ok: false; error: string };

const accessoriesSchema = z
  .array(z.enum(SEED_ACCESSORIES, "Esse acessório não existe."))
  .max(SEED_ACCESSORIES.length, "Demasiados acessórios.");

const environmentSchema = z.enum(SEED_ENVIRONMENTS, "Escolhe um ambiente da lista.");

const SAVE_ERROR = "Não foi possível guardar agora. Tenta outra vez daqui a pouco.";

/** Define a lista completa de acessórios da Seed da pessoa autenticada. */
export async function saveAccessories(input: unknown): Promise<SeedQuickResult> {
  const user = await requireOnboardedUser();
  const parsed = accessoriesSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? SAVE_ERROR };

  // Guarda pela ordem do catálogo e sem repetidos.
  const chosen = new Set(parsed.data);
  const accessories = JSON.stringify(SEED_ACCESSORIES.filter((a) => chosen.has(a)));
  try {
    await db.seed.upsert({ where: { userId: user.id }, create: { userId: user.id, accessories }, update: { accessories } });
  } catch {
    return { ok: false, error: SAVE_ERROR };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Muda o ambiente da Seed da pessoa autenticada. */
export async function saveEnvironment(input: unknown): Promise<SeedQuickResult> {
  const user = await requireOnboardedUser();
  const parsed = environmentSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? SAVE_ERROR };

  const environment = parsed.data;
  try {
    await db.seed.upsert({ where: { userId: user.id }, create: { userId: user.id, environment }, update: { environment } });
  } catch {
    return { ok: false, error: SAVE_ERROR };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}
