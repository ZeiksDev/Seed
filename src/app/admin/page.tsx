import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, EmptyState } from "@/components/ui";
import { AdminNote, AdminPageHeader, AdminSection, StatTile, StatusBadge } from "@/components/admin/admin-ui";
import { contentCounts, listHobbiesAdmin, type StatusCounts } from "@/lib/admin/queries";
import { globalTotals, hobbyActivity } from "@/lib/learning/metrics";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Painel" };

const ROWS = [
  { key: "hobbies", label: "Passatempos", href: "/admin/passatempos" },
  { key: "lessons", label: "Lições", href: "/admin/passatempos" },
  { key: "exercises", label: "Exercícios", href: "/admin/passatempos" },
  { key: "examples", label: "Exemplos", href: "/admin/exemplos" },
] as const;

const total = (c: StatusCounts) => c.draft + c.published + c.archived;

export default async function AdminDashboard() {
  await requireAdmin();
  const [totals, counts, hobbies, activity] = await Promise.all([globalTotals(), contentCounts(), listHobbiesAdmin(), hobbyActivity()]);
  const hasContent = ROWS.some((r) => total(counts[r.key]) > 0);

  return (
    <>
      <AdminPageHeader
        title="Painel"
        subtitle="Atividade real de pessoas com sessão iniciada e estado do conteúdo. Nada aqui é estimado nem inventado."
      />

      <AdminSection title="Atividade real">
        {totals.users === 0 ? (
          <EmptyState emoji="🌱" title="Ainda não há contas">
            Quando alguém criar conta e começar a aprender, os números aparecem aqui.
          </EmptyState>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <StatTile label="Contas" value={totals.users} />
              <StatTile label="Concluíram o início" value={totals.onboarded} hint="Fizeram o onboarding" />
              <StatTile label="A aprender" value={totals.learners} hint="Responderam a pelo menos um exercício" />
              <StatTile label="Respostas" value={totals.attempts} />
              <StatTile label="Exercícios resolvidos" value={totals.solved} hint="Pares pessoa–exercício" />
              <StatTile label="Lições concluídas" value={totals.lessonsCompleted} />
              <StatTile label="Publicações" value={totals.posts} hint="Na comunidade" />
            </div>
            {totals.attempts === 0 && (
              <div className="mt-3">
                <EmptyState emoji="✏️" title="Ainda ninguém respondeu a exercícios">
                  Assim que alguém resolver o primeiro exercício publicado, a atividade aparece aqui.
                </EmptyState>
              </div>
            )}
          </>
        )}
        <AdminNote className="mt-3">
          Os exemplos criados no backoffice são conteúdo editorial: não contam para estas métricas nem aparecem como atividade da comunidade.
        </AdminNote>
      </AdminSection>

      <AdminSection title="Conteúdo" description="Só o conteúdo publicado aparece na app. Rascunhos e arquivados ficam apenas aqui.">
        {!hasContent ? (
          <EmptyState emoji="📚" title="Ainda não há conteúdo">
            <span className="mt-3 block">
              <ButtonLink href="/admin/passatempos/novo" size="sm">
                Criar o primeiro passatempo
              </ButtonLink>
            </span>
          </EmptyState>
        ) : (
          <div className="overflow-x-auto rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-card)]">
            <table className="w-full min-w-[480px] text-left text-[14px]">
              <caption className="sr-only">Conteúdo por estado</caption>
              <thead className="border-b border-line text-[13px] text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Tipo
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    <StatusBadge status="published" />
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    <StatusBadge status="draft" />
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    <StatusBadge status="archived" />
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {ROWS.map((r) => (
                  <tr key={r.key}>
                    <th scope="row" className="px-4 py-3 font-semibold text-ink">
                      <Link href={r.href} className="hover:underline">
                        {r.label}
                      </Link>
                    </th>
                    <td className="px-4 py-3 tabular-nums">{counts[r.key].published}</td>
                    <td className="px-4 py-3 tabular-nums">{counts[r.key].draft}</td>
                    <td className="px-4 py-3 tabular-nums">{counts[r.key].archived}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminSection>

      {hobbies.length > 0 && (
        <AdminSection title="Por passatempo" description="Pessoas reais que escolheram cada passatempo e que já responderam a exercícios dele.">
          <ul className="divide-y divide-line overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-card)]">
            {hobbies.map((h) => {
              const a = activity.get(h.slug);
              return (
                <li key={h.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
                  <Link href={`/admin/passatempos/${h.id}`} className="flex min-w-0 flex-1 items-center gap-2 font-semibold text-ink hover:underline">
                    <span aria-hidden>{h.emoji}</span>
                    <span className="truncate">{h.name}</span>
                  </Link>
                  <StatusBadge status={h.status} />
                  <span className="text-[13px] text-muted tabular-nums">
                    {h.chosen} {h.chosen === 1 ? "escolheu" : "escolheram"} · {a?.learners ?? 0} a praticar
                  </span>
                </li>
              );
            })}
          </ul>
        </AdminSection>
      )}
    </>
  );
}
