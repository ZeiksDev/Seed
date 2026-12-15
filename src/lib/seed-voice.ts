// A voz da mascote: frases curtas, calorosas, nunca culpabilizantes.
// Princípio: "Bem-vindo de volta!" em vez de "Perdeste a tua sequência".
import type { SeedPersonality } from "./types";
import { calendarParts } from "./format";

type Lines = Record<SeedPersonality, string[]>;

const HOME_PROMPTS: Lines = {
  curious: ["O que gostarias de criar hoje?", "Que tal descobrirmos algo novo hoje?", "Tenho curiosidade: o que te apetece experimentar?"],
  fun: ["O que vamos inventar hoje? 😄", "Bora criar alguma coisa gira?", "Hoje cheira-me a ideia nova!"],
  calm: ["O que gostarias de criar hoje?", "Sem pressa. O que te apetece fazer?", "Um passo pequeno já conta."],
  energetic: ["Vamos a isso! O que criamos hoje?", "Energia no máximo! Por onde começamos?", "Hoje é um bom dia para fazer acontecer!"],
};

const ONBOARDING_INTEREST: Lines = {
  curious: ["Ótimas escolhas! Não há respostas erradas — só sementes para plantar."],
  fun: ["Ótimas escolhas! Não há respostas erradas — só sementes para plantar."],
  calm: ["Ótimas escolhas! Não há respostas erradas — só sementes para plantar."],
  energetic: ["Ótimas escolhas! Não há respostas erradas — só sementes para plantar."],
};

const CELEBRATE: Lines = {
  curious: ["Espera… terminaste mesmo?! Lembro-me de quando isto parecia impossível!", "Que interessante! O que vais experimentar a seguir?"],
  fun: ["ESPERA. Tu terminaste isto?! Isto merece uma dança 💃", "Brutal! Fiquei todo contente."],
  calm: ["Muito bem. Cada passo destes faz diferença.", "Bonito trabalho. Respira e aprecia o que fizeste."],
  energetic: ["SIM! Feito! Isto foi incrível!", "Mais uma! Estás a crescer a olhos vistos!"],
};

const RETURN: Lines = {
  curious: ["Olá! Já passou algum tempo. Os teus projetos continuam aqui. Queres continuar de onde paraste?"],
  fun: ["Olha quem voltou! 🎉 Guardei tudo direitinho. Continuamos?"],
  calm: ["Olá! Já passou algum tempo. Os teus projetos continuam aqui, ao teu ritmo."],
  energetic: ["Voltaste! Que bom! Os teus projetos estão à tua espera!"],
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

/** Frase que recorda o percurso: "Lembras-te de quando…". */
export function memoryLine(input: { monthsCreating: number; firstProjectTitle?: string | null; exercisesDone: number }) {
  if (input.firstProjectTitle && input.monthsCreating >= 1) {
    return `Lembras-te de quando começaste "${input.firstProjectTitle}"? Olha para ti agora!`;
  }
  if (input.exercisesDone >= 3) {
    return `Já fizeste ${input.exercisesDone} exercícios. Lembras-te de quando nem sabias por onde começar?`;
  }
  if (input.exercisesDone >= 1) return "Já deste os primeiros passos. Cada pequeno passo conta!";
  return "Estou contente por estarmos juntos nesta jornada. 🌱";
}
