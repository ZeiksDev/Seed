import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BackButton } from "@/components/ui";
import { Mascot } from "@/components/mascot";
import { requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSeedProfile } from "@/lib/services/seed";
import { isAIEnabled } from "@/lib/ai/client";
import { findExercisePost } from "@/lib/ai/community";
import { exerciseHref, loadAssistantExercise } from "@/lib/ai/conversations";
import { MentorChat, type ChatMessage } from "./mentor-chat";

export const metadata: Metadata = { title: "Assistente" };

export default async function MentorConversationPage(props: PageProps<"/mentor/[id]">) {
  const user = await requireOnboardedUser();
  const { id } = await props.params;

  const conversation = await db.mentorConversation.findFirst({ where: { id, userId: user.id } });
  if (!conversation) notFound();

  // Só liga ao exercício se continuar publicado e desbloqueado para esta pessoa.
  const exercise = conversation.exerciseId ? await loadAssistantExercise(user.id, conversation.exerciseId) : null;
  const exerciseGone = Boolean(conversation.exerciseId) && !exercise;

  const [{ mascot }, recent, related] = await Promise.all([
    getSeedProfile(user.id),
    db.mentorMessage.findMany({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: "desc" },
      take: 120,
      select: { id: true, role: true, content: true, hintLevel: true },
    }),
    exercise ? findExercisePost(exercise.id, user.id) : Promise.resolve(null),
  ]);
  const messages: ChatMessage[] = recent.reverse().map((m) => ({
    id: m.id,
    role: m.role === "assistant" ? "assistant" : "user",
    content: m.content,
    hintLevel: m.hintLevel,
  }));

  const aiEnabled = isAIEnabled();
  const blockedReason = !aiEnabled ? "ai" : exerciseGone ? "exercise" : null;
  const href = exercise ? exerciseHref(exercise.lessonId, exercise.id) : null;

  return (
    <>
      <header className="sticky top-0 z-10 -mx-5 bg-cream/95 px-5 pt-4 pb-2 backdrop-blur">
        <div className="flex items-center gap-3">
          <BackButton href={href ?? "/mentor"} label={href ? "Voltar ao exercício" : "Voltar às conversas"} />
          <Mascot {...mascot} size={40} className="shrink-0" />
          <div className="min-w-0">
            <h1 className="truncate text-[19px] leading-tight font-bold text-ink">{exercise?.context.title ?? conversation.title}</h1>
            <p className="text-[14px] font-medium text-leaf">Conversa com o assistente</p>
          </div>
        </div>
        {exercise && href && (
          <Link
            href={href}
            className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[13px] font-semibold text-ink-soft hover:border-leaf/40 focus-visible:outline-2 focus-visible:outline-leaf"
          >
            <span aria-hidden>📘</span>
            <span className="truncate">
              {exercise.hobbyName} · {exercise.lessonTitle}
            </span>
          </Link>
        )}
      </header>

      <MentorChat
        conversationId={conversation.id}
        chatKey={conversation.exerciseId ?? conversation.id}
        isExercise={Boolean(exercise)}
        initialMessages={messages}
        blockedReason={blockedReason}
      />

      {related && (
        <Link
          href={`/comunidade/${related.id}`}
          className="mb-4 flex items-start gap-3 rounded-[20px] bg-sky px-4 py-3 text-[15px] leading-snug text-ink transition hover:brightness-[0.98] focus-visible:outline-2 focus-visible:outline-leaf"
        >
          <span aria-hidden className="text-lg leading-none">
            💬
          </span>
          <span>
            Na comunidade, alguém falou deste exercício: <span className="font-medium">“{related.excerpt}”</span>
          </span>
        </Link>
      )}
    </>
  );
}
