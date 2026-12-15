import type { InterestContent } from "../types";

// Conteúdo universal: usado em interesses personalizados ("Outro") e como recurso.
// {interest} é substituído pelo nome do interesse.
const content: InterestContent = {
  roadmap: {
    interestSlug: "universal",
    estimatedMonths: 12,
    stages: [
      { title: "Conhecer as ferramentas de {interest}", description: "Explorar o material e o software sem pressão." },
      { title: "Fundamentos", description: "Os conceitos base que tornam tudo o resto mais fácil." },
      { title: "Primeiros projetos completos", description: "Terminar coisas pequenas do início ao fim." },
      { title: "Desenvolver um estilo próprio", description: "Descobrir o que te distingue." },
      { title: "Um projeto mais ambicioso", description: "Juntar tudo num projeto de que te orgulhes." },
    ],
  },
  exercises: [
    {
    key: "universal.s0.explore-tools",
    interestSlug: "universal",
    stageIndex: 0,
    title: "Explora a tua ferramenta principal",
    objective: "Perder o medo da ferramenta: descobrir 3 funções sem procurar tutoriais primeiro.",
    learn: "Antes de aprender regras, vale a pena brincar. Quando exploras livremente, o cérebro cria um mapa da ferramenta que torna os tutoriais muito mais fáceis de perceber depois.",
    steps: ["Abre a ferramenta e cria algo vazio", "Experimenta 3 funções que nunca usaste", "Anota uma que te surpreendeu"],
    createPrompt: "Cria algo pequeno usando as 3 funções que descobriste.",
    reflectPrompt: "O que foi mais fácil do que esperavas? E o que ainda te confunde?",
    hints: [
      "Começa pelos menus: muitas vezes as funções mais úteis estão escondidas à vista.",
      "Experimenta desfazer (Ctrl/Cmd+Z) sem medo — errar faz parte da exploração.",
      "Escolhe uma função e tenta usá-la de 3 maneiras diferentes. O que muda?",
    ],
    durationMin: 20,
  },
  ],
  activities: [
    {
    key: "universal.observe",
    interestSlug: "universal",
    title: "Observa e anota 5 detalhes",
    shortTitle: "Observa 5 detalhes em 5 min",
    description: "Treina o olhar. Não precisa de ficar bonito.",
    emojis: "👀 📝 ✨",
    minutes: 5,
  },
  ],
};

export default content;
