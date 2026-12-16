import type { Metadata } from "next";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { Badge, ButtonLink, EmptyState, SectionTitle, tintClass } from "@/components/ui";
import { requireOnboardedUser } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { db } from "@/lib/db";
import { PUBLISHED, getUserHobbies, listPublishedHobbies } from "@/lib/learning/catalog";
import { hobbyActivity } from "@/lib/learning/metrics";
import { formatCount, formatDate, timeAgo } from "@/lib/format";
import {
  challengeLastDay,
  daysLeftLabel,
  ensureActiveChallenges,
  getActiveChallenges,
  pickFeaturedChallenge,
  progressLabel,
} from "@/lib/services/challenges";
import { getFeed } from "@/lib/services/community";
import { followingIdSet, getFollowSuggestions } from "@/lib/services/follows";
import { ChallengeJoinButton } from "./_components/challenge-join-button";
import { ChallengeRow } from "./_components/challenge-row";
import { interestCardTint } from "./_components/interest-tint";
import { PersonRow } from "./_components/person-row";
import { ProgressMeter } from "./_components/progress-meter";
import { firstLine } from "./_components/text";
import { SearchResults } from "./search-results";

export const metadata: Metadata = { title: "Explorar" };

const Q_MAX = 80;

export default async function ExplorePage(props: PageProps<"/explorar">) {
  const user = await requireOnboardedUser();
  const sp = await props.searchParams;
  const q = (typeof sp.q === "string" ? sp.q : "").replace(/\s+/g, " ").trim().slice(0, Q_MAX);

  return (
    <div className="pt-4">
      <h1 className="text-[32px] font-bold leading-tight tracking-tight text-ink">Explorar</h1>

      <form action="/explorar" method="get" role="search" className="relative mt-5">
        <label htmlFor="explorar-q" className="sr-only">
          Procurar passatempos, lições, publicações e pessoas
        </label>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
        <input
          id="explorar-q"
          type="search"
          name="q"
          defaultValue={q}
          maxLength={Q_MAX}
          enterKeyHint="search"
          autoComplete="off"
          placeholder="Procurar passatempos, lições, pessoas…"
          className="h-14 w-full rounded-2xl border border-line bg-white pl-12 pr-12 text-[16px] text-ink shadow-[var(--shadow-card)] outline-none placeholder:text-muted/80 focus:border-leaf focus:ring-2 focus:ring-leaf/20 [&::-webkit-search-cancel-button]:hidden"
        />
        {q && (
          <Link
            href="/explorar"
            aria-label="Limpar pesquisa"
            className="absolute right-2 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-xl text-muted hover:bg-cream-dark/50 hover:text-ink focus-visible:outline-2 focus-visible:outline-leaf"
          >
            <X className="size-5" aria-hidden />
          </Link>
        )}
      </form>

      {q ? <SearchResults q={q} viewerId={user.id} /> : <Discover userId={user.id} />}
    </div>
  );
}

/** "12 pessoas a praticar" só com atividade real; sem atividade, um convite (nunca um número inventado). */
function practisingLabel(learners: number) {
  if (learners <= 0) return "Sê das primeiras pessoas";
  return `${formatCount(learners)} ${learners === 1 ? "pessoa a praticar" : "pessoas a praticar"}`;
}

/** Exemplos publicados pela equipa (backoffice), só de conteúdo publicado. Nunca contam como atividade. */
async function teamExamples(take: number) {
  const rows = await db.example.findMany({
    // Só exemplos gerais do passatempo: os ligados a uma lição ou exercício são soluções comentadas e
    // só aparecem depois de a pessoa concluir essa lição (ver /aprender e o player).
    where: { status: PUBLISHED, lessonId: null, exerciseId: null, hobby: { status: PUBLISHED } },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }, { id: "asc" }],
    take: take * 3,
    select: {
      id: true,
      title: true,
      body: true,
      authorLabel: true,
      hobby: { select: { slug: true, name: true, emoji: true, status: true } },
      lesson: { select: { status: true, hobby: { select: { slug: true, name: true, emoji: true, status: true } } } },
      exercise: {
        select: { status: true, lesson: { select: { status: true, hobby: { select: { slug: true, name: true, emoji: true, status: true } } } } },
      },
    },
  });
  return rows
    .filter((x) => (!x.lesson || x.lesson.status === PUBLISHED) && (!x.exercise || (x.exercise.status === PUBLISHED && x.exercise.lesson.status === PUBLISHED)))
    .map((x) => {
      const hobby = x.exercise?.lesson.hobby ?? x.lesson?.hobby ?? x.hobby;
      return { id: x.id, title: x.title, body: x.body, authorLabel: x.authorLabel || "Equipa Seed", hobby: hobby?.status === PUBLISHED ? hobby : null };
    })
    .filter((x) => x.hobby !== null)
    .slice(0, take);
}

