import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { Badge, Button, EmptyState } from "@/components/ui";
import { AdminNote, AdminPageHeader, formatAdminDate } from "@/components/admin/admin-ui";
import { adminInputClass } from "@/components/admin/fields";
import { RoleToggle } from "@/components/admin/role-toggle";
import { listPeople } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Pessoas" };

function pageHref(q: string, page: number) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (page > 1) params.set("pagina", String(page));
  const s = params.toString();
  return `/admin/pessoas${s ? `?${s}` : ""}`;
}

export default async function AdminPeoplePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const me = await requireAdmin();
  const sp = await searchParams;
  const q = (typeof sp.q === "string" ? sp.q : "").trim().slice(0, 100);
  const requested = Number(typeof sp.pagina === "string" ? sp.pagina : "1");
  const page = Number.isInteger(requested) && requested > 0 ? Math.min(requested, 10_000) : 1;
  const { people, total, pages, admins } = await listPeople({ q, page });

  return (
    <>
      <AdminPageHeader title="Pessoas" subtitle={`${total} ${total === 1 ? "conta" : "contas"}${q ? ` encontradas para «${q}»` : ""}.`} />
      <AdminNote className="mb-5">
        Os emails só aparecem aqui, no backoffice — nunca na área pública. Aqui só podes gerir o papel de administrador.
      </AdminNote>

      <form role="search" action="/admin/pessoas" className="mb-5 flex gap-2">
        <label htmlFor="pessoas-q" className="sr-only">
          Procurar por nome ou email
        </label>
        <input id="pessoas-q" name="q" defaultValue={q} placeholder="Procurar por nome ou email" maxLength={100} className={adminInputClass(false, "flex-1")} />
        <Button type="submit" size="md" variant="secondary">
          <Search className="size-4" aria-hidden /> Procurar
        </Button>
      </form>

      {people.length === 0 ? (
        <EmptyState emoji="🙂" title={q ? "Ninguém encontrado" : "Ainda não há contas"}>
          {q ? "Experimenta outra pesquisa." : "As contas aparecem aqui quando alguém se registar."}
        </EmptyState>
      ) : (
        <ul aria-label="Contas" className="divide-y divide-line overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-card)]">
          {people.map((p) => {
            const isMe = p.id === me.id;
            const lastAdmin = p.role === "admin" && admins <= 1;
            return (
              <li key={p.id} className="flex flex-wrap items-start gap-x-4 gap-y-2 px-4 py-3.5">
                <div className="min-w-0 flex-1 basis-60">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-ink break-words">{p.name}</span>
                    {p.role === "admin" && <Badge tone="lilac" className="text-[12px] px-2.5 py-0.5">Admin</Badge>}
                    {isMe && <Badge tone="muted" className="text-[12px] px-2.5 py-0.5">Tu</Badge>}
                  </div>
                  <div className="text-[14px] text-ink-soft break-all">{p.email}</div>
                  <p className="mt-0.5 text-[13px] text-muted">
                    Desde {formatAdminDate(p.createdAt)} · {p.onboardedAt ? "Concluiu o início" : "Ainda no início"} · {p.solved}{" "}
                    {p.solved === 1 ? "exercício resolvido" : "exercícios resolvidos"}
                  </p>
                </div>
                <RoleToggle
                  userId={p.id}
                  name={p.name}
                  role={p.role}
                  disabledReason={isMe ? "Não podes alterar o teu próprio papel." : lastAdmin ? "Único administrador." : undefined}
                />
              </li>
            );
          })}
        </ul>
      )}

      {pages > 1 && (
        <nav aria-label="Páginas" className="mt-4 flex items-center justify-between gap-2 text-[14px]">
          <Link
            href={pageHref(q, page - 1)}
            aria-disabled={page <= 1}
            className={cn("rounded-full px-3 py-1.5 font-semibold text-leaf hover:bg-leaf-mist", page <= 1 && "pointer-events-none opacity-40")}
          >
            ← Anterior
          </Link>
          <span className="text-muted">
            Página {page} de {pages}
          </span>
          <Link
            href={pageHref(q, page + 1)}
            aria-disabled={page >= pages}
            className={cn("rounded-full px-3 py-1.5 font-semibold text-leaf hover:bg-leaf-mist", page >= pages && "pointer-events-none opacity-40")}
          >
            Seguinte →
          </Link>
        </nav>
      )}
    </>
  );
}
