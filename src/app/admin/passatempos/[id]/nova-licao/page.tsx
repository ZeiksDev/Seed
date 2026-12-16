import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { LessonForm } from "@/components/admin/lesson-form";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Nova lição" };

export default async function NewLessonPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const hobby = await db.hobby.findUnique({ where: { id }, select: { id: true, name: true } });
  if (!hobby) notFound();
  return (
    <>
      <AdminPageHeader
        crumbs={[
          { href: "/admin/passatempos", label: "Passatempos" },
          { href: `/admin/passatempos/${hobby.id}`, label: hobby.name },
        ]}
        title="Nova lição"
        subtitle="Fica em rascunho até a publicares. Depois de criar, adiciona os exercícios."
      />
      <LessonForm hobbyId={hobby.id} />
    </>
  );
}
