import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Clock } from "lucide-react";
import { MascotBubble } from "@/components/mascot-bubble";
import { Badge, ButtonLink, Card, EmptyState, PageTitle, TopBar } from "@/components/ui";
import { requireOnboardedUser } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { EXERCISE_TYPE_LABELS } from "@/lib/exercises/schema";
import { getSeedProfile } from "@/lib/services/seed";
import { HobbyIcon, focusRing } from "@/app/(app)/crescer/_components/hobby";
import { exerciseHref, getLearningHome, nextStepFor, type NextStep } from "@/app/(app)/inicio/data";
import { BottomBar } from "./bottom-bar";

export const metadata: Metadata = { title: "Botão Começar" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** Minutos aproximados de um exercício, a partir da duração estimada da lição. */
function exerciseMinutes(step: NextStep) {
  return Math.max(1, Math.round(step.lesson.estimatedMinutes / Math.max(1, step.lesson.total)));
}

/**
 * Botão Começar: um desafio curto, já. Escolhe o próximo exercício por resolver nos passatempos
 * da pessoa (ou no passatempo que ela escolher) e leva diretamente para o leitor de lições.
 */
export default async function StartPage({ searchParams }: Props) {
  const user = await requireOnboardedUser();
  const sp = await searchParams;
  const wanted = typeof sp.passatempo === "string" ? sp.passatempo.slice(0, 80) : null;

  const [{ paths, next, suggestion }, profile] = await Promise.all([getLearningHome(user.id), getSeedProfile(user.id)]);
  const chosenPath = wanted ? (paths.find((p) => p.hobby.slug === wanted) ?? null) : null;
  const step = chosenPath ? nextStepFor(chosenPath) : next;

  const header = (
    <>
      <TopBar back="/inicio" title="Botão Começar" />
      <PageTitle subtitle="Não é uma obrigação — é um convite. Um exercício de cada vez, aqui mesmo na app.">Um desafio curto, agora</PageTitle>
    </>
  );

  if (paths.length === 0) {
    return (
      <>
        {header}
        <EmptyState emoji="🌱" title="Ainda não escolheste um passatempo">
          Escolhe um passatempo e começamos com uma lição curta, com exercícios para resolveres na app.
        </EmptyState>
        <ButtonLink href="/explorar" className="mt-6">
          Ver passatempos
        </ButtonLink>
      </>
    );
  }

  const picker = (
    <section aria-labelledby="escolher-titulo" className="mt-6">
      <h2 id="escolher-titulo" className="mb-2 text-[16px] font-bold text-ink">
        {paths.length > 1 ? "Ou escolhe o passatempo" : "O teu passatempo"}
      </h2>
      <ul className="flex flex-wrap gap-2">
        {paths.map((p) => {
          const done = p.total > 0 && p.solved === p.total;
          const selected = step?.hobby.slug === p.hobby.slug || chosenPath?.hobby.slug === p.hobby.slug;
          return (
            <li key={p.hobby.slug}>
              <Link
                href={`/comecar?passatempo=${encodeURIComponent(p.hobby.slug)}`}
                aria-current={selected ? "true" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-[15px] font-medium transition",
                  selected ? "border-leaf bg-leaf text-white" : "border-line bg-white text-ink hover:border-leaf/40",
                  focusRing,
                )}
              >
                <span aria-hidden>{p.hobby.emoji}</span> {p.hobby.name}
                {done && (
                  <>
                    <Check className="size-4" aria-hidden />
                    <span className="sr-only">(completo)</span>
                  </>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );

  if (!step) {
    const focus = chosenPath ?? null;
    const nothingPublished = paths.every((p) => p.total === 0);
    return (
      <>
        {header}
        <MascotBubble seed={profile.mascot}>
          {nothingPublished
            ? "Os teus passatempos ainda não têm exercícios publicados. Entretanto, podes juntar outro."
            : focus
              ? `Já resolveste tudo em ${focus.hobby.name}! 🎉 Escolhe outro passatempo ou revê uma lição.`
              : "Resolveste todos os exercícios publicados nos teus passatempos. Que orgulho! 🎉"}
        </MascotBubble>
        {focus && !nothingPublished && (
          <ButtonLink href={`/aprender/${focus.hobby.slug}`} variant="secondary" className="mt-6">
            Rever as lições de {focus.hobby.name}
          </ButtonLink>
        )}
        {!focus && suggestion && (
          <Card tint="sun" className="mt-6">
            <p className="text-[15px] leading-snug text-ink-soft">Que tal experimentar outro passatempo?</p>
            <ButtonLink href={`/aprender/${suggestion.slug}`} variant="dark" size="md" className="mt-3">
              {suggestion.emoji} {suggestion.name}
            </ButtonLink>
          </Card>
        )}
        {picker}
      </>
    );
  }

  const href = exerciseHref(step);
  return (
    <>
      {header}
      <MascotBubble seed={profile.mascot} className="mb-5">
        {step.started ? "Continuamos onde ficaste? Este é rapidinho." : "Vamos a isso? Lê com calma e responde quando quiseres."}
      </MascotBubble>

      <Card className="ring-2 ring-leaf/20">
        <div className="flex items-center gap-3">
          <HobbyIcon hobby={step.hobby} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-semibold text-ink-soft">{step.hobby.name}</p>
            <p className="truncate text-[13px] text-muted">
              {step.lesson.title} · exercício {step.position} de {step.lesson.total}
            </p>
          </div>
        </div>
        <h2 className="mt-4 text-[24px] font-bold leading-tight text-ink">{step.exercise.title}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge tone="lilac">{EXERCISE_TYPE_LABELS[step.exercise.type]}</Badge>
          <Badge tone="sun">
            <Clock className="size-3.5" aria-hidden /> ~{exerciseMinutes(step)} min
          </Badge>
          {step.exercise.attempts > 0 && <Badge tone="muted">Já tentaste {step.exercise.attempts}×</Badge>}
        </div>
        <p className="mt-4 text-[15px] leading-snug text-muted">
          Resolve-se aqui mesmo: sem programas externos nem nada para enviar. Se errares, tens dicas e podes tentar outra vez.
        </p>
      </Card>

      {picker}

      <div className="h-28" aria-hidden />
      <BottomBar>
        <ButtonLink href={href}>
          {step.started ? "Continuar agora" : "Começar agora"} <ArrowRight className="size-5" aria-hidden />
        </ButtonLink>
      </BottomBar>
    </>
  );
}
