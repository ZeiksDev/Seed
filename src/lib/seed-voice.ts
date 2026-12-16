// A voz da mascote: frases curtas, calorosas, nunca culpabilizantes.
// Princípio: "Bem-vindo de volta!" em vez de "Perdeste a tua sequência".
import type { SeedPersonality } from "./types";
import { calendarParts } from "./format";

type Lines = Record<SeedPersonality, string[]>;

const HOME_PROMPTS: Lines = {
  curious: ["Que tal descobrirmos algo novo hoje?", "Tenho curiosidade: qual será o próximo exercício?", "Uma lição curta e já ficas a saber mais."],
  fun: ["Bora resolver um desafio? 😄", "Hoje cheira-me a exercício acertado!", "Um exercício rapidinho e vamos dançar."],
  calm: ["Sem pressa. Um exercício de cada vez.", "Um passo pequeno já conta.", "Respira. O próximo desafio espera por ti."],
  energetic: ["Vamos a isso! Próximo desafio!", "Energia no máximo! Por onde começamos?", "Hoje é um bom dia para acabar uma lição!"],
};

const ONBOARDING_INTEREST: Lines = {
  curious: ["Ótimas escolhas! Cada passatempo tem lições curtas com exercícios para resolveres aqui mesmo."],
  fun: ["Boa! Vamos aprender com desafios curtos — nada de trabalhos de casa. 😄"],
  calm: ["Ótimas escolhas. Lições curtas, ao teu ritmo, sem sair da app."],
  energetic: ["Isso! Lições curtas, desafios rápidos e muito para descobrir!"],
};

const CELEBRATE: Lines = {
  curious: ["Espera… terminaste mesmo?! Lembro-me de quando isto parecia impossível!", "Que interessante! O que vais experimentar a seguir?"],
  fun: ["ESPERA. Tu terminaste isto?! Isto merece uma dança 💃", "Brutal! Fiquei todo contente."],
  calm: ["Muito bem. Cada passo destes faz diferença.", "Bonito trabalho. Respira e aprecia o que fizeste."],
  energetic: ["SIM! Feito! Isto foi incrível!", "Mais uma! Estás a crescer a olhos vistos!"],
};

const RETURN: Lines = {
  curious: ["Olá! Já passou algum tempo. O teu progresso ficou guardado. Queres continuar de onde paraste?"],
  fun: ["Olha quem voltou! 🎉 Guardei tudo direitinho. Continuamos?"],
  calm: ["Olá! Já passou algum tempo. O teu percurso continua aqui, ao teu ritmo."],
  energetic: ["Voltaste! Que bom! O próximo exercício está à tua espera!"],
};

function pick(list: string[], seed = 0) {
  return list[Math.abs(seed) % list.length]!;
}

function personality(p: string): SeedPersonality {
  return (["curious", "fun", "calm", "energetic"].includes(p) ? p : "curious") as SeedPersonality;
}

/** Semente determinística por dia, para a frase não mudar a cada refresh. */
export function daySeed(date = new Date()) {
  // Dia no calendário de Lisboa (não no fuso do servidor).
  const { year, month, day } = calendarParts(date);
  return year * 400 + (month - 1) * 31 + day;
}

export function homePrompt(p: string, seed = daySeed()) {
  return pick(HOME_PROMPTS[personality(p)], seed);
}

export function onboardingInterestLine(p: string) {
  return pick(ONBOARDING_INTEREST[personality(p)]);
}

export function celebrateLine(p: string, seed = daySeed()) {
  return pick(CELEBRATE[personality(p)], seed);
}

export function returnLine(p: string) {
  return pick(RETURN[personality(p)]);
}

/** Frase que recorda o percurso real da pessoa: "Lembras-te de quando…". */
export function memoryLine(input: { exercisesSolved: number; lessonsDone: number; firstLessonTitle?: string | null }) {
  if (input.lessonsDone >= 1 && input.firstLessonTitle) {
    return `Lembras-te da lição "${input.firstLessonTitle}"? Hoje já tens ${input.exercisesSolved} ${input.exercisesSolved === 1 ? "exercício resolvido" : "exercícios resolvidos"}.`;
  }
  if (input.exercisesSolved >= 3) {
    return `Já resolveste ${input.exercisesSolved} exercícios. Lembras-te de quando nem sabias por onde começar?`;
  }
  if (input.exercisesSolved >= 1) return "Já deste os primeiros passos. Cada exercício conta!";
  return "Estou contente por estarmos juntos nesta jornada. Quando quiseres, o primeiro exercício espera por ti. 🌱";
}
