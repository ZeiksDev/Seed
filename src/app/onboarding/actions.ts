"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { destroySession, requireUser } from "@/lib/auth";
import { INTERESTS, getInterest, slugifyCustomInterest } from "@/lib/content";
import { createRoadmap, planRoadmap } from "@/lib/services/roadmap";
import { awardMilestone } from "@/lib/services/milestones";
import { EXPERIENCES, GOALS, SEED_CHARACTERS, SEED_COLORS, SEED_PERSONALITIES, WEEKLY_TIMES } from "@/lib/types";
import type { Experience } from "@/lib/types";
import { CUSTOM_INTEREST_MAX, CUSTOM_INTEREST_MIN, MAX_CUSTOM_INTERESTS, SEED_NAME_MAX } from "./options";

const catalogSlugs = new Set(INTERESTS.map((i) => i.slug));

const interestSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("catalog"),
    slug: z.string().refine((s) => catalogSlugs.has(s), "Interesse desconhecido."),
    experience: z.enum(EXPERIENCES, "Indica a tua experiência em cada interesse."),
  }),
  z.object({
    kind: z.literal("custom"),
    name: z
      .string()
      .trim()
      .min(CUSTOM_INTEREST_MIN, "O nome do interesse é demasiado curto.")
      .max(CUSTOM_INTEREST_MAX, `O nome do interesse pode ter até ${CUSTOM_INTEREST_MAX} caracteres.`),
    experience: z.enum(EXPERIENCES, "Indica a tua experiência em cada interesse."),
  }),
]);

const onboardingSchema = z.object({
  interests: z
    .array(interestSchema)
    .min(1, "Escolhe pelo menos um interesse.")
    .max(INTERESTS.length + MAX_CUSTOM_INTERESTS, "Escolheste interesses a mais."),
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

export type ReadyRoadmap = {
  emoji: string;
  name: string;
  estimatedMonths: number;
  stages: { id: string; order: number; title: string; status: string }[];
};

export type OnboardingResult =
  | { ok: true; seedName: string; first: ReadyRoadmap | null; others: { slug: string; emoji: string; name: string }[] }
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

    // Normaliza os interesses (personalizados → slug) e remove repetidos.
    const interests: { slug: string; customName: string | null; experience: Experience }[] = [];
    for (const item of data.interests) {
      const slug = item.kind === "catalog" ? item.slug : slugifyCustomInterest(item.name);
      if (interests.some((i) => i.slug === slug)) continue;
      interests.push({ slug, customName: item.kind === "custom" ? item.name : null, experience: item.experience });
    }
    const customCount = interests.filter((i) => i.customName !== null).length;
    if (customCount > MAX_CUSTOM_INTERESTS) {
      return { ok: false, error: `Podes acrescentar até ${MAX_CUSTOM_INTERESTS} interesses teus.` };
    }

    try {
      await cleanUpPartialAttempt(user.id, interests);

      for (const [i, item] of interests.entries()) {
        await db.userInterest.upsert({
          where: { userId_interestSlug: { userId: user.id, interestSlug: item.slug } },
          create: {
            userId: user.id,
            interestSlug: item.slug,
            customName: item.customName,
            experience: item.experience,
            // Mantém a ordem de escolha (o primeiro é o interesse principal).
            createdAt: new Date(Date.now() + i),
          },
          update: { customName: item.customName, experience: item.experience, createdAt: new Date(Date.now() + i) },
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

      // As etapas (que, para interesses personalizados, podem vir da IA) são preparadas em paralelo,
      // para que vários interesses personalizados não somem esperas; depois cria-se por ordem de escolha.
      const existing = new Set(
        (await db.roadmap.findMany({ where: { userId: user.id }, select: { interestSlug: true } })).map((r) => r.interestSlug),
      );
      const plans = await Promise.all(
        interests.map((item) =>
          existing.has(item.slug) ? undefined : planRoadmap(user.id, item.slug, item.experience, item.customName),
        ),
      );
      for (const [i, item] of interests.entries()) {
        try {
          await createRoadmap(user.id, item.slug, item.experience, item.customName, plans[i]);
        } catch (e) {
          // Corrida com outro pedido: o percurso já existe.
          if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")) throw e;
        }
      }

      await awardMilestone(user.id, "planted");
      await db.user.updateMany({ where: { id: user.id, onboardedAt: null }, data: { onboardedAt: new Date() } });
    } catch (e) {
      console.error("[onboarding] falhou", e);
      return { ok: false, error: "Não conseguimos preparar o teu percurso agora. Tenta outra vez daqui a pouco." };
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

/**
 * Se uma tentativa anterior ficou a meio (ex.: falha de rede) e a pessoa mudou de ideias,
 * remove percursos de interesses que já não escolheu ou cuja experiência mudou.
 * Só corre antes de o onboarding estar concluído, quando ainda não há trabalho da pessoa.
 */
async function cleanUpPartialAttempt(userId: string, interests: { slug: string; experience: Experience }[]) {
  const existing = await db.userInterest.findMany({ where: { userId } });
  if (existing.length === 0) return;
  const wanted = new Map(interests.map((i) => [i.slug, i.experience]));
  const removed = existing.filter((e) => !wanted.has(e.interestSlug)).map((e) => e.interestSlug);
  const changed = existing.filter((e) => wanted.has(e.interestSlug) && wanted.get(e.interestSlug) !== e.experience).map((e) => e.interestSlug);
  const stale = [...removed, ...changed];
  if (stale.length === 0) return;

  await db.$transaction([
    db.exercise.deleteMany({ where: { userId, interestSlug: { in: stale } } }),
    db.roadmap.deleteMany({ where: { userId, interestSlug: { in: stale } } }),
    db.groupMember.deleteMany({ where: { userId, group: { interestSlug: { in: stale } } } }),
    db.userInterest.deleteMany({ where: { userId, interestSlug: { in: removed } } }),
  ]);
}

async function readBack(userId: string, slugs: string[]): Promise<OnboardingResult> {
  const [seed, userInterests, roadmaps] = await Promise.all([
    db.seed.findUnique({ where: { userId } }),
    db.userInterest.findMany({ where: { userId } }),
    db.roadmap.findMany({
      where: { userId, interestSlug: { in: slugs } },
      include: { stages: { orderBy: { order: "asc" }, select: { id: true, order: true, title: true, status: true } } },
    }),
  ]);
  const customNames = new Map(userInterests.map((u) => [u.interestSlug, u.customName]));
  const ordered = slugs.filter((s) => roadmaps.some((r) => r.interestSlug === s));
  const [firstSlug, ...rest] = ordered;
  const firstRoadmap = roadmaps.find((r) => r.interestSlug === firstSlug);

  let first: ReadyRoadmap | null = null;
  if (firstSlug && firstRoadmap) {
    const interest = getInterest(firstSlug, customNames.get(firstSlug));
    first = { emoji: interest.emoji, name: interest.name, estimatedMonths: firstRoadmap.estimatedMonths, stages: firstRoadmap.stages };
  }
  const others = rest.map((slug) => {
    const interest = getInterest(slug, customNames.get(slug));
    return { slug, emoji: interest.emoji, name: interest.name };
  });
  return { ok: true, seedName: seed?.name ?? "Broto", first, others };
}

/** Sair a meio do onboarding (o rascunho fica guardado neste dispositivo). */
export async function signOutFromOnboarding() {
  await destroySession();
  redirect("/");
}
