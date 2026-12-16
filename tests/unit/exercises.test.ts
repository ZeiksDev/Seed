import { test } from "node:test";
import assert from "node:assert/strict";
import { exerciseInputSchema } from "@/lib/exercises/schema";
import { gradeExercise, InvalidAnswerError, solutionFor } from "@/lib/exercises/grade";
import { toPlayerExercise } from "@/lib/exercises/public";
import { decodeAnswer, encodeSolution, stepToken } from "@/lib/exercises/tokens";
import { normalizeAnswer } from "@/lib/exercises/normalize";

const base = { id: "ex1", title: "T", prompt: "Pergunta?", code: null, language: null, presentation: "plain", hints: [] };

test("normalizeAnswer tolera espaços e aspas mas não o conteúdo", () => {
  assert.equal(normalizeAnswer('print( "Olá" )', true), normalizeAnswer("print('Olá')", true));
  assert.equal(normalizeAnswer("local x = 5;", true), "local x=5");
  assert.notEqual(normalizeAnswer("Print", true), normalizeAnswer("print", true));
  assert.equal(normalizeAnswer("Olá Mundo", false), "olá mundo");
});

test("multiple_choice: certo, errado com feedback, opção desconhecida", () => {
  const ex = {
    type: "multiple_choice",
    explanation: "Porque sim.",
    data: { options: [{ id: "a", text: "A" }, { id: "b", text: "B", feedback: "B não." }], correct: ["a"], multiple: false },
  };
  assert.equal(gradeExercise(ex, { selected: ["a"] }).correct, true);
  const wrong = gradeExercise(ex, { selected: ["b"] });
  assert.equal(wrong.correct, false);
  assert.equal(wrong.feedback, "B não.");
  assert.deepEqual(wrong.solution, { type: "multiple_choice", correct: ["a"] });
  assert.throws(() => gradeExercise(ex, { selected: ["z"] }), InvalidAnswerError);
  assert.throws(() => gradeExercise(ex, { selected: ["a", "b"] }), InvalidAnswerError);
});

test("order_steps: só aceita permutações e marca posições", () => {
  const ex = { type: "order_steps", explanation: "e", data: { steps: [{ id: "1", text: "a" }, { id: "2", text: "b" }, { id: "3", text: "c" }] } };
  assert.equal(gradeExercise(ex, { order: ["1", "2", "3"] }).correct, true);
  const r = gradeExercise(ex, { order: ["2", "1", "3"] });
  assert.equal(r.correct, false);
  assert.deepEqual(r.parts, [false, false, true]);
  assert.throws(() => gradeExercise(ex, { order: ["1", "1", "3"] }), InvalidAnswerError);
});

test("predict_output em modo texto ignora maiúsculas por omissão", () => {
  const ex = { type: "predict_output", explanation: "e", data: { mode: "text", accepted: ["Olá 3"], output: "Olá 3" } };
  assert.equal(gradeExercise(ex, { text: "olá 3" }).correct, true);
  assert.equal(gradeExercise(ex, { text: "olá 4" }).correct, false);
  assert.throws(() => gradeExercise(ex, { text: "  " }), InvalidAnswerError);
});

test("fix_snippet em modo texto é sensível a maiúsculas (código)", () => {
  const ex = {
    type: "fix_snippet",
    explanation: "e",
    data: { mode: "text", accepted: ["local coins = 0"], line: 1, fixedCode: "local coins = 0" },
  };
  assert.equal(gradeExercise(ex, { text: "local coins=0" }).correct, true);
  assert.equal(gradeExercise(ex, { text: "Local coins = 0" }).correct, false);
});

test("fill_blank corrige por lacuna", () => {
  const ex = { type: "fill_blank", explanation: "e", data: { blanks: [{ accepted: ["Touched"] }, { accepted: ["Connect", "connect"] }] } };
  const r = gradeExercise(ex, { values: ["Touched", "Conect"] });
  assert.equal(r.correct, false);
  assert.deepEqual(r.parts, [true, false]);
  assert.equal(gradeExercise(ex, { values: ["Touched", "connect"] }).correct, true);
  assert.throws(() => gradeExercise(ex, { values: ["Touched"] }), InvalidAnswerError);
});

test("versão pública não inclui soluções e baralha passos de forma estável", () => {
  const stored = {
    ...base,
    type: "order_steps",
    data: { steps: [{ id: "1", text: "a" }, { id: "2", text: "b" }, { id: "3", text: "c" }, { id: "4", text: "d" }] },
  };
  const p1 = toPlayerExercise(stored, "user-1");
  const p2 = toPlayerExercise(stored, "user-1");
  assert.deepEqual(p1, p2);
  assert.ok(p1.type === "order_steps" && p1.steps.map((s) => s.text).join() !== "a,b,c,d");
  const mc = toPlayerExercise(
    { ...base, type: "multiple_choice", data: { options: [{ id: "a", text: "A", feedback: "segredo" }, { id: "b", text: "B" }], correct: ["a"], multiple: false } },
    "u",
  );
  const json = JSON.stringify(mc);
  assert.ok(!json.includes("correct") && !json.includes("segredo"));
});

