import Link from "next/link";
import { Badge, ButtonLink, EmptyState } from "@/components/ui";
import { cn } from "@/lib/cn";
import { db } from "@/lib/db";
import { getInterest } from "@/lib/content";
import { timeAgo } from "@/lib/format";
import { uploadKind, uploadUrl } from "@/lib/uploads";
import { focusRing } from "./_components/evolution";
import { PROJECT_STATUS_META } from "./_components/project-status";

/** Diário / arquivo de projetos da pessoa. */
export async function ProjetosTab({ userId }: { userId: string }) {
  const [projects, interests] = await Promise.all([
    db.project.findMany({
      where: { userId },
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      include: {
        cover: { select: { id: true, mimeType: true } },
        _count: { select: { entries: true } },
      },
    }),
    db.userInterest.findMany({ where: { userId }, select: { interestSlug: true, customName: true } }),
  ]);
  const names = new Map(interests.map((i) => [i.interestSlug, i.customName]));
  const now = new Date();

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-[15px] leading-snug text-muted">O teu arquivo de projetos e criações.</p>
        <ButtonLink href="/projetos/novo" size="sm" className="shrink-0">
          ＋ Novo projeto
        </ButtonLink>
      </div>

      {projects.length === 0 ? (
        <>
          <EmptyState emoji="📁" title="O teu primeiro projeto está à espera">
            Um projeto é algo teu, ao teu ritmo: uma ilustração, uma música, um jogo pequenino. Vai registando o processo num diário
            e, mais tarde, vais gostar de olhar para trás.
          </EmptyState>
          <ButtonLink href="/projetos/novo" className="mt-5">
            Começar um projeto
          </ButtonLink>
        </>
      ) : (
        <ul className="space-y-3">
          {projects.map((p) => {
            const interest = getInterest(p.interestSlug, names.get(p.interestSlug));
            const status = PROJECT_STATUS_META[p.status as keyof typeof PROJECT_STATUS_META] ?? PROJECT_STATUS_META.in_progress;
            const hasImage = p.cover && uploadKind(p.cover.mimeType) === "image";
            return (
              <li key={p.id}>
                <Link
                  href={`/projetos/${p.id}`}
                  className={cn(
                    "flex items-center gap-3.5 rounded-[var(--radius-card)] bg-white p-3.5 shadow-[var(--shadow-card)] transition hover:brightness-[0.99]",
                    focusRing,
                  )}
                >
                  {hasImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={uploadUrl(p.cover!.id)} alt="" className="size-16 shrink-0 rounded-2xl object-cover" loading="lazy" />
                  ) : (
                    <span aria-hidden className="inline-flex size-16 shrink-0 items-center justify-center rounded-2xl bg-leaf-mist text-[28px]">
                      {interest.emoji}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[16px] font-bold text-ink">{p.title}</span>
                    <span className="block truncate text-[13px] text-muted">
                      {interest.name} · {p._count.entries} {p._count.entries === 1 ? "entrada" : "entradas"} · {timeAgo(p.updatedAt, now)}
                    </span>
                    <Badge tone={status.tone} className="mt-1.5 px-2.5 py-0.5 text-[12px]">
                      {status.label}
                    </Badge>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
