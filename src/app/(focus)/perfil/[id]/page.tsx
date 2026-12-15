import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mascot } from "@/components/mascot";
import { PostCard } from "@/components/post-card";
import { Avatar, Badge, ButtonLink, EmptyState, SectionTitle, TopBar, tintClass } from "@/components/ui";
import { getCurrentUser, requireOnboardedUser } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { db } from "@/lib/db";
import { INTERESTS, getInterest } from "@/lib/content";
import { firstName, formatMonthYear, monthsBetween } from "@/lib/format";
import { getFeed, safeReturnPath } from "@/lib/services/community";
import { followCounts, helpedCount, isFollowing } from "@/lib/services/follows";
import { PROJECT_STATUSES, isOneOf, parseJson } from "@/lib/types";
import { uploadKind, uploadUrl } from "@/lib/uploads";
import { PROJECT_STATUS_META } from "@/app/(app)/crescer/_components/project-status";
import { FollowButton } from "@/app/(app)/explorar/_components/follow-button";
import { interestCardTint } from "@/app/(app)/explorar/_components/interest-tint";

const PROJECTS = 12;
const MILESTONES = 9;
const POSTS = 5;

function creatingSince(createdAt: Date) {
  const months = monthsBetween(createdAt);
  if (months < 1) return `a criar na Seed desde ${formatMonthYear(createdAt).toLowerCase()}`;
  if (months < 12) return `a criar há ${months} ${months === 1 ? "mês" : "meses"}`;
  const years = Math.floor(months / 12);
  return `a criar há ${years} ${years === 1 ? "ano" : "anos"}`;
}

async function loadUser(id: string) {
  if (!id || id.length > 64) return null;
  const user = await db.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      bio: true,
      avatarColor: true,
      createdAt: true,
      onboardedAt: true,
      interests: { orderBy: { createdAt: "asc" }, select: { interestSlug: true, customName: true } },
      seed: { select: { name: true, character: true, color: true, customColor: true, accessories: true } },
    },
  });
  return user?.onboardedAt ? user : null;
}

export async function generateMetadata(props: PageProps<"/perfil/[id]">): Promise<Metadata> {
  // Comunidade fechada: sem sessão não revelamos nada (os metadados são enviados antes do redirect)
  const viewer = await getCurrentUser();
  if (!viewer?.onboardedAt) return { title: "Perfil" };
  const { id } = await props.params;
  const user = await loadUser(id);
  return { title: user?.name ?? "Perfil" };
}

