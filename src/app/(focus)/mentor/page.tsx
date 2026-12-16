import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight, CloudOff } from "lucide-react";
import { BackButton, EmptyState, SectionTitle } from "@/components/ui";
import { Mascot } from "@/components/mascot";
import { requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { timeAgo } from "@/lib/format";
import { getSeedProfile } from "@/lib/services/seed";
import { getNextExercise } from "@/lib/learning/catalog";
import { isAIEnabled } from "@/lib/ai/client";
import { exerciseHref, loadAssistantExercise } from "@/lib/ai/conversations";
import { startFreeConversation } from "./actions";
import { NewConversationButton } from "./new-conversation-button";

export const metadata: Metadata = { title: "Assistente" };

function preview(text: string) {
  const clean = text.replace(/\*\*|`{1,3}/g, "").replace(/\s+/g, " ").trim();
  return clean.length > 90 ? `${clean.slice(0, 89).trimEnd()}…` : clean;
}

export default async function MentorPage(props: PageProps<"/mentor">) {
  const user = await requireOnboardedUser();
  const { exercicio } = await props.searchParams;
  const exerciseId = typeof exercicio === "string" ? exercicio.slice(0, 64) : null;

  // A ajuda num exercício vive dentro da lição (painel do assistente ao lado do exercício).
  let missingExercise = false;
  if (exerciseId) {
    const exercise = await loadAssistantExercise(user.id, exerciseId);
    if (exercise) redirect(exerciseHref(exercise.lessonId, exercise.id));
    missingExercise = true;
  }

  const aiEnabled = isAIEnabled();
  const [{ mascot }, conversations, next] = await Promise.all([
    getSeedProfile(user.id),
    db.mentorConversation.findMany({
      where: { userId: user.id, messages: { some: {} } },
      orderBy: { updatedAt: "desc" },
      take: 30,
      include: {
        exercise: { select: { title: true } },
        messages: { orderBy: { createdAt: "desc" }, take: 1, select: { role: true, content: true } },
      },
    }),
    getNextExercise(user.id),
  ]);

  return (
    <>
      <header className="flex items-center gap-3 pt-4 pb-2">
        <BackButton href="/inicio" />
        <Mascot {...mascot} size={44} className="shrink-0" />
        <div className="min-w-0">
          <h1 className="truncate text-[19px] leading-tight font-bold text-ink">Assistente</h1>
          <p className="text-[14px] font-medium text-leaf">Pistas e explicações, sem te dar tudo feito</p>
        </div>
      </header>

      <p className="mt-3 text-[15px] leading-snug text-ink-soft">
        Dentro de cada lição, o assistente está ao lado do exercício: dá pistas progressivas, explica o teu erro depois de
        responderes e sugere o próximo passo. As tuas conversas ficam guardadas aqui.
      </p>

      {missingExercise && (
        <p role="status" className="mt-4 rounded-xl bg-sun px-4 py-3 text-[15px] text-sun-ink">
          Esse exercício não está disponível. Continua pelo teu percurso em Aprender.
        </p>
      )}

      {aiEnabled ? (
        <form action={startFreeConversation} className="mt-5">
          <NewConversationButton />
        </form>
      ) : (
        <section
          aria-labelledby="assistente-indisponivel"
          className="mt-5 rounded-[var(--radius-card)] border border-dashed border-line bg-white/70 p-5"
        >
          <h2 id="assistente-indisponivel" className="flex items-center gap-2 text-[16px] font-bold text-ink">
            <CloudOff className="size-5 text-muted" aria-hidden />
            Assistente IA indisponível
          </h2>
          <p className="mt-2 text-[14.5px] leading-snug text-muted">
            O assistente com inteligência artificial não está ativo neste momento. Em cada exercício continuas a ter as pistas
            escritas pela equipa da Seed, e as conversas antigas continuam aqui.
          </p>
        </section>
      )}

      {next && (
        <>
          <SectionTitle>Continuar a aprender</SectionTitle>
          <Link
            href={exerciseHref(next.lesson.id, next.exercise.id)}
            className="flex items-center gap-3 rounded-2xl bg-lilac px-4 py-3 text-ink transition hover:brightness-[0.98] focus-visible:outline-2 focus-visible:outline-leaf"
          >
            <span aria-hidden className="text-xl">
              {next.hobby.emoji}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{next.exercise.title}</span>
              <span className="block truncate text-[14px] text-lilac-ink">
                {next.hobby.name} · {next.lesson.title}
              </span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-lilac-ink" aria-hidden />
          </Link>
        </>
      )}

      <SectionTitle>Conversas guardadas</SectionTitle>
      {conversations.length === 0 ? (
        <EmptyState emoji="💬" title="Ainda não há conversas">
          Quando pedires ajuda ao assistente num exercício, a conversa aparece aqui.
        </EmptyState>
      ) : (
        <ul className="space-y-2">
          {conversations.map((c) => {
            const last = c.messages[0];
            return (
              <li key={c.id}>
                <Link
                  href={`/mentor/${c.id}`}
                  className="flex items-start gap-3 rounded-[var(--radius-card)] bg-white p-4 shadow-[var(--shadow-card)] transition hover:bg-cream-dark/30 focus-visible:outline-2 focus-visible:outline-leaf"
                >
                  <span aria-hidden className="mt-0.5 text-xl">
                    {c.exerciseId ? "📘" : "💬"}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline gap-2">
                      <span className="min-w-0 flex-1 truncate font-semibold text-ink">{c.exercise?.title ?? c.title}</span>
                      <span className="shrink-0 text-[13px] text-muted">{timeAgo(c.updatedAt)}</span>
                    </span>
                    {last && (
                      <span className="mt-0.5 line-clamp-2 block text-[14px] leading-snug text-muted">
                        {last.role === "assistant" ? "Assistente: " : "Tu: "}
                        {preview(last.content)}
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
