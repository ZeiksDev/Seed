import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import path from "node:path";
import type { HobbySeed } from "@/lib/exercises/schema";
import { convertData, countBlanks, defaultData, emptyDraft, fromStored, nextId, toPayload } from "@/lib/admin/exercise-draft";
import { exampleFormSchema, hobbyFormSchema, lessonFormSchema, validateExercise, validateForm } from "@/lib/admin/schemas";
import { allowedTransitions, transitionTarget } from "@/lib/admin/status";

// Backoffice: validação dos formulários (pt-PT), ida e volta do editor de exercícios e estados.

test("exercício vazio: erros em pt-PT por campo, sem mensagens em inglês", () => {
  const result = validateExercise(toPayload(emptyDraft("multiple_choice")));
  assert.equal(result.success, false);
  if (result.success) return;
  assert.ok(result.errors.title);
  assert.ok(result.errors.prompt);
  assert.ok(result.errors.explanation);
  assert.ok(result.errors["data.options.0.text"]);
  for (const message of Object.values(result.errors)) {
    assert.doesNotMatch(message, /\b(Too|expected|Invalid input|must)\b/i, `mensagem em inglês: ${message}`);
  }
});

test("exercício válido de cada tipo passa e é normalizado", () => {
  const base = { title: "Título", prompt: "Qual é o resultado?", explanation: "Porque sim, explicado.", hints: ["Uma pista", ""] };
  const mc = { ...emptyDraft("multiple_choice"), ...base };
  if (mc.data.type !== "multiple_choice") throw new Error("tipo");
  mc.data = { ...mc.data, options: mc.data.options.map((o, i) => ({ ...o, text: `Opção ${i}` })), correct: [mc.data.options[1]!.id] };
  const ok = validateExercise(toPayload(mc));
  assert.equal(ok.success, true);
  if (ok.success) assert.deepEqual(ok.data.hints, ["Uma pista"]);

  const fill = { ...emptyDraft("fill_blank"), ...base, code: "local x = ___\nprint(___)" };
  fill.data = { type: "fill_blank", caseSensitive: false, blanks: [{ accepted: "5" }] };
  const mismatch = validateExercise(toPayload(fill));
  assert.equal(mismatch.success, false);
  if (!mismatch.success) assert.match(mismatch.errors["data.blanks"] ?? "", /2 lacuna/);
  fill.data = { type: "fill_blank", caseSensitive: false, blanks: [{ accepted: "5\n 5 " }, { accepted: "x" }] };
  assert.equal(validateExercise(toPayload(fill)).success, true);
  assert.equal(countBlanks(fill).count, 2);

  const fix = { ...emptyDraft("fix_snippet"), ...base, code: "a\nb" };
  fix.data = { ...(defaultData("fix_snippet") as Extract<ReturnType<typeof defaultData>, { type: "fix_snippet" }>), mode: "text", accepted: "b()", line: "5", fixedCode: "a\nb()" };
  const badLine = validateExercise(toPayload(fix));
  assert.equal(badLine.success, false);
  if (!badLine.success) assert.ok(badLine.errors["data.line"]);
});

test("mudar de tipo aproveita opções e resposta certa", () => {
  const mc = defaultData("multiple_choice");
  if (mc.type !== "multiple_choice") throw new Error("tipo");
  const filled = { ...mc, options: mc.options.map((o) => ({ ...o, text: o.id.toUpperCase() })), correct: ["b"] };
  const predict = convertData(filled, "predict_output");
  assert.equal(predict.type, "predict_output");
  if (predict.type === "predict_output") {
    assert.equal(predict.mode, "choice");
    assert.equal(predict.correct, "b");
    assert.equal(predict.options.length, 3);
  }
  const order = convertData(filled, "order_steps");
  assert.equal(order.type, "order_steps");
  assert.equal(nextId(["a", "b"], "option"), "c");
  assert.match(nextId(["p1"], "step"), /^s[0-9a-z]{6}$/);
});

test("todo o conteúdo inicial faz ida e volta pelo editor sem perder validade", async () => {
  const dir = path.join(process.cwd(), "prisma", "content");
  let count = 0;
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".ts") && !f.startsWith("_"))) {
    const mod = (await import(path.join(dir, file))) as { default: HobbySeed };
    for (const lesson of mod.default.lessons) {
      for (const ex of lesson.exercises) {
        const draft = fromStored({
          type: ex.type,
          title: ex.title,
          prompt: ex.prompt,
          code: ex.code ?? null,
          language: ex.language ?? null,
          presentation: ex.presentation ?? "plain",
          data: ex.data,
          explanation: ex.explanation,
          hints: ex.hints ?? [],
        });
        const result = validateExercise(toPayload(draft));
        assert.equal(result.success, true, `${file} ${ex.key}: ${JSON.stringify(!result.success && result.errors)}`);
        count++;
      }
    }
  }
  assert.ok(count > 0);
});

test("formulários de passatempo, lição e exemplo", () => {
  const hobby = { slug: "roblox-developing", name: "Roblox", emoji: "🧱", tint: "blue", tagline: "", description: "" };
  assert.equal(validateForm(hobbyFormSchema, hobby).success, true);
  for (const slug of ["Roblox", "roblox--dev", "-roblox", "ção", "a"]) {
    const r = validateForm(hobbyFormSchema, { ...hobby, slug });
    assert.equal(r.success, false, slug);
  }
  const lesson = validateForm(lessonFormSchema, { title: "Lição", summary: "", intro: "", estimatedMinutes: 0 });
  assert.equal(lesson.success, false);
  if (!lesson.success) assert.ok(lesson.errors.estimatedMinutes);
  const example = validateForm(exampleFormSchema, {
    title: "Exemplo",
    body: "Texto do exemplo",
    code: "   ",
    language: null,
    authorLabel: "Equipa Seed",
    hobbyId: "",
    lessonId: "",
    exerciseId: "",
  });
  assert.equal(example.success, true);
  if (example.success) {
    assert.equal(example.data.code, null);
    assert.equal(example.data.hobbyId, null);
  }
});

test("transições de estado", () => {
  assert.deepEqual(allowedTransitions("draft"), ["publish", "archive"]);
  assert.deepEqual(allowedTransitions("published"), ["unpublish", "archive"]);
  assert.deepEqual(allowedTransitions("archived"), ["restore"]);
  assert.equal(transitionTarget("archived", "publish"), null);
  assert.equal(transitionTarget("draft", "publish"), "published");
  assert.equal(transitionTarget("archived", "restore"), "draft");
});
