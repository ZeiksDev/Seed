import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Bell, Zap } from "lucide-react";
import { MascotBubble } from "@/components/mascot-bubble";
import { Avatar, Badge, ButtonLink, Card, Eyebrow, ProgressBar, SectionTitle } from "@/components/ui";
import { requireOnboardedUser, shouldWelcomeBack } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { EXERCISE_TYPE_LABELS } from "@/lib/exercises/schema";
import { firstName, formatLongDate, timeAgo } from "@/lib/format";
import { getHobbyMeta } from "@/lib/learning/catalog";
import { homePrompt } from "@/lib/seed-voice";
import { POST_TYPE_META } from "@/lib/services/community";
import { unreadNotificationCount } from "@/lib/services/notifications";
import { getSeedProfile } from "@/lib/services/seed";
import { POST_TYPES, isOneOf } from "@/lib/types";
import { HobbyIcon, HobbyProgressCard, focusRing, plural } from "../crescer/_components/hobby";
import { excerpt, exerciseHref, getCommunityStrip, getLearningHome, getRecentMilestones, type NextStep } from "./data";

export const metadata: Metadata = { title: "Início" };

export default async function HomePage() {
  const user = await requireOnboardedUser();
  if (shouldWelcomeBack(user)) redirect("/regresso");

  const [profile, unread, learning, milestones] = await Promise.all([
    getSeedProfile(user.id),
    unreadNotificationCount(user.id),
    getLearningHome(user.id),
    getRecentMilestones(user.id),
  ]);
  const { paths, next, suggestion } = learning;
  const community = await getCommunityStrip(
    user.id,
    paths.map((p) => p.hobby.slug),
  );

  const hasHobbies = paths.length > 0;
  const allSolved = hasHobbies && !next && paths.some((p) => p.total > 0) && paths.every((p) => p.total === 0 || p.solved === p.total);

  return (
    <>
      <header className="flex items-start justify-between gap-3 pt-4">
        <div className="min-w-0">
          <h1 className="text-[30px] font-bold leading-tight tracking-tight text-ink">
            Olá, {firstName(user.name)} <span aria-hidden>👋</span>
          </h1>
          <p className="mt-0.5 text-[15px] text-muted">{formatLongDate(new Date())}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {unread > 0 && (
            <Link
              href="/notificacoes"
              aria-label={`Notificações: ${unread} por ler`}
              className={cn("relative inline-flex size-12 items-center justify-center rounded-full bg-white text-ink shadow-[var(--shadow-card)]", focusRing)}
            >
              <Bell className="size-5" aria-hidden />
              <span
                aria-hidden
                className="absolute -right-0.5 -top-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-leaf px-1.5 text-[11px] font-bold leading-5 text-white"
              >
                {unread > 9 ? "9+" : unread}
              </span>
            </Link>
          )}
          <Link href="/definicoes" aria-label="Definições" className={cn("rounded-full", focusRing)}>
            <Avatar name={user.name} color={user.avatarColor} size={48} />
          </Link>
        </div>
      </header>

      <MascotBubble seed={profile.mascot} className="mt-5 mb-5">
        {!hasHobbies
          ? `Olá! Sou o ${profile.seed.name}. Escolhe um passatempo e começamos com uma lição curta.`
          : allSolved
            ? `Resolveste tudo o que está publicado. Estou mesmo orgulhoso de ti! 🎉`
            : homePrompt(profile.seed.personality)}
      </MascotBubble>

      {next && <ContinueCard next={next} />}

      {!hasHobbies && (
        <Card className="mb-4">
          <Eyebrow className="mb-2">Primeiro passo</Eyebrow>
          <h2 className="text-[19px] font-bold text-ink">
            <span aria-hidden>🌱</span> Escolhe um passatempo
          </h2>
          <p className="mt-1.5 text-[15px] leading-snug text-muted">
            Cada passatempo tem lições curtas com exercícios para resolveres aqui mesmo, sem programas externos.
          </p>
          <ButtonLink href="/explorar" size="md" className="mt-4">
            Ver passatempos
          </ButtonLink>
        </Card>
      )}

      {allSolved && (
        <Card tint="sun" className="mb-4">
          <h2 className="text-[19px] font-bold text-ink">
            <span aria-hidden>🏁</span> Percurso completo
          </h2>
          <p className="mt-1.5 text-[15px] leading-snug text-ink-soft">
            Resolveste todos os exercícios publicados nos teus passatempos. Quando a equipa publicar lições novas, aparecem aqui.
          </p>
          {suggestion ? (
            <ButtonLink href={`/aprender/${suggestion.slug}`} variant="dark" size="md" className="mt-4">
              Experimentar {suggestion.emoji} {suggestion.name}
            </ButtonLink>
          ) : (
            <ButtonLink href="/crescer?tab=evolucao" variant="dark" size="md" className="mt-4">
              Ver a minha evolução
            </ButtonLink>
          )}
        </Card>
      )}

      {hasHobbies && !next && !allSolved && (
        <Card className="mb-4">
          <h2 className="text-[19px] font-bold text-ink">
            <span aria-hidden>🌱</span> Lições a caminho
          </h2>
          <p className="mt-1.5 text-[15px] leading-snug text-muted">
            Ainda não há exercícios publicados nos teus passatempos. Entretanto, podes juntar outro.
          </p>
          <ButtonLink href="/explorar" variant="secondary" size="md" className="mt-4">
            Ver passatempos
          </ButtonLink>
        </Card>
      )}

      {hasHobbies && (
        <section aria-labelledby="passatempos-titulo">
          <SectionTitle
            action={
              <Link href="/explorar" className={cn("rounded-md text-[14px] font-semibold text-leaf hover:underline", focusRing)}>
                + Adicionar
              </Link>
            }
          >
            <span id="passatempos-titulo">Os teus passatempos</span>
          </SectionTitle>
          <ul className="grid gap-3">
            {paths.map((path) => (
              <li key={path.hobby.slug}>
                <HobbyProgressCard path={path} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {milestones.length > 0 && (
        <section aria-labelledby="conquistas-titulo">
          <SectionTitle
            action={
              <Link href="/crescer?tab=percurso#conquistas" className={cn("rounded-md text-[14px] font-semibold text-leaf hover:underline", focusRing)}>
                Ver todas
              </Link>
            }
          >
            <span id="conquistas-titulo">Conquistas recentes</span>
          </SectionTitle>
          <ul className="space-y-2">
            {milestones.map((m) => (
              <li key={m.id} className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-[var(--shadow-card)]">
                <span aria-hidden className="text-[24px] leading-none">
                  {m.emoji}
                </span>
                <span className="min-w-0 flex-1 text-[15px] font-semibold text-ink">{m.title}</span>
                <time dateTime={m.achievedAt.toISOString()} className="shrink-0 text-[13px] text-muted">
                  {timeAgo(m.achievedAt)}
                </time>
              </li>
            ))}
          </ul>
        </section>
      )}

      {hasHobbies && <CommunityStrip community={community} />}
    </>
  );
}

function ContinueCard({ next }: { next: NextStep }) {
  const { hobby, lesson, exercise, position, started, path } = next;
  const lessonPercent = lesson.total ? Math.round((lesson.solved / lesson.total) * 100) : 0;
  const verb = started || path.solved > 0 ? "Continuar" : "Começar";
  return (
    <section aria-labelledby="continuar-titulo" className="mb-4">
      <Link
        href={exerciseHref(next)}
        className={cn(
          "motion-press block rounded-[var(--radius-card)] bg-white p-5 shadow-[var(--shadow-card)] ring-2 ring-leaf/25 transition hover:shadow-md",
          focusRing,
        )}
      >
        <div className="flex items-center gap-3">
          <HobbyIcon hobby={hobby} size="sm" />
          <div className="min-w-0 flex-1">
            <Eyebrow>{verb}</Eyebrow>
            <p className="truncate text-[14px] font-semibold text-ink-soft">{hobby.name}</p>
          </div>
          <Badge tone="leaf">{path.percent}%</Badge>
        </div>
        <h2 id="continuar-titulo" className="mt-3 text-[20px] font-bold leading-snug text-ink">
          {lesson.title}
        </h2>
        <p className="mt-1 text-[15px] leading-snug text-muted">
          Exercício {position} de {lesson.total}: {exercise.title}
        </p>
        <ProgressBar value={lessonPercent} className="mt-3" />
        <div className="mt-3 flex items-center justify-between gap-3 text-[13px] text-muted">
          <span>
            {EXERCISE_TYPE_LABELS[exercise.type]} · {plural(lesson.solved, "resolvido", "resolvidos")} nesta lição
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-[15px] font-bold text-leaf">
            {verb} <ArrowRight className="size-4" aria-hidden />
          </span>
        </div>
      </Link>
      <Link
        href="/comecar"
        className={cn("mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-xl px-1 text-[15px] font-semibold text-leaf hover:underline", focusRing)}
      >
        <Zap className="size-4" aria-hidden /> Só tenho 5 minutos: escolher um desafio rápido
      </Link>
    </section>
  );
}

async function CommunityStrip({ community }: { community: Awaited<ReturnType<typeof getCommunityStrip>> }) {
  const { posts, learners } = community;
  if (posts.length === 0 && learners === 0) {
    return (
      <p className="mt-7 rounded-2xl bg-sky/60 px-4 py-3 text-[15px] leading-snug text-ink-soft">
        <span aria-hidden>💬</span> A comunidade destes passatempos está a começar.{" "}
        <Link href="/comunidade" className={cn("rounded font-semibold text-ink underline underline-offset-2", focusRing)}>
          Faz a primeira pergunta ou partilha uma descoberta
        </Link>
        .
      </p>
    );
  }
  const hobbies = await Promise.all(posts.map((p) => (p.interestSlug ? getHobbyMeta(p.interestSlug) : null)));
  return (
    <section aria-labelledby="comunidade-titulo">
      <SectionTitle
        action={
          <Link href="/comunidade" className={cn("rounded-md text-[14px] font-semibold text-leaf hover:underline", focusRing)}>
            Ver comunidade
          </Link>
        }
      >
        <span id="comunidade-titulo">Na comunidade</span>
      </SectionTitle>
      {learners > 0 && (
        <p className="mb-3 text-[15px] text-ink-soft">
          <span aria-hidden>🌱</span>{" "}
          {learners === 1 ? "Mais 1 pessoa já está a praticar" : `Mais ${learners} pessoas já estão a praticar`} os teus passatempos.
        </p>
      )}
      {posts.length > 0 && (
        <ul className="space-y-2">
          {posts.map((p, i) => {
            const meta = isOneOf(POST_TYPES, p.type) ? POST_TYPE_META[p.type] : POST_TYPE_META.discussion;
            const hobby = hobbies[i];
            return (
              <li key={p.id}>
                <Link
                  href={`/comunidade/${p.id}`}
                  className={cn("flex items-start gap-3 rounded-2xl bg-white px-4 py-3 shadow-[var(--shadow-card)] transition hover:bg-leaf-mist", focusRing)}
                >
                  <Avatar name={p.author.name} color={p.author.avatarColor} size={36} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] text-muted">
                      {firstName(p.author.name)} · <span aria-hidden>{meta.emoji}</span> {meta.label}
                      {hobby ? ` · ${hobby.name}` : ""} · {timeAgo(p.createdAt)}
                    </span>
                    <span className="mt-0.5 block text-[15px] leading-snug text-ink">{excerpt(p.body) || "Ver publicação"}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
