import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "../db";
import { addDays, dateKey, startOfDay } from "../format";
import { PUBLISHED, getHobbyMeta, getPublishedHobby } from "../learning/catalog";
import { notify } from "./notifications";

// ---------- Desafios "Crescer Juntos" ----------
// Desafios coletivos feitos dentro da app: cada um aponta para um passatempo publicado e pede
// N exercícios resolvidos (ou uma lição concluída) dentro da janela do desafio. O progresso é
// sempre calculado a partir da atividade real (ExerciseProgress.solvedAt / LessonProgress.completedAt).
// Sem rankings e sem pressão: participa quem quer e cada passo conta.

export type ChallengeGoal = { kind: "exercises"; count: number } | { kind: "lesson" };

export type ChallengeTemplate = {
  key: string;
  title: string;
  description: string;
  emoji: string;
  /** Slug de um passatempo (só é usado enquanto estiver publicado). */
  hobbySlug: string;
  goal: ChallengeGoal;
  durationDays: number;
};

/** Lista curada (rotativa). O slug real é `<key>-<AAAA-MM-DD>`. */
export const CHALLENGE_TEMPLATES: ChallengeTemplate[] = [
  {
    key: "semana-de-scripting-roblox",
    title: "Semana de scripting em Roblox",
    description:
      "Cinco exercícios de Roblox Developing ao longo da semana. Um por dia chega — lê o código com calma, experimenta e usa as pistas sem vergonha.",
    emoji: "🧱",
    hobbySlug: "roblox-developing",
    goal: { kind: "exercises", count: 5 },
    durationDays: 7,
  },
  {
    key: "uma-licao-de-programacao",
    title: "Uma lição de Programação até ao fim",
    description:
      "Escolhe a lição em que estás e leva-a até ao fim. Cada exercício resolvido é um passo; a lição concluída é o desafio cumprido.",
    emoji: "💻",
    hobbySlug: "programming",
    goal: { kind: "lesson" },
    durationDays: 7,
  },
  {
    key: "tres-exercicios-arte-digital",
    title: "Três exercícios de Arte Digital",
    description:
      "Camadas, cor, composição: resolve três exercícios de Arte Digital e repara no que muda na forma como olhas para uma imagem.",
    emoji: "🎨",
    hobbySlug: "digital-art",
    goal: { kind: "exercises", count: 3 },
    durationDays: 5,
  },
  {
    key: "licao-de-producao-musical",
    title: "Conclui uma lição de Produção Musical",
    description:
      "Ritmo, sons e estrutura, um exercício de cada vez. Termina uma lição do percurso de Produção Musical durante o desafio.",
    emoji: "🎧",
    hobbySlug: "music-production",
    goal: { kind: "lesson" },
    durationDays: 7,
  },
  {
    key: "quatro-exercicios-fotografia",
    title: "Quatro exercícios de Fotografia",
    description:
      "Luz, exposição e enquadramento. Resolve quatro exercícios de Fotografia e consolida o que já aprendeste.",
    emoji: "📷",
    hobbySlug: "photography",
    goal: { kind: "exercises", count: 4 },
    durationDays: 7,
  },
  {
    key: "licao-de-desenvolvimento-de-jogos",
    title: "Uma lição de Desenvolvimento de Jogos",
    description:
      "Mecânicas, ciclos de jogo e lógica: conclui uma lição do percurso de Desenvolvimento de Jogos dentro do prazo.",
    emoji: "🎮",
    hobbySlug: "game-development",
    goal: { kind: "lesson" },
    durationDays: 7,
  },
  {
    key: "tres-exercicios-escrita",
    title: "Três exercícios de Escrita",
    description:
      "Frases mais claras, ritmo e escolha de palavras. Resolve três exercícios de Escrita — curtos, mas cheios de prática.",
    emoji: "✍️",
    hobbySlug: "writing",
    goal: { kind: "exercises", count: 3 },
    durationDays: 5,
  },
  {
    key: "licao-de-edicao-de-video",
    title: "Conclui uma lição de Edição de Vídeo",
    description:
      "Cortes, ritmo e transições, sem sair da app. Termina uma lição do percurso de Edição de Vídeo durante o desafio.",
    emoji: "🎬",
    hobbySlug: "video-editing",
    goal: { kind: "lesson" },
    durationDays: 7,
  },
  {
    key: "quatro-exercicios-modelacao-3d",
    title: "Quatro exercícios de Modelação 3D",
    description:
      "Formas, vértices e atalhos: resolve quatro exercícios de Modelação 3D e ganha confiança com os conceitos base.",
    emoji: "🧊",
    hobbySlug: "3d-modelling",
    goal: { kind: "exercises", count: 4 },
    durationDays: 7,
  },
  {
    key: "tres-exercicios-marcenaria",
    title: "Três exercícios de Marcenaria",
    description:
      "Segurança, medidas e encaixes. Resolve três exercícios de Marcenaria — tudo na app, sem precisar de ferramentas à mão.",
    emoji: "🪚",
    hobbySlug: "woodworking",
    goal: { kind: "exercises", count: 3 },
    durationDays: 5,
  },
  {
    key: "licao-de-roblox",
    title: "Uma lição de Roblox Developing",
    description:
      "Escolhe a lição em que estás no percurso de Roblox Developing e conclui-a. Sem pressa: dez dias para cada exercício ter o seu tempo.",
    emoji: "🚀",
    hobbySlug: "roblox-developing",
    goal: { kind: "lesson" },
    durationDays: 10,
  },
];

