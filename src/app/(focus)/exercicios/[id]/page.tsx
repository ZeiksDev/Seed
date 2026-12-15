import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AttachmentView } from "@/components/attachment-view";
import { Badge, ButtonLink, Card, Eyebrow, TopBar } from "@/components/ui";
import { requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getInterest } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { uploadKind, uploadUrl } from "@/lib/uploads";
import { isOneOf, type ExercisePhase } from "@/lib/types";
import { getSeedProfile } from "@/lib/services/seed";
import { postTypeMeta } from "@/lib/services/community";
import {
  EXERCISE_STEPS,
  PHASE_LABELS,
  asPhase,
  exerciseCompanions,
  nextOpenExercise,
  parseHints,
  parseSteps,
  phaseIndex,
  shortStageTitle,
  stepState,
} from "@/lib/services/exercise-progress";
import { advancePhase } from "./actions";
import { BottomBar } from "./bottom-bar";
import { Celebration } from "./celebration";
import { Checklist } from "./checklist";
import { CreateForm } from "./create-form";
import { HintsPanel } from "./hints";
import { PendingButton } from "./pending-button";
import { ReflectForm } from "./reflect-form";
import { Stepper, type StepperItem } from "./stepper";

export async function generateMetadata(props: PageProps<"/exercicios/[id]">): Promise<Metadata> {
  const { id } = await props.params;
  const user = await requireOnboardedUser();
  const exercise = await db.exercise.findFirst({ where: { id, userId: user.id }, select: { title: true } });
  return { title: exercise?.title ?? "Exercício" };
}

function str(v: string | string[] | undefined) {
  return typeof v === "string" ? v : undefined;
}

