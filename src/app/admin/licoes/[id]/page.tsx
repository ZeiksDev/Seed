import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Eye, Plus } from "lucide-react";
import { ButtonLink, EmptyState } from "@/components/ui";
import { AdminList, AdminPageHeader, AdminSection, StatusBadge, visibilityText } from "@/components/admin/admin-ui";
import { LessonForm } from "@/components/admin/lesson-form";
import { MoveButtons } from "@/components/admin/move-buttons";
import { StatusActions } from "@/components/admin/status-actions";
import { canDelete } from "@/lib/admin/content-service";
import { getLessonAdmin } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth";
import { EXERCISE_TYPE_LABELS, isExerciseType } from "@/lib/exercises/schema";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await requireAdmin();
  const lesson = await getLessonAdmin((await params).id);
  return { title: lesson?.title ?? "Lição" };
}

export default async function AdminLessonPage({ params }: Props) {
  await requireAdmin();
  const { id } = await params;
  const lesson = await getLessonAdmin(id);
  if (!lesson) notFound();
  const deletable = await canDelete("lesson", lesson.id, lesson.status);
  const publishedExercises = lesson.exercises.filter((e) => e.status === "published").length;
  const visibility = visibilityText([
    { label: "a lição", status: lesson.status },
    { label: "o passatempo", status: lesson.hobby.status },
  ]);
  const previewHref = `/admin/preview/licao/${lesson.id}`;

  return (
    <>
      <AdminPageHeader
        crumbs={[
          { href: "/admin/passatempos", label: "Passatempos" },
          { href: `/admin/passatempos/${lesson.hobby.id}`, label: `${lesson.hobby.emoji} ${lesson.hobby.name}` },
        ]}
        title={lesson.title}
        badge={<StatusBadge status={lesson.status} />}
        subtitle={`${lesson.completedBy} ${lesson.completedBy === 1 ? "pessoa concluiu" : "pessoas concluíram"} · ${
          visibility.visible && publishedExercises === 0 ? "Não aparece na app: ainda não tem exercícios publicados." : visibility.text
        }`}
        actions={
          <ButtonLink href={previewHref} variant="secondary" size="md">
            <Eye className="size-4" aria-hidden /> Pré-visualizar
          </ButtonLink>
        }
      />

      <AdminSection title="Estado">
        <StatusActions kind="lesson" id={lesson.id} status={lesson.status} canDelete={deletable} deleteRedirect={`/admin/passatempos/${lesson.hobby.id}`} />
      </AdminSection>

      <AdminSection
        title="Exercícios"
        description="Curtos e resolvidos dentro da app. A ordem desta lista é a ordem da lição."
        action={
          <ButtonLink href={`/admin/licoes/${lesson.id}/novo-exercicio`} size="sm">
            <Plus className="size-4" aria-hidden /> Novo exercício
          </ButtonLink>
        }
      >
        {lesson.exercises.length === 0 ? (
          <EmptyState emoji="✏️" title="Ainda não há exercícios">
            Escolha múltipla, ordenar passos, prever o resultado, corrigir um excerto ou preencher a linha em falta.
          </EmptyState>
        ) : (
          <AdminList label="Exercícios">
            {lesson.exercises.map((e, i) => (
              <li key={e.id} className="flex flex-wrap items-center gap-3 px-3 py-3 sm:flex-nowrap sm:px-4">
                <MoveButtons kind="exercise" id={e.id} label={e.title} isFirst={i === 0} isLast={i === lesson.exercises.length - 1} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13px] font-bold text-muted tabular-nums">{i + 1}.</span>
                    <Link href={`/admin/exercicios/${e.id}`} className="font-semibold text-ink hover:underline">
                      {e.title}
                    </Link>
                    <StatusBadge status={e.status} />
                  </div>
                  <p className="mt-0.5 text-[13px] text-muted">
                    {isExerciseType(e.type) ? EXERCISE_TYPE_LABELS[e.type] : e.type} · {e.stats.attempts}{" "}
                    {e.stats.attempts === 1 ? "resposta" : "respostas"} · {e.stats.people} {e.stats.people === 1 ? "pessoa tentou" : "pessoas tentaram"} ·{" "}
                    {e.stats.solvers} {e.stats.solvers === 1 ? "resolveu" : "resolveram"}
                  </p>
                </div>
                <ButtonLink href={`${previewHref}?exercicio=${e.id}`} variant="ghost" size="sm" aria-label={`Pré-visualizar «${e.title}»`}>
                  <Eye className="size-4" aria-hidden /> <span className="hidden sm:inline">Pré-visualizar</span>
                </ButtonLink>
              </li>
            ))}
          </AdminList>
        )}
      </AdminSection>

      <AdminSection title="Detalhes">
        <LessonForm
          lessonId={lesson.id}
          initial={{ title: lesson.title, summary: lesson.summary, intro: lesson.intro, estimatedMinutes: lesson.estimatedMinutes }}
        />
      </AdminSection>
    </>
  );
}
