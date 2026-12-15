import Link from "next/link";
import { Check } from "lucide-react";
import { Badge, ButtonLink, Card, EmptyState, ProgressBar } from "@/components/ui";
import { cn } from "@/lib/cn";
import { db } from "@/lib/db";
import { getInterest, type Interest } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { roadmapProgress } from "@/lib/services/roadmap";
import { focusRing } from "./_components/evolution";
import { Achievements } from "./achievements";
import { CompleteStageButton } from "./complete-stage";
import { prepareRoadmapAction } from "./actions";
import { SubmitButton } from "./submit-button";

type StageRow = {
  id: string;
  order: number;
  title: string;
  status: string;
  exercises: { id: string; title: string; completedAt: Date | null }[];
};

async function loadPercurso(userId: string) {
  const [interests, roadmaps, milestones] = await Promise.all([
    db.userInterest.findMany({ where: { userId }, orderBy: { createdAt: "asc" } }),
    db.roadmap.findMany({
      where: { userId },
      include: {
        stages: {
          orderBy: { order: "asc" },
          include: {
            exercises: {
              orderBy: [{ completedAt: "asc" }, { startedAt: "asc" }],
              select: { id: true, title: true, completedAt: true },
            },
          },
        },
      },
    }),
    db.milestone.findMany({ where: { userId }, orderBy: { achievedAt: "desc" } }),
  ]);
  return { interests, roadmaps, milestones };
}