/** Número mínimo de desafios ativos em simultâneo. */
const MIN_ACTIVE = 2;
const DAY_MS = 24 * 60 * 60 * 1000;

export function templateOf(slug: string) {
  return CHALLENGE_TEMPLATES.find((t) => slug === t.key || slug.startsWith(`${t.key}-`)) ?? null;
}

/** Chave do modelo a partir do slug (`<key>-AAAA-MM-DD`), ou null se não for de um modelo. */
export function templateKeyOf(slug: string) {
  return templateOf(slug)?.key ?? null;
}

/** Objetivo do desafio (vem do modelo em código). Null para desafios sem modelo conhecido. */
export function challengeGoalOf(slug: string): ChallengeGoal | null {
  return templateOf(slug)?.goal ?? null;
}

/** Quantos passos tem o objetivo (exercícios a resolver ou 1 lição). */
export function goalTarget(goal: ChallengeGoal) {
  return goal.kind === "exercises" ? goal.count : 1;
}

/** "Resolve 5 exercícios de Roblox Developing" / "Conclui uma lição de Programação". */
export function goalLabel(goal: ChallengeGoal, hobbyName: string) {
  if (goal.kind === "lesson") return `Conclui uma lição de ${hobbyName}`;
  return `Resolve ${goal.count} ${goal.count === 1 ? "exercício" : "exercícios"} de ${hobbyName}`;
}

/** "2 de 5 exercícios" / "0 de 1 lição". */
export function progressLabel(goal: ChallengeGoal, done: number) {
  const target = goalTarget(goal);
  const n = Math.min(done, target);
  if (goal.kind === "lesson") return `${n} de 1 lição`;
  return `${n} de ${target} ${target === 1 ? "exercício" : "exercícios"}`;
}

export function activeChallengeWhere(now = new Date()): Prisma.ChallengeWhereInput {
  return { startsAt: { lte: now }, endsAt: { gt: now } };
}

export function isChallengeActive(c: { startsAt: Date; endsAt: Date }, now = new Date()) {
  return c.startsAt <= now && c.endsAt > now;
}

/** Dias que faltam (arredondado para cima; 0 se já terminou). */
export function challengeDaysLeft(endsAt: Date, now = new Date()) {
  return Math.max(0, Math.ceil((endsAt.getTime() - now.getTime()) / DAY_MS));
}

/** Último dia do desafio (o fim é exclusivo: meia-noite do dia seguinte). */
export function challengeLastDay(endsAt: Date) {
  return new Date(endsAt.getTime() - 1);
}

/** "Terminou", "Último dia" ou "N dias". */
export function daysLeftLabel(endsAt: Date, now = new Date()) {
  if (endsAt <= now) return "Terminou";
  const d = challengeDaysLeft(endsAt, now);
  return d <= 1 ? "Último dia" : `${d} dias`;
}

export function participantsLabel(n: number) {
  return `${n} ${n === 1 ? "participante" : "participantes"}`;
}

/** O modelo só pode ser usado se o passatempo estiver publicado e tiver conteúdo suficiente. */
async function templateIsPlayable(t: ChallengeTemplate) {
  const hobby = await getPublishedHobby(t.hobbySlug);
  if (!hobby) return false;
  const exercises = await db.exercise.count({
    where: { status: PUBLISHED, lesson: { status: PUBLISHED, hobbyId: hobby.id } },
  });
  return exercises >= goalTarget(t.goal);
}

