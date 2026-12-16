import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Eye } from "lucide-react";
import { ButtonLink } from "@/components/ui";
import { AdminPageHeader, AdminSection, StatTile, StatusBadge, visibilityText } from "@/components/admin/admin-ui";
import { ExerciseForm } from "@/components/admin/exercise-form";
import { StatusActions } from "@/components/admin/status-actions";
import { canDelete } from "@/lib/admin/content-service";
import { getExerciseAdmin } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth";
import { EXERCISE_TYPE_LABELS, isExerciseType } from "@/lib/exercises/schema";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await requireAdmin();
  const exercise = await getExerciseAdmin((await params).id);
  return { title: exercise?.title ?? "Exercício" };
}

export default async function AdminExercisePage({ params }: Props) {
  await requireAdmin();
  const { id } = await params;
  const exercise = await getExerciseAdmin(id);
  if (!exercise) notFound();
  const { lesson, stats } = exercise;
  const deletable = await canDelete("exercise", exercise.id, exercise.status);
  const visibility = visibilityText([
    { label: "o exercício", status: exercise.status },
    { label: "a lição", status: lesson.status },
    { label: "o passatempo", status: lesson.hobby.status },
  ]);
  const previewHref = `/admin/preview/licao/${lesson.id}?exercicio=${exercise.id}`;
  const rate = stats.people > 0 ? Math.round((stats.solvers / stats.people) * 100) : null;

  return (
    <>
      <AdminPageHeader
        crumbs={[
          { href: "/admin/passatempos", label: "Passatempos" },
          { href: `/admin/passatempos/${lesson.hobby.id}`, label: `${lesson.hobby.emoji} ${lesson.hobby.name}` },
          { href: `/admin/licoes/${lesson.id}`, label: lesson.title },
        ]}
        title={exercise.title}
        badge={<StatusBadge status={exercise.status} />}
        subtitle={`${isExerciseType(exercise.type) ? EXERCISE_TYPE_LABELS[exercise.type] : exercise.type} · ${visibility.text}`}
        actions={
          <ButtonLink href={previewHref} variant="secondary" size="md">
            <Eye className="size-4" aria-hidden /> Pré-visualizar
          </ButtonLink>
        }
      />

      <AdminSection title="Estado">
        <StatusActions kind="exercise" id={exercise.id} status={exercise.status} canDelete={deletable} deleteRedirect={`/admin/licoes/${lesson.id}`} />
        {exercise.status === "published" && (
          <p className="mt-2 text-[13px] text-muted">Está publicado: as alterações que guardares ficam logo visíveis na app.</p>
        )}
      </AdminSection>

      <AdminSection title="Atividade real" description="Só respostas de pessoas com sessão iniciada. Os exemplos não contam.">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatTile label="Respostas" value={stats.attempts} />
          <StatTile label="Pessoas que tentaram" value={stats.people} />
          <StatTile label="Pessoas que resolveram" value={stats.solvers} />
          <StatTile label="Taxa de sucesso" value={rate === null ? "—" : `${rate}%`} hint={rate === null ? "Ainda sem respostas" : "Resolveram / tentaram"} />
        </div>
      </AdminSection>

      <AdminSection title="Conteúdo do exercício">
        <ExerciseForm
          lessonId={lesson.id}
          exerciseId={exercise.id}
          previewHref={previewHref}
          hasAttempts={stats.attempts > 0}
          initial={{
            type: exercise.type,
            title: exercise.title,
            prompt: exercise.prompt,
            code: exercise.code,
            language: exercise.language,
            presentation: exercise.presentation,
            data: exercise.data,
            explanation: exercise.explanation,
            hints: exercise.hints,
          }}
        />
      </AdminSection>
    </>
  );
}
