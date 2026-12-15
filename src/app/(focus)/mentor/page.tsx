import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { BackButton, EmptyState, SectionTitle } from "@/components/ui";
import { Mascot } from "@/components/mascot";
import { MascotBubble } from "@/components/mascot-bubble";
import { requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { timeAgo } from "@/lib/format";
import { getSeedProfile } from "@/lib/services/seed";
import { findOrCreateExerciseConversation } from "@/lib/ai/conversations";
import { startFreeConversation } from "./actions";
import { NewConversationButton } from "./new-conversation-button";

export const metadata: Metadata = { title: "Mentor" };

function preview(text: string) {
  const clean = text.replace(/\*\*/g, "").replace(/\s+/g, " ").trim();
  return clean.length > 90 ? `${clean.slice(0, 89).trimEnd()}…` : clean;
}

export default async function MentorPage(props: PageProps<"/mentor">) {
  const user = await requireOnboardedUser();
  const { exercicio } = await props.searchParams;
  const exerciseId = typeof exercicio === "string" ? exercicio : null;

  let missingExercise = false;
  if (exerciseId) {
    const id = await findOrCreateExerciseConversation(user.id, exerciseId);
    if (id) redirect(`/mentor/${id}`);
    missingExercise = true;
  }

  const [{ seed, mascot }, conversations, openExercises] = await Promise.all([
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
    db.exercise.findMany({
      where: { userId: user.id, completedAt: null },
      orderBy: { updatedAt: "desc" },
      take: 2,
      select: { id: true, title: true },
    }),
  ]);

  return (
    <>
      <header className="flex items-center gap-3 pt-4 pb-2">
        <BackButton href="/inicio" />
        <Mascot {...mascot} size={44} className="shrink-0" />
        <div className="min-w-0">
          <h1 className="truncate text-[19px] font-bold leading-tight text-ink">{seed.name}</h1>
          <p className="text-[14px] font-medium text-leaf">Mentor · guia-te, não te dá tudo feito</p>
        </div>
      </header>

      <MascotBubble seed={mascot} size={64} className="mt-4">
        Não te dou as respostas feitas — ajudo-te a descobri-las. Pergunta-me o que quiseres sobre o que estás a criar.
      </MascotBubble>

      {missingExercise && (
        <p role="status" className="mt-4 rounded-xl bg-sun px-4 py-3 text-[15px] text-sun-ink">
          Não encontrámos esse exercício, mas podes começar uma conversa nova à mesma.
        </p>
      )}

      <form action={startFreeConversation} className="mt-5">
        <NewConversationButton />
      </form>

      {openExercises.length > 0 && (
        <>
          <SectionTitle>Ajuda num exercício</SectionTitle>
          <ul className="space-y-2">
            {openExercises.map((ex) => (
              <li key={ex.id}>
                <Link
                  href={`/mentor?exercicio=${ex.id}`}
                  className="flex items-center gap-3 rounded-2xl bg-lilac px-4 py-3 text-ink transition hover:brightness-[0.98] focus-visible:outline-2 focus-visible:outline-leaf"
                >
                  <span aria-hidden className="text-xl">
                    💡
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{ex.title}</span>
                    <span className="block text-[14px] text-lilac-ink">Pede uma pista, sem spoilers</span>
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-lilac-ink" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <SectionTitle>Conversas recentes</SectionTitle>
      {conversations.length === 0 ? (
        <EmptyState emoji="💬" title="Ainda não conversámos">
          Quando ficares encravado num exercício ou quiseres ideias para começar, estou aqui.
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
                        {last.role === "assistant" ? `${seed.name}: ` : "Tu: "}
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
