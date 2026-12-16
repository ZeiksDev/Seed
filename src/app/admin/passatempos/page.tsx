import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ButtonLink, EmptyState } from "@/components/ui";
import { AdminList, AdminPageHeader, StatusBadge } from "@/components/admin/admin-ui";
import { MoveButtons } from "@/components/admin/move-buttons";
import { listHobbiesAdmin } from "@/lib/admin/queries";
import { tintStyle } from "@/lib/admin/tints";
import { requireAdmin } from "@/lib/auth";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Passatempos" };

export default async function AdminHobbiesPage() {
  await requireAdmin();
  const hobbies = await listHobbiesAdmin();
  return (
    <>
      <AdminPageHeader
        title="Passatempos"
        subtitle="A ordem desta lista é a ordem do catálogo na app. Só os publicados aparecem às pessoas."
        actions={
          <ButtonLink href="/admin/passatempos/novo" size="md">
            <Plus className="size-4" aria-hidden /> Novo passatempo
          </ButtonLink>
        }
      />
      {hobbies.length === 0 ? (
        <EmptyState emoji="📚" title="Ainda não há passatempos">
          Cria o primeiro: fica em rascunho até o publicares.
        </EmptyState>
      ) : (
        <AdminList label="Passatempos">
          {hobbies.map((h, i) => (
            <li key={h.id} className="flex items-center gap-3 px-3 py-3 sm:px-4">
              <MoveButtons kind="hobby" id={h.id} label={h.name} isFirst={i === 0} isLast={i === hobbies.length - 1} />
              <span className={cn("inline-flex size-11 shrink-0 items-center justify-center rounded-2xl text-2xl", tintStyle(h.tint).bg)} aria-hidden>
                {h.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/admin/passatempos/${h.id}`} className="truncate text-[16px] font-semibold text-ink hover:underline">
                    {h.name}
                  </Link>
                  <StatusBadge status={h.status} />
                </div>
                <p className="mt-0.5 text-[13px] text-muted">
                  <span className="font-mono">{h.slug}</span> · {h.lessons} {h.lessons === 1 ? "lição" : "lições"} ({h.publishedLessons} publicadas) ·{" "}
                  {h.exercises} {h.exercises === 1 ? "exercício" : "exercícios"} · {h.chosen} {h.chosen === 1 ? "pessoa escolheu" : "pessoas escolheram"}
                </p>
              </div>
              <span className="hidden sm:inline-flex"><ButtonLink href={`/admin/passatempos/${h.id}`} variant="secondary" size="sm">
                Abrir
              </ButtonLink></span>
            </li>
          ))}
        </AdminList>
      )}
    </>
  );
}