export async function PercursoTab({ userId, selectedSlug }: { userId: string; selectedSlug: string | null }) {
  const { interests, roadmaps, milestones } = await loadPercurso(userId);
  const roadmapBySlug = new Map(roadmaps.map((r) => [r.interestSlug, r]));

  if (interests.length === 0) {
    return (
      <>
        <EmptyState title="Ainda não plantaste nenhum interesse">
          Escolhe algo que te dê curiosidade e preparamos um percurso ao teu ritmo.
        </EmptyState>
        <ButtonLink href="/explorar" className="mt-5">
          Explorar interesses
        </ButtonLink>
      </>
    );
  }

  const focused = interests.find((i) => i.interestSlug === selectedSlug) ?? interests[0]!;
  const others = interests.filter((i) => i.id !== focused.id);
  const focusedInterest = getInterest(focused.interestSlug, focused.customName);
  const focusedRoadmap = roadmapBySlug.get(focused.interestSlug);

  return (
    <>
      {focusedRoadmap ? (
        <RoadmapCard interest={focusedInterest} stages={focusedRoadmap.stages} />
      ) : (
        <MissingRoadmapCard interest={focusedInterest} />
      )}

      {milestones.length > 0 ? (
        <Achievements
          items={milestones.map((m) => ({ id: m.id, emoji: m.emoji, title: m.title, date: formatDate(m.achievedAt) }))}
        />
      ) : (
        <>
          <h2 className="mt-6 mb-3 text-[18px] font-bold text-ink">Conquistas recentes</h2>
          <EmptyState emoji="🌟" title="As tuas conquistas vão aparecer aqui">
            Celebram aquilo que crias e aprendes — nunca dias seguidos.
          </EmptyState>
        </>
      )}

      {others.length > 0 && (
        <ul className="mt-4 space-y-3">
          {others.map((ui) => {
            const interest = getInterest(ui.interestSlug, ui.customName);
            const roadmap = roadmapBySlug.get(ui.interestSlug);
            const progress = roadmap ? roadmapProgress(roadmap.stages) : 0;
            return (
              <li key={ui.id}>
                <Link
                  href={`/crescer?tab=percurso&interesse=${encodeURIComponent(ui.interestSlug)}`}
                  aria-label={`Ver o percurso de ${interest.name}: ${progress}%`}
                  className={cn(
                    "block rounded-[var(--radius-card)] bg-white p-4 shadow-[var(--shadow-card)] transition hover:brightness-[0.99]",
                    focusRing,
                  )}
                >
                  <div className="mb-2.5 flex items-center justify-between gap-3">
                    <span className="truncate text-[17px] font-bold text-ink">
                      <span aria-hidden>{interest.emoji}</span> {interest.name}
                    </span>
                    <span className="text-[15px] font-semibold text-muted">{roadmap ? `${progress}%` : "Por preparar"}</span>
                  </div>
                  <ProgressBar value={progress} tone="sky" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <ButtonLink href="/crescer/evolucao" className="mt-6">
        Ver a minha evolução
      </ButtonLink>
      <div className="mt-4 text-center">
        <Link href="/explorar" className={cn("rounded-md text-[15px] font-semibold text-leaf hover:underline", focusRing)}>
          + Plantar outro interesse
        </Link>
      </div>
    </>
  );
}

function RoadmapCard({ interest, stages }: { interest: Interest; stages: StageRow[] }) {
  const progress = roadmapProgress(stages);
  const allDone = stages.length > 0 && stages.every((s) => s.status === "done");

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="min-w-0 truncate text-[20px] font-bold text-ink">
          <span aria-hidden>{interest.emoji}</span> {interest.name}
        </h2>
        <span className="text-[17px] font-bold text-leaf">{progress}%</span>
      </div>
      <ProgressBar value={progress} className="mt-3 mb-4" />

      {allDone && (
        <p className="mb-3 rounded-2xl bg-leaf-mist px-4 py-3 text-[15px] leading-snug text-ink-soft">
          <span aria-hidden>🎉</span> Percorreste todas as etapas. O que vem a seguir é teu: um projeto novo, um estilo próprio, outra
          curiosidade.
        </p>
      )}

      <ol className="space-y-1">
        {stages.map((stage) => (
          <StageItem key={stage.id} stage={stage} />
        ))}
      </ol>
    </Card>
  );
}

function StageItem({ stage }: { stage: StageRow }) {
  const number = stage.order + 1;
  if (stage.status === "done") {
    return (
      <li className="flex items-center gap-3 py-1.5">
        <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-leaf text-white">
          <Check className="size-4" strokeWidth={3} aria-hidden />
        </span>
        <span className="text-[16px] text-ink">
          {stage.title}
          <span className="sr-only"> (concluída)</span>
        </span>
      </li>
    );
  }

  if (stage.status === "current") {
    const open = stage.exercises.find((e) => !e.completedAt);
    const done = stage.exercises.filter((e) => e.completedAt);
    const head = (
      <>
        <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-leaf text-[14px] font-bold text-leaf">
          {number}
        </span>
        <span className="min-w-0 flex-1 text-[16px] font-bold leading-snug text-ink">{stage.title}</span>
        <Badge>Em curso</Badge>
      </>
    );
    return (
      <li className="py-1.5" aria-current="step">
        {open ? (
          <Link
            href={`/exercicios/${open.id}`}
            aria-label={`${stage.title} — em curso. Continuar o exercício “${open.title}”`}
            className={cn("flex items-center gap-3 rounded-xl", focusRing)}
          >
            {head}
          </Link>
        ) : (
          <div className="flex items-center gap-3">{head}</div>
        )}

        <div className="mt-2.5 ml-10 space-y-2.5">
          {open && (
            <Link
              href={`/exercicios/${open.id}`}
              className={cn("block rounded-xl bg-cream px-3.5 py-2.5 text-[14px] text-ink-soft hover:bg-cream-dark/60", focusRing)}
            >
              <span className="font-semibold text-ink">A seguir:</span> {open.title} →
            </Link>
          )}
          {done.length > 0 && (
            <div>
              <div className="mb-1 text-[13px] font-semibold text-muted">
                {done.length === 1 ? "1 exercício feito nesta etapa" : `${done.length} exercícios feitos nesta etapa`}
              </div>
              <ul className="space-y-1">
                {done.map((e) => (
                  <li key={e.id}>
                    <Link
                      href={`/exercicios/${e.id}`}
                      className={cn("inline-flex items-start gap-1.5 rounded text-[14px] text-ink-soft hover:underline", focusRing)}
                    >
                      <span aria-hidden className="text-leaf">
                        ✓
                      </span>
                      {e.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <CompleteStageButton stageId={stage.id} stageTitle={stage.title} />
        </div>
      </li>
    );
  }

  return (
    <li className="flex items-center gap-3 py-1.5">
      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-cream text-[14px] font-semibold text-muted">
        {number}
      </span>
      <span className="text-[16px] text-muted">{stage.title}</span>
    </li>
  );
}

function MissingRoadmapCard({ interest }: { interest: Interest }) {
  return (
    <Card>
      <h2 className="text-[20px] font-bold text-ink">
        <span aria-hidden>{interest.emoji}</span> {interest.name}
      </h2>
      <p className="mt-2 text-[15px] leading-snug text-muted">
        Ainda não há um percurso para este interesse. Preparamos um caminho em etapas, com exercícios práticos ao teu ritmo.
      </p>
      <form action={prepareRoadmapAction} className="mt-4">
        <input type="hidden" name="interestSlug" value={interest.slug} />
        <SubmitButton
          pendingLabel="A preparar…"
          className="inline-flex h-11 items-center rounded-xl bg-leaf px-5 text-[15px] font-semibold text-white transition hover:bg-leaf-dark disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
        >
          Preparar o meu percurso
        </SubmitButton>
      </form>
    </Card>
  );
}
