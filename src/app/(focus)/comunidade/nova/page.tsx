import type { Metadata } from "next";
import { requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getUserHobbies, listPublishedHobbies } from "@/lib/learning/catalog";
import { getUserGroups } from "@/lib/services/groups";
import { POST_TYPE_META, listSolvedExercises, safeReturnPath } from "@/lib/services/community";
import { isChallengeActive } from "@/lib/services/challenges";
import { POST_TYPES, isOneOf, type PostType } from "@/lib/types";
import { NewPostForm, type LinkInfo } from "./new-post-form";

export const metadata: Metadata = { title: "Nova publicação" };

function str(v: string | string[] | undefined) {
  return typeof v === "string" && v.trim() ? v.trim() : null;
}

export default async function NewPostPage(props: PageProps<"/comunidade/nova">) {
  const user = await requireOnboardedUser();
  const sp = await props.searchParams;
  const tipo = str(sp.tipo);
  const exerciseParam = str(sp.exercicio);
  const projectId = str(sp.projeto);
  const challengeSlug = str(sp.desafio);
  const hobbyParam = str(sp.passatempo);
  const voltar = safeReturnPath(str(sp.voltar));

  const [published, mine, groups, solved, project, foundChallenge] = await Promise.all([
    listPublishedHobbies(),
    getUserHobbies(user.id),
    getUserGroups(user.id),
    listSolvedExercises(user.id),
    projectId ? db.project.findFirst({ where: { id: projectId, userId: user.id } }) : null,
    challengeSlug ? db.challenge.findUnique({ where: { slug: challengeSlug } }) : null,
  ]);

  // Desafios que já terminaram não recebem publicações ligadas (a publicação segue sem ligação)
  const challenge = foundChallenge && isChallengeActive(foundChallenge) ? foundChallenge : null;

  // Vindo de um grupo: o passatempo e a partilha com o grupo ficam pré-selecionados
  const fromGroupId = voltar?.match(/^\/grupo\/([^/?#]+)/)?.[1] ?? null;
  const fromGroup = fromGroupId ? (groups.find((g) => g.id === fromGroupId) ?? null) : null;

  // Passatempos publicados: primeiro os da pessoa, depois os restantes (ordem do backoffice).
  const mineSlugs = new Set(mine.map((h) => h.slug));
  const hobbies = [...mine, ...published.filter((h) => !mineSlugs.has(h.slug))].map((h) => ({
    slug: h.slug,
    label: `${h.emoji} ${h.name}`,
  }));
  const isPublished = (slug: string | null | undefined): slug is string => Boolean(slug && published.some((h) => h.slug === slug));

  const initialExercise = exerciseParam ? (solved.find((e) => e.id === exerciseParam) ?? null) : null;
  const defaultInterest =
    [initialExercise?.hobbySlug, hobbyParam, project?.interestSlug, challenge?.interestSlug, fromGroup?.interestSlug, mine[0]?.slug].find(
      isPublished,
    ) ?? "";

  const links: LinkInfo[] = [];
  if (project) links.push({ emoji: "🔗", text: `Ligado ao projeto: ${project.title}` });
  if (challenge) links.push({ emoji: challenge.emoji, text: `Desafio: ${challenge.title}` });
  else if (foundChallenge) {
    links.push({
      emoji: foundChallenge.emoji,
      text: `O desafio “${foundChallenge.title}” já terminou — podes publicar na mesma, fica fora do desafio.`,
    });
  }

  const defaultType: PostType = isOneOf(POST_TYPES, tipo) ? tipo : initialExercise ? "discovery" : "discussion";

  return (
    <NewPostForm
      types={POST_TYPES.map((t) => ({ value: t, label: POST_TYPE_META[t].label, emoji: POST_TYPE_META[t].emoji, placeholder: POST_TYPE_META[t].placeholder }))}
      defaultType={defaultType}
      interests={hobbies}
      defaultInterest={defaultInterest}
      groups={groups.map((g) => ({ id: g.id, interestSlug: g.interestSlug, memberCount: g._count.members }))}
      defaultShare={Boolean(fromGroup)}
      links={links}
      solvedExercises={solved.map((e) => ({
        id: e.id,
        label: `${e.title} · ${e.lessonTitle}`,
        hobbySlug: e.hobbySlug,
        hobbyLabel: `${e.hobbyEmoji} ${e.hobbyName}`,
      }))}
      defaultExerciseId={initialExercise?.id ?? null}
      projectId={project?.id ?? null}
      challengeSlug={challenge?.slug ?? null}
      voltar={voltar}
      closeHref={voltar ?? "/comunidade"}
    />
  );
}
