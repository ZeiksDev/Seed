"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Check, Clock, HelpCircle, Lightbulb, Loader2, RotateCcw, X } from "lucide-react";
import { Mascot } from "@/components/mascot";
import { Badge, BackButton, Button, buttonClass, Card, Eyebrow } from "@/components/ui";
import { cn } from "@/lib/cn";
import { ExamplesList } from "./examples";
import { FeedbackPanel } from "./feedback-panel";
import { HintsPanel } from "./hints-panel";
import { ExerciseInput, promptIsInline } from "./inputs";
import { MilestoneToasts } from "./milestone-toasts";
import { RichText } from "./rich-text";
import { ExerciseSessionProvider, useExerciseSession } from "./session";
import { StepIndicator } from "./step-indicator";
import type { CompletionInfo, GradeAction, PlayerLessonView, RevealAction } from "./types";
import { useReducedMotion } from "./use-reduced-motion";

// Leitor de lições: introdução → exercícios um a um → resumo final.
// Em desktop (lg+) há uma coluna à direita para ajuda (pistas e, mais tarde, o assistente);
// no telemóvel a mesma coluna abre como folha inferior. O painel é montado uma só vez.

/** Alarga o ecrã de foco (480 px) em desktop para caber a coluna de ajuda. */
const WIDE = "lg:mx-[calc(50%_-_min(540px,_50vw_-_2rem))]";

export type LessonPlayerProps = {
  lesson: PlayerLessonView;
  /** Server Action que corrige (app: guarda progresso; backoffice: só corrige). */
  grade: GradeAction;
  /** Server Action que mostra a solução depois de errar (app). Na pré-visualização a solução vem com a correção. */
  reveal?: RevealAction;
  mode?: "app" | "preview";
  initialExerciseId?: string | null;
  completion: CompletionInfo;
  /**
   * Espaço para um assistente (componente cliente que usa `useExerciseSession()`).
   * Aparece por cima das pistas, na coluna lateral (desktop) ou na folha de ajuda (telemóvel).
   */
  assistantSlot?: ReactNode;
  /** Conteúdo no topo (ex.: faixa de pré-visualização do backoffice). */
  banner?: ReactNode;
  /**
   * Alarga a coluna estreita dos ecrãs de foco em desktop (por omissão). Desliga quando o
   * contentor já tem a largura certa (ex.: backoffice).
   */
  wide?: boolean;
};

export function LessonPlayer({
  lesson,
  grade,
  reveal,
  mode = "app",
  initialExerciseId,
  completion,
  assistantSlot,
  banner,
  wide = true,
}: LessonPlayerProps) {
  return (
    <ExerciseSessionProvider lesson={lesson} grade={grade} reveal={reveal} mode={mode} initialExerciseId={initialExerciseId}>
      <PlayerLayout completion={completion} assistantSlot={assistantSlot} banner={banner} wide={wide} />
      <MilestoneToasts />
    </ExerciseSessionProvider>
  );
}

