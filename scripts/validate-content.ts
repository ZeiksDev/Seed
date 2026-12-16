/**
 * Valida ficheiros de conteúdo (prisma/content/*.ts) sem tocar na base de dados.
 *   npx tsx scripts/validate-content.ts                 → todos os ficheiros
 *   npx tsx scripts/validate-content.ts roblox-developing.ts
 * Verifica o esquema, chaves únicas e que cada exercício é resolúvel com a sua resposta certa
 * (e que uma resposta errada é recusada), usando o mesmo corretor da app.
 */
import { readdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { hobbySeedSchema, parseExerciseData, type ExerciseType } from "@/lib/exercises/schema";
import { gradeExercise } from "@/lib/exercises/grade";
import { toPlayerExercise } from "@/lib/exercises/public";

const DIR = path.join(process.cwd(), "prisma", "content");

function correctAnswer(type: ExerciseType, data: unknown): unknown {
  switch (type) {
    case "multiple_choice":
      return { selected: parseExerciseData(type, data).correct };
    case "order_steps":
      return { order: parseExerciseData(type, data).steps.map((s) => s.id) };
    case "predict_output":
    case "fix_snippet": {
      const d = parseExerciseData(type, data);
      return d.mode === "choice" ? { selected: d.correct } : { text: d.accepted![0] };
    }
    case "fill_blank":
      return { values: parseExerciseData(type, data).blanks.map((b) => b.accepted[0]) };
  }
}

function wrongAnswer(type: ExerciseType, data: unknown): unknown | null {
  switch (type) {
    case "multiple_choice": {
      const d = parseExerciseData(type, data);
      const wrong = d.options.find((o) => !d.correct.includes(o.id));
      return wrong ? { selected: [wrong.id] } : null;
    }
    case "order_steps": {
      const ids = parseExerciseData(type, data).steps.map((s) => s.id);
      return { order: [...ids].reverse() };
    }
    case "predict_output":
    case "fix_snippet": {
      const d = parseExerciseData(type, data);
      if (d.mode === "choice") return { selected: d.options!.find((o) => o.id !== d.correct)!.id };
      return { text: "resposta-claramente-errada-xyz" };
    }
    case "fill_blank":
      return { values: parseExerciseData(type, data).blanks.map(() => "resposta-claramente-errada-xyz") };
  }
}

async function main() {
  const only = process.argv.slice(2);
  const files = readdirSync(DIR).filter((f) => f.endsWith(".ts") && !f.startsWith("_") && (only.length === 0 || only.includes(f)));
  if (files.length === 0) throw new Error("Nenhum ficheiro de conteúdo encontrado.");
  const keys = new Map<string, string>();
  let problems = 0;
  for (const file of files) {
    const mod = (await import(pathToFileURL(path.join(DIR, file)).href)) as { default?: unknown };
    const parsed = hobbySeedSchema.safeParse(mod.default);
    if (!parsed.success) {
      problems++;
      console.error(`✗ ${file}`);
      for (const i of parsed.error.issues) console.error(`   ${i.path.join(".")}: ${i.message}`);
      continue;
    }
    const h = parsed.data;
    let exercises = 0;
    const types = new Map<string, number>();
    const all = [h.slug, ...h.lessons.flatMap((l) => [l.key, ...l.exercises.map((e) => e.key)]), ...h.examples.map((e) => e.key)];
    for (const k of all) {
      if (keys.has(k)) {
        problems++;
        console.error(`✗ chave repetida "${k}" (${file} e ${keys.get(k)})`);
      }
      keys.set(k, file);
    }
    for (const l of h.lessons) {
      for (const e of l.exercises) {
        exercises++;
        types.set(e.type, (types.get(e.type) ?? 0) + 1);
        try {
          const stored = { ...e, id: e.key, code: e.code ?? null, language: e.language ?? null };
          toPlayerExercise(stored, "validator");
          const ok = gradeExercise(stored, correctAnswer(e.type, e.data));
          if (!ok.correct) throw new Error("a resposta certa não é aceite");
          const wrong = wrongAnswer(e.type, e.data);
          if (wrong && gradeExercise(stored, wrong).correct) throw new Error("uma resposta errada é aceite");
        } catch (error) {
          problems++;
          console.error(`✗ ${file} › ${l.key} › ${e.key}: ${error instanceof Error ? error.message : error}`);
        }
      }
    }
    const exampleExercises = new Set(h.lessons.flatMap((l) => l.exercises.map((e) => e.key)));
    for (const x of h.examples) {
      if (x.exerciseKey && !exampleExercises.has(x.exerciseKey)) {
        problems++;
        console.error(`✗ ${file} › exemplo ${x.key}: exercício ${x.exerciseKey} não existe neste ficheiro`);
      }
    }
    console.log(
      `✓ ${file}: ${h.lessons.length} lições, ${exercises} exercícios (${[...types].map(([t, n]) => `${t}×${n}`).join(", ")}), ${h.examples.length} exemplos`,
    );
  }
  if (problems > 0) {
    console.error(`\n${problems} problema(s).`);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
