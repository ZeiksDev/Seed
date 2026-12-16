import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Eye, Plus } from "lucide-react";
import { ButtonLink, EmptyState } from "@/components/ui";
import { AdminList, AdminNote, AdminPageHeader, AdminSection, StatusBadge, visibilityText } from "@/components/admin/admin-ui";
import { HobbyForm } from "@/components/admin/hobby-form";
import { MoveButtons } from "@/components/admin/move-buttons";
import { StatusActions } from "@/components/admin/status-actions";
import { canDelete } from "@/lib/admin/content-service";
import { getHobbyAdmin } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth";
import type { Tint } from "@/lib/types";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await requireAdmin();
  const hobby = await getHobbyAdmin((await params).id);
  return { title: hobby?.name ?? "Passatempo" };
}

export default async function AdminHobbyPage({ params }: Props) {
  await requireAdmin();
  const { id } = await params;
  const hobby = await getHobbyAdmin(id);
  if (!hobby) notFound();
  const deletable = await canDelete("hobby", hobby.id, hobby.status);
  const visibility = visibilityText([{ label: "o passatempo", status: hobby.status }]);

  return (
    <>
      <AdminPageHeader
        crumbs={[{ href: "/admin/passatempos", label: "Passatempos" }]}
        title={
          <>
            <span aria-hidden>{hobby.emoji}</span> {hobby.name}
          </>
        }
        badge={<StatusBadge status={hobby.status} />}
        subtitle={`${hobby.chosen} ${hobby.chosen === 1 ? "pessoa escolheu" : "pessoas escolheram"} este passatempo · ${visibility.text}`}
      />

      <AdminSection title="Estado">
        <StatusActions kind="hobby" id={hobby.id} status={hobby.status} canDelete={deletable} deleteRedirect="/admin/passatempos" />
        {hobby.status === "draft" && !deletable && (
          <p className="mt-2 text-[13px] text-muted">Já tem atividade real ligada, por isso não pode ser apagado — só arquivado.</p>
        )}
      </AdminSection>

      <AdminSection
        title="Lições"
        description="Pela ordem do percurso. Cada lição desbloqueia quando a anterior fica concluída."
        action={
          <ButtonLink href={`/admin/passatempos/${hobby.id}/nova-licao`} size="sm">
            <Plus className="size-4" aria-hidden /> Nova lição
          </ButtonLink>
        }
      >
        {hobby.lessons.length === 0 ? (
          <EmptyState emoji="🧩" title="Ainda não há lições">
            Cria a primeira lição e junta-lhe exercícios curtos.
          </EmptyState>
        ) : (
          <AdminList label="Lições">
            {hobby.lessons.map((l, i) => (
              <li key={l.id} className="flex flex-wrap items-center gap-3 px-3 py-3 sm:flex-nowrap sm:px-4">
                <MoveButtons kind="lesson" id={l.id} label={l.title} isFirst={i === 0} isLast={i === hobby.lessons.length - 1} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13px] font-bold text-muted tabular-nums">{i + 1}.</span>
                    <Link href={`/admin/licoes/${l.id}`} className="font-semibold text-ink hover:underline">
                      {l.title}
                    </Link>
                    <StatusBadge status={l.status} />
                  </div>
                  <p className="mt-0.5 text-[13px] text-muted">
                    {l.exercises} {l.exercises === 1 ? "exercício" : "exercícios"} ({l.publishedExercises} publicados) · {l.estimatedMinutes} min ·{" "}
                    {l.completedBy} {l.completedBy === 1 ? "pessoa concluiu" : "pessoas concluíram"}
                    {l.examples > 0 && ` · ${l.examples} ${l.examples === 1 ? "exemplo" : "exemplos"}`}
                  </p>
                </div>
                <ButtonLink href={`/admin/preview/licao/${l.id}`} variant="ghost" size="sm" aria-label={`Pré-visualizar «${l.title}»`}>
                  <Eye className="size-4" aria-hidden /> <span className="hidden sm:inline">Pré-visualizar</span>
                </ButtonLink>
              </li>
            ))}
          </AdminList>
        )}
        {hobby.status === "published" && !hobby.lessons.some((l) => l.status === "published" && l.publishedExercises > 0) && (
          <AdminNote tone="warn" className="mt-3">
            O passatempo está publicado mas ainda não tem lições publicadas com exercícios publicados: na app, o percurso aparece vazio.
          </AdminNote>
        )}
      </AdminSection>

      <AdminSection title="Detalhes">
        <HobbyForm
          hobbyId={hobby.id}
          slugLocked={Boolean(hobby.publishedAt) || hobby.chosen > 0}
          initial={{
            slug: hobby.slug,
            name: hobby.name,
            emoji: hobby.emoji,
            tint: hobby.tint as Tint,
            tagline: hobby.tagline,
            description: hobby.description,
          }}
        />
      </AdminSection>
    </>
  );
}
