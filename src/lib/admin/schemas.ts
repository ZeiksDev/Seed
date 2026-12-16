import { z } from "zod";
import { CODE_LANGUAGES, exerciseDataSchemas, exerciseInputSchema, isExerciseType, type ExerciseDataMap, type ExerciseInput, type ExerciseType } from "@/lib/exercises/schema";
import { TINTS, USER_ROLES } from "@/lib/types";
import { issuesToFieldErrors, ptErrorMap, type FieldErrors } from "./zod-pt";

// Esquemas dos formulários do backoffice. Partilhados pelo browser (erros imediatos) e pelas
// Server Actions (validação final, sempre repetida no servidor).

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const idSchema = z.string().trim().min(1).max(40);

export const hobbyFormSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, "O endereço precisa de pelo menos 2 caracteres.")
    .max(60, "O endereço pode ter no máximo 60 caracteres.")
    .regex(SLUG_RE, "Usa só minúsculas sem acentos, números e hífenes (ex.: roblox-developing)."),
  name: z.string().trim().min(2, "O nome precisa de pelo menos 2 caracteres.").max(60, "O nome pode ter no máximo 60 caracteres."),
  emoji: z.string().trim().min(1, "Escolhe um emoji.").max(8, "Usa só um emoji."),
  tint: z.enum(TINTS, "Escolhe uma cor."),
  tagline: z.string().trim().max(160, "A frase curta pode ter no máximo 160 caracteres."),
  description: z.string().trim().max(1000, "A descrição pode ter no máximo 1000 caracteres."),
});
export type HobbyFormInput = z.input<typeof hobbyFormSchema>;

export const lessonFormSchema = z.object({
  title: z.string().trim().min(2, "O título precisa de pelo menos 2 caracteres.").max(120, "O título pode ter no máximo 120 caracteres."),
  summary: z.string().trim().max(300, "O resumo pode ter no máximo 300 caracteres."),
  intro: z.string().trim().max(3000, "A introdução pode ter no máximo 3000 caracteres."),
  estimatedMinutes: z
    .number("Indica os minutos.")
    .int("Indica um número inteiro de minutos.")
    .min(1, "Pelo menos 1 minuto.")
    .max(60, "No máximo 60 minutos."),
});
export type LessonFormInput = z.input<typeof lessonFormSchema>;

const optionalRef = z
  .string()
  .trim()
  .max(40)
  .nullish()
  .transform((v) => v || null);

export const exampleFormSchema = z.object({
  title: z.string().trim().min(2, "O título precisa de pelo menos 2 caracteres.").max(120, "O título pode ter no máximo 120 caracteres."),
  body: z.string().trim().min(5, "Escreve pelo menos 5 caracteres.").max(4000, "O texto pode ter no máximo 4000 caracteres."),
  code: z
    .string()
    .max(4000, "O código pode ter no máximo 4000 caracteres.")
    .nullish()
    .transform((v) => (v && v.trim() ? v : null)),
  language: z.enum(CODE_LANGUAGES, "Escolhe uma linguagem.").nullish().transform((v) => v ?? null),
  authorLabel: z
    .string()
    .trim()
    .min(2, "Indica quem assina o exemplo (ex.: Equipa Seed).")
    .max(60, "No máximo 60 caracteres."),
  hobbyId: optionalRef,
  lessonId: optionalRef,
  exerciseId: optionalRef,
});
export type ExampleFormInput = z.input<typeof exampleFormSchema>;

export const roleChangeSchema = z.object({ userId: idSchema, role: z.enum(USER_ROLES) });

export const CONTENT_KINDS = ["hobby", "lesson", "exercise", "example"] as const;
export type ContentKind = (typeof CONTENT_KINDS)[number];

export const STATUS_TRANSITIONS = ["publish", "unpublish", "archive", "restore"] as const;
export type StatusTransition = (typeof STATUS_TRANSITIONS)[number];

export const statusChangeSchema = z.object({
  kind: z.enum(CONTENT_KINDS),
  id: idSchema,
  transition: z.enum(STATUS_TRANSITIONS),
});

export const moveSchema = z.object({
  kind: z.enum(["hobby", "lesson", "exercise"]),
  id: idSchema,
  direction: z.enum(["up", "down"]),
});

export const deleteSchema = z.object({ kind: z.enum(CONTENT_KINDS), id: idSchema });

