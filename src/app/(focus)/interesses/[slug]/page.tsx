import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/post-card";
import { ButtonLink, EmptyState, SectionTitle, TopBar, tintClass } from "@/components/ui";
import { requireOnboardedUser } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { db } from "@/lib/db";
import { INTERESTS, getInterest, getQuickActivities, getRoadmapTemplate, isCustomInterest } from "@/lib/content";
import { formatCount } from "@/lib/format";
import { getFeed } from "@/lib/services/community";
import { evolutionLabel, followingIdSet, helpedCounts, helpedLabel } from "@/lib/services/follows";
import { interestCardTint } from "@/app/(app)/explorar/_components/interest-tint";
import { PersonRow } from "@/app/(app)/explorar/_components/person-row";
import { PlantForm } from "./plant-form";

const CREATORS = 6;

function decodeSlug(raw: string) {
  try {
    return decodeURIComponent(raw).slice(0, 80);
  } catch {
    return raw.slice(0, 80);
  }
}

/** Interesse do catálogo, ou personalizado se a pessoa o tiver plantado. */
async function resolveInterest(slug: string, viewerId: string) {
  const own = await db.userInterest.findUnique({
    where: { userId_interestSlug: { userId: viewerId, interestSlug: slug } },
    select: { customName: true, createdAt: true },
  });
  const catalog = INTERESTS.find((i) => i.slug === slug);
  if (!catalog && !(own && isCustomInterest(slug))) return null;
  return { interest: catalog ?? getInterest(slug, own?.customName), own, isCatalog: Boolean(catalog) };
}

export async function generateMetadata(props: PageProps<"/interesses/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const catalog = INTERESTS.find((i) => i.slug === decodeSlug(slug));
  return { title: catalog?.name ?? "Interesse" };
}

export default async function InterestPage(props: PageProps<"/interesses/[slug]">) {
  const user = await requireOnboardedUser();
  const slug = decodeSlug((await props.params).slug);
  const resolved = await resolveInterest(slug, user.id);
  if (!resolved) notFound();
  const { interest, own, isCatalog } = resolved;

  const roadmap = getRoadmapTemplate(slug, interest.name);
  const activities = getQuickActivities(slug, interest.name).slice(0, 3);

  const [people, { posts }, creatorRows] = await Promise.all([
    db.userInterest.count({ where: { interestSlug: slug } }),
    getFeed({ viewerId: user.id, interestSlug: slug, take: 5 }),
    db.userInterest.findMany({
      where: { interestSlug: slug, userId: { not: user.id }, user: { onboardedAt: { not: null } } },
      orderBy: { createdAt: "asc" },
      take: CREATORS,
      select: { createdAt: true, user: { select: { id: true, name: true, avatarColor: true } } },
    }),
  ]);
  const ids = creatorRows.map((r) => r.user.id);
  const [following, helped] = await Promise.all([followingIdSet(user.id, ids), helpedCounts(ids)]);
  const creators = creatorRows.map((r) => {
    const n = helped.get(r.user.id) ?? 0;
    return { ...r.user, subtitle: n >= 5 ? helpedLabel(n) : evolutionLabel(r.createdAt) };
  });

  return (
    <>
      <TopBar back="/explorar" title="Explorar" />

      <header className={cn("mt-2 rounded-[var(--radius-card)] p-6", tintClass(interestCardTint(interest.tint)))}>
        <div className="text-[48px] leading-none" aria-hidden>
          {interest.emoji}
        </div>
        <h1 className="mt-3 text-[30px] font-bold leading-tight tracking-tight text-ink">{interest.name}</h1>
        <p className="mt-1 text-[16px] text-ink-soft">{interest.tagline}</p>
        <p className="mt-3 text-[14px] font-semibold text-ink-soft">
          {formatCount(people)} {people === 1 ? "pessoa a crescer aqui" : "pessoas a crescer aqui"}
        </p>
      </header>

      <div className="mt-5">
        {own ? (
          <div className="rounded-[var(--radius-card)] bg-leaf-soft p-5">
            <p className="text-[17px] font-bold text-ink">🌱 Já estás a crescer aqui</p>
            <p className="mt-1 text-[15px] text-ink-soft">O teu percurso continua à tua espera, ao teu ritmo.</p>
            <ButtonLink href="/crescer?tab=percurso" size="md" className="mt-4 w-full">
              Ver percurso
            </ButtonLink>
          </div>
        ) : (
          isCatalog && <PlantForm slug={slug} name={interest.name} />
        )}
      </div>

      <section aria-labelledby="percurso">
        <SectionTitle>
          <span id="percurso">O percurso</span>
        </SectionTitle>
        <p className="-mt-1 mb-3 text-[15px] text-muted">
          {roadmap.stages.length} etapas · cerca de {roadmap.estimatedMonths} meses, ao teu ritmo
        </p>
        <ol className="space-y-2.5">
          {roadmap.stages.map((s, i) => (
            <li key={i} className="flex gap-3 rounded-2xl bg-white p-4 shadow-[var(--shadow-card)]">
              <span
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-leaf-soft text-[15px] font-bold text-leaf"
                aria-hidden
              >
                {i + 1}
              </span>
              <span className="min-w-0">
                <span className="block font-bold leading-snug text-ink">
                  <span className="sr-only">Etapa {i + 1}: </span>
                  {s.title}
                </span>
                {s.description && <span className="mt-0.5 block text-[14px] leading-snug text-muted">{s.description}</span>}
              </span>
            </li>
          ))}
        </ol>
      </section>

      {activities.length > 0 && (
        <section aria-labelledby="atividades">
          <SectionTitle>
            <span id="atividades">Para experimentar em poucos minutos</span>
          </SectionTitle>
          <ul className="space-y-2.5">
            {activities.map((a) => (
              <li key={a.key} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-[var(--shadow-card)]">
                <span className="flex h-12 w-14 shrink-0 items-center justify-center rounded-2xl bg-sun text-xl" aria-hidden>
                  {a.emojis}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold leading-snug text-ink">{a.title}</span>
                  <span className="block text-[14px] leading-snug text-muted">{a.description}</span>
                </span>
                <span className="shrink-0 text-[13px] font-semibold text-muted">{a.minutes} min</span>
              </li>
            ))}
          </ul>
          {own && (
            <ButtonLink href="/comecar" variant="secondary" size="md" className="mt-3 w-full">
              Começar agora
            </ButtonLink>
          )}
        </section>
      )}

      <section aria-labelledby="comunidade">
        <SectionTitle>
          <span id="comunidade">Da comunidade</span>
        </SectionTitle>
        {posts.length > 0 ? (
          <div className="space-y-4">
            {posts.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        ) : (
          <EmptyState emoji={interest.emoji} title="Ainda não há publicações aqui">
            Quando alguém partilhar algo sobre {interest.name}, vais encontrá-lo aqui.
          </EmptyState>
        )}
      </section>

      <section aria-labelledby="criadores" className="mb-4">
        <SectionTitle>
          <span id="criadores">Criadores nesta área</span>
        </SectionTitle>
        {creators.length > 0 ? (
          <ul>
            {creators.map((c) => (
              <PersonRow key={c.id} person={c} following={following.has(c.id)} />
            ))}
          </ul>
        ) : (
          <EmptyState emoji="🌿" title="Ainda ninguém por aqui">
            {own ? "És das primeiras pessoas a crescer nesta área." : "Podes ser a primeira pessoa a plantar este interesse."}
          </EmptyState>
        )}
      </section>
    </>
  );
}
