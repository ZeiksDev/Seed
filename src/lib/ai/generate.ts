import "server-only";
import { z } from "zod";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { FALLBACK_BETA, INTERACTIVE_REQUEST, MENTOR_MODEL, describeAIError, getAnthropic, isAIEnabled } from "./client";

// Geração de conteúdo com IA (exercícios e percursos) através de structured outputs.
// Devolve sempre null em caso de falha: quem chama recorre ao conteúdo curado.

const EXPERIENCE_LABEL: Record<string, string> = {
  none: "a começar do zero",
  some: "já experimentou um pouco",
  experienced: "já tem alguma experiência",
};

const WEEKLY_LABEL: Record<string, string> = {
  "1-2": "1-2 horas por semana",
  "3-5": "3-5 horas por semana",
  "6-10": "6-10 horas por semana",
  "10+": "mais de 10 horas por semana",
};

const GOAL_LABEL: Record<string, string> = {
  fun: "divertir-se a criar",
  finish_project: "terminar um projeto",
  portfolio: "construir um portefólio",
  career: "seguir uma carreira",
};

const GENERATOR_SYSTEM = `Crias conteúdo de aprendizagem para a Seed, uma aplicação que ajuda pessoas a aprender a criar coisas ao seu ritmo.
Escreves sempre em português europeu (de Portugal), tratando a pessoa por "tu", com frases curtas, calorosas e concretas.
Princípios: aprender fazendo; exercícios práticos e pequenos; liberdade em vez de pressão; nunca culpabilizar; sem sequências de dias nem pontos.
Os exercícios seguem sempre o ciclo da Seed: Aprender → Experimentar → Criar → Partilhar → Refletir.`;

// Esquemas enviados à API (simples: sem limites numéricos, que validamos depois com zod).
const ExerciseOutput = z.object({
  title: z.string().describe("Título curto e motivador, até 60 caracteres"),
  objective: z.string().describe("Uma frase: o que a pessoa vai conseguir fazer no fim"),
  learn: z.string().describe("Explicação do conceito em 2 a 5 frases simples"),
  steps: z.array(z.string()).describe("3 ou 4 passos práticos para experimentar, cada um numa frase"),
  createPrompt: z.string().describe("Desafio para a fase Criar: algo pequeno e concreto para fazer"),
  reflectPrompt: z.string().describe("Uma pergunta de reflexão sobre o que aprendeu"),
  hints: z
    .array(z.string())
    .describe("Exatamente 3 pistas progressivas: 1) causa possível a observar, 2) pista concreta, 3) experiência para testar"),
  durationMin: z.number().describe("Duração estimada em minutos, entre 10 e 45"),
});

const ExerciseStrict = z.object({
  title: z.string().trim().min(3).max(80),
  objective: z.string().trim().min(5).max(300),
  learn: z.string().trim().min(10).max(1200),
  steps: z.array(z.string().trim().min(3).max(300)).min(3).max(5),
  createPrompt: z.string().trim().min(5).max(500),
  reflectPrompt: z.string().trim().min(5).max(300),
  hints: z.array(z.string().trim().min(3).max(400)).min(3),
  durationMin: z.number(),
});

export type GeneratedExercise = {
  title: string;
  objective: string;
  learn: string;
  steps: string[];
  createPrompt: string;
  reflectPrompt: string;
  hints: [string, string, string];
  durationMin: number;
};

