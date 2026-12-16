/**
 * Conteúdo inicial da Seed (passatempos, lições, exercícios e exemplos).
 *
 * `npm run db:seed` carrega todos os ficheiros de prisma/content/*.ts (exceto os que começam por "_").
 * - NÃO cria pessoas, progresso, publicações nem números: a atividade da app é só real.
 * - É idempotente e, por omissão, só CRIA o que falta (chaves estáveis `slug`/`key`): nunca
 *   sobrescreve o que foi editado no backoffice.
 * - `SEED_SYNC=1 npm run db:seed` volta a aplicar o conteúdo dos ficheiros aos registos existentes
 *   (útil em desenvolvimento; apaga edições feitas no backoffice a esse conteúdo).
 */
import { readdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { hobbySeedSchema, type HobbySeed } from "@/lib/exercises/schema";

const SYNC = process.env.SEED_SYNC === "1";
const CONTENT_DIR = path.join(process.cwd(), "prisma", "content");

function publishedAt(status: string) {
  return status === "published" ? new Date() : null;
}

async function loadContent() {
  const files = readdirSync(CONTENT_DIR)
    .filter((f) => f.endsWith(".ts") && !f.startsWith("_"))
    .sort();
  const hobbies = [];
  for (const file of files) {
    const mod = (await import(pathToFileURL(path.join(CONTENT_DIR, file)).href)) as { default?: HobbySeed };
    const parsed = hobbySeedSchema.safeParse(mod.default);
    if (!parsed.success) {
      const issues = parsed.error.issues.slice(0, 8).map((i) => `  - ${i.path.join(".")}: ${i.message}`);
      throw new Error(`Conteúdo inválido em prisma/content/${file}:\n${issues.join("\n")}`);
    }
    hobbies.push(parsed.data);
  }
  const keys = new Set<string>();
  for (const h of hobbies) {
    for (const k of [h.slug, ...h.lessons.flatMap((l) => [l.key, ...l.exercises.map((e) => e.key)]), ...h.examples.map((e) => e.key)]) {
      if (keys.has(k)) throw new Error(`Chave repetida no conteúdo: ${k}`);
      keys.add(k);
    }
  }
  return hobbies;
}

async function main() {
  const hobbies = await loadContent();
  const counts = { hobbies: 0, lessons: 0, exercises: 0, examples: 0 };

  for (const h of hobbies) {
    const hobbyData = {
      name: h.name,
      emoji: h.emoji,
      tint: h.tint,
      tagline: h.tagline,
      description: h.description,
      position: h.position,
      status: h.status,
      publishedAt: publishedAt(h.status),
    };
    const hobby = await db.hobby.upsert({
      where: { slug: h.slug },
      create: { slug: h.slug, ...hobbyData },
      update: SYNC ? hobbyData : {},
    });
    counts.hobbies++;

    const exerciseIds = new Map<string, string>();
    for (const [li, l] of h.lessons.entries()) {
      const lessonData = {
        hobbyId: hobby.id,
        title: l.title,
        summary: l.summary,
        intro: l.intro,
        estimatedMinutes: l.estimatedMinutes,
        position: li,
        status: l.status,
        publishedAt: publishedAt(l.status),
      };
      const lesson = await db.lesson.upsert({
        where: { key: l.key },
        create: { key: l.key, ...lessonData },
        update: SYNC ? lessonData : {},
      });
      counts.lessons++;

      for (const [ei, e] of l.exercises.entries()) {
        const exerciseData = {
          lessonId: lesson.id,
          type: e.type,
          title: e.title,
          prompt: e.prompt,
          code: e.code ?? null,
          language: e.language ?? null,
          presentation: e.presentation,
          data: e.data as Prisma.InputJsonValue,
          explanation: e.explanation,
          hints: e.hints,
          position: ei,
          status: e.status,
          publishedAt: publishedAt(e.status),
        };
        const exercise = await db.exercise.upsert({
          where: { key: e.key },
          create: { key: e.key, ...exerciseData },
          update: SYNC ? exerciseData : {},
        });
        exerciseIds.set(e.key, exercise.id);
        counts.exercises++;
      }
    }

    for (const [xi, x] of h.examples.entries()) {
      const exerciseId = x.exerciseKey ? exerciseIds.get(x.exerciseKey) : undefined;
      if (x.exerciseKey && !exerciseId) throw new Error(`Exemplo ${x.key}: exercício ${x.exerciseKey} não existe em ${h.slug}.`);
      const exampleData = {
        hobbyId: hobby.id,
        exerciseId: exerciseId ?? null,
        title: x.title,
        body: x.body,
        code: x.code ?? null,
        language: x.language ?? null,
        position: xi,
        status: x.status,
        publishedAt: publishedAt(x.status),
      };
      await db.example.upsert({
        where: { key: x.key },
        create: { key: x.key, ...exampleData },
        update: SYNC ? exampleData : {},
      });
      counts.examples++;
    }
  }

  console.log(
    `Conteúdo ${SYNC ? "sincronizado" : "verificado"}: ${counts.hobbies} passatempos, ${counts.lessons} lições, ` +
      `${counts.exercises} exercícios, ${counts.examples} exemplos.`,
  );
}

main()
  .then(() => db.$disconnect())
  .catch(async (error) => {
    console.error(error instanceof Error ? error.message : error);
    await db.$disconnect();
    process.exit(1);
  });
