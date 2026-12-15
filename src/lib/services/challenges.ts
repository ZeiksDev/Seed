import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "../db";

// ---------- Desafios "Crescer Juntos" ----------
// Desafios coletivos de criação. Abertos, sem ranking e sem pressão: participa quem quer,
// entrega quem consegue e cada entrega conta como evolução.

export type ChallengeTemplate = {
  key: string;
  title: string;
  description: string;
  emoji: string;
  interestSlug: string | null;
  durationDays: number;
};

/** Lista curada (rotativa). O slug real é `<key>-<AAAA-MM-DD>`. */
export const CHALLENGE_TEMPLATES: ChallengeTemplate[] = [
  {
    key: "ilustracao-numa-semana",
    title: "Termina uma ilustração numa semana",
    description:
      "Escolhe uma ideia pequena e leva-a até ao fim: esboço, cor e um último detalhe. Não precisa de ser perfeita — precisa de estar terminada. Partilha o processo, não só o resultado.",
    emoji: "🎨",
    interestSlug: "digital-art",
    durationDays: 7,
  },
  {
    key: "som-do-dia-a-dia",
    title: "Recria um som que ouves todos os dias",
    description:
      "A chaleira, o elétrico, a chuva na janela. Grava, sampla ou sintetiza um som do teu quotidiano e transforma-o num pequeno loop ou numa batida.",
    emoji: "🎧",
    interestSlug: "music-production",
    durationDays: 10,
  },
  {
    key: "mini-app-fim-de-semana",
    title: "Constrói uma mini app num fim de semana",
    description:
      "Uma ferramenta minúscula que resolva um problema teu: um contador, uma lista, um gerador de ideias. Começa simples, faz funcionar e só depois melhora.",
    emoji: "💻",
    interestSlug: "programming",
    durationDays: 5,
  },
  {
    key: "mesma-luz-7-dias",
    title: "Uma fotografia por dia durante 7 dias com a mesma luz",
    description:
      "Escolhe uma hora do dia e fotografa sempre a essa hora, durante uma semana. Observa como a mesma luz muda tudo — e como o teu olhar muda com ela.",
    emoji: "📷",
    interestSlug: "photography",
    durationDays: 7,
  },
  {
    key: "colabora-outra-area",
    title: "Colabora com alguém de outra área",
    description:
      "Junta-te a alguém que crie algo diferente de ti: uma ilustração para uma música, um som para um vídeo, uma capa para um conto. Usa as Oportunidades da Comunidade para encontrar parceria.",
    emoji: "🤝",
    interestSlug: null,
    durationDays: 14,
  },
  {
    key: "objeto-3d-da-secretaria",
    title: "Modela um objeto da tua secretária",
    description:
      "Uma caneca, um candeeiro, um auscultador. Observa as formas básicas, constrói-as em 3D e experimenta um material simples. Bónus: mostra a referência ao lado.",
    emoji: "🧊",
    interestSlug: "3d-modelling",
    durationDays: 7,
  },
  {
    key: "historia-em-100-palavras",
    title: "Escreve uma história em 100 palavras",
    description:
      "Início, meio e fim em exatamente cem palavras. Corta, reescreve, troca palavras — descobre o que é mesmo essencial na tua história.",
    emoji: "✍️",
    interestSlug: "writing",
    durationDays: 5,
  },
  {
    key: "um-minuto-de-video",
    title: "Conta um dia teu num vídeo de um minuto",
    description:
      "Filma pequenos momentos ao longo de um dia e monta-os num minuto com ritmo. Experimenta cortes ao som da música e um início que prenda a atenção.",
    emoji: "🎬",
    interestSlug: "video-editing",
    durationDays: 7,
  },
  {
    key: "jogo-de-um-botao",
    title: "Cria um jogo que se joga com um só botão",
    description:
      "Uma única tecla, uma mecânica clara, um pouco de desafio. Protótipo feio é bem-vindo: o objetivo é que alguém consiga jogar e divertir-se.",
    emoji: "🎮",
    interestSlug: "game-development",
    durationDays: 10,
  },
];

/** Número mínimo de desafios ativos em simultâneo. */
const MIN_ACTIVE = 2;
const DAY_MS = 24 * 60 * 60 * 1000;

