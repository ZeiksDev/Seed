import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { PostCard } from "@/components/post-card";
import { Avatar, ButtonLink, EmptyState, SectionTitle, TopBar } from "@/components/ui";
import { requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { getHobbyPath } from "@/lib/learning/catalog";
import {
  challengeLastDay,
  daysLeftLabel,
  ensureActiveChallenges,
  getActiveChallenges,
  getChallengeDetail,
  isChallengeActive,
  progressLabel,
} from "@/lib/services/challenges";
import { getFeed } from "@/lib/services/community";
import { ChallengeJoinButton } from "@/app/(app)/explorar/_components/challenge-join-button";
import { ChallengeRow } from "@/app/(app)/explorar/_components/challenge-row";
import { ProgressMeter } from "@/app/(app)/explorar/_components/progress-meter";

const AVATARS = 8;

function decodeSlug(raw: string) {
  try {
    return decodeURIComponent(raw).slice(0, 120);
  } catch {
    return raw.slice(0, 120);
  }
}

export async function generateMetadata(props: PageProps<"/desafios/[slug]">): Promise<Metadata> {
  const slug = decodeSlug((await props.params).slug);
  const c = await db.challenge.findUnique({ where: { slug }, select: { title: true } });
  return { title: c?.title ?? "Desafio" };
}

export default async function ChallengePage(props: PageProps<"/desafios/[slug]">) {
  const user = await requireOnboardedUser();
  const slug = decodeSlug((await props.params).slug);
  const detail = await getChallengeDetail(slug, user.id, AVATARS);
  if (!detail) notFound();
  const { challenge, participants } = detail;

  await ensureActiveChallenges();
  const now = new Date();
  const active = isChallengeActive(challenge, now);
  const hobby = challenge.hobby;
  const playable = Boolean(challenge.goal && hobby?.published);
  const [{ posts }, allActive, path] = await Promise.all([
    getFeed({ viewerId: user.id, challengeId: challenge.id, take: 20 }),
    getActiveChallenges(user.id, now),
    hobby?.published ? getHobbyPath(user.id, hobby.slug) : Promise.resolve(null),
  ]);
  const others = allActive.filter((c) => c.id !== challenge.id);
  const hidden = challenge.participantCount - participants.length;
  const mine = challenge.mine;
  const completed = Boolean(mine?.completedAt);
  // Continuar onde a pessoa está: a lição atual do percurso (desbloqueada) ou o percurso.
  const continueHref = path?.currentLesson ? `/licoes/${path.currentLesson.id}` : hobby ? `/aprender/${hobby.slug}` : "/explorar";
  const shareHref = `/comunidade/nova?tipo=discussion&desafio=${encodeURIComponent(challenge.slug)}${
    hobby?.published ? `&passatempo=${encodeURIComponent(hobby.slug)}` : ""
  }&voltar=${encodeURIComponent(`/desafios/${challenge.slug}`)}`;
  const period = `${formatDate(challenge.startsAt)} – ${formatDate(challengeLastDay(challenge.endsAt))}`;

  return (
    <>
      <TopBar back="/explorar" title="Desafio Crescer Juntos" />

      <header className="mt-2 rounded-[var(--radius-card)] bg-leaf p-6 text-white">
        <div className="flex items-start justify-between gap-3">
          <span className="text-[44px] leading-none" aria-hidden>
            {challenge.emoji}
          </span>
          <span className="shrink-0 rounded-full bg-sun px-3 py-1 text-[13px] font-bold text-sun-ink">
            {daysLeftLabel(challenge.endsAt, now)}
          </span>
        </div>
        <p className="mt-4 text-[13px] font-bold uppercase tracking-wide text-white">Desafio Crescer Juntos</p>
        <h1 className="mt-1 text-[26px] font-bold leading-tight">{challenge.title}</h1>
        <p className="mt-2 text-[15px] text-white">
          {period}
          {hobby && (
            <>
              {" · "}
              {hobby.published ? (
                <Link href={`/aprender/${hobby.slug}`} className="font-semibold text-white underline-offset-4 hover:underline">
                  <span aria-hidden>{hobby.emoji}</span> {hobby.name}
                </Link>
              ) : (
                <span>
                  <span aria-hidden>{hobby.emoji}</span> {hobby.name}
                </span>
              )}
            </>
          )}
        </p>
      </header>

      {challenge.goalText && (
        <p className="mt-5 rounded-2xl bg-leaf-mist px-4 py-3 text-[17px] font-semibold leading-snug text-ink">
          <span aria-hidden>🎯 </span>
          {challenge.goalText} entre {period}.
        </p>
      )}

      <p className="mt-4 whitespace-pre-line text-[17px] leading-relaxed text-ink">{challenge.description}</p>

      <section aria-labelledby="participantes" className="mt-6 rounded-[var(--radius-card)] bg-white p-5 shadow-[var(--shadow-card)]">
        <h2 id="participantes" className="font-bold text-ink">
          {challenge.participantCount > 0
            ? `${challenge.participantCount} ${challenge.participantCount === 1 ? "pessoa inscrita" : "pessoas inscritas"}`
            : "Ainda ninguém se inscreveu"}
        </h2>
        {challenge.completedCount > 0 && (
          <p className="mt-0.5 text-[14px] text-muted">
            {challenge.completedCount} {challenge.completedCount === 1 ? "pessoa já concluiu" : "pessoas já concluíram"}
          </p>
        )}
        {participants.length > 0 ? (
          <ul className="mt-3 flex items-center" aria-label="Algumas pessoas inscritas">
            {participants.map((p, i) => (
              <li key={p.id} className={i > 0 ? "-ml-2.5" : undefined}>
                <Link
                  href={`/perfil/${p.id}`}
                  aria-label={p.completed ? `${p.name} (concluiu)` : p.name}
                  title={p.completed ? `${p.name} · concluiu` : p.name}
                  className="relative block rounded-full ring-2 ring-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
                >
                  <Avatar name={p.name} color={p.avatarColor} size={40} />
                  {p.completed && (
                    <span aria-hidden className="absolute -bottom-0.5 -right-0.5 inline-flex size-4 items-center justify-center rounded-full bg-leaf text-white ring-2 ring-white">
                      <Check className="size-2.5" strokeWidth={4} />
                    </span>
                  )}
                </Link>
              </li>
            ))}
            {hidden > 0 && <li className="ml-2 text-[14px] font-semibold text-muted">+{hidden}</li>}
          </ul>
        ) : (
          playable && active && <p className="mt-1 text-[15px] text-muted">Podes ser a primeira pessoa a entrar neste desafio.</p>
        )}

        {mine && challenge.goal && (
          <div className="mt-5 rounded-2xl bg-cream-dark/40 p-4">
            <div className="flex items-center justify-between gap-2 text-[15px] font-semibold text-ink">
              <span>{completed ? "Desafio concluído ✓" : "O teu progresso"}</span>
              <span>{progressLabel(challenge.goal, mine.done)}</span>
            </div>
            <ProgressMeter value={(mine.done / mine.target) * 100} label={`O teu progresso no desafio ${challenge.title}`} className="mt-2" />
            {completed && mine.completedAt && (
              <p className="mt-2 text-[14px] text-ink-soft">Concluído a {formatDate(mine.completedAt)}. Obrigado por crescer connosco 🌱</p>
            )}
          </div>
        )}

        {active && playable ? (
          <div className="mt-5 flex flex-col gap-3">
            {!completed && (
              <ChallengeJoinButton slug={challenge.slug} title={challenge.title} joined={challenge.joined} className="[&>button]:w-full" />
            )}
            {hobby?.published && (
              <ButtonLink href={continueHref} variant={challenge.joined && !completed ? "primary" : "secondary"} size="md" className="w-full">
                {path?.currentLesson ? `Continuar: ${path.currentLesson.title}` : `Abrir o percurso de ${hobby.name}`}
              </ButtonLink>
            )}
          </div>
        ) : (
          <p className="mt-4 rounded-2xl bg-cream-dark/60 px-4 py-3 text-[15px] text-ink-soft">
            {active
              ? "Este desafio já não está disponível."
              : `Este desafio terminou a ${formatDate(challengeLastDay(challenge.endsAt))}. Obrigado a todas as pessoas que aprenderam juntas 🌱`}
          </p>
        )}
      </section>

      <section aria-labelledby="como" className="mt-6 rounded-[var(--radius-card)] bg-sun/70 p-5">
        <h2 id="como" className="font-bold text-ink">
          Como funciona
        </h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-[15px] text-ink-soft">
          <li>Inscreve-te no desafio.</li>
          <li>Resolve os exercícios nas lições do passatempo — tudo dentro da Seed, ao teu ritmo.</li>
          <li>O progresso conta sozinho: entra o que resolves entre o início e o fim do desafio.</li>
        </ol>
        <p className="mt-2 text-[14px] text-sun-ink">Aqui não há vencedores nem classificações: cada exercício resolvido é evolução.</p>
      </section>

      <section aria-labelledby="conversa">
        <SectionTitle
          action={
            active ? (
              <Link href={shareHref} className="text-[15px] font-semibold text-leaf hover:underline">
                Partilhar
              </Link>
            ) : undefined
          }
        >
          <span id="conversa">Conversa do desafio</span>
        </SectionTitle>
        {posts.length > 0 ? (
          <div className="space-y-4">
            {posts.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        ) : (
          <EmptyState emoji="💬" title="Ainda não há publicações neste desafio">
            {active ? (
              <>
                Tens uma dúvida ou uma descoberta?{" "}
                <Link href={shareHref} className="font-semibold text-leaf hover:underline">
                  Sê a primeira pessoa a partilhar
                </Link>
                .
              </>
            ) : (
              "Este desafio terminou sem publicações."
            )}
          </EmptyState>
        )}
      </section>

      {others.length > 0 && (
        <section aria-labelledby="outros" className="mb-4">
          <SectionTitle>
            <span id="outros">Outros desafios a decorrer</span>
          </SectionTitle>
          <ul className="space-y-2.5">
            {others.map((c) => (
              <ChallengeRow key={c.id} challenge={c} now={now} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