async function Discover({ userId }: { userId: string }) {
  await ensureActiveChallenges();
  const now = new Date();

  const [hobbies, mine, activity, challenges, suggestions, examples, { posts: opportunities }] = await Promise.all([
    listPublishedHobbies(),
    getUserHobbies(userId),
    hobbyActivity(),
    getActiveChallenges(userId, now),
    getFollowSuggestions(userId, 4),
    teamExamples(4),
    getFeed({ viewerId: userId, type: "opportunity", take: 3 }),
  ]);

  const planted = new Set(mine.map((h) => h.slug));
  // Primeiro os passatempos por descobrir, pela ordem do backoffice; depois os que a pessoa já tem.
  const ordered = [...hobbies.filter((h) => !planted.has(h.slug)), ...hobbies.filter((h) => planted.has(h.slug))];
  const featured = pickFeaturedChallenge(challenges);
  const others = challenges.filter((c) => c.id !== featured?.id);
  const following = await followingIdSet(userId, suggestions.map((s) => s.id));

  return (
    <>
      {/* Passatempos publicados */}
      <section aria-labelledby="descobrir">
        <SectionTitle>
          <span id="descobrir">Passatempos para aprender</span>
        </SectionTitle>
        {ordered.length > 0 ? (
          <ul className="no-scrollbar -mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-1 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
            {ordered.map((h) => {
              const learners = activity.get(h.slug)?.learners ?? 0;
              return (
                <li key={h.slug} className="snap-start">
                  <Link
                    href={`/aprender/${h.slug}`}
                    className={cn(
                      "flex h-full w-[148px] flex-col rounded-[var(--radius-card)] p-4 transition hover:brightness-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf md:w-auto",
                      tintClass(interestCardTint(h.tint)),
                    )}
                  >
                    <span className="text-[28px] leading-none" aria-hidden>
                      {h.emoji}
                    </span>
                    <span className="mt-3 font-bold leading-tight text-ink">{h.name}</span>
                    {h.tagline && <span className="mt-1 line-clamp-2 text-[13px] leading-snug text-ink-soft">{h.tagline}</span>}
                    <span className="mt-auto pt-2 text-[13px] font-semibold text-ink-soft/90">
                      {planted.has(h.slug) ? "No teu percurso" : practisingLabel(learners)}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState emoji="🌱" title="Ainda não há passatempos publicados">
            A equipa está a preparar os primeiros percursos. Volta em breve.
          </EmptyState>
        )}
      </section>

      {/* Desafio Crescer Juntos */}
      {featured && (
        <section aria-labelledby="desafio" className="mt-7">
          <div className="rounded-[var(--radius-card)] bg-leaf p-5 text-white">
            <div className="flex items-start justify-between gap-3">
              <p className="pt-1 text-[13px] font-bold uppercase tracking-wide text-white">Desafio Crescer Juntos</p>
              <span className="shrink-0 rounded-full bg-sun px-3 py-1 text-[13px] font-bold text-sun-ink">
                {daysLeftLabel(featured.endsAt, now)}
              </span>
            </div>
            <h2 id="desafio" className="mt-2 text-[24px] font-bold leading-tight">
              <Link href={`/desafios/${featured.slug}`} className="hover:underline focus-visible:outline-2 focus-visible:outline-white">
                <span aria-hidden>{featured.emoji} </span>
                {featured.title}
              </Link>
            </h2>
            {featured.goalText && (
              <p className="mt-2 text-[16px] font-medium text-white">
                {featured.goalText} até {formatDate(challengeLastDay(featured.endsAt))}.
              </p>
            )}
            <p className="mt-1 text-[14px] text-white/90">
              {featured.participantCount > 0
                ? `${featured.participantCount} ${featured.participantCount === 1 ? "pessoa inscrita" : "pessoas inscritas"}${
                    featured.completedCount > 0 ? ` · ${featured.completedCount} ${featured.completedCount === 1 ? "concluiu" : "concluíram"}` : ""
                  }`
                : "Ainda ninguém se inscreveu — podes ser a primeira pessoa."}
            </p>
            {featured.mine && featured.goal && (
              <div className="mt-4 rounded-2xl bg-white/15 p-3">
                <div className="flex items-center justify-between gap-2 text-[14px] font-semibold">
                  <span>{featured.mine.completedAt ? "Desafio concluído ✓" : "O teu progresso"}</span>
                  <span>{progressLabel(featured.goal, featured.mine.done)}</span>
                </div>
                <ProgressMeter
                  value={(featured.mine.done / featured.mine.target) * 100}
                  label={`O teu progresso no desafio ${featured.title}`}
                  tone="onGreen"
                  className="mt-2"
                />
              </div>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              {featured.mine?.completedAt ? (
                <span className="inline-flex h-12 items-center rounded-full bg-white/15 px-5 font-semibold">Concluído ✓</span>
              ) : (
                <ChallengeJoinButton slug={featured.slug} title={featured.title} joined={featured.joined} tone="onGreen" />
              )}
              <Link
                href={`/desafios/${featured.slug}`}
                className="text-[15px] font-semibold text-white underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-white"
              >
                Ver desafio →
              </Link>
            </div>
          </div>
          {others.length > 0 && (
            <ul className="mt-3 space-y-2.5" aria-label="Outros desafios a decorrer">
              {others.map((c) => (
                <ChallengeRow key={c.id} challenge={c} now={now} />
              ))}
            </ul>
          )}
        </section>
      )}

      {/* Criadores para seguir */}
      <section aria-labelledby="criadores">
        <SectionTitle>
          <span id="criadores">Pessoas para seguir</span>
        </SectionTitle>
        {suggestions.length > 0 ? (
          <ul>
            {suggestions.map((s) => (
              <PersonRow key={s.id} person={s} following={following.has(s.id)} />
            ))}
          </ul>
        ) : (
          <EmptyState emoji="🌿" title="Ainda não há pessoas para sugerir">
            Quando mais pessoas resolverem exercícios ou partilharem na comunidade, vão aparecer aqui.
          </EmptyState>
        )}
      </section>

      {/* Exemplos da equipa — sempre identificados, nunca misturados com a comunidade */}
      {examples.length > 0 && (
        <section aria-labelledby="exemplos">
          <SectionTitle>
            <span id="exemplos">Exemplos da equipa</span>
          </SectionTitle>
          <p className="-mt-1 mb-3 text-[14px] leading-snug text-muted">
            Criados pela equipa Seed para mostrar como se faz. Não são publicações da comunidade.
          </p>
          <ul className="space-y-2.5">
            {examples.map((x) => (
              <li key={x.id}>
                <Link
                  href={`/aprender/${x.hobby!.slug}`}
                  className="block rounded-[var(--radius-card)] border border-line bg-white p-4 shadow-[var(--shadow-card)] transition hover:bg-cream-dark/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
                >
                  <span className="flex flex-wrap items-center gap-2">
                    <Badge tone="sky">Exemplo</Badge>
                    <span className="text-[13px] font-medium text-muted">
                      por {x.authorLabel} · <span aria-hidden>{x.hobby!.emoji}</span> {x.hobby!.name}
                    </span>
                  </span>
                  <span className="mt-2 block font-bold leading-snug text-ink">{x.title}</span>
                  {firstLine(x.body) && <span className="mt-1 block text-[14px] leading-snug text-muted">{firstLine(x.body)}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Colaboração */}
      <section aria-labelledby="colaboracao">
        <SectionTitle
          action={
            opportunities.length > 0 ? (
              <Link href="/comunidade?tipo=opportunity" className="text-[15px] font-semibold text-leaf hover:underline">
                Ver todas
              </Link>
            ) : undefined
          }
        >
          <span id="colaboracao">Colaboração</span>
        </SectionTitle>
        {opportunities.length > 0 ? (
          <ul className="space-y-3">
            {opportunities.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/comunidade/${p.id}`}
                  className="block rounded-[var(--radius-card)] bg-white p-5 shadow-[var(--shadow-card)] transition hover:bg-cream-dark/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
                >
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-sun px-3 py-1 text-[13px] font-semibold text-sun-ink">
                    <span aria-hidden>🤝</span> Colaboração
                  </span>
                  <span className="mt-3 block text-[17px] font-bold leading-snug text-ink">{firstLine(p.body) || "Proposta de colaboração"}</span>
                  <span className="mt-1 block text-[14px] text-muted">
                    {[p.author.name, p.interest?.name, timeAgo(p.createdAt)].filter(Boolean).join(" · ")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState emoji="🤝" title="Ainda não há propostas de colaboração">
            Queres aprender com alguém ou trocar ideias sobre um passatempo? Lança a primeira proposta.
          </EmptyState>
        )}
        <ButtonLink
          href="/comunidade/nova?tipo=opportunity&voltar=/explorar"
          variant="secondary"
          size="md"
          className="mt-3 w-full"
        >
          Propor uma colaboração
        </ButtonLink>
      </section>
    </>
  );
}
