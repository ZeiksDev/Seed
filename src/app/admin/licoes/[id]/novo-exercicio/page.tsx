import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { ExerciseForm } from "@/components/admin/exercise-form";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Novo exercício" };

export default async function NewExercisePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const lesson = await db.lesson.findUnique({
    where: { id },
    select: { id: true, title: true, hobby: { select: { id: true, name: true, emoji: true } } },
  });
  if (!lesson) notFound();
  return (
    <>
      <AdminPageHeader
        crumbs={[
          { href: "/admin/passatempos", label: "Passatempos" },
          { href: `/admin/passatempos/${lesson.hobby.id}`, label: `${lesson.hobby.emoji} ${lesson.hobby.name}` },
          { href: `/admin/licoes/${lesson.id}`, label: lesson.title },
        ]}
        title="Novo exercício"
        subtitle="Um desafio curto que se resolve dentro da app, com feedback imediato. Fica em rascunho até o publicares."
      />
      <ExerciseForm lessonId={lesson.id} />
    </>
  );
}
