import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, Clock, Lock } from "lucide-react";
import { ExamplesList } from "@/components/exercise/examples";
import { Badge, BackButton, ButtonLink, Card, EmptyState } from "@/components/ui";
import { requireOnboardedUser } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { db } from "@/lib/db";
import { getHobbyPath, getPublishedHobby, PUBLISHED, type PathLesson } from "@/lib/learning/catalog";
import type { Tint } from "@/lib/types";
import { AddHobbyButton } from "./add-hobby-button";

type Props = { params: Promise<{ slug: string }> };

/** Cor de destaque do passatempo → tons do tema. */
const TINT_BG: Record<Tint, string> = {
  peach: "bg-peach",
  purple: "bg-lilac",
  blue: "bg-sky",
  teal: "bg-teal",
  yellow: "bg-sun",
  pink: "bg-pink",
  green: "bg-leaf-soft",
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const hobby = await getPublishedHobby(slug);
  return { title: hobby?.name ?? "Percurso" };
}

const STATE_LABEL: Record<PathLesson["state"], string> = { done: "Concluída", current: "A seguir", locked: "Bloqueada" };

function LessonNode({ lesson, last, index }: { lesson: PathLesson; last: boolean; index: number }) {
  const percent = lesson.total ? Math.round((lesson.solved / lesson.total) * 100) : 0;
  const href = lesson.state === "locked" ? null : `/licoes/${lesson.id}`;
  const body = (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[13px] font-semibold text-muted">Lição {index + 1}</span>
        {lesson.state === "current" && <Badge tone="leaf">{lesson.solved > 0 ? "Em curso" : STATE_LABEL.current}</Badge>}
        {lesson.state === "done" && (
          <Badge tone="leaf">
            <Check className="size-3.5" aria-hidden /> {STATE_LABEL.done}
          </Badge>
        )}
        {lesson.state === "locked" && <Badge tone="muted">{STATE_LABEL.locked}</Badge>}
      </div>
      <h3 className="mt-1 text-[17px] leading-snug font-bold text-ink">{lesson.title}</h3>
      {lesson.summary && <p className="mt-1 text-[15px] leading-snug text-muted">{lesson.summary}</p>}
      <div className="mt-3 flex items-center gap-3 text-[13px] text-muted">
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3.5" aria-hidden /> {lesson.estimatedMinutes} min
        </span>
        <span>
          {lesson.solved} de {lesson.total} exercícios
        </span>
      </div>
      <div
        className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-cream-dark"
        role="progressbar"
        aria-label={`Progresso da lição ${lesson.title}`}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="motion-progress h-full rounded-full bg-leaf" style={{ width: `${percent}%` }} />
      </div>
      {lesson.state === "locked" && <p className="mt-2 text-[13px] text-muted">Conclui a lição anterior para desbloquear.</p>}
    </>
  );

  return (
    <li className="relative flex gap-4 pb-4 last:pb-0">
      {!last && (
        <span
          aria-hidden
          className={cn("absolute top-12 bottom-0 left-[21px] w-0.5 rounded-full", lesson.state === "done" ? "bg-leaf" : "bg-line")}
        />
      )}
      <span
        aria-hidden
        className={cn(
          "relative z-10 mt-1 flex size-11 shrink-0 items-center justify-center rounded-full text-[15px] font-bold",
          lesson.state === "done" && "bg-leaf text-white",
          lesson.state === "current" && "border-[3px] border-leaf bg-white text-leaf shadow-[0_0_0_6px_rgb(46_125_79/0.12)]",
          lesson.state === "locked" && "bg-cream-dark text-muted",
        )}
      >
        {lesson.state === "done" ? <Check className="size-5" strokeWidth={3} /> : lesson.state === "locked" ? <Lock className="size-4" /> : index + 1}
      </span>
      {href ? (
        <Link
          href={href}
          className={cn(
            "motion-press block min-w-0 flex-1 rounded-[var(--radius-card)] bg-white p-4 shadow-[var(--shadow-card)] hover:shadow-[0_1px_2px_rgb(29_42_33/0.04),0_12px_28px_-12px_rgb(29_42_33/0.22)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf",
            lesson.state === "current" && "ring-2 ring-leaf/30",
          )}
        >
          {body}
        </Link>
      ) : (
        <div className="min-w-0 flex-1 rounded-[var(--radius-card)] border border-dashed border-line bg-white/50 p-4" aria-disabled="true">
          {body}
        </div>
      )}
    </li>
  );
}

