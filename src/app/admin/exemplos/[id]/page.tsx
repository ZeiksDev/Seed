import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Eye } from "lucide-react";
import { ButtonLink } from "@/components/ui";
import { AdminPageHeader, AdminSection, StatusBadge } from "@/components/admin/admin-ui";
import { ExampleForm } from "@/components/admin/example-form";
import { StatusActions } from "@/components/admin/status-actions";
import { contentTree, getExampleAdmin } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth";
import { CODE_LANGUAGES, type CodeLanguage } from "@/lib/exercises/schema";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await requireAdmin();
  const example = await getExampleAdmin((await params).id);
  return { title: example?.title ?? "Exemplo" };
}

export default async function AdminExamplePage({ params }: Props) {
  await requireAdmin();
  const { id } = await params;
  const [example, tree] = await Promise.all([getExampleAdmin(id), contentTree()]);
  if (!example) notFound();
  const language = (CODE_LANGUAGES as readonly string[]).includes(example.language ?? "") ? (example.language as CodeLanguage) : "";
  const previewHref = example.lessonId
    ? `/admin/preview/licao/${example.lessonId}${example.exerciseId ? `?exercicio=${example.exerciseId}` : ""}`
    : null;

  return (
    <>
      <AdminPageHeader
        crumbs={[{ href: "/admin/exemplos", label: "Exemplos" }]}
        title={example.title}
        badge={<StatusBadge status={example.status} />}
        subtitle={
          example.status === "published"
            ? example.lessonId
              ? "Publicado: aparece na lição ligada (se a lição estiver publicada), identificado como «Exemplo»."
              : "Publicado, mas sem lição ou exercício ligado: não aparece em nenhuma lição."
            : "Só visível no backoffice."
        }
        actions={
          previewHref && (
            <ButtonLink href={previewHref} variant="secondary" size="md">
              <Eye className="size-4" aria-hidden /> Pré-visualizar na lição
            </ButtonLink>
          )
        }
      />
      <AdminSection title="Estado">
        <StatusActions kind="example" id={example.id} status={example.status} canDelete={example.status === "draft"} deleteRedirect="/admin/exemplos" />
      </AdminSection>
      <AdminSection title="Conteúdo">
        <ExampleForm
          exampleId={example.id}
          tree={tree}
          initial={{
            title: example.title,
            body: example.body,
            code: example.code ?? "",
            language,
            authorLabel: example.authorLabel,
            hobbyId: example.hobbyId ?? "",
            lessonId: example.lessonId ?? "",
            exerciseId: example.exerciseId ?? "",
          }}
        />
      </AdminSection>
    </>
  );
}