function PlayerLayout({
  completion,
  assistantSlot,
  banner,
  wide,
}: {
  completion: CompletionInfo;
  assistantSlot?: ReactNode;
  banner?: ReactNode;
  wide: boolean;
}) {
  const session = useExerciseSession();
  const [helpOpen, setHelpOpen] = useState(false);
  const sheetHeading = useRef<HTMLHeadingElement>(null);
  const helpTrigger = useRef<HTMLButtonElement>(null);

  const closeHelp = () => {
    setHelpOpen(false);
    helpTrigger.current?.focus();
  };

  useEffect(() => {
    if (!helpOpen) return;
    sheetHeading.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setHelpOpen(false);
        helpTrigger.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [helpOpen]);

  const helpButton = (
    <button
      ref={helpTrigger}
      type="button"
      onClick={() => setHelpOpen(true)}
      aria-expanded={helpOpen}
      aria-controls="painel-ajuda"
      className="motion-press inline-flex h-14 shrink-0 items-center justify-center gap-2 rounded-2xl border border-line bg-white px-4 text-[15px] font-semibold text-ink hover:bg-cream-dark/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf lg:hidden"
    >
      <Lightbulb className="size-5 text-sun-ink" aria-hidden />
      <span>Ajuda</span>
    </button>
  );

  return (
    <div className={cn("flex flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10", wide && WIDE)}>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-3 pt-4 pb-2">
          <BackButton href={completion.backHref} label={completion.backLabel} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-muted">
              <span aria-hidden>{session.lesson.hobby.emoji}</span> {session.lesson.hobby.name}
            </p>
            {session.phase === "intro" ? (
              <p className="truncate text-[15px] font-semibold text-ink">{session.lesson.title}</p>
            ) : (
              <h1 className="truncate text-[15px] font-semibold text-ink">{session.lesson.title}</h1>
            )}
          </div>
        </div>
        {banner}
        <div className="mt-3">
          <StepIndicator />
        </div>
        {session.phase === "intro" && <IntroView />}
        {session.phase === "exercise" && <ExerciseView helpButton={helpButton} />}
        {session.phase === "done" && <DoneView completion={completion} />}
        {session.phase === "done" && assistantSlot && <div className="mt-2 flex justify-center pb-6 lg:hidden">{helpButton}</div>}
      </div>

      {helpOpen && (
        <button
          type="button"
          aria-label="Fechar ajuda"
          onClick={closeHelp}
          className="motion-fade-in fixed inset-0 z-40 bg-ink/30 lg:hidden"
        />
      )}
      <aside
        id="painel-ajuda"
        aria-labelledby="painel-ajuda-titulo"
        className={cn(
          helpOpen
            ? "motion-sheet-up fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto rounded-t-3xl bg-cream px-5 pt-3 pb-safe shadow-[0_-12px_40px_-16px_rgb(29_42_33/0.35)]"
            : "hidden",
          "lg:static lg:z-auto lg:block lg:max-h-none lg:overflow-visible lg:rounded-none lg:bg-transparent lg:p-0 lg:pt-4 lg:shadow-none lg:[animation:none]",
        )}
      >
        <div className="space-y-4 lg:sticky lg:top-6">
          <div className="flex items-center justify-between lg:hidden">
            <span className="mx-auto mb-1 block h-1.5 w-10 rounded-full bg-line" aria-hidden />
          </div>
          <div className="flex items-center justify-between gap-3">
            <h2 id="painel-ajuda-titulo" ref={sheetHeading} tabIndex={-1} className="text-[18px] font-bold text-ink outline-none">
              Ajuda
            </h2>
            <button
              type="button"
              onClick={closeHelp}
              className="motion-press inline-flex size-10 items-center justify-center rounded-full bg-white text-ink shadow-[var(--shadow-card)] hover:bg-cream-dark/40 focus-visible:outline-2 focus-visible:outline-leaf lg:hidden"
              aria-label="Fechar ajuda"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>
          {assistantSlot}
          <HintsPanel />
        </div>
      </aside>
    </div>
  );
}

/** Zona fixa no fundo do ecrã para as ações principais. */
function ActionBar({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-20 -mx-5 mt-auto bg-gradient-to-t from-cream from-75% to-cream/0 px-5 pt-6 pb-safe">
      <div className="flex items-center gap-3">{children}</div>
    </div>
  );
}

function IntroView() {
  const { lesson, start, solvedCount, total, allSolved, goTo, entries } = useExerciseSession();
  const label = allSolved ? "Rever exercícios" : solvedCount > 0 ? "Continuar" : "Começar";
  return (
    <div className="motion-slide-up flex flex-1 flex-col">
      <h1 className="text-[28px] leading-tight font-bold tracking-tight text-ink sm:text-[32px]">{lesson.title}</h1>
      {lesson.summary && <p className="mt-2 text-[16px] leading-snug text-muted">{lesson.summary}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <Badge tone="muted">
          <Clock className="size-3.5" aria-hidden /> Cerca de {lesson.estimatedMinutes} min
        </Badge>
        <Badge tone="leaf">
          {total} {total === 1 ? "exercício" : "exercícios"}
        </Badge>
        {allSolved && (
          <Badge tone="leaf">
            <Check className="size-3.5" aria-hidden /> Concluída
          </Badge>
        )}
      </div>

      {lesson.intro && (
        <Card className="mt-5">
          <Eyebrow className="mb-2">Aprender</Eyebrow>
          <RichText text={lesson.intro} />
        </Card>
      )}

      <section aria-labelledby="lista-exercicios" className="mt-6">
        <h2 id="lista-exercicios" className="mb-3 text-[17px] font-bold text-ink">
          Nesta lição
        </h2>
        <ol className="space-y-2">
          {lesson.exercises.map((ex, i) => {
            const solved = entries[ex.id]?.solved ?? false;
            return (
              <li key={ex.id}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  className="motion-press flex w-full items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-left hover:border-leaf/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
                >
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full text-[13px] font-bold",
                      solved ? "bg-leaf text-white" : "bg-cream-dark text-ink-soft",
                    )}
                    aria-hidden
                  >
                    {solved ? <Check className="size-4" strokeWidth={3} /> : i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15.5px] font-semibold text-ink">{ex.title}</span>
                    <span className="block text-[13px] text-muted">
                      {ex.typeLabel}
                      {solved && " · resolvido"}
                    </span>
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-muted" aria-hidden />
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      <ActionBar>
        <Button onClick={start}>
          {label} <ArrowRight className="size-5" aria-hidden />
        </Button>
      </ActionBar>
    </div>
  );
}

function ExerciseView({ helpButton }: { helpButton: ReactNode }) {
  const session = useExerciseSession();
  const { exercise, entry, index, total, entries, lesson } = session;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const reduced = useReducedMotion();

  // Ao mudar de exercício: volta ao topo e leva o foco ao título (anunciado por leitores de ecrã).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    headingRef.current?.focus({ preventScroll: true });
  }, [index, reduced]);

  if (!exercise || !entry) return null;

  const answered = entry.status === "answered" && entry.result;
  const correct = Boolean(answered && entry.result?.correct);
  const submitting = entry.status === "submitting";
  const hintsLeft = exercise.hints.length - entry.revealedHints;
  const remaining = lesson.exercises.filter((e) => e.id !== exercise.id && !entries[e.id]?.solved).length;
  const reviewing = entry.solvedBefore && index < total - 1;
  const continueLabel = remaining === 0 && !reviewing ? "Concluir a lição" : "Continuar";

  return (
    <div className="flex flex-1 flex-col">
      <article key={exercise.id} className="motion-slide-up" aria-labelledby={`ex-titulo-${exercise.id}`}>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <Badge tone="lilac">{exercise.typeLabel}</Badge>
          {entry.solved && entry.status === "idle" && (
            <Badge tone="leaf">
              <Check className="size-3.5" aria-hidden /> Já resolvido
            </Badge>
          )}
          {session.mode === "preview" && exercise.status !== "published" && <Badge tone="sun">{statusLabel(exercise.status)}</Badge>}
        </div>
        <h2
          id={`ex-titulo-${exercise.id}`}
          ref={headingRef}
          tabIndex={-1}
          className="text-[22px] leading-tight font-bold text-ink outline-none sm:text-[24px]"
        >
          <span className="sr-only">
            Exercício {index + 1} de {total}:{" "}
          </span>
          {exercise.title}
        </h2>
        {!promptIsInline(exercise) && <RichText text={exercise.prompt} className="mt-2 mb-4 text-ink" />}
        {promptIsInline(exercise) && <p className="mt-1 mb-3 text-[14px] font-semibold text-muted">Completa as lacunas:</p>}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void session.submit();
          }}
          aria-describedby={entry.error ? `ex-erro-${exercise.id}` : undefined}
        >
          <ExerciseInput
            exercise={exercise}
            draft={entry.draft}
            onChange={session.setDraft}
            locked={entry.status !== "idle"}
            result={answered ? entry.result : null}
            showSolution={correct || entry.solutionShown}
            onSubmit={() => void session.submit()}
          />
          {entry.error && (
            <p id={`ex-erro-${exercise.id}`} role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[15px] text-red-800">
              {entry.error}
            </p>
          )}
        </form>

        {answered && (
          <FeedbackPanel
            key={entry.resultKey}
            exercise={exercise}
            entry={entry}
            onShowSolution={session.showSolution}
            hintsLeft={hintsLeft}
            onHint={session.revealHint}
            onRedo={session.redo}
          />
        )}
        {answered && correct && session.lessonCompleted && remaining === 0 && (
          <p className="motion-slide-up mt-3 rounded-2xl bg-sun px-4 py-3 text-[15px] font-semibold text-sun-ink" role="status">
            <span aria-hidden>🎉</span> Lição concluída! O teu progresso ficou guardado.
          </p>
        )}
        {entry.status === "answered" && !correct && entry.revealedHints > 0 && (
          <p className="mt-3 text-[14px] text-muted">
            <span className="lg:hidden">As pistas que já viste estão em «Ajuda».</span>
            <span className="hidden lg:inline">As pistas que já viste estão na coluna ao lado.</span>
          </p>
        )}
      </article>

      <ActionBar>
        {helpButton}
        {entry.status === "answered" ? (
          correct ? (
            <Button onClick={session.next}>
              {continueLabel} <ArrowRight className="size-5" aria-hidden />
            </Button>
          ) : (
            <div className="flex w-full items-center gap-3">
              <Button onClick={session.retry}>
                <RotateCcw className="size-5" aria-hidden /> Tentar outra vez
              </Button>
              {total > 1 && (
                <button
                  type="button"
                  onClick={session.next}
                  className="motion-press inline-flex h-14 shrink-0 items-center justify-center rounded-2xl px-3 text-[15px] font-semibold text-leaf hover:bg-leaf-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
                >
                  Saltar
                </button>
              )}
            </div>
          )
        ) : (
          <Button onClick={() => void session.submit()} disabled={!session.canSubmit} aria-busy={submitting}>
            {submitting ? (
              <>
                <Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden /> A verificar…
              </>
            ) : (
              "Verificar"
            )}
          </Button>
        )}
      </ActionBar>
    </div>
  );
}