export default async function ProfilePage(props: PageProps<"/perfil/[id]">) {
  const viewer = await requireOnboardedUser();
  const [{ id }, sp] = await Promise.all([props.params, props.searchParams]);
  const user = await loadUser(id);
  if (!user) notFound();
  const isOwn = user.id === viewer.id;
  const back = safeReturnPath(sp.voltar) ?? (isOwn ? "/minha-seed" : "/explorar");

  const [counts, following, helped, exercisesDone, projectCount, projects, milestones, { posts }] = await Promise.all([
    followCounts(user.id),
    isOwn ? Promise.resolve(false) : isFollowing(viewer.id, user.id),
    helpedCount(user.id),
    db.exercise.count({ where: { userId: user.id, completedAt: { not: null } } }),
    db.project.count({ where: { userId: user.id } }),
    db.project.findMany({
      where: { userId: user.id },
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      take: PROJECTS,
      select: {
        id: true,
        title: true,
        status: true,
        interestSlug: true,
        cover: { select: { id: true, mimeType: true, originalName: true } },
      },
    }),
    db.milestone.findMany({ where: { userId: user.id }, orderBy: { achievedAt: "desc" }, take: MILESTONES }),
    getFeed({ viewerId: viewer.id, authorId: user.id, take: POSTS }),
  ]);

  const customNames = new Map(user.interests.map((i) => [i.interestSlug, i.customName]));
  const interestOf = (slug: string) => getInterest(slug, customNames.get(slug));
  const catalogSlugs = new Set(INTERESTS.map((i) => i.slug));
  const mascot = {
    character: user.seed?.character ?? "seed",
    color: user.seed?.color ?? "green",
    customColor: user.seed?.customColor ?? null,
    accessories: parseJson<string[]>(user.seed?.accessories, []),
  };
  const name1 = firstName(user.name);

  return (
    <>
      <TopBar back={back} title={isOwn ? "O meu perfil" : "Perfil"} />

      <header className="mt-2 rounded-[var(--radius-card)] bg-white p-6 shadow-[var(--shadow-card)]">
        <div className="flex items-start gap-4">
          <Avatar name={user.name} color={user.avatarColor} size={80} />
          <div className="min-w-0 flex-1">
            <h1 className="break-words text-[26px] font-bold leading-tight tracking-tight text-ink">{user.name}</h1>
            <p className="mt-0.5 text-[14px] text-muted">{creatingSince(user.createdAt)}</p>
            <p className="mt-2 text-[14px] text-ink-soft">
              <strong className="text-ink">{counts.followers}</strong> {counts.followers === 1 ? "seguidor" : "seguidores"}
              {" · "}
              <strong className="text-ink">{counts.following}</strong> a seguir
            </p>
          </div>
        </div>

        {user.bio && <p className="mt-4 whitespace-pre-line break-words text-[16px] leading-snug text-ink">{user.bio}</p>}

        {user.interests.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Interesses">
            {user.interests.map((i) => {
              const it = interestOf(i.interestSlug);
              const chip = cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[14px] font-semibold text-ink",
                tintClass(interestCardTint(it.tint)),
              );
              const linkable = catalogSlugs.has(i.interestSlug) || isOwn;
              return (
                <li key={i.interestSlug}>
                  {linkable ? (
                    <Link href={`/interesses/${encodeURIComponent(i.interestSlug)}`} className={cn(chip, "hover:brightness-95")}>
                      <span aria-hidden>{it.emoji}</span> {it.name}
                    </Link>
                  ) : (
                    <span className={chip}>
                      <span aria-hidden>{it.emoji}</span> {it.name}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        <div className="mt-5">
          {isOwn ? (
            <ButtonLink href="/definicoes" variant="secondary" size="md" className="w-full">
              Editar perfil
            </ButtonLink>
          ) : (
            <FollowButton userId={user.id} name={user.name} following={following} size="md" fullWidth />
          )}
        </div>
      </header>

      <section aria-label="Evolução" className="mt-4 grid grid-cols-3 gap-2.5">
        <StatTile value={projectCount} label={projectCount === 1 ? "projeto" : "projetos"} tint="peach" />
        <StatTile value={exercisesDone} label={exercisesDone === 1 ? "exercício concluído" : "exercícios concluídos"} tint="sky" />
        <StatTile value={helped} label={helped === 1 ? "pessoa ajudada" : "pessoas ajudadas"} tint="leaf" />
      </section>

      <section className="mt-4 flex items-center gap-4 rounded-[var(--radius-card)] bg-leaf-mist p-4" aria-label="A semente">
        <Mascot {...mascot} size={64} title={`A semente de ${name1}`} />
        <p className="text-[15px] leading-snug text-ink-soft">
          {isOwn ? "A tua semente" : `A semente de ${name1}`}
          {user.seed?.name ? (
            <>
              , <strong className="text-ink">{user.seed.name}</strong>,
            </>
          ) : null}{" "}
          cresce com cada coisa {isOwn ? "que crias" : "que cria"}.
        </p>
      </section>

      <section aria-labelledby="projetos">
        <SectionTitle
          action={
            isOwn ? (
              <Link href="/projetos/novo" className="text-[15px] font-semibold text-leaf hover:underline">
                Novo projeto
              </Link>
            ) : undefined
          }
        >
          <span id="projetos">Projetos</span>
        </SectionTitle>
        {projects.length > 0 ? (
          <ul className="grid grid-cols-2 gap-3">
            {projects.map((p) => {
              const it = interestOf(p.interestSlug);
              const status = isOneOf(PROJECT_STATUSES, p.status) ? PROJECT_STATUS_META[p.status] : PROJECT_STATUS_META.in_progress;
              const hasImage = p.cover && uploadKind(p.cover.mimeType) === "image";
              return (
                <li key={p.id}>
                  <Link
                    href={`/projetos/${p.id}`}
                    className="block h-full overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-card)] transition hover:shadow-[0_1px_2px_rgb(29_42_33/0.06),0_12px_28px_-12px_rgb(29_42_33/0.2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
                  >
                    {hasImage && p.cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={uploadUrl(p.cover.id)} alt="" loading="lazy" className="h-28 w-full bg-cream-dark object-cover" />
                    ) : (
                      <span className={cn("flex h-28 items-center justify-center text-[40px]", tintClass(interestCardTint(it.tint)))} aria-hidden>
                        {it.emoji}
                      </span>
                    )}
                    <span className="block p-3">
                      <span className="block line-clamp-2 font-bold leading-snug text-ink">{p.title}</span>
                      <Badge tone={status.tone} className="mt-2">
                        <span aria-hidden>{status.emoji}</span>
                        {status.label}
                      </Badge>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState emoji="📁" title={isOwn ? "Ainda não tens projetos" : `${name1} ainda não tem projetos públicos`}>
            {isOwn ? "Um projeto pode ser pequeno. Começa um quando te apetecer." : "Quando começar um projeto, vais vê-lo aqui."}
          </EmptyState>
        )}
      </section>

      <section aria-labelledby="conquistas">
        <SectionTitle>
          <span id="conquistas">Conquistas</span>
        </SectionTitle>
        {milestones.length > 0 ? (
          <ul className="grid grid-cols-3 gap-2.5">
            {milestones.map((m) => (
              <li key={m.id} className="flex flex-col items-center rounded-2xl bg-white p-3 text-center shadow-[var(--shadow-card)]">
                <span className="text-[28px] leading-none" aria-hidden>
                  {m.emoji}
                </span>
                <span className="mt-2 text-[12px] font-semibold leading-tight text-ink-soft">{m.title}</span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState emoji="✨" title="As conquistas vão aparecer aqui">
            Cada pequena evolução conta.
          </EmptyState>
        )}
      </section>

      <section aria-labelledby="publicacoes" className="mb-4">
        <SectionTitle>
          <span id="publicacoes">Publicações recentes</span>
        </SectionTitle>
        {posts.length > 0 ? (
          <div className="space-y-4">
            {posts.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        ) : (
          <EmptyState emoji="💬" title={isOwn ? "Ainda não publicaste nada" : `${name1} ainda não publicou nada`}>
            {isOwn ? "Partilha uma pergunta, uma descoberta ou algo que estejas a criar." : "Quando partilhar algo na comunidade, aparece aqui."}
          </EmptyState>
        )}
      </section>
    </>
  );
}

function StatTile({ value, label, tint }: { value: number; label: string; tint: "peach" | "sky" | "leaf" }) {
  return (
    <div className={cn("rounded-2xl p-3.5", tintClass(tint))}>
      <div className="text-[24px] font-bold leading-none text-ink">{value}</div>
      <div className="mt-1.5 text-[13px] leading-tight text-ink-soft">{label}</div>
    </div>
  );
}
