import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/post-card";
import { Avatar, ButtonLink, EmptyState, SectionTitle, TopBar } from "@/components/ui";
import { requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getInterest } from "@/lib/content";
import { formatDate } from "@/lib/format";
import {
  challengeLastDay,
  daysLeftLabel,
  ensureActiveChallenges,
  getActiveChallenges,
  getChallengeDetail,
  isChallengeActive,
  participantsLabel,
} from "@/lib/services/challenges";
import { getFeed } from "@/lib/services/community";
import { ChallengeJoinButton } from "@/app/(app)/explorar/_components/challenge-join-button";
import { ChallengeRow } from "@/app/(app)/explorar/_components/challenge-row";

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
  const { challenge, participantCount, participants, joined, delivered } = detail;

  await ensureActiveChallenges();
  const now = new Date();
  const active = isChallengeActive(challenge, now);
  const [{ posts }, allActive] = await Promise.all([
    getFeed({ viewerId: user.id, challengeId: challenge.id, take: 20 }),
    getActiveChallenges(user.id, now),
  ]);
  const others = allActive.filter((c) => c.id !== challenge.id);
  const interest = challenge.interestSlug ? getInterest(challenge.interestSlug) : null;
  const shareHref = `/comunidade/nova?tipo=showcase&desafio=${encodeURIComponent(challenge.slug)}&voltar=${encodeURIComponent(`/desafios/${challenge.slug}`)}`;
  const hidden = participantCount - participants.length;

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
        <p className="mt-4 text-[13px] font-bold uppercase tracking-wide text-white/85">Desafio Crescer Juntos</p>
        <h1 className="mt-1 text-[26px] font-bold leading-tight">{challenge.title}</h1>
        <p className="mt-2 text-[15px] text-white/85">
          {formatDate(challenge.startsAt)} – {formatDate(challengeLastDay(challenge.endsAt))}
          {interest && (
            <>
              {" · "}
              <Link href={`/interesses/${interest.slug}`} className="font-semibold text-white underline-offset-4 hover:underline">
                {interest.emoji} {interest.name}
              </Link>
            </>
          )}
        </p>
      </header>

      <p className="mt-5 whitespace-pre-line text-[17px] leading-relaxed text-ink">{challenge.description}</p>

      <section aria-labelledby="participantes" className="mt-6 rounded-[var(--radius-card)] bg-white p-5 shadow-[var(--shadow-card)]">
        <h2 id="participantes" className="font-bold text-ink">
          {participantsLabel(participantCount)}
        </h2>
        {participants.length > 0 ? (
          <ul className="mt-3 flex items-center" aria-label="Algumas pessoas a participar">
            {participants.map((p, i) => (
              <li key={p.id} className={i > 0 ? "-ml-2.5" : undefined}>
                <Link
                  href={`/perfil/${p.id}`}
                  aria-label={p.name}
                  title={p.name}
                  className="block rounded-full ring-2 ring-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
                >
                  <Avatar name={p.name} color={p.avatarColor} size={40} />
                </Link>
              </li>
            ))}
            {hidden > 0 && <li className="ml-2 text-[14px] font-semibold text-muted">+{hidden}</li>}
          </ul>
        ) : (
          <p className="mt-1 text-[15px] text-muted">Ainda ninguém se juntou. Podes ser a primeira pessoa!</p>
        )}

        {active ? (
          <div className="mt-5 flex flex-col gap-3">
            {delivered ? (
              <p className="rounded-2xl bg-leaf-soft px-4 py-3 text-[15px] font-semibold text-leaf">
                Entrega partilhada ✓ Obrigado por criares connosco.
              </p>
            ) : (
              <ChallengeJoinButton slug={challenge.slug} title={challenge.title} joined={joined} className="[&>button]:w-full" />
            )}
            <ButtonLink href={shareHref} variant={joined || delivered ? "primary" : "secondary"} size="md" className="w-full">
              {delivered ? "Partilhar mais uma atualização" : "Partilhar a minha entrega"}
            </ButtonLink>
          </div>
        ) : (
          <p className="mt-4 rounded-2xl bg-cream-dark/60 px-4 py-3 text-[15px] text-ink-soft">
            Este desafio terminou a {formatDate(challengeLastDay(challenge.endsAt))}. Obrigado a todas as pessoas que criaram juntas 🌱
          </p>
        )}
      </section>

      <section aria-labelledby="como" className="mt-6 rounded-[var(--radius-card)] bg-sun/70 p-5">
        <h2 id="como" className="font-bold text-ink">
          Como funciona
        </h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-[15px] text-ink-soft">
          <li>Junta-te ao desafio quando te apetecer.</li>
          <li>Cria ao teu ritmo — um pouco de cada vez também conta.</li>
          <li>Partilha a tua entrega, terminada ou a meio, e conta como foi o processo.</li>
        </ol>
        <p className="mt-2 text-[14px] text-sun-ink">Aqui não há vencedores nem classificações: cada entrega é evolução.</p>
      </section>

      <section aria-labelledby="entregas">
        <SectionTitle>
          <span id="entregas">Entregas</span>
        </SectionTitle>
        {posts.length > 0 ? (
          <div className="space-y-4">
            {posts.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        ) : (
          <EmptyState emoji={challenge.emoji} title="Ainda não há entregas">
            {active ? "Partilha o teu progresso — mesmo inacabado — e inspira quem está a criar contigo." : "Este desafio terminou sem entregas partilhadas."}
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
