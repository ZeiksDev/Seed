import "server-only";
import { db } from "@/lib/db";
import { getInterest } from "@/lib/content";
import { firstName } from "@/lib/format";
import { assignNextExercise } from "@/lib/services/roadmap";
import { firstSentence, parseHints, parseSteps } from "@/lib/services/exercise-progress";

const openExerciseInclude = { stage: { select: { order: true, title: true, status: true } } } as const;

/** Margem para considerar que um exercício foi mexido depois de criado (createdAt ≈ updatedAt). */
const TOUCH_MARGIN_MS = 2000;

/**
 * Exercícios por terminar, pela ordem em que fazem sentido no Início:
 * 1. os da etapa em curso antes dos de etapas já concluídas;
 * 2. primeiro os interesses com atividade mais recente (exercício mexido ou concluído);
 * 3. sem atividade nenhuma (ex.: logo a seguir ao onboarding), pela ordem de escolha dos interesses —
 *    o primeiro escolhido é o principal, como promete o ecrã "Está tudo pronto".
 */
async function findOpenExercises(userId: string) {
  const [open, interests, lastCompleted] = await Promise.all([
    db.exercise.findMany({
      where: { userId, completedAt: null },
      orderBy: { updatedAt: "desc" },
      include: openExerciseInclude,
      take: 20,
    }),
    db.userInterest.findMany({ where: { userId }, orderBy: { createdAt: "asc" }, select: { interestSlug: true } }),
    db.exercise.groupBy({
      by: ["interestSlug"],
      where: { userId, completedAt: { not: null } },
      _max: { completedAt: true },
    }),
  ]);
  const interestOrder = new Map(interests.map((i, index) => [i.interestSlug, index]));
  const completedAt = new Map(lastCompleted.map((c) => [c.interestSlug, c._max.completedAt?.getTime() ?? 0]));
  const activity = (e: (typeof open)[number]) => {
    const touched = e.updatedAt.getTime() - e.startedAt.getTime() > TOUCH_MARGIN_MS ? e.updatedAt.getTime() : 0;
    return Math.max(touched, completedAt.get(e.interestSlug) ?? 0);
  };
  const inCurrentStage = (e: (typeof open)[number]) => (!e.stage || e.stage.status === "current" ? 0 : 1);
  return open
    .map((e) => ({ e, current: inCurrentStage(e), activity: activity(e), order: interestOrder.get(e.interestSlug) ?? Infinity }))
    .sort(
      (a, b) =>
        a.current - b.current ||
        b.activity - a.activity ||
        a.order - b.order ||
        a.e.startedAt.getTime() - b.e.startedAt.getTime(),
    )
    .map(({ e }) => e);
}

/**
 * Exercícios em curso. Se não houver nenhum, tenta atribuir o próximo de cada etapa atual
 * (idempotente e seguro em paralelo: assignNextExercise devolve o aberto se já existir).
 * Aqui nunca se chama a IA: o render do Início não deve esperar por ela (isso acontece ao concluir).
 */
export async function getOpenExercises(userId: string) {
  const open = await findOpenExercises(userId);
  if (open.length > 0) return open;
  const stages = await db.roadmapStage.findMany({
    where: { status: "current", roadmap: { userId } },
    select: { id: true },
  });
  if (stages.length === 0) return open;
  let created = 0;
  for (const s of stages) {
    if (await assignNextExercise(userId, s.id, { allowAI: false })) created++;
  }
  return created > 0 ? findOpenExercises(userId) : open;
}

export type OpenExercise = Awaited<ReturnType<typeof findOpenExercises>>[number];

/** Uma dica curta a partir do exercício atual. */
export function tipFor(exercise: OpenExercise | null): string {
  const generic = "Começa pequeno: dez minutos de prática hoje valem mais do que uma hora adiada.";
  if (!exercise) return generic;
  const shorten = (s: string) => firstSentence(s, 110);
  switch (exercise.phase) {
    case "learn":
      return shorten(exercise.learn) || shorten(exercise.objective) || generic;
    case "experiment": {
      const hint = parseHints(exercise.hints)[0];
      if (hint) return shorten(hint);
      const step = parseSteps(exercise.steps).find((s) => !s.done);
      return step ? `Hoje podias: ${shorten(step.text).replace(/^./, (c) => c.toLowerCase())}` : generic;
    }
    case "create":
      return exercise.createPrompt ? shorten(exercise.createPrompt) : "Não precisa de ficar perfeito — o importante é criar.";
    case "share":
      return "Mostrar algo inacabado também ajuda outras pessoas a aprender contigo.";
    case "reflect":
      return exercise.reflectPrompt ? shorten(exercise.reflectPrompt) : "Pensa um minuto no que aprendeste. Uma frase chega.";
    default:
      return generic;
  }
}

function excerpt(text: string, max = 48) {
  const clean = text.trim().replace(/\s+/g, " ");
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

/** Resumo de atividade real da comunidade para o cartão "Comunidade". */
export async function getCommunitySummary(
  userId: string,
  interests: { interestSlug: string; customName: string | null }[],
  unread: number,
): Promise<{ text: string; href: string }> {
  const question = await db.post.findFirst({
    where: { authorId: userId, type: "question" },
    orderBy: { createdAt: "desc" },
    select: { id: true, body: true, _count: { select: { comments: { where: { authorId: { not: userId } } } } } },
  });
  const answers = question?._count.comments ?? 0;
  if (question && answers > 0) {
    return {
      text: `${answers} ${answers === 1 ? "resposta" : "respostas"} à tua pergunta “${excerpt(question.body, 40)}”`,
      href: `/comunidade/${question.id}`,
    };
  }

  if (unread > 0) {
    return {
      text: `Tens ${unread} ${unread === 1 ? "novidade" : "novidades"} à tua espera.`,
      href: "/notificacoes",
    };
  }

  const interestSlugs = interests.map((i) => i.interestSlug);
  if (interestSlugs.length > 0) {
    const latest = await db.post.findFirst({
      where: { authorId: { not: userId }, interestSlug: { in: interestSlugs }, groupId: null },
      orderBy: { createdAt: "desc" },
      select: { id: true, body: true, interestSlug: true, author: { select: { name: true } } },
    });
    if (latest) {
      // Interesses personalizados: o nome que a pessoa escreveu (com acentos), não o reconstruído do slug.
      const customName = interests.find((i) => i.interestSlug === latest.interestSlug)?.customName;
      const interest = getInterest(latest.interestSlug ?? "", customName);
      const body = latest.body.trim() ? `: “${excerpt(latest.body, 40)}”` : "";
      return {
        text: `${firstName(latest.author.name)} partilhou em ${interest.name}${body}`,
        href: `/comunidade/${latest.id}`,
      };
    }
  }

  return {
    text: "Há pessoas a aprender o mesmo que tu. Faz uma pergunta ou partilha uma descoberta.",
    href: "/comunidade",
  };
}
