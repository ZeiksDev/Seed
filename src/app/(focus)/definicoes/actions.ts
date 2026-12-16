"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { deleteUploadFiles } from "@/lib/uploads";
import { createSession, destroySession, hashPassword, requireOnboardedUser, verifyPassword } from "@/lib/auth";
import { getPublishedHobby } from "@/lib/learning/catalog";
import { awardMilestone } from "@/lib/services/milestones";
import { rateLimit, rateLimitMessage, resetRateLimit } from "@/lib/rate-limit";
import { AVATAR_COLORS, EXPERIENCES, GOALS, WEEKLY_TIMES } from "@/lib/types";

export type SettingsState = { ok?: boolean; message?: string; error?: string; fieldErrors?: Record<string, string> };

const MAX_INTERESTS = 20;

function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message ?? "Verifica os dados e tenta outra vez.";
}

function fieldErrorsOf(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

// ---------- Perfil ----------
const profileSchema = z.object({
  name: z.string().trim().min(1, "O nome não pode ficar vazio.").max(60, "O nome pode ter no máximo 60 caracteres."),
  bio: z.string().trim().max(280, "A biografia pode ter no máximo 280 caracteres."),
  avatarColor: z.enum(AVATAR_COLORS, "Escolhe uma cor da lista."),
});

export async function updateProfile(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  const user = await requireOnboardedUser();
  const parsed = profileSchema.safeParse({
    name: formData.get("name") ?? "",
    bio: formData.get("bio") ?? "",
    avatarColor: formData.get("avatarColor") ?? "",
  });
  if (!parsed.success) return { error: firstIssue(parsed.error), fieldErrors: fieldErrorsOf(parsed.error) };

  await db.user.update({ where: { id: user.id }, data: parsed.data });
  revalidatePath("/", "layout");
  return { ok: true, message: "Perfil guardado." };
}

// ---------- Ritmo e objetivos ----------
const rhythmSchema = z.object({
  weeklyTime: z.enum(WEEKLY_TIMES, "Escolhe o tempo disponível por semana."),
  goals: z.array(z.enum(GOALS)).max(GOALS.length),
});

export async function updateRhythm(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  const user = await requireOnboardedUser();
  const parsed = rhythmSchema.safeParse({ weeklyTime: formData.get("weeklyTime") ?? "", goals: formData.getAll("goals") });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  await db.user.update({
    where: { id: user.id },
    data: { weeklyTime: parsed.data.weeklyTime, goals: JSON.stringify([...new Set(parsed.data.goals)]) },
  });
  revalidatePath("/", "layout");
  return { ok: true, message: "Ritmo atualizado. Sem pressa — ajusta sempre que precisares." };
}

// ---------- Passatempos ----------
const hobbySlugSchema = z
  .string()
  .trim()
  .regex(/^[a-z0-9][a-z0-9-]{0,78}[a-z0-9]$/, "Escolhe um passatempo da lista.");

const addHobbySchema = z.object({
  slug: hobbySlugSchema,
  experience: z.enum(EXPERIENCES, "Indica a tua experiência."),
});

function revalidateLearning(slug?: string) {
  revalidatePath("/definicoes");
  revalidatePath("/inicio");
  revalidatePath("/crescer");
  revalidatePath("/explorar");
  revalidatePath("/comecar");
  if (slug) revalidatePath(`/aprender/${slug}`);
}

/** Junta um passatempo publicado aos da pessoa. */
export async function addInterest(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  const user = await requireOnboardedUser();
  const parsed = addHobbySchema.safeParse({ slug: formData.get("slug") ?? "", experience: formData.get("experience") ?? "" });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  // O conteúdo tem de existir e estar publicado no backoffice.
  const hobby = await getPublishedHobby(parsed.data.slug);
  if (!hobby) return { error: "Este passatempo não está disponível." };

  const [existing, count] = await Promise.all([
    db.userInterest.findUnique({ where: { userId_interestSlug: { userId: user.id, interestSlug: hobby.slug } } }),
    db.userInterest.count({ where: { userId: user.id } }),
  ]);
  if (existing) return { error: "Já tens este passatempo." };
  if (count >= MAX_INTERESTS) return { error: `Podes ter até ${MAX_INTERESTS} passatempos. Que tal focares-te nos que já tens?` };

  try {
    await db.userInterest.create({ data: { userId: user.id, interestSlug: hobby.slug, experience: parsed.data.experience } });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { error: "Já tens este passatempo." };
    throw e;
  }
  if (count > 0) await awardMilestone(user.id, "new-interest", hobby.slug);

  revalidateLearning(hobby.slug);
  return { ok: true, message: `${hobby.emoji} ${hobby.name} adicionado. A primeira lição já está à tua espera no início.` };
}

/**
 * Tira um passatempo da lista da pessoa. O progresso (tentativas, exercícios e lições) fica
 * guardado: se voltar a adicioná-lo, continua onde estava.
 */
export async function removeInterest(slug: string): Promise<SettingsState> {
  const user = await requireOnboardedUser();
  const parsed = hobbySlugSchema.safeParse(slug);
  if (!parsed.success) return { error: "Passatempo inválido." };
  await db.userInterest.deleteMany({ where: { userId: user.id, interestSlug: parsed.data } });
  revalidateLearning(parsed.data);
  return { ok: true, message: "Passatempo removido. O teu progresso fica guardado se quiseres voltar." };
}

// ---------- Palavra-passe ----------
const passwordSchema = z
  .object({
    current: z.string().min(1, "Escreve a tua palavra-passe atual.").max(200),
    next: z
      .string()
      .min(8, "A nova palavra-passe precisa de pelo menos 8 caracteres.")
      .max(200, "A palavra-passe pode ter no máximo 200 caracteres."),
    confirm: z.string(),
  })
  .refine((d) => d.next === d.confirm, { path: ["confirm"], message: "As palavras-passe não coincidem." });

export async function changePassword(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  const user = await requireOnboardedUser();
  const parsed = passwordSchema.safeParse({
    current: formData.get("current") ?? "",
    next: formData.get("next") ?? "",
    confirm: formData.get("confirm") ?? "",
  });
  if (!parsed.success) return { error: firstIssue(parsed.error), fieldErrors: fieldErrorsOf(parsed.error) };

  const key = `password:${user.id}`;
  const limit = rateLimit(key, 5, 15 * 60 * 1000);
  if (!limit.ok) return { error: rateLimitMessage(limit.retryAfterSec) };

  const valid = await verifyPassword(parsed.data.current, user.passwordHash);
  if (!valid) return { error: "A palavra-passe atual não está correta.", fieldErrors: { current: "A palavra-passe atual não está correta." } };

  resetRateLimit(key);
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(parsed.data.next) } });
  // Termina as sessões noutros dispositivos e mantém esta ativa.
  await db.session.deleteMany({ where: { userId: user.id } });
  await createSession(user.id);
  return { ok: true, message: "Palavra-passe alterada. Terminámos a sessão nos outros dispositivos." };
}

// ---------- Sessão e conta ----------
export async function logout() {
  await requireOnboardedUser();
  await destroySession();
  redirect("/");
}

export async function deleteAccount(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  const user = await requireOnboardedUser();
  if (String(formData.get("confirm") ?? "").trim() !== "APAGAR") {
    return { error: "Para confirmar, escreve APAGAR em maiúsculas." };
  }

  const uploads = await db.upload.findMany({ where: { userId: user.id }, select: { storageKey: true } });
  await db.user.delete({ where: { id: user.id } });
  await destroySession();

  // Remove os ficheiros enviados (os registos já foram apagados em cascata).
  await deleteUploadFiles(uploads.map((u) => u.storageKey));

  redirect("/");
}