export default async function ExercisePage(props: PageProps<"/exercicios/[id]">) {
  const user = await requireOnboardedUser();
  const { id } = await props.params;
  const sp = await props.searchParams;

  const exercise = await db.exercise.findFirst({
    where: { id, userId: user.id },
    include: {
      stage: { select: { order: true, title: true } },
      resultUpload: { select: { id: true, mimeType: true, originalName: true } },
      posts: {
        where: { authorId: user.id },
        orderBy: { createdAt: "desc" },
        select: { id: true, type: true, body: true, createdAt: true },
      },
    },
  });
  if (!exercise) notFound();

  const phase = asPhase(exercise.phase);
  const requested = str(sp.fase);
  const view: ExercisePhase =
    isOneOf(EXERCISE_STEPS, requested) && phaseIndex(requested) < phaseIndex(phase) ? requested : phase;
  const revisiting = view !== phase;
  const base = `/exercicios/${exercise.id}`;

  const userInterest = await db.userInterest.findUnique({
    where: { userId_interestSlug: { userId: user.id, interestSlug: exercise.interestSlug } },
    select: { customName: true },
  });
  const interest = getInterest(exercise.interestSlug, userInterest?.customName);

  const stepper: StepperItem[] = EXERCISE_STEPS.map((step) => {
    const state = stepState(phase, step);
    return {
      phase: step,
      label: PHASE_LABELS[step],
      state,
      viewing: view === step,
      href: state === "done" ? `${base}?fase=${step}` : state === "current" && revisiting ? base : null,
    };
  });

  const backToCurrent =
    revisiting &&
    (phase === "done" ? (
      <ButtonLink href={base} scroll={false}>
        Ver o resumo
      </ButtonLink>
    ) : (
      <ButtonLink href={base} scroll={false}>
        Voltar a {PHASE_LABELS[phase as keyof typeof PHASE_LABELS]}
      </ButtonLink>
    ));

  const objectiveCard = (
    <Card className="mb-4">
      <Eyebrow className="mb-1.5">Objetivo</Eyebrow>
      <p className="text-[16px] leading-snug text-ink">{exercise.objective}</p>
    </Card>
  );

  let content: ReactNode = null;

  if (view === "learn") {
    content = (
      <>
        {objectiveCard}
        <Card className="mb-4">
          <Eyebrow className="mb-1.5">Aprender</Eyebrow>
          <Paragraphs text={exercise.learn || "Começa por ler o objetivo com calma e pensa no que já sabes sobre isto."} />
        </Card>
        <BottomBar>
          {revisiting ? (
            backToCurrent
          ) : (
            <form action={advancePhase.bind(null, exercise.id, "learn")}>
              <PendingButton pendingLabel="Um momento…">Vamos experimentar</PendingButton>
            </form>
          )}
        </BottomBar>
      </>
    );
  } else if (view === "experiment") {
    const companions = await exerciseCompanions(user.id, {
      templateKey: exercise.templateKey,
      interestSlug: exercise.interestSlug,
      stageOrder: exercise.stage?.order ?? null,
    });
    content = (
      <>
        {objectiveCard}
        <Card className="mb-4">
          <Eyebrow className="mb-2">Experimenta</Eyebrow>
          <Checklist exerciseId={exercise.id} steps={parseSteps(exercise.steps)} />
        </Card>
        <HintsPanel exerciseId={exercise.id} hints={parseHints(exercise.hints)} />
        <CompanionsStrip {...companions} />
        <BottomBar>
          {revisiting ? (
            backToCurrent
          ) : (
            <form action={advancePhase.bind(null, exercise.id, "experiment")}>
              <PendingButton pendingLabel="Um momento…">Continuar para Criar</PendingButton>
            </form>
          )}
        </BottomBar>
      </>
    );
  } else if (view === "create") {
    content = (
      <>
        <Card tint="sun" className="mb-4">
          <div className="mb-1.5 text-[13px] font-bold uppercase tracking-wide text-sun-ink">Cria</div>
          <p className="text-[16px] leading-snug text-ink">
            {exercise.createPrompt || "Usa o que experimentaste para criar uma coisa pequena, tua."}
          </p>
        </Card>
        <CreateForm
          exerciseId={exercise.id}
          initialNote={exercise.resultNote ?? ""}
          initialUpload={
            exercise.resultUpload
              ? {
                  id: exercise.resultUpload.id,
                  url: uploadUrl(exercise.resultUpload.id),
                  kind: uploadKind(exercise.resultUpload.mimeType),
                  name: exercise.resultUpload.originalName,
                  mimeType: exercise.resultUpload.mimeType,
                }
              : null
          }
          submitLabel={revisiting ? "Guardar alterações" : "Partilhar resultado"}
        />
      </>
    );
  } else if (view === "share") {
    const shareHref = (tipo: string) =>
      `/comunidade/nova?tipo=${tipo}&exercicio=${exercise.id}&voltar=${encodeURIComponent(base)}`;
    const options = [
      { tipo: "showcase", emoji: "🏆", title: "Partilhar na Montra", text: "Mostra o que criaste e conta o processo." },
      { tipo: "workshop", emoji: "🛠️", title: "Mostrar no Workshop", text: "Ainda inacabado? É mesmo para isso." },
      { tipo: "question", emoji: "❓", title: "Pedir ajuda à comunidade", text: "Alguma coisa não correu como querias?" },
    ];
    content = (
      <>
        <ResultSummary note={exercise.resultNote} upload={exercise.resultUpload} compact />
        <Card className="mb-4">
          <Eyebrow className="mb-1">Partilhar</Eyebrow>
          <p className="mb-3 text-[15px] leading-snug text-muted">
            Partilhar é opcional. Quando mostras o processo, ajudas outras pessoas a aprender contigo.
          </p>
          <ul className="space-y-2">
            {options.map((o) => (
              <li key={o.tipo}>
                <Link
                  href={shareHref(o.tipo)}
                  className="flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 transition hover:border-leaf/40 hover:bg-leaf-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
                >
                  <span aria-hidden className="text-2xl">
                    {o.emoji}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[16px] font-semibold text-ink">{o.title}</span>
                    <span className="block text-[14px] text-muted">{o.text}</span>
                  </span>
                  <span aria-hidden className="text-muted">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
        <LinkedPosts posts={exercise.posts} />
        <BottomBar>
          {revisiting ? (
            backToCurrent
          ) : (
            <form action={advancePhase.bind(null, exercise.id, "share")}>
              {exercise.posts.length > 0 ? (
                <PendingButton pendingLabel="Um momento…">Continuar para Refletir</PendingButton>
              ) : (
                <PendingButton variant="secondary" pendingLabel="Um momento…">
                  Agora não — guardar só para mim
                </PendingButton>
              )}
            </form>
          )}
        </BottomBar>
      </>
    );
  } else if (view === "reflect") {
    content = (
      <Card className="mb-4">
        <Eyebrow className="mb-2">Refletir</Eyebrow>
        <ReflectForm
          exerciseId={exercise.id}
          prompt={exercise.reflectPrompt || "O que aprendeste com este exercício? O que farias diferente?"}
          initialReflection={exercise.reflection ?? ""}
          submitLabel={revisiting ? "Guardar reflexão" : "Concluir exercício"}
        />
      </Card>
    );
  } else {
    // Concluído
    const [next, profile] = await Promise.all([
      nextOpenExercise(user.id, exercise.interestSlug, exercise.id),
      getSeedProfile(user.id),
    ]);
    const celebrate = str(sp.celebrar) === "1" && exercise.completedAt !== null;
    const milestones =
      celebrate && exercise.completedAt
        ? await db.milestone.findMany({
            where: {
              userId: user.id,
              achievedAt: {
                gte: new Date(exercise.completedAt.getTime() - 2000),
                lte: new Date(exercise.completedAt.getTime() + 2 * 60 * 1000),
              },
            },
            orderBy: { achievedAt: "asc" },
            select: { id: true, emoji: true, title: true },
          })
        : [];
    // Se este exercício fechou a etapa (completeStage corre logo a seguir à conclusão), diz qual se abriu.
    const stageDone =
      celebrate && exercise.completedAt && exercise.stageId
        ? await db.roadmapStage.findFirst({
            where: {
              id: exercise.stageId,
              status: "done",
              completedAt: {
                gte: new Date(exercise.completedAt.getTime() - 2000),
                lte: new Date(exercise.completedAt.getTime() + 2 * 60 * 1000),
              },
            },
            select: { order: true, title: true, roadmapId: true },
          })
        : null;
    const nextStage = stageDone
      ? await db.roadmapStage.findFirst({
          where: { roadmapId: stageDone.roadmapId, order: { gt: stageDone.order } },
          orderBy: { order: "asc" },
          select: { title: true },
        })
      : null;

    content = (
      <>
        {celebrate ? (
          <Celebration
            mascot={profile.mascot}
            personality={profile.seed.personality}
            seedName={profile.seed.name}
            milestones={milestones}
            stage={stageDone ? { finished: stageDone.title, opened: nextStage?.title ?? null } : null}
          />
        ) : (
          <Card tint="leaf" className="mb-4">
            <div className="text-[17px] font-bold text-ink">
              <span aria-hidden>🎉</span> Exercício concluído
            </div>
            {exercise.completedAt && (
              <p className="mt-1 text-[15px] text-ink-soft">Terminaste a {formatDate(exercise.completedAt)}. Podes rever cada fase acima.</p>
            )}
          </Card>
        )}
        <ResultSummary note={exercise.resultNote} upload={exercise.resultUpload} />
        {exercise.reflection && (
          <Card className="mb-4">
            <Eyebrow className="mb-1.5">A tua reflexão</Eyebrow>
            <Paragraphs text={exercise.reflection} />
          </Card>
        )}
        <LinkedPosts posts={exercise.posts} />
        <BottomBar>
          {next ? (
            <>
              <ButtonLink href={`/exercicios/${next.id}`}>Próximo exercício</ButtonLink>
              <ButtonLink href="/crescer" variant="secondary">
                Ver o meu percurso
              </ButtonLink>
            </>
          ) : (
            <ButtonLink href="/crescer">Ver o meu percurso</ButtonLink>
          )}
        </BottomBar>
      </>
    );
  }

  return (
    <div className={phase === "done" && view === "done" ? "pb-40" : "pb-28"}>
      <TopBar
        back="/inicio"
        right={
          exercise.stage ? (
            <Badge tone="leaf" className="max-w-[60vw] truncate">
              Etapa {exercise.stage.order + 1} · {shortStageTitle(exercise.stage.title)}
            </Badge>
          ) : undefined
        }
      />
      <h1 className="mt-3 text-[28px] font-bold leading-[1.15] tracking-tight text-ink">{exercise.title}</h1>
      <p className="mt-1.5 mb-5 text-[15px] text-muted">
        <span aria-hidden>{interest.emoji}</span> {interest.name} · ~{exercise.durationMin} min
      </p>
      <Stepper items={stepper} />
      {revisiting && (
        <p className="mb-3 rounded-xl bg-leaf-mist px-4 py-2 text-[14px] text-ink-soft">
          Estás a rever a fase <strong>{PHASE_LABELS[view as keyof typeof PHASE_LABELS]}</strong>.
        </p>
      )}
      {content}
    </div>
  );
}

function Paragraphs({ text }: { text: string }) {
  const parts = text
    .split(/\n{2,}|\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return (
    <div className="space-y-2">
      {parts.map((p, i) => (
        <p key={i} className="text-[16px] leading-relaxed text-ink">
          {p}
        </p>
      ))}
    </div>
  );
}

function ResultSummary({
  note,
  upload,
  compact = false,
}: {
  note: string | null;
  upload: { id: string; mimeType: string; originalName: string } | null;
  compact?: boolean;
}) {
  if (!note && !upload) return null;
  return (
    <Card className="mb-4">
      <Eyebrow className="mb-2">O que criaste</Eyebrow>
      {upload && <AttachmentView upload={upload} className={compact ? "mb-2 max-h-48" : "mb-3"} />}
      {note && (compact ? <p className="line-clamp-3 text-[15px] leading-snug text-ink">{note}</p> : <Paragraphs text={note} />)}
    </Card>
  );
}

function LinkedPosts({ posts }: { posts: { id: string; type: string; body: string; createdAt: Date }[] }) {
  if (posts.length === 0) return null;
  return (
    <Card tint="leaf" className="mb-4">
      <div className="mb-2 text-[15px] font-bold text-ink">Já partilhaste…</div>
      <ul className="space-y-2">
        {posts.map((p) => {
          const meta = postTypeMeta(p.type);
          return (
            <li key={p.id}>
              <Link
                href={`/comunidade/${p.id}`}
                className="block rounded-xl bg-white px-3 py-2.5 transition hover:bg-leaf-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
              >
                <span className="text-[13px] font-semibold text-leaf">
                  <span aria-hidden>{meta.emoji}</span> {meta.label} · {formatDate(p.createdAt)}
                </span>
                <span className="mt-0.5 line-clamp-2 block text-[15px] text-ink">{p.body || "(sem texto)"}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function CompanionsStrip({ count, kind, groupId }: { count: number; kind: "exercise" | "group" | "none"; groupId: string | null }) {
  const text =
    kind === "exercise"
      ? `${count} ${count === 1 ? "pessoa está" : "pessoas estão"} a fazer este exercício contigo`
      : kind === "group"
        ? `${count} ${count === 1 ? "pessoa do teu grupo está" : "pessoas do teu grupo estão"} nesta etapa contigo`
        : "Sê a primeira pessoa a experimentar isto no teu grupo";
  const inner = (
    <>
      <span aria-hidden className="text-xl">
        👥
      </span>
      <span className="text-[15px] leading-snug text-ink">
        {text}
        {groupId && <span className="font-semibold text-leaf"> · Crescer Juntos</span>}
      </span>
    </>
  );
  const cls = "mb-4 flex items-center gap-3 rounded-2xl bg-leaf-soft px-4 py-3";
  return groupId ? (
    <Link
      href={`/grupo/${groupId}`}
      className={`${cls} transition hover:bg-leaf-soft/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf`}
    >
      {inner}
    </Link>
  ) : (
    <div className={cls}>{inner}</div>
  );
}