function dateKey(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Chave do modelo a partir do slug (`<key>-AAAA-MM-DD`), ou null se não for de um modelo. */
export function templateKeyOf(slug: string) {
  return CHALLENGE_TEMPLATES.find((t) => slug === t.key || slug.startsWith(`${t.key}-`))?.key ?? null;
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

/**
 * Garante que há pelo menos MIN_ACTIVE desafios a decorrer.
 * Cria os seguintes da lista (rotação), com slug único por data. Idempotente e seguro em corrida.
 */
export async function ensureActiveChallenges(now = new Date()) {
  const active = await db.challenge.findMany({ where: activeChallengeWhere(now), select: { slug: true } });
  if (active.length >= MIN_ACTIVE) return;

  const activeKeys = new Set(active.map((c) => templateKeyOf(c.slug)).filter((k): k is string => k !== null));
  const latest = await db.challenge.findMany({ orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 20, select: { slug: true } });
  const lastKey = latest.map((c) => templateKeyOf(c.slug)).find((k) => k !== null) ?? null;
  const lastIndex = lastKey ? CHALLENGE_TEMPLATES.findIndex((t) => t.key === lastKey) : -1;

  const needed = MIN_ACTIVE - active.length;
  const picks: ChallengeTemplate[] = [];
  for (let step = 1; step <= CHALLENGE_TEMPLATES.length && picks.length < needed; step++) {
    const t = CHALLENGE_TEMPLATES[(lastIndex + step) % CHALLENGE_TEMPLATES.length]!;
    if (!activeKeys.has(t.key)) picks.push(t);
  }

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
          interestSlug: t.interestSlug,
          startsAt: start,
          endsAt: new Date(start.getTime() + t.durationDays * DAY_MS),
        },
      });
    } catch (e) {
      // Outro pedido criou o mesmo desafio ao mesmo tempo.
      if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")) throw e;
    }
  }
}

export type ChallengeSummary = {
  id: string;
  slug: string;
  title: string;
  description: string;
  emoji: string;
  interestSlug: string | null;
  startsAt: Date;
  endsAt: Date;
  participantCount: number;
  joined: boolean;
  delivered: boolean;
};

/** Desafios a decorrer, os que terminam primeiro à frente. */
export async function getActiveChallenges(viewerId: string, now = new Date()): Promise<ChallengeSummary[]> {
  const rows = await db.challenge.findMany({
    where: activeChallengeWhere(now),
    orderBy: [{ endsAt: "asc" }, { id: "asc" }],
    include: {
      _count: { select: { participants: true } },
      participants: { where: { userId: viewerId }, select: { completedAt: true } },
    },
  });
  return rows.map((c) => ({
    id: c.id,
    slug: c.slug,
    title: c.title,
    description: c.description,
    emoji: c.emoji,
    interestSlug: c.interestSlug,
    startsAt: c.startsAt,
    endsAt: c.endsAt,
    participantCount: c._count.participants,
    joined: c.participants.length > 0,
    delivered: Boolean(c.participants[0]?.completedAt),
  }));
}

/** O desafio principal para destacar: o que tem mais participantes (desempate: termina primeiro). */
export function pickFeaturedChallenge(list: ChallengeSummary[]) {
  return [...list].sort((a, b) => b.participantCount - a.participantCount || a.endsAt.getTime() - b.endsAt.getTime())[0] ?? null;
}

/** Detalhe de um desafio com algumas pessoas participantes. */
export async function getChallengeDetail(slug: string, viewerId: string, avatars = 8) {
  if (!slug || slug.length > 120) return null;
  const challenge = await db.challenge.findUnique({
    where: { slug },
    include: {
      _count: { select: { participants: true, posts: true } },
      participants: {
        orderBy: [{ joinedAt: "desc" }],
        take: avatars,
        select: { user: { select: { id: true, name: true, avatarColor: true } } },
      },
    },
  });
  if (!challenge) return null;
  const mine = await db.challengeParticipant.findUnique({
    where: { challengeId_userId: { challengeId: challenge.id, userId: viewerId } },
    select: { joinedAt: true, completedAt: true },
  });
  return {
    challenge,
    participantCount: challenge._count.participants,
    entryCount: challenge._count.posts,
    participants: challenge.participants.map((p) => p.user),
    joined: Boolean(mine),
    delivered: Boolean(mine?.completedAt),
  };
}

export type ChallengeActionResult = { ok: true; joined: boolean } | { ok: false; error: string };

/** Entra num desafio a decorrer (idempotente). */
export async function joinChallenge(userId: string, slug: string, now = new Date()): Promise<ChallengeActionResult> {
  const challenge = await db.challenge.findUnique({ where: { slug }, select: { id: true, startsAt: true, endsAt: true } });
  if (!challenge) return { ok: false, error: "Este desafio já não existe." };
  if (!isChallengeActive(challenge, now)) return { ok: false, error: "Este desafio já terminou. Espreita os que estão a decorrer." };
  try {
    await db.challengeParticipant.create({ data: { challengeId: challenge.id, userId } });
  } catch (e) {
    if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")) throw e;
  }
  return { ok: true, joined: true };
}

/** Sai de um desafio. Quem já partilhou a entrega mantém a participação (é parte da sua evolução). */
export async function leaveChallenge(userId: string, slug: string): Promise<ChallengeActionResult> {
  const challenge = await db.challenge.findUnique({ where: { slug }, select: { id: true } });
  if (!challenge) return { ok: false, error: "Este desafio já não existe." };
  const mine = await db.challengeParticipant.findUnique({
    where: { challengeId_userId: { challengeId: challenge.id, userId } },
    select: { completedAt: true },
  });
  if (!mine) return { ok: true, joined: false };
  if (mine.completedAt) return { ok: false, error: "Já partilhaste a tua entrega — a tua participação fica guardada." };
  await db.challengeParticipant.deleteMany({ where: { challengeId: challenge.id, userId } });
  return { ok: true, joined: false };
}
