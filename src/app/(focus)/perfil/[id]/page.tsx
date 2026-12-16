import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mascot } from "@/components/mascot";
import { PostCard } from "@/components/post-card";
import { Avatar, ButtonLink, EmptyState, SectionTitle, TopBar, tintClass } from "@/components/ui";
import { getCurrentUser, requireOnboardedUser } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { db } from "@/lib/db";
import { firstName, formatMonthYear, monthsBetween } from "@/lib/format";
import { getHobbyPath, getUserHobbies, type HobbyPath } from "@/lib/learning/catalog";
import { getFeed, safeReturnPath } from "@/lib/services/community";
import { followCounts, helpedCount, isFollowing } from "@/lib/services/follows";
import { parseJson } from "@/lib/types";
import { FollowButton } from "@/app/(app)/explorar/_components/follow-button";
import { interestCardTint } from "@/app/(app)/explorar/_components/interest-tint";
import { ProgressMeter } from "@/app/(app)/explorar/_components/progress-meter";

const MILESTONES = 9;
const POSTS = 5;

function learningSince(createdAt: Date) {
  const months = monthsBetween(createdAt);
  if (months < 1) return `na Seed desde ${formatMonthYear(createdAt).toLowerCase()}`;
  if (months < 12) return `a aprender na Seed há ${months} ${months === 1 ? "mês" : "meses"}`;
  const years = Math.floor(months / 12);
  return `a aprender na Seed há ${years} ${years === 1 ? "ano" : "anos"}`;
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

  const [counts, following, helped, exercisesSolved, lessonsDone, hobbies, milestones, { posts }] = await Promise.all([
    followCounts(user.id),
    isOwn ? Promise.resolve(false) : isFollowing(viewer.id, user.id),
    helpedCount(user.id),
    db.exerciseProgress.count({ where: { userId: user.id, solvedAt: { not: null } } }),
    db.lessonProgress.count({ where: { userId: user.id, completedAt: { not: null } } }),
    getUserHobbies(user.id),
    db.milestone.findMany({ where: { userId: user.id }, orderBy: { achievedAt: "desc" }, take: MILESTONES }),
    getFeed({ viewerId: viewer.id, authorId: user.id, take: POSTS }),
  ]);
  // Progresso real em cada passatempo publicado da pessoa.
  const paths = (await Promise.all(hobbies.map((h) => getHobbyPath(user.id, h.slug)))).filter((p): p is HobbyPath => p !== null);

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
            <p className="mt-0.5 text-[14px] text-muted">{learningSince(user.createdAt)}</p>
            <p className="mt-2 text-[14px] text-ink-soft">
              <strong className="text-ink">{counts.followers}</strong> {counts.followers === 1 ? "seguidor" : "seguidores"}
              {" · "}
              <strong className="text-ink">{counts.following}</strong> a seguir
            </p>
          </div>
        </div>

        {user.bio && <p className="mt-4 whitespace-pre-line break-words text-[16px] leading-snug text-ink">{user.bio}</p>}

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
        <StatTile value={exercisesSolved} label={exercisesSolved === 1 ? "exercício resolvido" : "exercícios resolvidos"} tint="sky" />
        <StatTile value={lessonsDone} label={lessonsDone === 1 ? "lição concluída" : "lições concluídas"} tint="peach" />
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
          cresce com cada coisa {isOwn ? "que aprendes" : "que aprende"}.
        </p>
      </section>

      <section aria-labelledby="passatempos">
        <SectionTitle>
          <span id="passatempos">Passatempos</span>
        </SectionTitle>
        {paths.length > 0 ? (
          <ul className="space-y-2.5">
            {paths.map((p) => {
              const doneLessons = p.lessons.filter((l) => l.state === "done").length;
              const finished = p.total > 0 && p.solved === p.total;
              return (
                <li key={p.hobby.slug}>
                  <Link
                    href={`/aprender/${p.hobby.slug}`}
                    className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-[var(--shadow-card)] transition hover:bg-cream-dark/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
                  >
                    <span
                      className={cn("flex size-12 shrink-0 items-center justify-center rounded-2xl text-2xl", tintClass(interestCardTint(p.hobby.tint)))}
                      aria-hidden
                    >
                      {p.hobby.emoji}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="truncate font-bold text-ink">{p.hobby.name}</span>
                        <span className="shrink-0 text-[14px] font-semibold text-ink-soft">{p.percent}%</span>
                      </span>
                      <ProgressMeter value={p.percent} label={`Progresso de ${user.name} em ${p.hobby.name}`} className="mt-1.5" />
                      <span className="mt-1 block text-[13px] text-muted">
                        {finished
                          ? "Percurso concluído 🏁"
                          : p.solved === 0
                            ? "A começar"
                            : `${p.solved} de ${p.total} exercícios · ${doneLessons} de ${p.lessons.length} ${p.lessons.length === 1 ? "lição" : "lições"}`}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState emoji="🌱" title={isOwn ? "Ainda não escolheste passatempos" : `${name1} ainda não escolheu passatempos`}>
            {isOwn ? (
              <>
                <Link href="/explorar" className="font-semibold text-leaf hover:underline">
                  Explora os passatempos
                </Link>{" "}
                e começa a primeira lição.
              </>
            ) : (
              "Quando começar um percurso, o progresso aparece aqui."
            )}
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
          <EmptyState emoji="✨" title={isOwn ? "As tuas conquistas vão aparecer aqui" : `${name1} ainda não tem conquistas`}>
            Cada exercício resolvido e cada lição concluída contam.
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
            {isOwn ? "Partilha uma pergunta ou uma descoberta das tuas lições." : "Quando partilhar algo na comunidade, aparece aqui."}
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