test("schema valida lacunas e linhas", () => {
  const ok = exerciseInputSchema.safeParse({
    type: "fill_blank",
    title: "Lacuna",
    prompt: "Completa o código.",
    code: "part.___:Connect(onTouch)",
    data: { blanks: [{ accepted: ["Touched"] }] },
    explanation: "Touched é o evento.",
  });
  assert.equal(ok.success, true);
  const bad = exerciseInputSchema.safeParse({
    type: "fill_blank",
    title: "Lacuna",
    prompt: "Completa o código.",
    code: "part.___:___(onTouch)",
    data: { blanks: [{ accepted: ["Touched"] }] },
    explanation: "Touched é o evento.",
  });
  assert.equal(bad.success, false);
  const badLine = exerciseInputSchema.safeParse({
    type: "fix_snippet",
    title: "Corrige",
    prompt: "Encontra o erro.",
    code: "local a = 1",
    data: { mode: "text", accepted: ["local a = 2"], line: 3, fixedCode: "local a = 2" },
    explanation: "Explicação.",
  });
  assert.equal(badLine.success, false);
});

test("ordenar passos: o browser só recebe fichas opacas, por pessoa", () => {
  const steps = [
    { id: "p1", text: "a" },
    { id: "p2", text: "b" },
    { id: "p3", text: "c" },
  ];
  const stored = { ...base, type: "order_steps", explanation: "e", data: { steps } };
  const mine = toPlayerExercise(stored, "user-1");
  const theirs = toPlayerExercise(stored, "user-2");
  assert.ok(mine.type === "order_steps" && theirs.type === "order_steps");
  const tokens = mine.steps.map((s) => s.id);
  // Nada dos ids guardados chega ao browser; fichas hex de 12 caracteres, diferentes por pessoa.
  for (const t of tokens) assert.match(t, /^[0-9a-f]{12}$/);
  assert.ok(!JSON.stringify(mine).includes("p1"));
  assert.notDeepEqual(new Set(tokens), new Set(theirs.steps.map((s) => s.id)));
  assert.equal(stepToken("ex1", "user-1", "p2"), mine.steps.find((s) => s.text === "b")!.id);

  // A ordem certa em fichas → ids reais → correta; a resposta guardada usa os ids reais.
  const right = ["a", "b", "c"].map((text) => mine.steps.find((s) => s.text === text)!.id);
  const decoded = decodeAnswer(stored, "user-1", { order: right });
  assert.deepEqual(decoded, { order: ["p1", "p2", "p3"] });
  assert.equal(gradeExercise(stored, decoded).correct, true);

  // Fichas de outra pessoa ou desconhecidas são inválidas.
  assert.throws(() => decodeAnswer(stored, "user-2", { order: right }), InvalidAnswerError);
  assert.throws(() => decodeAnswer(stored, "user-1", { order: ["p1", "p2", "p3"] }), InvalidAnswerError);
  assert.throws(() => decodeAnswer(stored, "user-1", { order: "p1" }), InvalidAnswerError);

  // A solução mostrada usa as mesmas fichas (para o leitor encontrar o texto de cada passo).
  const solution = encodeSolution(solutionFor(stored), "ex1", "user-1");
  assert.deepEqual(solution, { type: "order_steps", order: right });

  // Outros tipos passam sem alterações.
  const mc = { ...base, type: "multiple_choice", data: {} };
  assert.deepEqual(decodeAnswer(mc, "u", { selected: ["a"] }), { selected: ["a"] });
});

test("a chave das fichas vem de SEED_SECRET quando existe", () => {
  const before = process.env.SEED_SECRET;
  try {
    process.env.SEED_SECRET = "segredo-um";
    const a = stepToken("ex1", "u", "p1");
    process.env.SEED_SECRET = "segredo-dois";
    const b = stepToken("ex1", "u", "p1");
    assert.notEqual(a, b);
    process.env.SEED_SECRET = "segredo-um";
    assert.equal(stepToken("ex1", "u", "p1"), a);
  } finally {
    if (before === undefined) delete process.env.SEED_SECRET;
    else process.env.SEED_SECRET = before;
  }
});

test("solutionFor devolve a mesma solução que a correção", () => {
  const ex = { type: "fill_blank", explanation: "e", data: { blanks: [{ accepted: ["Touched", "touched"] }] } };
  assert.deepEqual(solutionFor(ex), { type: "fill_blank", values: ["Touched"] });
  assert.deepEqual(gradeExercise(ex, { values: ["x"] }).solution, solutionFor(ex));
  const fix = { type: "fix_snippet", explanation: "e", data: { mode: "choice", options: [{ id: "a", text: "A" }, { id: "b", text: "B" }], correct: "b", line: 2, fixedCode: "x" } };
  assert.deepEqual(solutionFor(fix), { type: "fix_snippet", correctOptionId: "b", answerText: undefined, line: 2, fixedCode: "x" });
});
