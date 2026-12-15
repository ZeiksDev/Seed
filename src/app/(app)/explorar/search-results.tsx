import Link from "next/link";
import { Avatar, Badge, EmptyState, SectionTitle, tintClass } from "@/components/ui";
import { db } from "@/lib/db";
import { INTERESTS, getInterest } from "@/lib/content";
import { timeAgo } from "@/lib/format";
import { postTypeMeta } from "@/lib/services/community";
import { PROJECT_STATUSES, isOneOf } from "@/lib/types";
import { PROJECT_STATUS_META } from "@/app/(app)/crescer/_components/project-status";
import { interestCardTint } from "./_components/interest-tint";
import { firstLine, normalize } from "./_components/text";
import { cn } from "@/lib/cn";

const PER_SECTION = 6;
/** Quantas linhas lemos de cada vez e no máximo, por secção, ao procurar correspondências. */
const SCAN_BATCH = 250;
const SCAN_MAX = 5000;
const rowClass =
  "flex items-center gap-3 rounded-2xl bg-white p-4 shadow-[var(--shadow-card)] transition hover:bg-cream-dark/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf";

/**
 * Percorre as linhas por ordem (em lotes) e devolve os IDs das primeiras que correspondem.
 * A comparação é feita em JS com normalize(): o `contains` do Prisma em SQLite é um LIKE
 * sensível a acentos (e a maiúsculas fora do ASCII) e trata `%` e `_` como curingas.
 */
async function firstMatchingIds<T extends { id: string }>(
  fetchBatch: (skip: number, take: number) => Promise<T[]>,
  matches: (row: T) => boolean,
): Promise<string[]> {
  const ids: string[] = [];
  for (let skip = 0; skip < SCAN_MAX; skip += SCAN_BATCH) {
    const rows = await fetchBatch(skip, SCAN_BATCH);
    for (const row of rows) {
      if (matches(row)) ids.push(row.id);
      if (ids.length >= PER_SECTION) return ids;
    }
    if (rows.length < SCAN_BATCH) break;
  }
  return ids;
}

/** Repõe a ordem dos IDs encontrados (findMany com `in` não garante ordem). */
function inOrder<T extends { id: string }>(ids: string[], rows: T[]): T[] {
  const byId = new Map(rows.map((r) => [r.id, r]));
  return ids.flatMap((id) => byId.get(id) ?? []);
}

