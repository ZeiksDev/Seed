import { z } from "zod";
import { CONTENT_STATUSES, TINTS } from "@/lib/types";

// Contrato dos exercícios interativos. Os dados (com a solução) ficam em Exercise.data e só
// são lidos no servidor: o browser recebe a versão pública (ver ./public.ts) e a correção
// acontece em ./grade.ts.

export const EXERCISE_TYPES = ["multiple_choice", "order_steps", "predict_output", "fix_snippet", "fill_blank"] as const;
export type ExerciseType = (typeof EXERCISE_TYPES)[number];

export const EXERCISE_TYPE_LABELS: Record<ExerciseType, string> = {
  multiple_choice: "Escolha múltipla",
  order_steps: "Ordenar passos",
  predict_output: "Prever o resultado",
  fix_snippet: "Corrigir o excerto",
  fill_blank: "Preencher a linha em falta",
};

export const PRESENTATIONS = ["plain", "editor", "terminal"] as const;
export type Presentation = (typeof PRESENTATIONS)[number];

export const CODE_LANGUAGES = ["luau", "javascript", "python", "html", "css", "text"] as const;
export type CodeLanguage = (typeof CODE_LANGUAGES)[number];

/** Marcador de lacuna em exercícios fill_blank (no campo `code`, ou no `prompt` se não houver código). */
export const BLANK_TOKEN = "___";

const id = z.string().trim().min(1).max(40);
const text = z.string().trim().min(1).max(500);
const answerText = z.string().trim().min(1).max(300);

export const optionSchema = z.object({
  id,
  text,
  /** Explicação mostrada quando esta opção é escolhida (útil para opções erradas). */
  feedback: z.string().trim().max(500).optional(),
});
export type ExerciseOption = z.infer<typeof optionSchema>;

const uniqueIds = (items: { id: string }[]) => new Set(items.map((i) => i.id)).size === items.length;

export const multipleChoiceDataSchema = z
  .object({
    options: z.array(optionSchema).min(2).max(6),
    correct: z.array(id).min(1),
    multiple: z.boolean().default(false),
  })
  .refine((d) => uniqueIds(d.options), { message: "As opções têm de ter ids diferentes." })
  .refine((d) => d.correct.every((c) => d.options.some((o) => o.id === c)), {
    message: "As respostas certas têm de ser opções existentes.",
  })
  .refine((d) => d.multiple || d.correct.length === 1, {
    message: "Com resposta única, marca exatamente uma opção certa.",
  });

export const orderStepsDataSchema = z
  .object({
    /** Passos pela ordem CORRETA. O jogador recebe-os baralhados. */
    steps: z.array(z.object({ id, text })).min(3).max(8),
  })
  .refine((d) => uniqueIds(d.steps), { message: "Os passos têm de ter ids diferentes." });

const choiceOrText = {
  mode: z.enum(["choice", "text"]),
  options: z.array(optionSchema).min(2).max(6).optional(),
  correct: id.optional(),
  accepted: z.array(answerText).min(1).max(10).optional(),
  caseSensitive: z.boolean().optional(),
};

function choiceOrTextValid(d: { mode: "choice" | "text"; options?: ExerciseOption[]; correct?: string; accepted?: string[] }) {
  if (d.mode === "choice") return !!d.options && uniqueIds(d.options) && !!d.correct && d.options.some((o) => o.id === d.correct);
  return !!d.accepted && d.accepted.length > 0;
}
const choiceOrTextMessage =
  "Em modo escolha, define as opções e a certa; em modo texto, define pelo menos uma resposta aceite.";

export const predictOutputDataSchema = z
  .object({
    ...choiceOrText,
    /** Saída mostrada no terminal simulado depois de responder (nunca é executado código). */
    output: z.string().max(2000),
  })
  .refine(choiceOrTextValid, { message: choiceOrTextMessage });

export const fixSnippetDataSchema = z
  .object({
    ...choiceOrText,
    /** Linha (1-based) com o erro, destacada no editor. */
    line: z.number().int().min(1).max(200),
    /** Código corrigido completo, mostrado na explicação. */
    fixedCode: z.string().min(1).max(4000),
  })
  .refine(choiceOrTextValid, { message: choiceOrTextMessage });

export const fillBlankDataSchema = z.object({
  /** Uma entrada por cada `___` no código/enunciado, pela ordem em que aparecem. */
  blanks: z.array(z.object({ accepted: z.array(answerText).min(1).max(10) })).min(1).max(5),
  caseSensitive: z.boolean().optional(),
});

export const exerciseDataSchemas = {
  multiple_choice: multipleChoiceDataSchema,
  order_steps: orderStepsDataSchema,
  predict_output: predictOutputDataSchema,
  fix_snippet: fixSnippetDataSchema,
  fill_blank: fillBlankDataSchema,
} as const;