/**
 * Garante que há pelo menos MIN_ACTIVE desafios a decorrer.
 * Cria os seguintes da lista (rotação), com slug único por data. Idempotente e seguro em corrida.
 */
export async function ensureActiveChallenges(now = new Date()) {
  const active = (await db.challenge.findMany({ where: activeChallengeWhere(now), select: { slug: true } })).filter(
    (c) => templateKeyOf(c.slug) !== null,
  );
  if (active.length >= MIN_ACTIVE) return;

  const activeKeys = new Set(active.map((c) => templateKeyOf(c.slug)));
  const activeHobbies = new Set(active.map((c) => templateOf(c.slug)?.hobbySlug));
  const latest = await db.challenge.findMany({ orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 20, select: { slug: true } });
  const lastKey = latest.map((c) => templateKeyOf(c.slug)).find((k) => k !== null) ?? null;
  const lastIndex = lastKey ? CHALLENGE_TEMPLATES.findIndex((t) => t.key === lastKey) : -1;

  const needed = MIN_ACTIVE - active.length;
  const picks: ChallengeTemplate[] = [];
  for (let step = 1; step <= CHALLENGE_TEMPLATES.length && picks.length < needed; step++) {
    const t = CHALLENGE_TEMPLATES[(lastIndex + step) % CHALLENGE_TEMPLATES.length]!;
    if (activeKeys.has(t.key) || activeHobbies.has(t.hobbySlug)) continue;
    if (picks.some((p) => p.hobbySlug === t.hobbySlug)) continue;
    if (!(await templateIsPlayable(t))) continue;
    picks.push(t);
  }

  // Os desafios começam à meia-noite de Lisboa (o servidor pode estar noutro fuso, ex.: UTC).
  const start = startOfDay(now);
  for (const t of picks) {
    const slug = `${t.key}-${dateKey(start)}`;
    try {
      await db.challenge.upsert({
        where: { slug },
        update: {},
        create: {
          slug,
          title: t.title,
          description: t.description,
          emoji: t.emoji,
          interestSlug: t.hobbySlug,
          startsAt: start,
          // Fim exclusivo: meia-noite (em Lisboa) do dia seguinte ao último.
          endsAt: addDays(start, t.durationDays),
        },
      });
    } catch (e) {
      // Outro pedido criou o mesmo desafio ao mesmo tempo.
      if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")) throw e;
    }
  }
}

// ---------- Progresso real ----------

type ChallengeWindow = { id: string; slug: string; title: string; emoji: string; interestSlug: string | null; startsAt: Date; endsAt: Date };

export type ChallengeProgress = { done: number; target: number; completedAt: Date | null };

/**
 * Progresso das pessoas inscritas num desafio, calculado só com atividade real dentro da janela.
 * Com `userId`, só dessa pessoa. Devolve um mapa userId → passos feitos + quando atingiu o objetivo.
 */
async function computeProgress(challenge: ChallengeWindow, userId?: string) {
  const goal = challengeGoalOf(challenge.slug);
  const out = new Map<string, { done: number; reachedAt: Date | null }>();
  if (!goal || !challenge.interestSlug) return out;
  const participant = userId
    ? { userId, user: { challengeEntries: { some: { challengeId: challenge.id } } } }
    : { user: { challengeEntries: { some: { challengeId: challenge.id } } } };
  const window = { gte: challenge.startsAt, lt: challenge.endsAt };
  const hobby = { slug: challenge.interestSlug };
  const target = goalTarget(goal);

  const events =
    goal.kind === "exercises"
      ? (
          await db.exerciseProgress.findMany({
            where: { ...participant, solvedAt: window, exercise: { lesson: { hobby } } },
            orderBy: { solvedAt: "asc" },
            select: { userId: true, solvedAt: true },
          })
        ).map((r) => ({ userId: r.userId, at: r.solvedAt! }))
      : (
          await db.lessonProgress.findMany({
            where: { ...participant, completedAt: window, lesson: { hobby } },
            orderBy: { completedAt: "asc" },
            select: { userId: true, completedAt: true },
          })
        ).map((r) => ({ userId: r.userId, at: r.completedAt! }));

  for (const e of events) {
    const entry = out.get(e.userId) ?? { done: 0, reachedAt: null };
    entry.done += 1;
    if (entry.done === target) entry.reachedAt = e.at;
    out.set(e.userId, entry);
  }
  return out;
}