/** Valida um formulário simples com mensagens em pt-PT. */
export function validateForm<S extends z.ZodType>(schema: S, value: unknown) {
  const parsed = schema.safeParse(value, { error: ptErrorMap });
  if (parsed.success) return { success: true as const, data: parsed.data as z.output<S> };
  return { success: false as const, errors: issuesToFieldErrors(parsed.error.issues) };
}

export type ValidExercise = Omit<ExerciseInput, "data"> & { data: ExerciseDataMap[ExerciseType] };

/**
 * Valida um exercício com o contrato de `src/lib/exercises/schema.ts`. Os dados específicos do tipo
 * são validados à parte para que também as suas mensagens saiam em pt-PT; as verificações cruzadas
 * (lacunas, linha do erro, código obrigatório) vêm do próprio contrato.
 */
export function validateExercise(payload: unknown): { success: true; data: ValidExercise } | { success: false; errors: FieldErrors } {
  const top = exerciseInputSchema.safeParse(payload, { error: ptErrorMap });
  let issues = top.success ? [] : [...top.error.issues];
  const type = (payload as { type?: unknown } | null)?.type;
  if (isExerciseType(type)) {
    const data = exerciseDataSchemas[type].safeParse((payload as { data?: unknown }).data, { error: ptErrorMap });
    if (!data.success) {
      issues = issues
        .filter((i) => i.path[0] !== "data")
        .concat(data.error.issues.map((i) => ({ ...i, path: ["data", ...i.path] })));
    }
  }
  if (!top.success || issues.length > 0) {
    const errors = issuesToFieldErrors(issues.map((i) => ({ path: i.path, message: friendlyMessage(i) })));
    return { success: false, errors: Object.keys(errors).length ? errors : { _form: "Revê os campos do exercício." } };
  }
  const data = exerciseDataSchemas[top.data.type].parse(top.data.data) as ExerciseDataMap[ExerciseType];
  return { success: true, data: { ...top.data, data } };
}

const SIZE_CODES = new Set(["too_small", "too_big", "invalid_type"]);
const FRIENDLY: Record<string, string> = {
  "data.correct": "Marca a opção certa.",
  "data.options": "Define entre 2 e 6 opções.",
  "data.steps": "Define entre 3 e 8 passos.",
  "data.blanks": "Define entre 1 e 5 lacunas.",
  "data.accepted": "Escreve entre 1 e 10 respostas aceites (uma por linha).",
  hints: "No máximo 3 pistas.",
};

/** Mensagens mais claras para listas (as genéricas falam em «elementos»). */
function friendlyMessage(issue: { code: string; path: readonly PropertyKey[]; message: string }) {
  if (!SIZE_CODES.has(issue.code)) return issue.message;
  const key = issue.path.map(String).join(".");
  if (FRIENDLY[key]) return FRIENDLY[key];
  if (/^data\.blanks\.\d+\.accepted$/.test(key)) return "Escreve entre 1 e 10 respostas aceites para esta lacuna (uma por linha).";
  return issue.message;
}

/** Rótulos legíveis para os caminhos de erro do exercício (para o resumo de erros). */
export function exerciseFieldLabel(key: string): string {
  const parts = key.split(".");
  const n = (i: number) => Number(parts[i]) + 1;
  const fixed: Record<string, string> = {
    _form: "Exercício",
    type: "Tipo",
    title: "Título",
    prompt: "Enunciado",
    code: "Código",
    language: "Linguagem",
    presentation: "Apresentação",
    explanation: "Explicação",
    hints: "Pistas",
    data: "Respostas",
    "data.options": "Opções",
    "data.correct": "Resposta certa",
    "data.steps": "Passos",
    "data.accepted": "Respostas aceites",
    "data.output": "Resultado mostrado",
    "data.line": "Linha com o erro",
    "data.fixedCode": "Código corrigido",
    "data.blanks": "Lacunas",
    "data.mode": "Modo de resposta",
  };
  if (fixed[key]) return fixed[key];
  if (parts[0] === "hints") return `Pista ${n(1)}`;
  if (parts[1] === "options" && parts[3] === "feedback") return `Explicação da opção ${n(2)}`;
  if (parts[1] === "options") return `Opção ${n(2)}`;
  if (parts[1] === "steps") return `Passo ${n(2)}`;
  if (parts[1] === "accepted") return `Resposta aceite ${n(2)}`;
  if (parts[1] === "blanks") return `Lacuna ${n(2)}`;
  return "Campo";
}