/** Resultados de pesquisa em Explorar: interesses, pessoas, publicações e projetos. */
export async function SearchResults({ q }: { q: string }) {
  const nq = normalize(q.trim());
  const has = (text: string | null | undefined) => !!text && normalize(text).includes(nq);
  const interests = INTERESTS.filter((i) => has(i.name) || has(i.tagline));

  const [personIds, postIds, projectIds] = await Promise.all([
    firstMatchingIds(
      (skip, take) =>
        db.user.findMany({
          where: { onboardedAt: { not: null } },
          orderBy: [{ lastSeenAt: "desc" }, { id: "asc" }],
          skip,
          take,
          select: { id: true, name: true },
        }),
      (u) => has(u.name),
    ),
    firstMatchingIds(
      (skip, take) =>
        db.post.findMany({
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          skip,
          take,
          select: { id: true, body: true },
        }),
      (p) => has(p.body),
    ),
    firstMatchingIds(
      (skip, take) =>
        db.project.findMany({
          orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
          skip,
          take,
          select: { id: true, title: true, description: true },
        }),
      (p) => has(p.title) || has(p.description),
    ),
  ]);

  const [peopleRows, postRows, projectRows] = await Promise.all([
    personIds.length
      ? db.user.findMany({
          where: { id: { in: personIds } },
          select: {
            id: true,
            name: true,
            avatarColor: true,
            interests: { orderBy: { createdAt: "asc" }, take: 2, select: { interestSlug: true, customName: true } },
          },
        })
      : [],
    postIds.length
      ? db.post.findMany({
          where: { id: { in: postIds } },
          select: { id: true, type: true, body: true, createdAt: true, author: { select: { name: true } } },
        })
      : [],
    projectIds.length
      ? db.project.findMany({
          where: { id: { in: projectIds } },
          select: {
            id: true,
            title: true,
            status: true,
            interestSlug: true,
            user: { select: { name: true, interests: { select: { interestSlug: true, customName: true } } } },
          },
        })
      : [],
  ]);
  const people = inOrder(personIds, peopleRows);
  const posts = inOrder(postIds, postRows);
  const projects = inOrder(projectIds, projectRows);

  const total = interests.length + people.length + posts.length + projects.length;
  if (total === 0) {
    return (
      <div className="mt-6">
        <EmptyState emoji="🔍" title={`Não encontrámos nada para “${q}”`}>
          Experimenta outra palavra, um nome mais curto ou o nome de uma área — por exemplo “fotografia” ou “3D”.
        </EmptyState>
      </div>
    );
  }

  return (
    <div aria-live="polite">
      <p className="mt-4 text-[15px] text-muted">
        {total} {total === 1 ? "resultado" : "resultados"} para “{q}”
      </p>

      {interests.length > 0 && (
        <section aria-labelledby="res-interesses">
          <SectionTitle>
            <span id="res-interesses">Interesses</span>
          </SectionTitle>
          <ul className="space-y-2.5">
            {interests.map((i) => (
              <li key={i.slug}>
                <Link href={`/interesses/${i.slug}`} className={rowClass}>
                  <span
                    className={cn("flex size-12 shrink-0 items-center justify-center rounded-2xl text-2xl", tintClass(interestCardTint(i.tint)))}
                    aria-hidden
                  >
                    {i.emoji}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold text-ink">{i.name}</span>
                    <span className="block text-[14px] text-muted">{i.tagline}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {people.length > 0 && (
        <section aria-labelledby="res-pessoas">
          <SectionTitle>
            <span id="res-pessoas">Pessoas</span>
          </SectionTitle>
          <ul className="space-y-2.5">
            {people.map((p) => (
              <li key={p.id}>
                <Link href={`/perfil/${p.id}`} className={rowClass}>
                  <Avatar name={p.name} color={p.avatarColor} size={44} />
                  <span className="min-w-0">
                    <span className="block truncate font-bold text-ink">{p.name}</span>
                    {p.interests.length > 0 && (
                      <span className="block truncate text-[14px] text-muted">
                        {p.interests.map((i) => getInterest(i.interestSlug, i.customName).name).join(" · ")}
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {posts.length > 0 && (
        <section aria-labelledby="res-publicacoes">
          <SectionTitle>
            <span id="res-publicacoes">Publicações</span>
          </SectionTitle>
          <ul className="space-y-2.5">
            {posts.map((p) => {
              const meta = postTypeMeta(p.type);
              return (
                <li key={p.id}>
                  <Link href={`/comunidade/${p.id}`} className={cn(rowClass, "items-start")}>
                    <span className="min-w-0 flex-1">
                      <Badge tone={meta.tone}>
                        <span aria-hidden>{meta.emoji}</span>
                        {meta.label}
                      </Badge>
                      <span className="mt-2 block line-clamp-2 text-[16px] leading-snug text-ink">{firstLine(p.body, 160)}</span>
                      <span className="mt-1 block text-[13px] text-muted">
                        {p.author.name} · {timeAgo(p.createdAt)}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {projects.length > 0 && (
        <section aria-labelledby="res-projetos">
          <SectionTitle>
            <span id="res-projetos">Projetos</span>
          </SectionTitle>
          <ul className="space-y-2.5">
            {projects.map((p) => {
              const customName = p.user.interests.find((i) => i.interestSlug === p.interestSlug)?.customName ?? null;
              const interest = getInterest(p.interestSlug, customName);
              const status = isOneOf(PROJECT_STATUSES, p.status) ? PROJECT_STATUS_META[p.status] : PROJECT_STATUS_META.in_progress;
              return (
                <li key={p.id}>
                  <Link href={`/projetos/${p.id}`} className={rowClass}>
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-peach text-2xl" aria-hidden>
                      {interest.emoji}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold text-ink">{p.title}</span>
                      <span className="block truncate text-[14px] text-muted">
                        {p.user.name} · {interest.name}
                      </span>
                    </span>
                    <Badge tone={status.tone}>{status.label}</Badge>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

