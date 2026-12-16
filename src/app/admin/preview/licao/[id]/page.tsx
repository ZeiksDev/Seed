import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Eye } from "lucide-react";
import { LessonPlayer } from "@/components/exercise/lesson-player";
import { toPlayerLessonView } from "@/components/exercise/lesson-view";
import { EmptyState } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { db } from "@/lib/db";
import { getLessonForPlayer, PUBLISHED } from "@/lib/learning/catalog";
import { previewGradeAction } from "../../actions";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export const metadata: Metadata = { title: "Pré-visualização" };

const STATUS_LABEL: Record<string, string> = { draft: "Rascunho", published: "Publicado", archived: "Arquivado" };

function StatusPill({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[12px] font-semibold",
        status === "published" && "bg-leaf-soft text-leaf-dark",
        status === "draft" && "bg-sun text-sun-ink",
        status === "archived" && "bg-cream-dark text-muted",
      )}
    >
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}

export default async function PreviewLessonPage({ params, searchParams }: Props) {
  // A página verifica sempre a permissão (além do layout do backoffice).
  const admin = await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;

  const lesson = await getLessonForPlayer(id, admin.id, { preview: true });
  if (!lesson) notFound();

  const [meta, archived] = await Promise.all([
    db.lesson.findUnique({ where: { id }, select: { status: true, hobby: { select: { status: true } } } }),
    db.exercise.count({ where: { lessonId: id, status: "archived" } }),
  ]);
  const hobbyStatus = meta?.hobby.status ?? "draft";
  const publishedExercises = lesson.exercises.filter((e) => e.status === PUBLISHED).length;
  const visibleInApp = hobbyStatus === PUBLISHED && lesson.status === PUBLISHED && publishedExercises > 0;
  const requested = typeof sp.exercicio === "string" ? sp.exercicio : null;
  const backHref = `/admin/licoes/${lesson.id}`;

  const banner = (
    <section aria-labelledby="preview-titulo" className="mb-2 rounded-[var(--radius-card)] border-2 border-dashed border-sun-ink/40 bg-sun/60 p-4">
      <h2 id="preview-titulo" className="flex items-center gap-2 text-[16px] font-bold text-sun-ink">
        <Eye className="size-5" aria-hidden /> Pré-visualização
      </h2>
      <p className="mt-1 text-[14px] leading-snug text-ink-soft">
        Vês a lição como a vê quem aprende, incluindo rascunhos. As respostas são corrigidas no servidor, mas nada é guardado nem
        conta para métricas.
      </p>
      <p className={cn("mt-2 text-[14px] font-semibold", visibleInApp ? "text-leaf-dark" : "text-sun-ink")}>
        {visibleInApp
          ? `Visível na app: ${publishedExercises} de ${lesson.exercises.length} exercícios publicados.`
          : "Ainda não aparece na app: o passatempo, a lição e pelo menos um exercício têm de estar publicados."}
      </p>
      <details className="mt-2 text-[14px]">
        <summary className="cursor-pointer font-semibold text-ink focus-visible:outline-2 focus-visible:outline-leaf">Estado de cada item</summary>
        <ul className="mt-2 space-y-1.5">
          <li className="flex items-center justify-between gap-3">
            <span className="min-w-0 truncate">
              <span className="text-muted">Passatempo:</span> {lesson.hobby.emoji} {lesson.hobby.name}
            </span>
            <StatusPill status={hobbyStatus} />
          </li>
          <li className="flex items-center justify-between gap-3">
            <span className="min-w-0 truncate">
              <span className="text-muted">Lição:</span> {lesson.title}
            </span>
            <StatusPill status={lesson.status} />
          </li>
          {lesson.exercises.map((e, i) => (
            <li key={e.id} className="flex items-center justify-between gap-3">
              <span className="min-w-0 truncate">
                <span className="text-muted">Exercício {i + 1}:</span> {e.title}
              </span>
              <StatusPill status={e.status} />
            </li>
          ))}
        </ul>
        {archived > 0 && (
          <p className="mt-2 text-muted">
            {archived} {archived === 1 ? "exercício arquivado não aparece" : "exercícios arquivados não aparecem"} na pré-visualização.
          </p>
        )}
      </details>
    </section>
  );

  if (lesson.exercises.length === 0) {
    return (
      <div className="space-y-4">
        {banner}
        <EmptyState emoji="🧩" title="Esta lição ainda não tem exercícios">
          Cria um exercício na{" "}
          <Link href={backHref} className="font-semibold text-leaf underline underline-offset-2">
            página da lição
          </Link>{" "}
          para o poderes pré-visualizar.
        </EmptyState>
      </div>
    );
  }

  return (
    <LessonPlayer
      lesson={toPlayerLessonView(lesson, hobbyStatus)}
      grade={previewGradeAction}
      mode="preview"
      wide={false}
      initialExerciseId={requested}
      banner={banner}
      completion={{ nextLesson: null, backHref, backLabel: "Voltar à lição no backoffice" }}
    />
  );
}
