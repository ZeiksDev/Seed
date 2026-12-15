import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Bell } from "lucide-react";
import { MascotBubble } from "@/components/mascot-bubble";
import { Avatar, Badge, ButtonLink, Card, Eyebrow, ProgressBar, SectionTitle } from "@/components/ui";
import { requireOnboardedUser, shouldWelcomeBack } from "@/lib/auth";
import { db } from "@/lib/db";
import { getInterest } from "@/lib/content";
import { firstName, formatLongDate } from "@/lib/format";
import { homePrompt } from "@/lib/seed-voice";
import { cn } from "@/lib/cn";
import { getSeedProfile } from "@/lib/services/seed";
import { getUserGroups } from "@/lib/services/groups";
import { unreadNotificationCount } from "@/lib/services/notifications";
import { EXERCISE_STEPS, PHASE_LABELS, phaseProgress, stepState } from "@/lib/services/exercise-progress";
import { getCommunitySummary, getOpenExercises, tipFor, type OpenExercise } from "./data";

export const metadata: Metadata = { title: "Início" };

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf";

export default async function HomePage() {
  const user = await requireOnboardedUser();
  if (shouldWelcomeBack(user)) redirect("/regresso");

  const [profile, unread, interests, openExercises, groups, roadmapCount] = await Promise.all([
    getSeedProfile(user.id),
    unreadNotificationCount(user.id),
    db.userInterest.findMany({ where: { userId: user.id }, orderBy: { createdAt: "asc" } }),
    getOpenExercises(user.id),
    getUserGroups(user.id),
    db.roadmap.count({ where: { userId: user.id } }),
  ]);
  const customNames = new Map(interests.map((i) => [i.interestSlug, i.customName]));
  const interestOf = (slug: string) => getInterest(slug, customNames.get(slug));

  const primary = openExercises[0] ?? null;
  const seen = new Set(primary ? [primary.interestSlug] : []);
  const alsoInProgress: OpenExercise[] = [];
  for (const ex of openExercises.slice(1)) {
    if (seen.has(ex.interestSlug)) continue;
    seen.add(ex.interestSlug);
    alsoInProgress.push(ex);
  }

  const community = await getCommunitySummary(
    user.id,
    interests.map((i) => i.interestSlug),
    unread,
  );
  const group = (primary && groups.find((g) => g.interestSlug === primary.interestSlug)) ?? groups[0] ?? null;
  const seedName = profile.seed.name;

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
              className={cn(
                "relative inline-flex size-12 items-center justify-center rounded-full bg-white text-ink shadow-[var(--shadow-card)]",
                focusRing,
              )}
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
        {homePrompt(profile.seed.personality)}
      </MascotBubble>

      <Card tint="sun" className="mb-4">
        <h2 className="text-[19px] font-bold text-ink">
          <span aria-hidden>✨</span> Não sabes por onde começar?
        </h2>
        <p className="mt-1.5 text-[16px] leading-snug text-ink-soft">
          Experimenta uma pequena atividade de 5 a 10 minutos. Sem pressão.
        </p>
        <ButtonLink href="/comecar" variant="dark" size="md" className="mt-4">
          Vamos começar
        </ButtonLink>
      </Card>

      {primary ? (
        <NextExerciseCard exercise={primary} interest={interestOf(primary.interestSlug)} />
      ) : (
        <Card className="mb-4">
          <Eyebrow className="mb-2">Próximo passo</Eyebrow>
          <h2 className="text-[19px] font-bold text-ink">
            <span aria-hidden>🌱</span> {roadmapCount > 0 ? "Escolhe o que vem a seguir" : "Planta o teu primeiro percurso"}
          </h2>
          <p className="mt-1.5 text-[15px] leading-snug text-muted">
            {roadmapCount > 0
              ? "Não tens nenhum exercício em curso. Vê o teu percurso e escolhe o próximo passo ao teu ritmo."
              : "Escolhe uma área que te dê curiosidade e nós preparamos um caminho passo a passo."}
          </p>
          <ButtonLink
            href={roadmapCount > 0 ? "/crescer?tab=percurso" : "/explorar"}
            variant="secondary"
            size="md"
            className="mt-4"
          >
            {roadmapCount > 0 ? "Ver o meu percurso" : "Explorar interesses"}
          </ButtonLink>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Link
          href={primary ? `/mentor?exercicio=${primary.id}` : "/mentor"}
          className={cn("block rounded-[var(--radius-card)] bg-lilac p-4 transition hover:brightness-[0.98]", focusRing)}
        >
          <div className="text-[15px] font-bold text-ink">
            <span aria-hidden>💡</span> Dica do {seedName}
          </div>
          <p className="mt-1.5 line-clamp-5 text-[15px] leading-snug text-ink-soft">{tipFor(primary)}</p>
        </Link>
        <Link
          href={community.href}
          className={cn("block rounded-[var(--radius-card)] bg-sky p-4 transition hover:brightness-[0.98]", focusRing)}
        >
          <div className="text-[15px] font-bold text-ink">
            <span aria-hidden>💬</span> Comunidade
          </div>
          <p className="mt-1.5 line-clamp-5 text-[15px] leading-snug text-ink-soft">{community.text}</p>
        </Link>
      </div>

      {alsoInProgress.length > 0 && (
        <section>
          <SectionTitle>Também em curso</SectionTitle>
          <ul className="space-y-2">
            {alsoInProgress.map((ex) => {
              const interest = interestOf(ex.interestSlug);
              const label = ex.phase in PHASE_LABELS ? PHASE_LABELS[ex.phase as keyof typeof PHASE_LABELS] : "Em curso";
              return (
                <li key={ex.id}>
                  <Link
                    href={`/exercicios/${ex.id}`}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-[var(--shadow-card)] transition hover:bg-leaf-mist",
                      focusRing,
                    )}
                  >
                    <span aria-hidden className="text-2xl">
                      {interest.emoji}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold text-ink">{ex.title}</span>
                      <span className="block text-[13px] text-muted">
                        {interest.name} · {label}
                      </span>
                    </span>
                    <span aria-hidden className="text-muted">
                      →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {group && (
        <section>
          <SectionTitle>Crescer Juntos</SectionTitle>
          <Link
            href={`/grupo/${group.id}`}
            className={cn("flex items-center gap-3 rounded-2xl bg-leaf-soft px-4 py-3 transition hover:bg-leaf-soft/70", focusRing)}
          >
            <span aria-hidden className="text-2xl">
              👥
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-semibold text-ink">{group.name}</span>
              <span className="block truncate text-[13px] text-ink-soft">
                {group._count.members} {group._count.members === 1 ? "pessoa" : "pessoas"} · {group.goal}
              </span>
            </span>
            <span aria-hidden className="text-leaf">
              →
            </span>
          </Link>
        </section>
      )}
    </>
  );
}

function NextExerciseCard({ exercise, interest }: { exercise: OpenExercise; interest: { emoji: string; name: string } }) {
  return (
    <Link
      href={`/exercicios/${exercise.id}`}
      className={cn(
        "mb-4 block rounded-[var(--radius-card)] bg-white p-5 shadow-[var(--shadow-card)] transition hover:shadow-md",
        focusRing,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <Eyebrow>Próximo exercício</Eyebrow>
        {exercise.stage && <Badge tone="leaf">Etapa {exercise.stage.order + 1}</Badge>}
      </div>
      <h2 className="mt-2 text-[20px] font-bold leading-snug text-ink">{exercise.title}</h2>
      <p className="mt-1 text-[15px] text-muted">
        <span aria-hidden>{interest.emoji}</span> {interest.name} · ~{exercise.durationMin} min
      </p>
      <ProgressBar value={phaseProgress(exercise.phase)} className="mt-3" />
      <p className="mt-2.5 text-[13px] text-muted">
        {EXERCISE_STEPS.map((step, i) => {
          const state = stepState(exercise.phase, step);
          return (
            <span key={step}>
              {i > 0 && <span aria-hidden> · </span>}
              <span className={cn(state === "current" && "font-semibold text-leaf", state === "done" && "text-ink-soft")}>
                {PHASE_LABELS[step]}
                {state === "done" && <span aria-label=" (feito)"> ✓</span>}
              </span>
            </span>
          );
        })}
      </p>
    </Link>
  );
}