/**
 * Atualiza `completedAt` de quem atingiu o objetivo (e avisa a pessoa uma vez).
 * Devolve o progresso calculado. Seguro de chamar em cada visita.
 */
async function syncChallenge(challenge: ChallengeWindow, userId?: string) {
  const progress = await computeProgress(challenge, userId);
  const reached = [...progress.entries()].filter(([, p]) => p.reachedAt);
  if (reached.length > 0) {
    const pending = await db.challengeParticipant.findMany({
      where: { challengeId: challenge.id, completedAt: null, userId: { in: reached.map(([id]) => id) } },
      select: { userId: true, joinedAt: true },
    });
    for (const p of pending) {
      const reachedAt = progress.get(p.userId)!.reachedAt!;
      const completedAt = reachedAt > p.joinedAt ? reachedAt : p.joinedAt;
      const updated = await db.challengeParticipant.updateMany({
        where: { challengeId: challenge.id, userId: p.userId, completedAt: null },
        data: { completedAt },
      });
      if (updated.count > 0) {
        await notify({
          userId: p.userId,
          type: "challenge",
          message: `${challenge.emoji} Concluíste o desafio “${challenge.title}”. Boa!`,
        });
      }
    }
  }
  return progress;
}

const windowSelect = { id: true, slug: true, title: true, emoji: true, interestSlug: true, startsAt: true, endsAt: true } as const;

/**
 * Revê os desafios em que a pessoa está inscrita e ainda não concluiu (chamar depois de resolver
 * um exercício ou concluir uma lição).
 */
export async function syncUserChallenges(userId: string, now = new Date()) {
  // Desafios terminados há mais de um mês ficam como estão (a janela de cada desafio é fixa).
  const open = await db.challenge.findMany({
    where: { endsAt: { gt: addDays(now, -31) }, participants: { some: { userId, completedAt: null } } },
    select: windowSelect,
  });
  for (const c of open) await syncChallenge(c, userId);
}

// ---------- Listas e detalhe ----------

export type ChallengeHobby = { slug: string; name: string; emoji: string; published: boolean };

export type ChallengeSummary = {
  id: string;
  slug: string;
  title: string;
  description: string;
  emoji: string;
  hobby: ChallengeHobby | null;
  goal: ChallengeGoal | null;
  /** Objetivo em texto ("Resolve 5 exercícios de …"); null se o desafio não tiver modelo. */
  goalText: string | null;
  startsAt: Date;
  endsAt: Date;
  participantCount: number;
  completedCount: number;
  joined: boolean;
  /** Progresso de quem vê (só quando está inscrito). */
  mine: ChallengeProgress | null;
};

async function hobbyOf(slug: string | null): Promise<ChallengeHobby | null> {
  if (!slug) return null;
  const published = await getPublishedHobby(slug);
  if (published) return { slug, name: published.name, emoji: published.emoji, published: true };
  const meta = await getHobbyMeta(slug);
  return { slug, name: meta.name, emoji: meta.emoji, published: false };
}

/**
 * Resumo de um desafio para quem vê. Se a pessoa estiver inscrita, sincroniza primeiro a sua
 * conclusão (atividade real) e só depois conta quem concluiu.
 */
async function summarize(
  c: ChallengeWindow & { description: string },
  viewerId: string,
  participantCount: number,
  joined: boolean,
): Promise<ChallengeSummary> {
  const goal = challengeGoalOf(c.slug);
  const [hobby, progress] = await Promise.all([
    hobbyOf(c.interestSlug),
    joined && goal ? syncChallenge(c, viewerId) : Promise.resolve(null),
  ]);
  const [completedCount, row] = await Promise.all([
    db.challengeParticipant.count({ where: { challengeId: c.id, completedAt: { not: null } } }),
    joined
      ? db.challengeParticipant.findUnique({
          where: { challengeId_userId: { challengeId: c.id, userId: viewerId } },
          select: { completedAt: true },
        })
      : Promise.resolve(null),
  ]);
  const mine: ChallengeProgress | null =
    joined && goal
      ? {
          done: Math.min(progress?.get(viewerId)?.done ?? 0, goalTarget(goal)),
          target: goalTarget(goal),
          completedAt: row?.completedAt ?? null,
        }
      : null;
  return {
    id: c.id,
    slug: c.slug,
    title: c.title,
    description: c.description,
    emoji: c.emoji,
    hobby,
    goal,
    goalText: goal && hobby ? goalLabel(goal, hobby.name) : null,
    startsAt: c.startsAt,
    endsAt: c.endsAt,
    participantCount,
    completedCount,
    joined,
    mine,
  };
}

