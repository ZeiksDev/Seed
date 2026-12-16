import { test } from "node:test";
import assert from "node:assert/strict";
import { BLANK_TOKEN } from "@/lib/exercises/schema";
import { gradeExercise } from "@/lib/exercises/grade";
import { toPlayerExercise } from "@/lib/exercises/public";
import { decodeAnswer } from "@/lib/exercises/tokens";
import { BLANK_TOKEN as PLAYER_BLANK_TOKEN, diffLines, highlightLines } from "@/components/exercise/highlight";
import { initialDraft, isAnswerComplete } from "@/components/exercise/session";
import type { SessionExercise } from "@/components/exercise/types";

const stored = { id: "ex1", title: "T", prompt: "Pergunta?", code: null, language: null, presentation: "plain", hints: [] };
const asSession = (e: ReturnType<typeof toPlayerExercise>): SessionExercise => ({ ...e, status: "published", solved: false, attempts: 0, typeLabel: "" });

test("o marcador de lacuna do leitor é o mesmo do esquema", () => {
  assert.equal(PLAYER_BLANK_TOKEN, BLANK_TOKEN);
});

test("realce Luau: palavras-chave, texto, comentários e números", () => {
  const [line] = highlightLines('local moedas = 10 -- início', "luau");
  assert.deepEqual(
    line!.filter((t) => t.kind !== "plain" && t.kind !== "punct").map((t) => [t.kind, t.text]),
    [
      ["keyword", "local"],
      ["number", "10"],
      ["comment", "-- início"],
    ],
  );
  const [call] = highlightLines('print("a -- b")', "luau");
  assert.ok(call!.some((t) => t.kind === "string" && t.text === '"a -- b"'), "comentário dentro de texto não conta");
  // Comentário de bloco atravessa linhas
  const block = highlightLines("--[[ um\ndois ]] local x", "luau");
  assert.equal(block[1]![0]!.kind, "comment");
  assert.ok(block[1]!.some((t) => t.kind === "keyword" && t.text === "local"));
});

test("diferença linha a linha marca a linha corrigida", () => {
  assert.deepEqual(diffLines("a\nb\nc", "a\nB\nc"), [
    { kind: "same", text: "a" },
    { kind: "del", text: "b" },
    { kind: "add", text: "B" },
    { kind: "same", text: "c" },
  ]);
});

test("rascunhos iniciais têm o formato que o servidor corrige", () => {
  const fix = {
    ...stored,
    type: "fix_snippet",
    code: "local x = 1\n  print(x",
    language: "luau",
    explanation: "Falta o parêntese.",
    data: { mode: "text", accepted: ["print(x)"], line: 2, fixedCode: "local x = 1\n  print(x)" },
  };
  const fixDraft = initialDraft(asSession(toPlayerExercise(fix, "u")));
  assert.deepEqual(fixDraft, { text: "print(x" }, "a linha com erro vem pré-preenchida, sem indentação");
  assert.equal(gradeExercise(fix, fixDraft).correct, false);
  assert.equal(gradeExercise(fix, { text: "print(x)" }).correct, true);

  const order = {
    ...stored,
    type: "order_steps",
    explanation: "Ordem.",
    data: { steps: [{ id: "a", text: "A" }, { id: "b", text: "B" }, { id: "c", text: "C" }] },
  };
  const orderEx = asSession(toPlayerExercise(order, "u"));
  const orderDraft = initialDraft(orderEx);
  assert.ok(isAnswerComplete(orderEx, orderDraft));
  // O rascunho usa fichas opacas; o servidor converte-as para os ids reais antes de corrigir.
  assert.ok((orderDraft as { order: string[] }).order.every((t) => !["a", "b", "c"].includes(t)));
  assert.doesNotThrow(() => gradeExercise(order, decodeAnswer(order, "u", orderDraft)));

  const blank = { ...stored, type: "fill_blank", prompt: `O ${BLANK_TOKEN} guarda as ${BLANK_TOKEN}.`, explanation: "x", data: { blanks: [{ accepted: ["servidor"] }, { accepted: ["moedas"] }] } };
  const blankEx = asSession(toPlayerExercise(blank, "u"));
  assert.deepEqual(initialDraft(blankEx), { values: ["", ""] });
  assert.equal(isAnswerComplete(blankEx, { values: ["servidor", ""] }), false);
  assert.equal(isAnswerComplete(blankEx, { values: ["servidor", "moedas"] }), true);

  const mc = { ...stored, type: "multiple_choice", explanation: "x", data: { options: [{ id: "a", text: "A" }, { id: "b", text: "B" }], correct: ["a"] } };
  const mcEx = asSession(toPlayerExercise(mc, "u"));
  assert.equal(isAnswerComplete(mcEx, initialDraft(mcEx)), false);
  assert.equal(isAnswerComplete(mcEx, { selected: ["a"] }), true);

  const predict = {
    ...stored,
    type: "predict_output",
    code: "print(1)",
    explanation: "x",
    data: { mode: "choice", options: [{ id: "a", text: "1" }, { id: "b", text: "2" }], correct: "a", output: "1" },
  };
  const predictEx = asSession(toPlayerExercise(predict, "u"));
  assert.equal(isAnswerComplete(predictEx, initialDraft(predictEx)), false);
  assert.equal(isAnswerComplete(predictEx, { selected: "a" }), true);
});
