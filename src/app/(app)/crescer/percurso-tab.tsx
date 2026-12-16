import Link from "next/link";
import { Check, Lock } from "lucide-react";
import { Badge, ButtonLink, Card, EmptyState, ProgressBar } from "@/components/ui";
import { cn } from "@/lib/cn";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { ACHIEVEMENTS } from "@/lib/learning/achievements";
import { getHobbyPath, getUserHobbies, type HobbyPath, type PathLesson } from "@/lib/learning/catalog";
import { HobbyIcon, focusRing, pathStats, plural } from "./_components/hobby";
import { Achievements } from "./achievements";

async function loadPercurso(userId: string) {
  const [hobbies, milestones] = await Promise.all([
    getUserHobbies(userId),
    db.milestone.findMany({ where: { userId }, orderBy: { achievedAt: "desc" } }),
  ]);
  const paths = (await Promise.all(hobbies.map((h) => getHobbyPath(userId, h.slug)))).filter((p): p is HobbyPath => p !== null);
  return { paths, milestones };
}

/** Percurso real em cada passatempo (lições e exercícios resolvidos) e conquistas. */
export async function PercursoTab({ userId, selectedSlug }: { userId: string; selectedSlug: string | null }) {
  const { paths, milestones } = await loadPercurso(userId);

  const earned = new Set(milestones.map((m) => m.key));
  const achievements = (
    <Achievements
      items={milestones.map((m) => ({ id: m.id, emoji: m.emoji, title: m.title, date: formatDate(m.achievedAt) }))}
      upcoming={ACHIEVEMENTS.filter((a) => !earned.has(a.key)).map((a) => ({ key: a.key, emoji: a.emoji, title: a.title, description: a.description }))}
    />
  );

  if (paths.length === 0) {
    return (
      <>
        <EmptyState title="Ainda não escolheste nenhum passatempo">
          Escolhe algo que te dê curiosidade: cada passatempo tem lições curtas com exercícios para resolveres na app.
        </EmptyState>
        <ButtonLink href="/explorar" className="mt-5">
          Ver passatempos
        </ButtonLink>
        {achievements}
      </>
    );
  }

  const focused = paths.find((p) => p.hobby.slug === selectedSlug) ?? paths[0]!;
  const others = paths.filter((p) => p.hobby.slug !== focused.hobby.slug);

  return (
    <>
      <PathCard path={focused} />

      {others.length > 0 && (
        <section aria-labelledby="outros-titulo" className="mt-6">
          <h2 id="outros-titulo" className="mb-3 text-[18px] font-bold text-ink">
            Outros passatempos
          </h2>
          <ul className="space-y-3">
            {others.map((p) => (
              <li key={p.hobby.slug}>
                <Link
                  href={`/crescer?tab=percurso&interesse=${encodeURIComponent(p.hobby.slug)}`}
                  aria-label={`Ver o progresso em ${p.hobby.name}: ${p.percent}%`}
                  className={cn("flex items-center gap-3 rounded-[var(--radius-card)] bg-white p-4 shadow-[var(--shadow-card)] transition hover:shadow-md", focusRing)}
                >
                  <HobbyIcon hobby={p.hobby} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="mb-2 flex items-center justify-between gap-3">
                      <span className="truncate text-[16px] font-bold text-ink">{p.hobby.name}</span>
                      <span className="text-[14px] font-semibold text-muted">{p.percent}%</span>
                    </span>
                    <ProgressBar value={p.percent} tone="sky" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {achievements}

      <ButtonLink href="/crescer/evolucao" className="mt-6">
        Ver a minha evolução
      </ButtonLink>
      <div className="mt-4 text-center">
        <Link href="/explorar" className={cn("rounded-md text-[15px] font-semibold text-leaf hover:underline", focusRing)}>
          + Juntar outro passatempo
        </Link>
      </div>
    </>
  );
}

function PathCard({ path }: { path: HobbyPath }) {
  const { lessonsDone, lessonsTotal, finished } = pathStats(path);
  return (
    <Card>
      <div className="flex items-center gap-3">
        <HobbyIcon hobby={path.hobby} />
        <h2 className="min-w-0 flex-1 truncate text-[20px] font-bold text-ink">{path.hobby.name}</h2>
        <span className="text-[17px] font-bold text-leaf">{path.percent}%</span>
      </div>
      <ProgressBar value={path.percent} className="mt-3" />
      <p className="mt-2 text-[14px] text-muted">
        {plural(path.solved, "exercício resolvido", "exercícios resolvidos")} de {path.total} ·{" "}
        {lessonsDone}/{lessonsTotal} {lessonsTotal === 1 ? "lição" : "lições"}
      </p>

      {finished && (
        <p className="mt-4 rounded-2xl bg-leaf-mist px-4 py-3 text-[15px] leading-snug text-ink-soft">
          <span aria-hidden>🏁</span> Completaste o percurso publicado. Quando houver lições novas, aparecem aqui.
        </p>
      )}

      {path.lessons.length === 0 ? (
        <p className="mt-4 text-[15px] text-muted">Ainda não há lições publicadas. A equipa está a prepará-las.</p>
      ) : (
        <ol className="mt-4 space-y-1">
          {path.lessons.map((lesson, i) => (
            <LessonItem key={lesson.id} lesson={lesson} index={i} nextExerciseId={path.currentLesson?.id === lesson.id ? path.nextExerciseId : null} />
          ))}
        </ol>
      )}

      <Link
        href={`/aprender/${path.hobby.slug}`}
        className={cn("mt-4 inline-block rounded-md text-[15px] font-semibold text-leaf hover:underline", focusRing)}
      >
        Abrir o percurso completo →
      </Link>
    </Card>
  );
}

function LessonItem({ lesson, index, nextExerciseId }: { lesson: PathLesson; index: number; nextExerciseId: string | null }) {
  const number = index + 1;
  if (lesson.state === "done") {
    return (
      <li>
        <Link href={`/licoes/${lesson.id}`} className={cn("flex items-center gap-3 rounded-xl py-1.5 hover:bg-leaf-mist/60", focusRing)}>
          <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-leaf text-white">
            <Check className="size-4" strokeWidth={3} aria-hidden />
          </span>
          <span className="min-w-0 flex-1 text-[16px] text-ink">
            {lesson.title}
            <span className="sr-only"> (concluída)</span>
          </span>
          {lesson.completedAt && <span className="shrink-0 text-[13px] text-muted">{formatDate(lesson.completedAt)}</span>}
        </Link>
      </li>
    );
  }

  if (lesson.state === "current") {
    const href = nextExerciseId ? `/licoes/${lesson.id}?exercicio=${nextExerciseId}` : `/licoes/${lesson.id}`;
    return (
      <li aria-current={nextExerciseId ? "step" : undefined}>
        <Link href={href} className={cn("block rounded-xl py-1.5", focusRing)}>
          <span className="flex items-center gap-3">
            <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-leaf text-[14px] font-bold text-leaf">
              {number}
            </span>
            <span className="min-w-0 flex-1 text-[16px] font-bold leading-snug text-ink">{lesson.title}</span>
            <Badge>{lesson.solved > 0 ? "Em curso" : "A seguir"}</Badge>
          </span>
          <span className="mt-1.5 ml-10 block">
            <span className="block text-[13px] text-muted">
              {lesson.solved} de {lesson.total} exercícios · ~{lesson.estimatedMinutes} min
            </span>
            <ProgressBar value={lesson.total ? (lesson.solved / lesson.total) * 100 : 0} className="mt-1.5" />
          </span>
        </Link>
      </li>
    );
  }

  return (
    <li className="flex items-center gap-3 py-1.5">
      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-cream text-muted">
        <Lock className="size-3.5" aria-hidden />
      </span>
      <span className="text-[16px] text-muted">
        {lesson.title}
        <span className="sr-only"> (bloqueada até concluíres a lição anterior)</span>
      </span>
    </li>
  );
}