export type ExerciseDataMap = {
  multiple_choice: z.infer<typeof multipleChoiceDataSchema>;
  order_steps: z.infer<typeof orderStepsDataSchema>;
  predict_output: z.infer<typeof predictOutputDataSchema>;
  fix_snippet: z.infer<typeof fixSnippetDataSchema>;
  fill_blank: z.infer<typeof fillBlankDataSchema>;
};

export type ExerciseData = ExerciseDataMap[ExerciseType];

/** Exercício completo como é editado no backoffice e no conteúdo inicial. */
export const exerciseInputSchema = z
  .object({
    type: z.enum(EXERCISE_TYPES),
    title: z.string().trim().min(2).max(120),
    prompt: z.string().trim().min(5).max(2000),
    code: z.string().max(4000).nullish(),
    language: z.enum(CODE_LANGUAGES).nullish(),
    presentation: z.enum(PRESENTATIONS).default("plain"),
    data: z.unknown(),
    explanation: z.string().trim().min(5).max(3000),
    hints: z.array(z.string().trim().min(2).max(400)).max(3).default([]),
  })
  .superRefine((ex, ctx) => {
    const parsed = exerciseDataSchemas[ex.type].safeParse(ex.data);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        ctx.addIssue({ code: "custom", path: ["data", ...issue.path], message: issue.message });
      }
      return;
    }
    if (ex.type === "fill_blank") {
      const source = ex.code?.trim() ? ex.code : ex.prompt;
      const count = source.split(BLANK_TOKEN).length - 1;
      const blanks = (parsed.data as ExerciseDataMap["fill_blank"]).blanks.length;
      if (count !== blanks) {
        ctx.addIssue({
          code: "custom",
          path: ["data", "blanks"],
          message: `O ${ex.code?.trim() ? "código" : "enunciado"} tem ${count} lacuna(s) "${BLANK_TOKEN}" mas há ${blanks} resposta(s) definidas.`,
        });
      }
    }
    if (ex.type === "fix_snippet") {
      const lines = (ex.code ?? "").split("\n").length;
      const line = (parsed.data as ExerciseDataMap["fix_snippet"]).line;
      if (!ex.code?.trim()) ctx.addIssue({ code: "custom", path: ["code"], message: "Corrigir o excerto precisa de código." });
      else if (line > lines) ctx.addIssue({ code: "custom", path: ["data", "line"], message: `O código só tem ${lines} linha(s).` });
    }
    if (ex.type === "predict_output" && !ex.code?.trim()) {
      ctx.addIssue({ code: "custom", path: ["code"], message: "Prever o resultado precisa de código." });
    }
  });
export type ExerciseInput = z.infer<typeof exerciseInputSchema>;

/** Lê e valida os dados guardados de um exercício. Lança erro se estiverem corrompidos. */
export function parseExerciseData<T extends ExerciseType>(type: T, data: unknown): ExerciseDataMap[T] {
  return exerciseDataSchemas[type].parse(data) as ExerciseDataMap[T];
}

export function isExerciseType(value: unknown): value is ExerciseType {
  return typeof value === "string" && (EXERCISE_TYPES as readonly string[]).includes(value);
}

// ---------------------------------------------------------------------------
// Conteúdo inicial (prisma/content) — mesmo contrato que o backoffice.
// ---------------------------------------------------------------------------

const status = z.enum(CONTENT_STATUSES).default("published");
const key = z.string().trim().regex(/^[a-z0-9][a-z0-9-]*[a-z0-9]$/, "Chave: minúsculas, números e hífenes.").max(80);

export const exampleSeedSchema = z.object({
  key,
  title: z.string().trim().min(2).max(120),
  body: z.string().trim().min(5).max(4000),
  code: z.string().max(4000).nullish(),
  language: z.enum(CODE_LANGUAGES).nullish(),
  /** Chave do exercício a que o exemplo se refere (opcional). */
  exerciseKey: key.optional(),
  status,
});

export const lessonSeedSchema = z.object({
  key,
  title: z.string().trim().min(2).max(120),
  summary: z.string().trim().max(300).default(""),
  intro: z.string().trim().max(3000).default(""),
  estimatedMinutes: z.number().int().min(1).max(60).default(5),
  status,
  exercises: z.array(z.intersection(exerciseInputSchema, z.object({ key, status }))).min(1),
});

export const hobbySeedSchema = z.object({
  slug: key,
  name: z.string().trim().min(2).max(60),
  emoji: z.string().trim().min(1).max(8),
  tint: z.enum(TINTS),
  tagline: z.string().trim().max(160).default(""),
  description: z.string().trim().max(1000).default(""),
  position: z.number().int().default(0),
  status,
  lessons: z.array(lessonSeedSchema).min(1),
  examples: z.array(exampleSeedSchema).default([]),
});
export type HobbySeed = z.input<typeof hobbySeedSchema>;
