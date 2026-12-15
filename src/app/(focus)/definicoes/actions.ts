"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { deleteUploadFiles } from "@/lib/uploads";
import { createSession, destroySession, hashPassword, requireOnboardedUser, verifyPassword } from "@/lib/auth";
import { INTERESTS, slugifyCustomInterest } from "@/lib/content";
import { createRoadmap } from "@/lib/services/roadmap";
import { awardMilestone } from "@/lib/services/milestones";
import { rateLimit, rateLimitMessage, resetRateLimit } from "@/lib/rate-limit";
import { AVATAR_COLORS, EXPERIENCES, GOALS, WEEKLY_TIMES } from "@/lib/types";
import { CUSTOM_INTEREST_MAX, CUSTOM_INTEREST_MIN } from "@/app/onboarding/options";

export type SettingsState = { ok?: boolean; message?: string; error?: string; fieldErrors?: Record<string, string> };

const MAX_INTERESTS = 15;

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

// ---------- Interesses ----------
const catalogSlugs = new Set(INTERESTS.map((i) => i.slug));

const interestSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("catalog"),
    slug: z.string().refine((s) => catalogSlugs.has(s), "Escolhe um interesse da lista."),
    experience: z.enum(EXPERIENCES, "Indica a tua experiência."),
  }),
  z.object({
    mode: z.literal("custom"),
    name: z
      .string()
      .trim()
      .min(CUSTOM_INTEREST_MIN, "Escreve um nome um pouco maior.")
      .max(CUSTOM_INTEREST_MAX, `Usa no máximo ${CUSTOM_INTEREST_MAX} caracteres.`),
    experience: z.enum(EXPERIENCES, "Indica a tua experiência."),
  }),
]);

export async function addInterest(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  const user = await requireOnboardedUser();
  const parsed = interestSchema.safeParse({
    mode: formData.get("mode"),
    slug: formData.get("slug") ?? "",
    name: String(formData.get("name") ?? "").replace(/\s+/g, " "),
    experience: formData.get("experience") ?? "",
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const data = parsed.data;

  // Um nome personalizado igual a um interesse do catálogo usa o do catálogo.
  let slug: string;
  let customName: string | null = null;
  if (data.mode === "catalog") {
    slug = data.slug;
  } else {
    // Mesma regra do onboarding: sem acentos, maiúsculas nem pontuação ("Programacao" é "Programação").
    const customSlug = slugifyCustomInterest(data.name);
    const match = INTERESTS.find((i) => slugifyCustomInterest(i.name) === customSlug);
    slug = match ? match.slug : customSlug;
    customName = match ? null : data.name;
  }

  const [existing, count] = await Promise.all([
    db.userInterest.findUnique({ where: { userId_interestSlug: { userId: user.id, interestSlug: slug } } }),
    db.userInterest.count({ where: { userId: user.id } }),
  ]);
  if (existing) return { error: "Já tens este interesse no teu percurso." };
  if (count >= MAX_INTERESTS) return { error: `Podes ter até ${MAX_INTERESTS} interesses. Que tal focares-te nos que já tens?` };

  try {
    await db.userInterest.create({ data: { userId: user.id, interestSlug: slug, customName, experience: data.experience } });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { error: "Já tens este interesse no teu percurso." };
    }
    throw e;
  }
  await createRoadmap(user.id, slug, data.experience, customName);
  await awardMilestone(user.id, "new-interest", slug);

  revalidatePath("/", "layout");
  return { ok: true, message: "Novo interesse plantado 🌱 O teu percurso já está pronto em Crescer." };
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