/** Gera um exercício novo para uma etapa do percurso. Null se a IA estiver desligada ou falhar. */
export async function generateExercise(input: {
  interestName: string;
  stageTitle: string;
  stageDescription: string;
  experience: string;
  previousTitles: string[];
}): Promise<GeneratedExercise | null> {
  if (!isAIEnabled()) return null;
  const previous = input.previousTitles.length
    ? `Exercícios que a pessoa já fez ou tem nesta área (não repitas): ${input.previousTitles.slice(-15).map((t) => `"${t}"`).join(", ")}.`
    : "É o primeiro exercício gerado para esta pessoa nesta área.";

  try {
    const response = await getAnthropic().beta.messages.parse(
      {
        model: MENTOR_MODEL,
        max_tokens: 4000,
        betas: [FALLBACK_BETA],
        fallbacks: "default",
        system: GENERATOR_SYSTEM,
        output_config: { effort: "low", format: betaZodOutputFormat(ExerciseOutput) },
        messages: [
          {
            role: "user",
            content: `Cria UM exercício prático para esta pessoa.
- Interesse: ${input.interestName}
- Etapa do percurso: "${input.stageTitle}" — ${input.stageDescription || "sem descrição"}
- Experiência: ${EXPERIENCE_LABEL[input.experience] ?? "a começar"}
${previous}
O exercício deve caber numa sessão curta, poder ser feito com o que a pessoa já tem, e terminar com algo concreto que possa partilhar.`,
          },
        ],
      },
      // Alguém está à espera: limite curto e sem novas tentativas (falhar → conteúdo curado).
      { ...INTERACTIVE_REQUEST },
    );
    if (response.stop_reason === "refusal") return null;
    const parsed = ExerciseStrict.safeParse(response.parsed_output);
    if (!parsed.success) return null;
    const d = parsed.data;
    return {
      ...d,
      steps: d.steps.slice(0, 4),
      hints: [d.hints[0]!, d.hints[1]!, d.hints[2]!],
      durationMin: Math.min(60, Math.max(5, Math.round(d.durationMin))),
    };
  } catch (error) {
    console.error(`[seed:ai] Falha ao gerar exercício: ${describeAIError(error)}`);
    return null;
  }
}

const RoadmapOutput = z.object({
  estimatedMonths: z.number().describe("Meses estimados para completar o percurso, entre 3 e 24"),
  stages: z
    .array(
      z.object({
        title: z.string().describe("Nome curto da etapa, até 40 caracteres"),
        description: z.string().describe("Uma frase sobre o que se aprende nesta etapa"),
      }),
    )
    .describe("Entre 5 e 7 etapas, da mais básica à mais avançada"),
});

const RoadmapStrict = z.object({
  estimatedMonths: z.number(),
  stages: z
    .array(z.object({ title: z.string().trim().min(2).max(60), description: z.string().trim().min(5).max(300) }))
    .min(5),
});

export type GeneratedRoadmap = { estimatedMonths: number; stages: { title: string; description: string }[] };

/** Gera um percurso (5-7 etapas) para um interesse personalizado. Null se a IA estiver desligada ou falhar. */
export async function generateRoadmap(input: {
  interestName: string;
  experience: string;
  weeklyTime: string | null;
  goals: string[];
}): Promise<GeneratedRoadmap | null> {
  if (!isAIEnabled()) return null;
  const goals = input.goals.map((g) => GOAL_LABEL[g]).filter(Boolean);
  try {
    const response = await getAnthropic().beta.messages.parse(
      {
        model: MENTOR_MODEL,
        max_tokens: 3000,
        betas: [FALLBACK_BETA],
        fallbacks: "default",
        system: GENERATOR_SYSTEM,
        output_config: { effort: "low", format: betaZodOutputFormat(RoadmapOutput) },
        messages: [
          {
            role: "user",
            content: `Cria um percurso de aprendizagem flexível para alguém que quer aprender "${input.interestName}".
- Experiência: ${EXPERIENCE_LABEL[input.experience] ?? "a começar"}
- Tempo disponível: ${(input.weeklyTime && WEEKLY_LABEL[input.weeklyTime]) || "não indicado"}
- Objetivos: ${goals.length ? goals.join(", ") : "não indicados"}
O percurso tem entre 5 e 7 etapas, começa sempre pelo mais básico e a última etapa deve ser criar um projeto próprio completo. É uma orientação, não uma obrigação.`,
          },
        ],
      },
      // Alguém está à espera: limite curto e sem novas tentativas (falhar → conteúdo curado).
      { ...INTERACTIVE_REQUEST },
    );
    if (response.stop_reason === "refusal") return null;
    const parsed = RoadmapStrict.safeParse(response.parsed_output);
    if (!parsed.success) return null;
    return {
      estimatedMonths: Math.min(36, Math.max(2, Math.round(parsed.data.estimatedMonths))),
      stages: parsed.data.stages.slice(0, 7),
    };
  } catch (error) {
    console.error(`[seed:ai] Falha ao gerar percurso: ${describeAIError(error)}`);
    return null;
  }
}
