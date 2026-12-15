import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BackButton } from "@/components/ui";
import { Mascot } from "@/components/mascot";
import { requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSeedProfile } from "@/lib/services/seed";
import { getMentorInterests, relatedPostFor } from "@/lib/ai/conversations";
import { MentorChat, type ChatMessage } from "./mentor-chat";

export const metadata: Metadata = { title: "Mentor" };

export default async function MentorConversationPage(props: PageProps<"/mentor/[id]">) {
  const user = await requireOnboardedUser();
  const { id } = await props.params;

  const conversation = await db.mentorConversation.findFirst({
    where: { id, userId: user.id },
    include: { exercise: { select: { id: true, title: true, interestSlug: true, userId: true } } },
  });
  if (!conversation) notFound();
  const exercise = conversation.exercise?.userId === user.id ? conversation.exercise : null;

  const [{ seed, mascot }, recent, interests] = await Promise.all([
    getSeedProfile(user.id),
    db.mentorMessage.findMany({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: "desc" },
      take: 120,
      select: { id: true, role: true, content: true, hintLevel: true },
    }),
    getMentorInterests(user.id),
  ]);
  const messages: ChatMessage[] = recent.reverse().map((m) => ({
    id: m.id,
    role: m.role === "assistant" ? "assistant" : "user",
    content: m.content,
    hintLevel: m.hintLevel,
  }));

  const related = await relatedPostFor({
    userId: user.id,
    exerciseTitle: exercise?.title,
    interestSlug: exercise?.interestSlug ?? interests[0]?.slug ?? null,
    userMessages: messages.filter((m) => m.role === "user").map((m) => m.content),
  });

  const back = exercise ? `/exercicios/${exercise.id}` : "/mentor";

  return (
    <>
      <header className="sticky top-0 z-10 -mx-5 bg-cream/95 px-5 pt-4 pb-2 backdrop-blur">
        <div className="flex items-center gap-3">
          <BackButton href={back} label={exercise ? "Voltar ao exercício" : "Voltar às conversas"} />
          <Mascot {...mascot} size={44} className="shrink-0" />
          <div className="min-w-0">
            <h1 className="truncate text-[19px] font-bold leading-tight text-ink">{seed.name}</h1>
            <p className="text-[14px] font-medium text-leaf">Mentor · guia-te, não te dá tudo feito</p>
          </div>
        </div>
        {exercise && (
          <Link
            href={`/exercicios/${exercise.id}`}
            className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[13px] font-semibold text-ink-soft hover:border-leaf/40 focus-visible:outline-2 focus-visible:outline-leaf"
          >
            <span aria-hidden>📘</span>
            <span className="truncate">{exercise.title}</span>
          </Link>
        )}
      </header>

      <MentorChat
        conversationId={conversation.id}
        isExercise={Boolean(exercise)}
        exerciseTitle={exercise?.title ?? null}
        initialMessages={messages}
        initialRelated={related}
      />
    </>
  );
}
