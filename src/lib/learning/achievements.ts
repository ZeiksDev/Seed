// Conquistas automáticas. Celebram evolução real, nunca sequências de dias.
export type AchievementDef = { key: string; title: string; emoji: string; description: string };

export const ACHIEVEMENTS: AchievementDef[] = [
  { key: "planted", title: "Plantaste a semente", emoji: "🌱", description: "Começaste a tua jornada na Seed." },
  { key: "first-exercise", title: "Primeiro exercício resolvido", emoji: "🥇", description: "Resolveste o teu primeiro desafio." },
  { key: "exercises-10", title: "10 exercícios resolvidos", emoji: "🌿", description: "A prática está a ganhar raízes." },
  { key: "exercises-30", title: "30 exercícios resolvidos", emoji: "🌳", description: "Já há uma árvore a crescer aqui." },
  { key: "first-lesson", title: "Primeira lição concluída", emoji: "🪜", description: "Avançaste no teu percurso." },
  { key: "lessons-5", title: "5 lições concluídas", emoji: "🧭", description: "O percurso está a ganhar forma." },
  { key: "first-hobby-path", title: "Percurso inicial completo", emoji: "🏁", description: "Terminaste todas as lições de um passatempo." },
  { key: "persistent", title: "Não desististe", emoji: "💪", description: "Acertaste num exercício depois de várias tentativas." },
  { key: "first-post", title: "Primeira publicação", emoji: "💬", description: "Partilhaste algo com a comunidade." },
  { key: "first-showcase", title: "Primeira publicação na Montra", emoji: "🏆", description: "Mostraste aquilo que criaste." },
  { key: "first-question", title: "Primeira pergunta", emoji: "❓", description: "Pedir ajuda também é aprender." },
  { key: "first-project", title: "Primeiro projeto iniciado", emoji: "📁", description: "Começaste um projeto teu." },
  { key: "first-project-finished", title: "Terminaste o teu primeiro projeto", emoji: "🎉", description: "Do início ao fim. Isso é enorme." },
  { key: "helped-1", title: "Ajudaste alguém", emoji: "🤝", description: "Respondeste a alguém da comunidade." },
  { key: "helped-5", title: "Ajudaste 5 pessoas na comunidade", emoji: "🤝", description: "A tua experiência está a ajudar outros." },
  { key: "solution", title: "A tua resposta resolveu um problema", emoji: "💡", description: "Alguém marcou a tua resposta como solução." },
  { key: "first-challenge", title: "Primeiro desafio Crescer Juntos", emoji: "🔥", description: "Juntaste-te a um desafio coletivo." },
  { key: "new-interest", title: "Novo passatempo plantado", emoji: "🌼", description: "Começaste a explorar outra área." },
];

export function getAchievement(key: string) {
  return ACHIEVEMENTS.find((a) => a.key === key);
}