function statusLabel(status: string) {
  return status === "draft" ? "Rascunho" : status === "archived" ? "Arquivado" : status === "published" ? "Publicado" : status;
}

function DoneView({ completion }: { completion: CompletionInfo }) {
  const session = useExerciseSession();
  const { lesson, solvedCount, total, allSolved, entries, goTo, mode, earnedMilestones, examples } = session;
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: false });
  }, []);

  const attemptsHere = Object.values(entries).reduce((n, e) => n + e.sessionAttempts, 0);
  const unsolved = lesson.exercises.map((e, i) => ({ e, i })).filter(({ e }) => !entries[e.id]?.solved);
  const nextLesson = mode === "app" && allSolved ? completion.nextLesson : null;

  return (
    <div className="motion-slide-up flex flex-1 flex-col">
      <section className="rounded-[var(--radius-card)] bg-leaf-soft p-6 text-center" aria-labelledby="resumo-titulo">
        <Mascot {...(completion.mascot ?? {})} mood={allSolved ? "excited" : "happy"} size={112} animated className="mx-auto" title={completion.seedName} />
        <h2 id="resumo-titulo" ref={headingRef} tabIndex={-1} className="mt-3 text-[24px] leading-tight font-bold text-ink outline-none">
          {allSolved ? "Lição concluída!" : "Bom trabalho até aqui"}
        </h2>
        {allSolved && completion.celebrateLine && (
          <p className="mt-2 text-[16px] leading-snug text-ink-soft">
            {completion.seedName && <span className="font-semibold">{completion.seedName}: </span>}“{completion.celebrateLine}”
          </p>
        )}
        <dl className="mx-auto mt-4 grid max-w-sm grid-cols-2 gap-3 text-left">
          <div className="rounded-2xl bg-white px-4 py-3">
            <dt className="text-[13px] font-semibold text-muted">Resolvidos</dt>
            <dd className="text-[20px] font-bold text-ink">
              {solvedCount} <span className="text-[15px] font-semibold text-muted">de {total}</span>
            </dd>
          </div>
          <div className="rounded-2xl bg-white px-4 py-3">
            <dt className="text-[13px] font-semibold text-muted">Respostas nesta visita</dt>
            <dd className="text-[20px] font-bold text-ink">{attemptsHere}</dd>
          </div>
        </dl>
        {mode === "preview" && (
          <p className="mt-4 text-[14px] text-ink-soft">Pré-visualização: as respostas foram corrigidas, mas nada foi guardado.</p>
        )}
      </section>

      {earnedMilestones.length > 0 && (
        <section aria-labelledby="conquistas-titulo" className="mt-5">
          <h2 id="conquistas-titulo" className="mb-2 text-[17px] font-bold text-ink">
            Conquistas novas
          </h2>
          <ul className="space-y-2">
            {earnedMilestones.map((m) => (
              <li key={m.key} className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-[var(--shadow-card)]">
                <span className="text-2xl" aria-hidden>
                  {m.emoji}
                </span>
                <span className="text-[15px] font-semibold text-ink">{m.title}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {unsolved.length > 0 && (
        <section aria-labelledby="por-resolver-titulo" className="mt-5">
          <h2 id="por-resolver-titulo" className="mb-2 text-[17px] font-bold text-ink">
            Ainda por resolver
          </h2>
          <ul className="space-y-2">
            {unsolved.map(({ e, i }) => (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  className="motion-press flex w-full items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-left hover:border-leaf/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
                >
                  <HelpCircle className="size-5 shrink-0 text-muted" aria-hidden />
                  <span className="min-w-0 flex-1 truncate text-[15.5px] font-semibold text-ink">{e.title}</span>
                  <ArrowRight className="size-4 shrink-0 text-muted" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Na app o servidor só envia os exemplos depois de a lição estar concluída. */}
      {(allSolved || mode === "app") && examples.length > 0 && (
        <section aria-labelledby="exemplos-licao" className="mt-6">
          <h2 id="exemplos-licao" className="text-[17px] font-bold text-ink">
            Exemplos da equipa
          </h2>
          <p className="mt-1 mb-3 text-[14px] text-muted">Soluções comentadas pela equipa Seed — não são respostas da comunidade.</p>
          <ExamplesList examples={examples} />
        </section>
      )}

      <ActionBar>
        <div className="flex w-full flex-col gap-2">
          {nextLesson ? (
            <Link href={`/licoes/${nextLesson.id}`} className={buttonClass("primary", "lg")}>
              Próxima lição: <span className="truncate">{nextLesson.title}</span>
              <ArrowRight className="size-5 shrink-0" aria-hidden />
            </Link>
          ) : unsolved.length > 0 ? (
            <Button onClick={() => goTo(unsolved[0]!.i)}>
              Resolver o que falta <ArrowRight className="size-5" aria-hidden />
            </Button>
          ) : null}
          <Link
            href={completion.backHref}
            className={buttonClass(nextLesson || unsolved.length > 0 ? "secondary" : "primary", "lg")}
          >
            {completion.backLabel}
          </Link>
        </div>
      </ActionBar>
    </div>
  );
}