/** Desafios a decorrer (só os que têm objetivo dentro da app), os que terminam primeiro à frente. */
export async function getActiveChallenges(viewerId: string, now = new Date()): Promise<ChallengeSummary[]> {
  const rows = (
    await db.challenge.findMany({
      where: activeChallengeWhere(now),
      orderBy: [{ endsAt: "asc" }, { id: "asc" }],
      include: {
        _count: { select: { participants: true } },
        participants: { where: { userId: viewerId }, select: { userId: true } },
      },
    })
  ).filter((c) => challengeGoalOf(c.slug) !== null);
  return Promise.all(rows.map((c) => summarize(c, viewerId, c._count.participants, c.participants.length > 0)));
}

/** O desafio principal para destacar: aquele em que a pessoa participa, senão o que termina primeiro. */
export function pickFeaturedChallenge(list: ChallengeSummary[]) {
  return [...list].sort((a, b) => Number(b.joined) - Number(a.joined) || a.endsAt.getTime() - b.endsAt.getTime())[0] ?? null;
}

/** Detalhe de um desafio com algumas pessoas participantes (reais, que se inscreveram). */
export async function getChallengeDetail(slug: string, viewerId: string, avatars = 8) {
  if (!slug || slug.length > 120) return null;
  const challenge = await db.challenge.findUnique({
    where: { slug },
    include: { _count: { select: { participants: true, posts: true } } },
  });
  if (!challenge) return null;
  // Atualiza quem já atingiu o objetivo (atividade real dentro da janela).
  await syncChallenge(challenge);
  const [mine, participants] = await Promise.all([
    db.challengeParticipant.findUnique({
      where: { challengeId_userId: { challengeId: challenge.id, userId: viewerId } },
      select: { joinedAt: true },
    }),
    db.challengeParticipant.findMany({
      where: { challengeId: challenge.id },
      orderBy: [{ joinedAt: "desc" }],
      take: avatars,
      select: { completedAt: true, user: { select: { id: true, name: true, avatarColor: true } } },
    }),
  ]);
  const summary = await summarize(challenge, viewerId, challenge._count.participants, Boolean(mine));
  return {
    challenge: summary,
    postCount: challenge._count.posts,
    participants: participants.map((p) => ({ ...p.user, completed: Boolean(p.completedAt) })),
  };
}

export type ChallengeActionResult = { ok: true; joined: boolean } | { ok: false; error: string };

/** Entra num desafio a decorrer (idempotente). */
export async function joinChallenge(userId: string, slug: string, now = new Date()): Promise<ChallengeActionResult> {
  const challenge = await db.challenge.findUnique({ where: { slug }, select: windowSelect });
  if (!challenge || !challengeGoalOf(challenge.slug)) return { ok: false, error: "Este desafio já não existe." };
  if (!isChallengeActive(challenge, now)) return { ok: false, error: "Este desafio já terminou. Espreita os que estão a decorrer." };
  if (!challenge.interestSlug || !(await getPublishedHobby(challenge.interestSlug))) {
    return { ok: false, error: "O passatempo deste desafio já não está disponível." };
  }
  try {
    await db.challengeParticipant.create({ data: { challengeId: challenge.id, userId } });
  } catch (e) {
    if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")) throw e;
  }
  // O que já foi feito dentro da janela conta: pode concluir logo ao entrar.
  await syncChallenge(challenge, userId);
  return { ok: true, joined: true };
}

/** Sai de um desafio. Quem já o concluiu mantém a participação (é parte da sua evolução). */
export async function leaveChallenge(userId: string, slug: string): Promise<ChallengeActionResult> {
  const challenge = await db.challenge.findUnique({ where: { slug }, select: { id: true } });
  if (!challenge) return { ok: false, error: "Este desafio já não existe." };
  const mine = await db.challengeParticipant.findUnique({
    where: { challengeId_userId: { challengeId: challenge.id, userId } },
    select: { completedAt: true },
  });
  if (!mine) return { ok: true, joined: false };
  if (mine.completedAt) return { ok: false, error: "Já concluíste este desafio — a tua participação fica guardada." };
  await db.challengeParticipant.deleteMany({ where: { challengeId: challenge.id, userId } });
  return { ok: true, joined: false };
}
