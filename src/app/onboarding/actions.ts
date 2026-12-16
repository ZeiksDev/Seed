"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { destroySession, requireUser } from "@/lib/auth";
import { getHobbyPath, listPublishedHobbies } from "@/lib/learning/catalog";
import { awardMilestone } from "@/lib/services/milestones";
import { EXPERIENCES, GOALS, SEED_CHARACTERS, SEED_COLORS, SEED_PERSONALITIES, WEEKLY_TIMES } from "@/lib/types";
import { SEED_NAME_MAX } from "./options";

const SLUG = /^[a-z0-9][a-z0-9-]{0,78}[a-z0-9]$/;

const onboardingSchema = z.object({
  interests: z
    .array(
      z.object({
        slug: z.string().trim().regex(SLUG, "Passatempo desconhecido."),
        experience: z.enum(EXPERIENCES, "Indica a tua experiência em cada passatempo."),
      }),
    )
    .min(1, "Escolhe pelo menos um passatempo.")
    .max(50, "Escolheste passatempos a mais."),
  weeklyTime: z.enum(WEEKLY_TIMES, "Indica o tempo disponível por semana."),
  goals: z.array(z.enum(GOALS)).max(GOALS.length),
  seed: z
    .object({
      name: z.string().trim().min(1, "Dá um nome à tua Seed.").max(SEED_NAME_MAX, `O nome pode ter até ${SEED_NAME_MAX} caracteres.`),
      character: z.enum(SEED_CHARACTERS),
      color: z.enum(SEED_COLORS),
      customColor: z
        .string()
        .regex(/^#[0-9a-fA-F]{6}$/, "Cor inválida.")
        .nullable(),
      personality: z.enum(SEED_PERSONALITIES),
    })
    .refine((s) => s.color !== "custom" || s.customColor !== null, { message: "Escolhe a cor personalizada.", path: ["customColor"] }),
});

export type OnboardingInput = z.input<typeof onboardingSchema>;

/** Primeiro passatempo escolhido, com as lições publicadas (para o ecrã "Está tudo pronto"). */
export type ReadyHobby = {
  slug: string;
  name: string;
  emoji: string;
  tint: string;
  lessons: { id: string; title: string; estimatedMinutes: number; exercises: number }[];
};

export type OnboardingResult =
  | { ok: true; seedName: string; first: ReadyHobby | null; others: { slug: string; emoji: string; name: string }[] }
  | { ok: false; error: string };

// Evita processamento duplicado quando o mesmo pedido chega duas vezes em paralelo.
const globalForOnboarding = globalThis as unknown as { seedOnboardingInFlight?: Map<string, Promise<OnboardingResult>> };
const inFlight = globalForOnboarding.seedOnboardingInFlight ?? new Map<string, Promise<OnboardingResult>>();
globalForOnboarding.seedOnboardingInFlight = inFlight;

export async function completeOnboarding(input: OnboardingInput): Promise<OnboardingResult> {
  const user = await requireUser();

  const pending = inFlight.get(user.id);
  if (pending) return pending;

  const run = (async (): Promise<OnboardingResult> => {
    if (user.onboardedAt) {
      const order = await db.userInterest.findMany({ where: { userId: user.id }, orderBy: { createdAt: "asc" } });
      return readBack(user.id, order.map((i) => i.interestSlug));
    }

    const parsed = onboardingSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Há escolhas por completar." };
    }
    const data = parsed.data;

    // Só passatempos publicados no backoffice: o conteúdo tem de existir na base de dados.
    const published = new Set((await listPublishedHobbies()).map((h) => h.slug));
    const interests: { slug: string; experience: (typeof EXPERIENCES)[number] }[] = [];
    for (const item of data.interests) {
      if (!published.has(item.slug)) {
        return { ok: false, error: "Um dos passatempos escolhidos já não está disponível. Volta atrás e escolhe outro." };
      }
      if (!interests.some((i) => i.slug === item.slug)) interests.push(item);
    }

    try {
      // Uma tentativa anterior pode ter ficado a meio com outras escolhas: alinha com as atuais.
      // (Antes de concluir o onboarding ainda não há progresso nem trabalho da pessoa.)
      await db.userInterest.deleteMany({ where: { userId: user.id, interestSlug: { notIn: interests.map((i) => i.slug) } } });

      const base = Date.now();
      for (const [i, item] of interests.entries()) {
        // Mantém a ordem de escolha (o primeiro é o passatempo principal).
        const createdAt = new Date(base + i);
        await db.userInterest.upsert({
          where: { userId_interestSlug: { userId: user.id, interestSlug: item.slug } },
          create: { userId: user.id, interestSlug: item.slug, experience: item.experience, createdAt },
          update: { customName: null, experience: item.experience, createdAt },
        });
      }

      await db.user.update({
        where: { id: user.id },
        data: { weeklyTime: data.weeklyTime, goals: JSON.stringify([...new Set(data.goals)]) },
      });

      const seedData = {
        name: data.seed.name,
        character: data.seed.character,
        color: data.seed.color,
        customColor: data.seed.color === "custom" ? data.seed.customColor : null,
        personality: data.seed.personality,
      };
      await db.seed.upsert({ where: { userId: user.id }, create: { userId: user.id, ...seedData }, update: seedData });

      await awardMilestone(user.id, "planted");
      await db.user.updateMany({ where: { id: user.id, onboardedAt: null }, data: { onboardedAt: new Date() } });
    } catch (e) {
      console.error("[onboarding] falhou", e);
      return { ok: false, error: "Não conseguimos guardar as tuas escolhas agora. Tenta outra vez daqui a pouco." };
    }

    return readBack(
      user.id,
      interests.map((i) => i.slug),
    );
  })();

  inFlight.set(user.id, run);
  try {
    return await run;
  } finally {
    inFlight.delete(user.id);
  }
}

async function readBack(userId: string, slugs: string[]): Promise<OnboardingResult> {
  const [seed, published] = await Promise.all([db.seed.findUnique({ where: { userId } }), listPublishedHobbies()]);
  const ordered = slugs.map((s) => published.find((h) => h.slug === s)).filter((h): h is NonNullable<typeof h> => Boolean(h));
  const [firstHobby, ...rest] = ordered;

  let first: ReadyHobby | null = null;
  if (firstHobby) {
    const path = await getHobbyPath(userId, firstHobby.slug);
    first = {
      slug: firstHobby.slug,
      name: firstHobby.name,
      emoji: firstHobby.emoji,
      tint: firstHobby.tint,
      lessons: (path?.lessons ?? []).map((l) => ({ id: l.id, title: l.title, estimatedMinutes: l.estimatedMinutes, exercises: l.total })),
    };
  }
  return {
    ok: true,
    seedName: seed?.name ?? "Broto",
    first,
    others: rest.map((h) => ({ slug: h.slug, emoji: h.emoji, name: h.name })),
  };
}

/** Sair a meio do onboarding (o rascunho fica guardado neste dispositivo). */
export async function signOutFromOnboarding() {
  await destroySession();
  redirect("/");
}
