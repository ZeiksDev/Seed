import Link from "next/link";
import { Avatar, Badge, EmptyState, SectionTitle, tintClass } from "@/components/ui";
import { db } from "@/lib/db";
import { PUBLISHED, listPublishedHobbies } from "@/lib/learning/catalog";
import { timeAgo } from "@/lib/format";
import { postTypeMeta, postVisibleTo } from "@/lib/services/community";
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
 * A comparação é feita em JS com normalize(): o `contains` do Prisma (mesmo com
 * `mode: "insensitive"`) é sensível a acentos e trata `%` e `_` como curingas.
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

/**
 * Resultados de pesquisa em Explorar: passatempos e lições publicados, pessoas (só pelo nome —
 * nunca pelo email) e publicações reais da comunidade.
 */
export async function SearchResults({ q, viewerId }: { q: string; viewerId: string }) {
  const nq = normalize(q.trim());
  const has = (text: string | null | undefined) => !!text && normalize(text).includes(nq);

  const [hobbiesAll, lessonsAll] = await Promise.all([
    listPublishedHobbies(),
    db.lesson.findMany({
      where: { status: PUBLISHED, hobby: { status: PUBLISHED }, exercises: { some: { status: PUBLISHED } } },
      orderBy: [{ position: "asc" }, { createdAt: "asc" }],
      take: 2000,
      select: { id: true, title: true, summary: true, hobby: { select: { slug: true, name: true, emoji: true, tint: true } } },
    }),
  ]);
  const hobbies = hobbiesAll.filter((h) => has(h.name) || has(h.tagline) || has(h.description));
  const lessons = lessonsAll.filter((l) => has(l.title) || has(l.summary)).slice(0, PER_SECTION);
  const hobbyNames = new Map(hobbiesAll.map((h) => [h.slug, h.name]));

  const [personIds, postIds] = await Promise.all([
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
          // Publicações de grupo só aparecem a quem faz parte do grupo (e à autora).
          where: postVisibleTo(viewerId),
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          skip,
          take,
          select: { id: true, body: true },
        }),
      (p) => has(p.body),
    ),
  ]);

  const [peopleRows, postRows] = await Promise.all([
    personIds.length
      ? db.user.findMany({
          where: { id: { in: personIds } },
          select: {
            id: true,
            name: true,
            avatarColor: true,
            interests: { orderBy: { createdAt: "asc" }, select: { interestSlug: true } },
          },
        })
      : [],
    postIds.length
      ? db.post.findMany({
          where: { id: { in: postIds }, ...postVisibleTo(viewerId) },
          select: { id: true, type: true, body: true, createdAt: true, author: { select: { name: true } } },
        })
      : [],
  ]);
  const people = inOrder(personIds, peopleRows);
  const posts = inOrder(postIds, postRows);

  const total = hobbies.length + lessons.length + people.length + posts.length;
  if (total === 0) {
    return (
      <div className="mt-6">
        <EmptyState emoji="🔍" title={`Não encontrámos nada para “${q}”`}>
          Experimenta outra palavra, um nome mais curto ou o nome de um passatempo — por exemplo “fotografia” ou “Roblox”.
        </EmptyState>
      </div>
    );
  }

  return (
    <div aria-live="polite">
      <p className="mt-4 text-[15px] text-muted">
        {total} {total === 1 ? "resultado" : "resultados"} para “{q}”
      </p>

      {hobbies.length > 0 && (
        <section aria-labelledby="res-passatempos">
          <SectionTitle>
            <span id="res-passatempos">Passatempos</span>
          </SectionTitle>
          <ul className="space-y-2.5">
            {hobbies.map((h) => (
              <li key={h.slug}>
                <Link href={`/aprender/${h.slug}`} className={rowClass}>
                  <span
                    className={cn("flex size-12 shrink-0 items-center justify-center rounded-2xl text-2xl", tintClass(interestCardTint(h.tint)))}
                    aria-hidden
                  >
                    {h.emoji}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold text-ink">{h.name}</span>
                    {h.tagline && <span className="block text-[14px] text-muted">{h.tagline}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {lessons.length > 0 && (
        <section aria-labelledby="res-licoes">
          <SectionTitle>
            <span id="res-licoes">Lições</span>
          </SectionTitle>
          <ul className="space-y-2.5">
            {lessons.map((l) => (
              <li key={l.id}>
                <Link href={`/aprender/${l.hobby.slug}`} className={rowClass}>
                  <span
                    className={cn("flex size-12 shrink-0 items-center justify-center rounded-2xl text-2xl", tintClass(interestCardTint(l.hobby.tint)))}
                    aria-hidden
                  >
                    {l.hobby.emoji}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold leading-snug text-ink">{l.title}</span>
                    <span className="block truncate text-[14px] text-muted">
                      Lição de {l.hobby.name}
                      {l.summary ? ` · ${firstLine(l.summary, 80)}` : ""}
                    </span>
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
                    {(() => {
                      const names = p.interests.flatMap((i) => hobbyNames.get(i.interestSlug) ?? []).slice(0, 2);
                      return names.length > 0 ? <span className="block truncate text-[14px] text-muted">{names.join(" · ")}</span> : null;
                    })()}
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

    </div>
  );
}

