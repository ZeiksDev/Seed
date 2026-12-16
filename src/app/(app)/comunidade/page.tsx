import type { Metadata } from "next";
import Link from "next/link";
import { Bell, Plus } from "lucide-react";
import { PostCard } from "@/components/post-card";
import { ButtonLink, EmptyState, chipClass } from "@/components/ui";
import { requireOnboardedUser } from "@/lib/auth";
import { listPublishedHobbies } from "@/lib/learning/catalog";
import { capitalize, getUserGroups } from "@/lib/services/groups";
import { unreadNotificationCount } from "@/lib/services/notifications";
import { FEED_FILTERS, POST_TYPE_META, getFeed, lowerFirst } from "@/lib/services/community";
import { POST_TYPES, isOneOf, type PostType } from "@/lib/types";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Comunidade" };

const EMPTY: Record<PostType | "all" | "grupo", { emoji: string; title: string; text: string }> = {
  all: {
    emoji: "🌱",
    title: "Ainda não há publicações",
    text: "Sê a primeira pessoa a partilhar — uma pergunta, uma descoberta ou algo que aprendeste numa lição.",
  },
  question: { emoji: "❓", title: "Ainda não há perguntas", text: "Estás com alguma dificuldade? Perguntar é uma ótima forma de aprender." },
  discovery: { emoji: "💡", title: "Ainda não há descobertas", text: "Descobriste uma técnica que te ajudou? Partilha-a e ajuda outras pessoas." },
  discussion: { emoji: "🗣️", title: "Ainda não há discussões", text: "Lança uma ideia ou uma abordagem para conversarmos." },
  showcase: { emoji: "🏆", title: "A montra ainda está vazia", text: "Terminaste algo, grande ou pequeno? Mostra-o com orgulho." },
  opportunity: { emoji: "🤝", title: "Ainda não há oportunidades", text: "Procuras alguém para criar contigo? Publica aqui." },
  workshop: { emoji: "🛠️", title: "O Workshop está calmo", text: "Partilha algo inacabado: uma ideia a meio, uma dúvida em construção." },
  grupo: { emoji: "👥", title: "O teu grupo ainda não partilhou nada", text: "Partilha um resultado ou uma dúvida com quem está na mesma lição que tu." },
};

