import "server-only";
import { gradeExercise, InvalidAnswerError, type GradeResult } from "@/lib/exercises/grade";
import {
  EXERCISE_TYPE_LABELS,
  parseExerciseData,
  type ExerciseDataMap,
  type ExerciseOption,
  type ExerciseType,
} from "@/lib/exercises/schema";

// Texto legível (para o modelo) sobre um exercício e sobre a última resposta guardada da pessoa.
// Tudo é construído no servidor a partir da base de dados; nada disto vai para o browser.

export type ContextExercise = {
  type: ExerciseType;
  title: string;
  prompt: string;
  code: string | null;
  language: string | null;
  data: unknown;
  explanation: string;
  hints: unknown;
};

function stringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
}

/** Código com números de linha (os exercícios de corrigir referem-se a uma linha). */
function numbered(code: string) {
  return code
    .split("\n")
    .map((line, i) => `${String(i + 1).padStart(2, " ")} | ${line}`)
    .join("\n");
}

function optionLabel(options: ExerciseOption[] | undefined, id: string | undefined) {
  if (!id) return "(nenhuma)";
  const option = options?.find((o) => o.id === id);
  return option ? `"${option.text}"` : `(opção ${id})`;
}

function listOptions(options: ExerciseOption[]) {
  return options.map((o) => `  - [${o.id}] ${o.text}`);
}

/** Comentários da equipa por opção (revelam qual é a certa, por isso ficam na parte confidencial). */
function optionFeedback(options: ExerciseOption[] | undefined): string[] {
  const withFeedback = (options ?? []).filter((o) => o.feedback);
  if (withFeedback.length === 0) return [];
  return ["Comentário da equipa para cada opção (a pessoa vê o da opção que escolher):", ...withFeedback.map((o) => `  - [${o.id}] ${o.feedback}`)];
}

/** Enunciado tal como a pessoa o vê (sem solução). */
function describePublicPart(ex: ContextExercise): string[] {
  const lines = [`Tipo: ${EXERCISE_TYPE_LABELS[ex.type]}`, `Título: ${ex.title}`, `Enunciado: ${ex.prompt}`];
  if (ex.code?.trim()) {
    lines.push(`Código mostrado${ex.language ? ` (${ex.language})` : ""}, com números de linha:`, "```", numbered(ex.code), "```");
  }
  switch (ex.type) {
    case "multiple_choice": {
      const d = parseExerciseData("multiple_choice", ex.data);
      lines.push(d.multiple ? "Opções (pode haver mais de uma certa):" : "Opções (só uma é certa):", ...listOptions(d.options));
      break;
    }
    case "order_steps": {
      const d = parseExerciseData("order_steps", ex.data);
      // Por ordem alfabética e sem ids: a ordem guardada é a solução (fica só na parte confidencial).
      const shuffled = [...d.steps].sort((a, b) => a.text.localeCompare(b.text, "pt"));
      lines.push("A pessoa tem de pôr estes passos por ordem (recebe-os baralhados):", ...shuffled.map((s) => `  - ${s.text}`));
      break;
    }
    case "predict_output":
    case "fix_snippet": {
      const d = parseExerciseData(ex.type, ex.data) as ExerciseDataMap["predict_output"] | ExerciseDataMap["fix_snippet"];
      if ("line" in d) lines.push(`A linha com o erro (destacada para a pessoa) é a ${d.line}.`);
      if (d.mode === "choice" && d.options) lines.push("Opções:", ...listOptions(d.options));
      else lines.push("A pessoa escreve a resposta num campo de texto.");
      break;
    }
    case "fill_blank": {
      const d = parseExerciseData("fill_blank", ex.data);
      lines.push(`A pessoa preenche ${d.blanks.length} lacuna(s) marcadas com ___, pela ordem em que aparecem.`);
      break;
    }
  }
  return lines;
}

