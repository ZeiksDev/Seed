import {
  BLANK_TOKEN,
  CODE_LANGUAGES,
  EXERCISE_TYPES,
  PRESENTATIONS,
  type CodeLanguage,
  type ExerciseType,
  type Presentation,
} from "@/lib/exercises/schema";

// Estado editável do formulário de exercícios (browser) e conversão para o contrato
// `exerciseInputSchema`. Lógica pura, sem React, para poder ser testada.

export type OptionDraft = { id: string; text: string; feedback: string };
export type StepDraft = { id: string; text: string };
type ChoiceOrText = {
  mode: "choice" | "text";
  options: OptionDraft[];
  correct: string;
  /** Respostas aceites, uma por linha. */
  accepted: string;
  caseSensitive: boolean;
};

export type DataDraft =
  | { type: "multiple_choice"; options: OptionDraft[]; correct: string[]; multiple: boolean }
  | { type: "order_steps"; steps: StepDraft[] }
  | ({ type: "predict_output"; output: string } & ChoiceOrText)
  | ({ type: "fix_snippet"; line: string; fixedCode: string } & ChoiceOrText)
  | { type: "fill_blank"; blanks: { accepted: string }[]; caseSensitive: boolean };

export type ExerciseDraft = {
  title: string;
  prompt: string;
  code: string;
  language: CodeLanguage | "";
  presentation: Presentation;
  explanation: string;
  hints: string[];
  data: DataDraft;
};

export const PRESENTATION_LABELS: Record<Presentation, string> = {
  plain: "Simples",
  editor: "Editor simulado",
  terminal: "Terminal simulado",
};

export const LANGUAGE_LABELS: Record<CodeLanguage, string> = {
  luau: "Luau",
  javascript: "JavaScript",
  python: "Python",
  html: "HTML",
  css: "CSS",
  text: "Texto simples",
};

export const MAX_HINTS = 3;

/** 6 caracteres aleatórios em base 36 (crypto do browser/Node quando existe). */
function randomSuffix(): string {
  const bytes = new Uint8Array(6);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  return Array.from(bytes, (b) => (b % 36).toString(36)).join("");
}

/**
 * Id novo e único: a, b, c… para opções; para passos, "s" + 6 caracteres aleatórios (ex.: sk3x9qa),
 * para que os ids não revelem a ordem certa (defesa extra — o browser já só recebe fichas opacas).
 */
export function nextId(existing: string[], kind: "option" | "step"): string {
  const used = new Set(existing);
  if (kind === "option") {
    for (const letter of "abcdefghijklmnopqrstuvwxyz") if (!used.has(letter)) return letter;
    for (let n = 1; ; n++) if (!used.has(`o${n}`)) return `o${n}`;
  }
  for (;;) {
    const id = `s${randomSuffix()}`;
    if (!used.has(id)) return id;
  }
}

function emptyOptions(count: number): OptionDraft[] {
  const out: OptionDraft[] = [];
  for (let i = 0; i < count; i++) out.push({ id: nextId(out.map((o) => o.id), "option"), text: "", feedback: "" });
  return out;
}

function emptySteps(count: number): StepDraft[] {
  const out: StepDraft[] = [];
  for (let i = 0; i < count; i++) out.push({ id: nextId(out.map((s) => s.id), "step"), text: "" });
  return out;
}

export function defaultData(type: ExerciseType): DataDraft {
  const choice: ChoiceOrText = { mode: "choice", options: emptyOptions(3), correct: "", accepted: "", caseSensitive: false };
  switch (type) {
    case "multiple_choice":
      return { type, options: emptyOptions(3), correct: [], multiple: false };
    case "order_steps":
      return { type, steps: emptySteps(3) };
    case "predict_output":
      return { type, ...choice, output: "" };
    case "fix_snippet":
      return { type, ...choice, line: "1", fixedCode: "" };
    case "fill_blank":
      return { type, blanks: [{ accepted: "" }], caseSensitive: false };
  }
}

export function emptyDraft(type: ExerciseType = "multiple_choice"): ExerciseDraft {
  return { title: "", prompt: "", code: "", language: "", presentation: "plain", explanation: "", hints: [], data: defaultData(type) };
}

/** Opções e resposta certa do tipo de origem (se as tiver), para aproveitar ao mudar de tipo. */
function carriedChoice(data: DataDraft): { options: OptionDraft[]; correct: string } | null {
  if (data.type === "multiple_choice") return { options: data.options, correct: data.correct[0] ?? "" };
  if ((data.type === "predict_output" || data.type === "fix_snippet") && data.mode === "choice") {
    return { options: data.options, correct: data.correct };
  }
  return null;
}

/**
 * Muda o tipo do exercício. Os dados do tipo antigo não servem ao novo, por isso recomeçam — mas
 * aproveitamos o que tem o mesmo significado (opções e resposta certa, respostas aceites).
 */
export function convertData(data: DataDraft, to: ExerciseType): DataDraft {
  if (data.type === to) return data;
  const next = defaultData(to);
  const choice = carriedChoice(data);
  const hasOptions = choice && choice.options.some((o) => o.text.trim());
  if (next.type === "multiple_choice" && hasOptions) {
    return { ...next, options: choice.options, correct: choice.correct ? [choice.correct] : [] };
  }
  if ((next.type === "predict_output" || next.type === "fix_snippet") && (data.type === "predict_output" || data.type === "fix_snippet")) {
    return { ...next, mode: data.mode, options: data.options, correct: data.correct, accepted: data.accepted, caseSensitive: data.caseSensitive };
  }
  if ((next.type === "predict_output" || next.type === "fix_snippet") && hasOptions) {
    return { ...next, mode: "choice", options: choice.options, correct: choice.correct };
  }
  return next;
}

