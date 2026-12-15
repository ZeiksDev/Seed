import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/post-card";
import { Avatar, ButtonLink, Card, EmptyState, SectionTitle, TopBar } from "@/components/ui";
import { requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getInterest } from "@/lib/content";
import { getFeed } from "@/lib/services/community";

export const metadata: Metadata = { title: "Crescer Juntos" };

export default async function GroupPage(props: PageProps<"/grupo/[id]">) {
  const user = await requireOnboardedUser();
  const { id } = await props.params;
  const sp = await props.searchParams;
  const cursor = typeof sp.cursor === "string" ? sp.cursor : null;

  const group = await db.group.findUnique({
    where: { id },
    include: {
      members: {
        orderBy: { joinedAt: "asc" },
        include: { user: { select: { id: true, name: true, avatarColor: true } } },
      },
    },
  });
  if (!group || !group.members.some((m) => m.userId === user.id)) notFound();

  const memberIds = group.members.map((m) => m.userId);
  const [stages, customs, { posts, nextCursor }] = await Promise.all([
    db.roadmapStage.findMany({
      where: { status: "current", roadmap: { interestSlug: group.interestSlug, userId: { in: memberIds } } },
      select: { order: true, title: true, roadmap: { select: { userId: true } } },
    }),
    db.userInterest.findFirst({ where: { userId: user.id, interestSlug: group.interestSlug }, select: { customName: true } }),
    getFeed({ viewerId: user.id, groupId: group.id, cursor, take: 10 }),
  ]);
  const stageByUser = new Map(stages.map((s) => [s.roadmap.userId, s]));
  const interest = getInterest(group.interestSlug, customs?.customName);
  const shareHref = `/comunidade/nova?tipo=workshop&voltar=${encodeURIComponent(`/grupo/${group.id}`)}`;
  const n = group.members.length;

  return (
    <>
      <TopBar back="/comunidade" title={`${interest.emoji} ${interest.name}`} />

      <div className="mb-5 mt-2">
        <h1 className="text-[30px] font-bold leading-[1.12] tracking-tight text-ink">{group.name}</h1>
        <p className="mt-2 text-[16px] font-medium text-ink-soft">
          <span aria-hidden>🎯 </span>Objetivo: {group.goal}
        </p>
        <p className="mt-1 text-[14px] text-muted">
          {n} {n === 1 ? "pessoa" : "pessoas"} na mesma etapa
        </p>
      </div>

      <Card tint="leaf">
        <div className="text-[16px] font-bold text-ink">
          <span aria-hidden>👥 </span>Crescer Juntos
        </div>
        <p className="mt-1 text-[15px] leading-snug text-ink-soft">
          Cada pessoa mantém o seu próprio percurso. Aqui partilham resultados, trocam feedback, comparam abordagens e
          acompanham a evolução umas das outras — sem pressa e sem comparações.
        </p>
        <ButtonLink href={shareHref} size="md" className="mt-4">
          Partilhar com o grupo
        </ButtonLink>
      </Card>

      <SectionTitle>Quem está no grupo</SectionTitle>
      <ul className="divide-y divide-line overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-card)]">
        {group.members.map((m) => {
          const stage = stageByUser.get(m.userId);
          return (
            <li key={m.userId}>
              <Link
                href={`/perfil/${m.userId}`}
                className="flex items-center gap-3 px-4 py-3 hover:bg-cream/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-leaf"
              >
                <Avatar name={m.user.name} color={m.user.avatarColor} size={40} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-ink">
                    {m.user.name}
                    {m.userId === user.id && <span className="font-normal text-muted"> (tu)</span>}
                  </span>
                  <span className="block truncate text-[13px] text-muted">
                    {stage ? `Etapa ${stage.order + 1} · ${stage.title}` : "A seguir o seu próprio ritmo"}
                  </span>
                </span>
                <span aria-hidden className="text-muted">
                  ›
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <SectionTitle>Partilhas do grupo</SectionTitle>
      <div className="space-y-4">
        {cursor && (
          <Link href={`/grupo/${group.id}`} className="inline-block text-[15px] font-semibold text-leaf hover:underline">
            ← Voltar às mais recentes
          </Link>
        )}
        {posts.length === 0 ? (
          <EmptyState emoji="🌱" title={cursor ? "Não há mais partilhas" : "Ainda ninguém partilhou"}>
            {cursor
              ? "Já viste tudo o que o grupo partilhou."
              : "Que tal começares? Um esboço, uma dúvida ou um pequeno avanço já dão para conversar."}
          </EmptyState>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        )}
        {nextCursor && (
          <div className="pt-2 text-center">
            <ButtonLink href={`/grupo/${group.id}?cursor=${nextCursor}`} variant="secondary" size="md">
              Ver mais
            </ButtonLink>
          </div>
        )}
      </div>
    </>
  );
}
