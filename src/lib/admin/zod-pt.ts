import { z } from "zod";

// Mensagens de validação em português de Portugal para o backoffice. As mensagens escritas à mão
// nos esquemas (refine/superRefine) têm sempre prioridade; isto só cobre as mensagens genéricas.

const plural = (n: number | bigint, one: string, many: string) => (Number(n) === 1 ? one : many);

export const ptErrorMap: z.core.$ZodErrorMap = (issue) => {
  switch (issue.code) {
    case "too_small": {
      const min = issue.minimum;
      if (issue.origin === "string") {
        return Number(min) <= 1 ? "Preenche este campo." : `Escreve pelo menos ${min} caracteres.`;
      }
      if (issue.origin === "array" || issue.origin === "set") {
        return `Precisa de pelo menos ${min} ${plural(min, "elemento", "elementos")}.`;
      }
      if (issue.origin === "number" || issue.origin === "int") return `Tem de ser pelo menos ${min}.`;
      return "Valor demasiado pequeno.";
    }
    case "too_big": {
      const max = issue.maximum;
      if (issue.origin === "string") return `No máximo ${max} caracteres.`;
      if (issue.origin === "array" || issue.origin === "set") return `No máximo ${max} ${plural(max, "elemento", "elementos")}.`;
      if (issue.origin === "number" || issue.origin === "int") return `No máximo ${max}.`;
      return "Valor demasiado grande.";
    }
    case "invalid_type":
      if (issue.input === undefined || issue.input === null) return "Preenche este campo.";
      if (issue.expected === "number" || issue.expected === "int") return "Indica um número inteiro.";
      return "Valor inválido.";
    case "invalid_value":
      return "Escolhe uma das opções disponíveis.";
    case "invalid_format":
      return "Formato inválido.";
    case "not_multiple_of":
      return "Indica um número inteiro.";
    case "unrecognized_keys":
      return "Há campos que não são reconhecidos.";
    default:
      return "Valor inválido.";
  }
};

export type FieldErrors = Record<string, string>;

/** Chave estável de um caminho de erro (ex.: `data.options.0.text`). */
export function pathKey(path: readonly PropertyKey[]) {
  return path.map((p) => String(p)).join(".");
}

/** Primeira mensagem por campo. */
export function issuesToFieldErrors(issues: readonly { path: readonly PropertyKey[]; message: string }[]): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of issues) {
    const key = pathKey(issue.path) || "_form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