export default async function HobbyPathPage({ params }: Props) {
  const user = await requireOnboardedUser();
  const { slug } = await params;

  // Percurso da própria pessoa: guarda a conclusão de lições que ficaram todas resolvidas.
  const path = await getHobbyPath(user.id, slug, { persistCompletion: true });
  if (!path) notFound();
  const { hobby } = path;

  const [interest, rawExamples] = await Promise.all([
    db.userInterest.findUnique({
      where: { userId_interestSlug: { userId: user.id, interestSlug: hobby.slug } },
      select: { id: true },
    }),
    db.example.findMany({
      where: {
        status: PUBLISHED,
        OR: [
          { hobby: { slug: hobby.slug, status: PUBLISHED } },
          { lesson: { hobby: { slug: hobby.slug, status: PUBLISHED } } },
          { exercise: { lesson: { hobby: { slug: hobby.slug, status: PUBLISHED } } } },
        ],
      },
      orderBy: [{ position: "asc" }, { createdAt: "asc" }],
      take: 30,
      select: {
        id: true,
        title: true,
        body: true,
        code: true,
        language: true,
        authorLabel: true,
        lessonId: true,
        lesson: { select: { status: true } },
        exercise: { select: { status: true, lessonId: true, lesson: { select: { status: true } } } },
      },
    }),
  ]);
  const added = Boolean(interest);

  // Exemplos gerais do passatempo aparecem sempre. Os ligados a uma lição (ou a um exercício)
  // são soluções comentadas: só aparecem depois de a pessoa concluir essa lição.
  const doneLessons = new Set(path.lessons.filter((l) => l.state === "done").map((l) => l.id));
  const lessonOf = (x: (typeof rawExamples)[number]) => (x.exercise ? x.exercise.lessonId : x.lessonId);
  const published = rawExamples.filter((x) => {
    if (x.exercise) return x.exercise.status === PUBLISHED && x.exercise.lesson.status === PUBLISHED;
    if (x.lessonId) return x.lesson?.status === PUBLISHED;
    return true;
  });
  const examples = published
    .filter((x) => {
      const lessonId = lessonOf(x);
      return !lessonId || doneLessons.has(lessonId);
    })
    .map(({ id, title, body, code, language, authorLabel }) => ({ id, title, body, code, language, authorLabel }));
  const lockedExamples = published.length - examples.length;

  const current = path.currentLesson;
  const finished = path.total > 0 && path.solved === path.total;
  const lessonsDone = path.lessons.filter((l) => l.state === "done").length;
  const continueHref = current
    ? current.solved > 0 && path.nextExerciseId
      ? `/licoes/${current.id}?exercicio=${path.nextExerciseId}`
      : `/licoes/${current.id}`
    : null;

  return (
    <div className="lg:mx-[calc(50%_-_min(30rem,_50vw_-_2rem))]">
      <div className="flex items-center gap-3 pt-4 pb-2">
        <BackButton href={added ? "/inicio" : "/explorar"} label={added ? "Voltar ao início" : "Voltar a explorar"} />
        <span className="text-[15px] font-semibold text-muted">Percurso</span>
      </div>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-10">
        <div className="min-w-0">
          <header className="motion-slide-up mt-2 flex items-start gap-4">
            <span
              className={cn("flex size-16 shrink-0 items-center justify-center rounded-[1.25rem] text-[34px]", TINT_BG[hobby.tint] ?? "bg-leaf-soft")}
              aria-hidden
            >
              {hobby.emoji}
            </span>
            <div className="min-w-0">
              <h1 className="text-[28px] leading-tight font-bold tracking-tight text-ink sm:text-[32px]">{hobby.name}</h1>
              {hobby.tagline && <p className="mt-1 text-[16px] leading-snug text-muted">{hobby.tagline}</p>}
            </div>
          </header>
          {hobby.description && <p className="mt-4 text-[15.5px] leading-relaxed text-ink-soft">{hobby.description}</p>}

          <Card className="mt-5">
            {path.total > 0 ? (
              <>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[15px] font-semibold text-ink">
                    {path.solved} de {path.total} exercícios resolvidos
                  </p>
                  <span className="text-[15px] font-bold text-leaf">{path.percent}%</span>
                </div>
                <div
                  className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-cream-dark"
                  role="progressbar"
                  aria-label="Progresso no percurso"
                  aria-valuenow={path.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div className="motion-progress h-full rounded-full bg-leaf" style={{ width: `${path.percent}%` }} />
                </div>
                <p className="mt-2 text-[14px] text-muted">
                  {lessonsDone} de {path.lessons.length} {path.lessons.length === 1 ? "lição concluída" : "lições concluídas"}
                </p>
              </>
            ) : (
              <p className="text-[15px] text-muted">Ainda não há exercícios publicados neste passatempo.</p>
            )}

            <div className="mt-4">
              {!added ? (
                <>
                  <p className="mb-3 text-[15px] leading-snug text-ink-soft">
                    Adiciona {hobby.name} aos teus passatempos para o veres no início e guardares o teu percurso.
                  </p>
                  <AddHobbyButton slug={hobby.slug} name={hobby.name} />
                </>
              ) : continueHref && current ? (
                <ButtonLink href={continueHref}>
                  {path.solved === 0 ? "Começar" : "Continuar"}: <span className="truncate">{current.title}</span>
                  <ArrowRight className="size-5 shrink-0" aria-hidden />
                </ButtonLink>
              ) : finished ? (
                <p className="rounded-2xl bg-leaf-soft px-4 py-3 text-[15px] font-semibold text-leaf-dark">
                  <span aria-hidden>🏁</span> Completaste o percurso inicial. Podes rever qualquer lição quando quiseres.
                </p>
              ) : null}
            </div>
          </Card>

          <section aria-labelledby="percurso-titulo" className="mt-7">
            <h2 id="percurso-titulo" className="mb-3 text-[18px] font-bold text-ink">
              Lições
            </h2>
            {path.lessons.length === 0 ? (
              <EmptyState emoji="🌱" title="Ainda não há lições publicadas">
                A equipa está a preparar o percurso de {hobby.name}. Volta em breve.
              </EmptyState>
            ) : (
              <ol>
                {path.lessons.map((lesson, i) => (
                  <LessonNode key={lesson.id} lesson={lesson} index={i} last={i === path.lessons.length - 1} />
                ))}
              </ol>
            )}
          </section>
        </div>

        <aside aria-labelledby="exemplos-titulo" className="mt-8 lg:mt-[4.5rem]">
          <h2 id="exemplos-titulo" className="text-[18px] font-bold text-ink">
            Exemplos da equipa
          </h2>
          <p className="mt-1 mb-3 text-[14px] leading-snug text-muted">
            Criados pela equipa Seed para mostrar ideias e soluções comentadas. Não são atividade da comunidade.
          </p>
          {examples.length > 0 ? (
            <ExamplesList examples={examples} />
          ) : (
            <EmptyState emoji="📘" title={lockedExamples > 0 ? "Exemplos por desbloquear" : "Ainda não há exemplos"}>
              {lockedExamples > 0
                ? "Os exemplos com soluções aparecem quando concluíres a lição a que pertencem."
                : `Quando a equipa publicar exemplos de ${hobby.name}, aparecem aqui.`}
            </EmptyState>
          )}
          {examples.length > 0 && lockedExamples > 0 && (
            <p className="mt-3 text-[13px] text-muted">
              Há mais {lockedExamples} {lockedExamples === 1 ? "exemplo" : "exemplos"} que aparecem quando concluíres as lições a que pertencem.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
