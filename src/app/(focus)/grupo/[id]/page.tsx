import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/post-card";
import { Avatar, ButtonLink, Card, EmptyState, SectionTitle, TopBar } from "@/components/ui";
import { requireOnboardedUser } from "@/lib/auth";
import { getFeed } from "@/lib/services/community";
import { capitalize, getGroupDetail } from "@/lib/services/groups";
import { ProgressMeter } from "@/app/(app)/explorar/_components/progress-meter";
import { ConfirmActionButton } from "@/app/(focus)/comunidade/[id]/confirm-action-button";
import { leaveGroupAction } from "../actions";

export const metadata: Metadata = { title: "Crescer Juntos" };

export default async function GroupPage(props: PageProps<"/grupo/[id]">) {
  const user = await requireOnboardedUser();
  const { id } = await props.params;
  const sp = await props.searchParams;
  const cursor = typeof sp.cursor === "string" ? sp.cursor : null;

  const detail = await getGroupDetail(id);
  // Só quem faz parte do grupo o vê (os membros e as partilhas não são públicos).
  if (!detail || !detail.members.some((m) => m.id === user.id)) notFound();
  const { group, hobby, members } = detail;

  const { posts, nextCursor } = await getFeed({ viewerId: user.id, groupId: group.id, cursor, take: 10 });
  const shareHref = `/comunidade/nova?tipo=discussion&passatempo=${encodeURIComponent(group.interestSlug)}&voltar=${encodeURIComponent(`/grupo/${group.id}`)}`;
  const n = members.length;

  return (
    <>
      <TopBar
        back="/grupo"
        title={`${hobby.emoji} ${hobby.name}`}
        right={
          <ConfirmActionButton
            action={leaveGroupAction.bind(null, group.id)}
            confirmText="Sair deste grupo? Podes voltar a juntar-te mais tarde."
            label="Sair"
            pendingLabel="A sair…"
            ariaLabel="Sair do grupo"
            className="h-10 rounded-full border border-line bg-white px-4 text-sm font-semibold text-ink-soft hover:bg-cream-dark/40"
          />
        }
      />

      <div className="mb-5 mt-2">
        <h1 className="text-[30px] font-bold leading-[1.12] tracking-tight text-ink">{group.name}</h1>
        <p className="mt-2 text-[16px] font-medium text-ink-soft">
          <span aria-hidden>🎯 </span>Objetivo: {capitalize(group.goal)}
        </p>
        <p className="mt-1 text-[14px] text-muted">
          {n} {n === 1 ? "pessoa" : "pessoas"} no grupo
        </p>
      </div>

      <Card tint="leaf">
        <div className="text-[16px] font-bold text-ink">
          <span aria-hidden>👥 </span>Crescer Juntos
        </div>
        <p className="mt-1 text-[15px] leading-snug text-ink-soft">
          Cada pessoa mantém o seu próprio percurso. Aqui partilham dúvidas e descobertas sobre as lições e acompanham a evolução
          umas das outras — sem pressa e sem comparações.
        </p>
        <ButtonLink href={shareHref} size="md" className="mt-4">
          Partilhar com o grupo
        </ButtonLink>
      </Card>

      <SectionTitle>Quem está no grupo</SectionTitle>
      <ul className="divide-y divide-line overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-card)]">
        {members.map((m) => (
          <li key={m.id}>
            <Link
              href={`/perfil/${m.id}?voltar=${encodeURIComponent(`/grupo/${group.id}`)}`}
              className="flex items-center gap-3 px-4 py-3 hover:bg-cream/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-leaf"
            >
              <Avatar name={m.name} color={m.avatarColor} size={40} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-ink">
                  {m.name}
                  {m.id === user.id && <span className="font-normal text-muted"> (tu)</span>}
                </span>
                <span className="block truncate text-[13px] text-muted">
                  {m.where} · {m.percent}%
                </span>
                <ProgressMeter value={m.percent} label={`Progresso de ${m.name} em ${hobby.name}`} className="mt-1.5 h-1.5" />
              </span>
              <span aria-hidden className="text-muted">
                ›
              </span>
            </Link>
          </li>
        ))}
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
            {cursor ? (
              "Já viste tudo o que o grupo partilhou."
            ) : (
              <>
                Uma dúvida sobre um exercício ou uma descoberta numa lição já dão para conversar.{" "}
                <Link href={shareHref} className="font-semibold text-leaf hover:underline">
                  Sê a primeira pessoa a partilhar
                </Link>
                .
              </>
            )}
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
