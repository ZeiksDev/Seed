import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ButtonLink, EmptyState, chipClass } from "@/components/ui";
import { AdminList, AdminNote, AdminPageHeader, StatusBadge } from "@/components/admin/admin-ui";
import { listExamplesAdmin } from "@/lib/admin/queries";
import { STATUS_LABELS } from "@/lib/admin/status";
import { requireAdmin } from "@/lib/auth";
import { CONTENT_STATUSES, isOneOf } from "@/lib/types";

export const metadata: Metadata = { title: "Exemplos" };

export default async function AdminExamplesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const raw = (await searchParams).estado;
  const status = isOneOf(CONTENT_STATUSES, raw) ? raw : undefined;
  const examples = await listExamplesAdmin(status);
  const filters = [{ value: undefined, label: "Todos" }, ...CONTENT_STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] }))];

  return (
    <>
      <AdminPageHeader
        title="Exemplos"
        subtitle="Soluções comentadas e referências criadas pela equipa."
        actions={
          <ButtonLink href="/admin/exemplos/novo" size="md">
            <Plus className="size-4" aria-hidden /> Novo exemplo
          </ButtonLink>
        }
      />
      <AdminNote className="mb-5">
        Na app, os exemplos aparecem sempre identificados como «Exemplo». Não são pessoas reais: nunca contam para métricas nem aparecem como atividade
        da comunidade.
      </AdminNote>

      <nav aria-label="Filtrar por estado" className="mb-4 flex flex-wrap gap-2">
        {filters.map((f) => {
          const active = f.value === status;
          return (
            <Link
              key={f.label}
              href={f.value ? `/admin/exemplos?estado=${f.value}` : "/admin/exemplos"}
              aria-current={active ? "page" : undefined}
              className={chipClass(active, "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf", { size: "sm" })}
            >
              {f.label}
            </Link>
          );
        })}
      </nav>

      {examples.length === 0 ? (
        <EmptyState emoji="💡" title={status ? `Não há exemplos em «${STATUS_LABELS[status]}»` : "Ainda não há exemplos"}>
          Um exemplo bem explicado ajuda depois de resolver um exercício.
        </EmptyState>
      ) : (
        <AdminList label="Exemplos">
          {examples.map((e) => {
            const where = e.exercise
              ? `Exercício «${e.exercise.title}»`
              : e.lesson
                ? `Lição «${e.lesson.title}»`
                : e.hobby
                  ? `${e.hobby.emoji} ${e.hobby.name}`
                  : "Sem ligação";
            return (
              <li key={e.id} className="flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/admin/exemplos/${e.id}`} className="font-semibold text-ink hover:underline">
                      {e.title}
                    </Link>
                    <StatusBadge status={e.status} />
                  </div>
                  <p className="mt-0.5 text-[13px] text-muted">
                    {where} · assinado por {e.authorLabel}
                  </p>
                </div>
                <span className="hidden sm:inline-flex"><ButtonLink href={`/admin/exemplos/${e.id}`} variant="secondary" size="sm">
                  Abrir
                </ButtonLink></span>
              </li>
            );
          })}
        </AdminList>
      )}
    </>
  );
}
