import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AssistantPanel } from "@/components/assistant/assistant-panel";
import { LessonPlayer } from "@/components/exercise/lesson-player";
import { toPlayerLessonView } from "@/components/exercise/lesson-view";
import { requireOnboardedUser } from "@/lib/auth";
import { isAIEnabled } from "@/lib/ai/client";
import { getHobbyPath, getLessonForPlayer } from "@/lib/learning/catalog";
import { getSeedProfile } from "@/lib/services/seed";
import { celebrateLine } from "@/lib/seed-voice";
import { revealSolutionAction, submitExerciseAction } from "../actions";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const user = await requireOnboardedUser();
  const lesson = await getLessonForPlayer(id, user.id);
  return { title: lesson?.title ?? "Lição" };
}

export default async function LessonPage({ params, searchParams }: Props) {
  const user = await requireOnboardedUser();
  const { id } = await params;
  const sp = await searchParams;

  // Só devolve lições publicadas e desbloqueadas para esta pessoa (null → 404).
  const lesson = await getLessonForPlayer(id, user.id);
  if (!lesson || lesson.exercises.length === 0) notFound();

  const [path, profile] = await Promise.all([getHobbyPath(user.id, lesson.hobby.slug), getSeedProfile(user.id)]);
  const position = path?.lessons.findIndex((l) => l.id === lesson.id) ?? -1;
  const following = position >= 0 ? path?.lessons[position + 1] : undefined;
  const requested = typeof sp.exercicio === "string" ? sp.exercicio : null;

  return (
    <LessonPlayer
      lesson={toPlayerLessonView(lesson)}
      grade={submitExerciseAction}
      reveal={revealSolutionAction}
      mode="app"
      initialExerciseId={requested}
      assistantSlot={<AssistantPanel available={isAIEnabled()} />}
      completion={{
        nextLesson: following ? { id: following.id, title: following.title } : null,
        backHref: `/aprender/${lesson.hobby.slug}`,
        backLabel: "Voltar ao percurso",
        mascot: { ...profile.mascot },
        seedName: profile.seed.name,
        celebrateLine: celebrateLine(profile.seed.personality),
      }}
    />
  );
}