export function countBlanks(draft: Pick<ExerciseDraft, "code" | "prompt">) {
  const source = draft.code.trim() ? draft.code : draft.prompt;
  return { count: source.split(BLANK_TOKEN).length - 1, inCode: Boolean(draft.code.trim()) };
}

const lines = (value: string) =>
  value
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

function optionsPayload(options: OptionDraft[]) {
  return options.map((o) => ({ id: o.id, text: o.text, ...(o.feedback.trim() ? { feedback: o.feedback } : {}) }));
}

function choiceOrTextPayload(d: ChoiceOrText) {
  return d.mode === "choice"
    ? { mode: d.mode, options: optionsPayload(d.options), correct: d.correct || undefined }
    : { mode: d.mode, accepted: lines(d.accepted), caseSensitive: d.caseSensitive };
}

/** Converte o estado do formulário no objeto do contrato `exerciseInputSchema`. */
export function toPayload(draft: ExerciseDraft) {
  const d = draft.data;
  let data: unknown;
  switch (d.type) {
    case "multiple_choice":
      data = { options: optionsPayload(d.options), correct: d.correct, multiple: d.multiple };
      break;
    case "order_steps":
      data = { steps: d.steps.map((s) => ({ id: s.id, text: s.text })) };
      break;
    case "predict_output":
      data = { ...choiceOrTextPayload(d), output: d.output };
      break;
    case "fix_snippet":
      data = { ...choiceOrTextPayload(d), line: d.line.trim() === "" ? undefined : Number(d.line), fixedCode: d.fixedCode };
      break;
    case "fill_blank":
      data = { blanks: d.blanks.map((b) => ({ accepted: lines(b.accepted) })), caseSensitive: d.caseSensitive };
      break;
  }
  return {
    type: d.type,
    title: draft.title,
    prompt: draft.prompt,
    code: draft.code.trim() ? draft.code : null,
    language: draft.language || null,
    presentation: draft.presentation,
    data,
    explanation: draft.explanation,
    hints: draft.hints.filter((h) => h.trim()),
  };
}

// ---------- Leitura de um exercício guardado (tolerante a dados antigos) ----------

const asRecord = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const asString = (v: unknown) => (typeof v === "string" ? v : "");
const asStrings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

function readOptions(v: unknown): OptionDraft[] {
  if (!Array.isArray(v)) return [];
  const out: OptionDraft[] = [];
  for (const raw of v) {
    const o = asRecord(raw);
    const id = asString(o.id) || nextId(out.map((x) => x.id), "option");
    out.push({ id, text: asString(o.text), feedback: asString(o.feedback) });
  }
  return out;
}

function readChoiceOrText(raw: Record<string, unknown>): ChoiceOrText {
  return {
    mode: raw.mode === "text" ? "text" : "choice",
    options: readOptions(raw.options),
    correct: asString(raw.correct),
    accepted: asStrings(raw.accepted).join("\n"),
    caseSensitive: raw.caseSensitive === true,
  };
}

export type StoredExerciseLike = {
  type: string;
  title: string;
  prompt: string;
  code: string | null;
  language: string | null;
  presentation: string;
  data: unknown;
  explanation: string;
  hints: unknown;
};

export function fromStored(ex: StoredExerciseLike): ExerciseDraft {
  const type: ExerciseType = (EXERCISE_TYPES as readonly string[]).includes(ex.type) ? (ex.type as ExerciseType) : "multiple_choice";
  const raw = asRecord(ex.data);
  let data: DataDraft;
  switch (type) {
    case "multiple_choice":
      data = { type, options: readOptions(raw.options), correct: asStrings(raw.correct), multiple: raw.multiple === true };
      break;
    case "order_steps": {
      const steps: StepDraft[] = [];
      for (const s of Array.isArray(raw.steps) ? raw.steps : []) {
        const r = asRecord(s);
        steps.push({ id: asString(r.id) || nextId(steps.map((x) => x.id), "step"), text: asString(r.text) });
      }
      data = { type, steps };
      break;
    }
    case "predict_output":
      data = { type, ...readChoiceOrText(raw), output: asString(raw.output) };
      break;
    case "fix_snippet":
      data = {
        type,
        ...readChoiceOrText(raw),
        line: typeof raw.line === "number" ? String(raw.line) : "",
        fixedCode: asString(raw.fixedCode),
      };
      break;
    case "fill_blank":
      data = {
        type,
        blanks: (Array.isArray(raw.blanks) ? raw.blanks : []).map((b) => ({ accepted: asStrings(asRecord(b).accepted).join("\n") })),
        caseSensitive: raw.caseSensitive === true,
      };
      break;
  }
  return {
    title: ex.title,
    prompt: ex.prompt,
    code: ex.code ?? "",
    language: (CODE_LANGUAGES as readonly string[]).includes(ex.language ?? "") ? (ex.language as CodeLanguage) : "",
    presentation: (PRESENTATIONS as readonly string[]).includes(ex.presentation) ? (ex.presentation as Presentation) : "plain",
    explanation: ex.explanation,
    hints: asStrings(ex.hints).slice(0, MAX_HINTS),
    data,
  };
}