export default async function CommunityPage(props: PageProps<"/comunidade">) {
  const user = await requireOnboardedUser();
  const sp = await props.searchParams;
  const tipoRaw = typeof sp.tipo === "string" ? sp.tipo : null;
  const cursor = typeof sp.cursor === "string" ? sp.cursor : null;
  const hobbyRaw = typeof sp.passatempo === "string" ? sp.passatempo : null;
  const type: PostType | null = isOneOf(POST_TYPES, tipoRaw) ? tipoRaw : null;
  const groupOnly = tipoRaw === "grupo";
  const active = groupOnly ? "grupo" : type;

  const hobbies = await listPublishedHobbies();
  const hobby = hobbyRaw ? (hobbies.find((h) => h.slug === hobbyRaw) ?? null) : null;

  const [groups, unread, { posts, nextCursor }] = await Promise.all([
    getUserGroups(user.id),
    unreadNotificationCount(user.id),
    getFeed({ viewerId: user.id, type, groupOnly, interestSlug: hobby?.slug ?? null, cursor, take: 15 }),
  ]);

  const qs = (params: Record<string, string | null>) => {
    const s = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) s.set(k, v);
    const str = s.toString();
    return str ? `/comunidade?${str}` : "/comunidade";
  };
  const passatempo = hobby?.slug ?? null;
  const empty = EMPTY[active ?? "all"];
  const newPostHref = `/comunidade/nova${(() => {
    const s = new URLSearchParams();
    if (type) s.set("tipo", type);
    if (passatempo) s.set("passatempo", passatempo);
    const str = s.toString();
    return str ? `?${str}` : "";
  })()}`;

  return (
    <div className="pt-4">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-[32px] font-bold leading-tight tracking-tight text-ink">Comunidade</h1>
        <div className="flex items-center gap-2">
          <Link
            href="/notificacoes"
            aria-label={unread > 0 ? `Notificações (${unread} por ler)` : "Notificações"}
            className="relative inline-flex size-12 items-center justify-center rounded-full bg-white text-ink shadow-[var(--shadow-card)] hover:bg-cream-dark/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
          >
            <Bell className="size-5" aria-hidden />
            {unread > 0 && (
              <span className="absolute -right-0.5 -top-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-leaf px-1.5 text-[11px] font-bold leading-5 text-white">
                {unread > 99 ? "99+" : unread}
              </span>
            )}
          </Link>
          <Link
            href={newPostHref}
            aria-label="Nova publicação"
            className="inline-flex size-12 items-center justify-center rounded-full bg-leaf text-white shadow-[var(--shadow-card)] hover:bg-leaf-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
          >
            <Plus className="size-6" strokeWidth={2.5} aria-hidden />
          </Link>
        </div>
      </header>

      <nav aria-label="Filtrar publicações" className="no-scrollbar -mx-5 mt-4 overflow-x-auto px-5">
        <ul className="flex w-max gap-2 pb-1">
          {FEED_FILTERS.map((f) => {
            const selected = active === f.value;
            return (
              <li key={f.label}>
                <Link
                  href={qs({ tipo: f.value, passatempo })}
                  aria-current={selected ? "page" : undefined}
                  className={cn(chipClass(selected), "h-10 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf")}
                >
                  {f.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {hobbies.length > 0 && (
        <nav aria-label="Filtrar por passatempo" className="no-scrollbar -mx-5 mt-2 overflow-x-auto px-5">
          <ul className="flex w-max gap-2 pb-1">
            <li>
              <Link
                href={qs({ tipo: active })}
                aria-current={!hobby ? "page" : undefined}
                className={cn(chipClass(!hobby), "h-9 whitespace-nowrap text-[14px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf")}
              >
                Todos os passatempos
              </Link>
            </li>
            {hobbies.map((h) => (
              <li key={h.slug}>
                <Link
                  href={qs({ tipo: active, passatempo: h.slug })}
                  aria-current={hobby?.slug === h.slug ? "page" : undefined}
                  className={cn(
                    chipClass(hobby?.slug === h.slug),
                    "h-9 whitespace-nowrap text-[14px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf",
                  )}
                >
                  <span aria-hidden>{h.emoji}</span> {h.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {groups.length === 0 && (
        <Link
          href="/grupo"
          className="mt-4 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-[15px] font-medium leading-snug text-ink shadow-[var(--shadow-card)] hover:bg-cream-dark/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
        >
          <span aria-hidden className="text-xl">
            👥
          </span>
          <span className="min-w-0 flex-1">
            Junta-te a um grupo Crescer Juntos
            <span className="block text-[13px] text-muted">Pessoas na mesma lição do mesmo passatempo.</span>
          </span>
          <span aria-hidden className="text-leaf">
            ›
          </span>
        </Link>
      )}

      {groups.length > 0 && (
        <div className="mt-4 space-y-2">
          {groups.slice(0, 2).map((g) => {
            const groupHobby = hobbies.find((h) => h.slug === g.interestSlug);
            const n = g._count.members;
            return (
              <Link
                key={g.id}
                href={`/grupo/${g.id}`}
                className="flex items-center gap-3 rounded-2xl bg-leaf-soft px-4 py-3 text-[15px] font-medium leading-snug text-ink hover:bg-leaf-soft/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
              >
                <span aria-hidden className="text-xl">
                  👥
                </span>
                <span className="min-w-0 flex-1">
                  {n === 1 ? (
                    <>O teu grupo: {capitalize(g.goal)}</>
                  ) : (
                    <>
                      O teu grupo: {n} pessoas a {lowerFirst(g.goal)}
                    </>
                  )}
                  {groupHobby && <span className="block text-[13px] text-muted">{groupHobby.name}</span>}
                </span>
                <span aria-hidden className="text-leaf">
                  ›
                </span>
              </Link>
            );
          })}
        </div>
      )}

      <section aria-label="Publicações" className="mt-5 space-y-4">
        {cursor && (
          <Link href={qs({ tipo: active, passatempo })} className="inline-block text-[15px] font-semibold text-leaf hover:underline">
            ← Voltar às mais recentes
          </Link>
        )}

        {posts.length === 0 ? (
          <EmptyState
            emoji={hobby && !cursor ? hobby.emoji : empty.emoji}
            title={cursor ? "Não há mais publicações" : hobby && active === null ? `Ainda não há publicações de ${hobby.name}` : empty.title}
          >
            {cursor ? (
              "Já viste tudo por aqui. Volta mais tarde para novidades."
            ) : groupOnly && groups.length === 0 ? (
              <>
                Ainda não estás num grupo Crescer Juntos.{" "}
                <Link href="/grupo" className="font-semibold text-leaf hover:underline">
                  Encontra o teu grupo
                </Link>{" "}
                e as partilhas aparecem aqui.
              </>
            ) : (
              empty.text
            )}
            {!cursor && !(groupOnly && groups.length === 0) && (
              <div className="mt-4">
                <ButtonLink href={newPostHref} size="md">
                  {type ? `${POST_TYPE_META[type].emoji} Publicar` : "Criar publicação"}
                </ButtonLink>
              </div>
            )}
          </EmptyState>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        )}

        {nextCursor && (
          <div className="pt-2 text-center">
            <ButtonLink href={qs({ tipo: active, passatempo, cursor: nextCursor })} variant="secondary" size="md">
              Ver mais
            </ButtonLink>
          </div>
        )}
      </section>
    </div>
  );
}