/** Solução e explicação (confidenciais até a pessoa resolver; ver regras do sistema). */
function describeSolution(ex: ContextExercise): string[] {
  const lines: string[] = [];
  switch (ex.type) {
    case "multiple_choice": {
      const d = parseExerciseData("multiple_choice", ex.data);
      lines.push(`Resposta certa: ${d.correct.map((id) => optionLabel(d.options, id)).join(" + ")}`, ...optionFeedback(d.options));
      break;
    }
    case "order_steps": {
      const d = parseExerciseData("order_steps", ex.data);
      lines.push("Ordem certa:", ...d.steps.map((s, i) => `  ${i + 1}. ${s.text}`));
      break;
    }
    case "predict_output": {
      const d = parseExerciseData("predict_output", ex.data);
      if (d.mode === "choice") lines.push(`Resposta certa: ${optionLabel(d.options, d.correct)}`, ...optionFeedback(d.options));
      else lines.push(`Respostas aceites: ${(d.accepted ?? []).map((a) => `"${a}"`).join(", ")}`);
      if (d.output.trim()) lines.push("Resultado real (mostrado à pessoa depois de responder):", "```", d.output, "```");
      break;
    }
    case "fix_snippet": {
      const d = parseExerciseData("fix_snippet", ex.data);
      if (d.mode === "choice") lines.push(`Correção certa: ${optionLabel(d.options, d.correct)}`, ...optionFeedback(d.options));
      else lines.push(`Linha corrigida aceite: ${(d.accepted ?? []).map((a) => `"${a}"`).join(" ou ")}`);
      lines.push("Código corrigido completo:", "```", d.fixedCode, "```");
      break;
    }
    case "fill_blank": {
      const d = parseExerciseData("fill_blank", ex.data);
      lines.push(
        "Respostas aceites por lacuna:",
        ...d.blanks.map((b, i) => `  ${i + 1}. ${b.accepted.map((a) => `"${a}"`).join(" ou ")}`),
      );
      break;
    }
  }
  lines.push(`Explicação escrita pela equipa: ${ex.explanation}`);
  return lines;
}

/** Bloco de contexto estável de um exercício (vai no prompt de sistema, por isso fica em cache). */
export function describeExercise(ex: ContextExercise, place: { hobbyName: string; lessonTitle: string }): string {
  const hints = stringList(ex.hints);
  return [
    "CONTEXTO DO EXERCÍCIO (dado pela app)",
    `Passatempo: ${place.hobbyName}`,
    `Lição: ${place.lessonTitle}`,
    ...describePublicPart(ex),
    hints.length > 0
      ? `Pistas escritas pela equipa (a pessoa pode revelá-las no painel; não as repitas à letra): ${hints.map((h, i) => `${i + 1}) ${h}`).join(" ")}`
      : "Este exercício não tem pistas escritas pela equipa.",
    "",
    "SOLUÇÃO — CONFIDENCIAL (segue as regras sobre a solução)",
    ...describeSolution(ex),
  ].join("\n");
}

function gradeSafely(ex: ContextExercise, answer: unknown): GradeResult | null {
  try {
    return gradeExercise(ex, answer);
  } catch (error) {
    if (error instanceof InvalidAnswerError) return null;
    throw error;
  }
}

function mark(ok: boolean | undefined) {
  return ok === undefined ? "" : ok ? " ✓" : " ✗";
}

/**
 * Descreve a última resposta guardada (ExerciseProgress.lastAnswer), recorrigida agora no servidor,
 * para que o assistente aponte o erro concreto. Null se não houver resposta válida.
 */
export function describeAnswer(ex: ContextExercise, answer: unknown): string | null {
  if (answer === null || answer === undefined) return null;
  const graded = gradeSafely(ex, answer);
  if (!graded) return null;
  const a = answer as Record<string, unknown>;
  const lines: string[] = [];
  switch (ex.type) {
    case "multiple_choice": {
      const d = parseExerciseData("multiple_choice", ex.data);
      const selected = stringList(a.selected);
      lines.push(
        "Escolheu:",
        ...selected.map((id) => `  - ${optionLabel(d.options, id)}${mark(d.correct.includes(id))}`),
      );
      const missing = d.correct.filter((id) => !selected.includes(id));
      if (d.multiple && missing.length > 0) lines.push(`Faltou escolher ${missing.length} opção(ões) certa(s).`);
      break;
    }
    case "order_steps": {
      const d = parseExerciseData("order_steps", ex.data);
      const order = stringList(a.order);
      lines.push(
        "Ordem que enviou (✓ = posição certa):",
        ...order.map((id, i) => `  ${i + 1}. ${d.steps.find((s) => s.id === id)?.text ?? id}${mark(graded.parts?.[i])}`),
      );
      break;
    }
    case "predict_output":
    case "fix_snippet": {
      const d = parseExerciseData(ex.type, ex.data) as ExerciseDataMap["predict_output"] | ExerciseDataMap["fix_snippet"];
      if (d.mode === "choice") lines.push(`Escolheu: ${optionLabel(d.options, typeof a.selected === "string" ? a.selected : undefined)}`);
      else lines.push(`Escreveu: "${typeof a.text === "string" ? a.text : ""}"`);
      break;
    }
    case "fill_blank": {
      const values = stringList(a.values);
      lines.push("Preencheu as lacunas assim:", ...values.map((v, i) => `  ${i + 1}. "${v}"${mark(graded.parts?.[i])}`));
      break;
    }
  }
  lines.push(`Resultado: ${graded.correct ? "certo" : "errado"}.`);
  if (graded.feedback) lines.push(`Comentário da equipa para a opção escolhida: ${graded.feedback}`);
  return lines.join("\n");
}
