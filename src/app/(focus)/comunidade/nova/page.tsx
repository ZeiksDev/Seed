import type { Metadata } from "next";
import { requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getInterest } from "@/lib/content";
import { getUserGroups } from "@/lib/services/groups";
import { POST_TYPE_META, safeReturnPath } from "@/lib/services/community";
import { isChallengeActive } from "@/lib/services/challenges";
import { POST_TYPES, isOneOf, type PostType } from "@/lib/types";
import { uploadKind, uploadUrl } from "@/lib/uploads";
import type { UploadedFile } from "@/components/file-uploader";
import { NewPostForm, type LinkInfo } from "./new-post-form";

export const metadata: Metadata = { title: "Nova publicação" };

function str(v: string | string[] | undefined) {
  return typeof v === "string" && v.trim() ? v.trim() : null;
}

export default async function NewPostPage(props: PageProps<"/comunidade/nova">) {
  const user = await requireOnboardedUser();
  const sp = await props.searchParams;
  const tipo = str(sp.tipo);
  const exerciseId = str(sp.exercicio);
  const projectId = str(sp.projeto);
  const challengeSlug = str(sp.desafio);
  const voltar = safeReturnPath(str(sp.voltar));

  const [userInterests, groups, exercise, project, foundChallenge] = await Promise.all([
    db.userInterest.findMany({ where: { userId: user.id }, orderBy: { createdAt: "asc" } }),
    getUserGroups(user.id),
    exerciseId
      ? db.exercise.findFirst({
          where: { id: exerciseId, userId: user.id },
          include: {
            stage: { select: { order: true } },
            resultUpload: { select: { id: true, mimeType: true, originalName: true } },
          },
        })
      : null,
    projectId ? db.project.findFirst({ where: { id: projectId, userId: user.id } }) : null,
    challengeSlug ? db.challenge.findUnique({ where: { slug: challengeSlug } }) : null,
  ]);

  // Desafios que já terminaram não recebem entregas (a publicação segue sem ligação ao desafio)
  const challenge = foundChallenge && isChallengeActive(foundChallenge) ? foundChallenge : null;

  // Vindo de um grupo: o interesse e a partilha com o grupo ficam pré-selecionados
  const fromGroupId = voltar?.match(/^\/grupo\/([^/?#]+)/)?.[1] ?? null;
  const fromGroup = fromGroupId ? (groups.find((g) => g.id === fromGroupId) ?? null) : null;

  const customNames = new Map(userInterests.map((i) => [i.interestSlug, i.customName]));
  const interestSlugs = [...userInterests.map((i) => i.interestSlug)];
  for (const slug of [exercise?.interestSlug, project?.interestSlug, challenge?.interestSlug]) {
    if (slug && !interestSlugs.includes(slug)) interestSlugs.push(slug);
  }
  const interests = interestSlugs.map((slug) => {
    const i = getInterest(slug, customNames.get(slug));
    return { slug, label: `${i.emoji} ${i.name}` };
  });
  const defaultInterest =
    exercise?.interestSlug ?? project?.interestSlug ?? challenge?.interestSlug ?? fromGroup?.interestSlug ?? interestSlugs[0] ?? "";

  const links: LinkInfo[] = [];
  if (exercise) {
    const stage = exercise.stage ? ` · Etapa ${exercise.stage.order + 1}` : "";
    links.push({ emoji: "🔗", text: `Ligado a: ${exercise.title}${stage} (fica no teu progresso)` });
  }
  if (project) links.push({ emoji: "🔗", text: `Ligado ao projeto: ${project.title} (fica no teu progresso)` });
  if (challenge) links.push({ emoji: challenge.emoji, text: `Desafio: ${challenge.title}` });
  else if (foundChallenge) {
    links.push({
      emoji: foundChallenge.emoji,
      text: `O desafio “${foundChallenge.title}” já terminou — podes publicar na mesma, fica fora do desafio.`,
    });
  }

  const defaultType: PostType = isOneOf(POST_TYPES, tipo) ? tipo : "discussion";

  // Vindo de um exercício: o que a pessoa criou já vai junto (ficheiro e, para mostrar o trabalho, a nota).
  // O ficheiro é dela, por isso passa a verificação de dono em createPost; pode sempre removê-lo.
  const initialUploads: UploadedFile[] = exercise?.resultUpload
    ? [
        {
          id: exercise.resultUpload.id,
          url: uploadUrl(exercise.resultUpload.id),
          kind: uploadKind(exercise.resultUpload.mimeType),
          name: exercise.resultUpload.originalName,
          mimeType: exercise.resultUpload.mimeType,
        },
      ]
    : [];
  const initialBody = exercise && defaultType !== "question" ? (exercise.resultNote ?? "").trim() : "";

  return (
    <NewPostForm
      types={POST_TYPES.map((t) => ({ value: t, label: POST_TYPE_META[t].label, emoji: POST_TYPE_META[t].emoji, placeholder: POST_TYPE_META[t].placeholder }))}
      defaultType={defaultType}
      interests={interests}
      defaultInterest={defaultInterest}
      groups={groups.map((g) => ({ id: g.id, interestSlug: g.interestSlug, memberCount: g._count.members }))}
      defaultShare={Boolean(fromGroup)}
      links={links}
      exerciseId={exercise?.id ?? null}
      projectId={project?.id ?? null}
      challengeSlug={challenge?.slug ?? null}
      voltar={voltar}
      initialBody={initialBody}
      initialUploads={initialUploads}
      closeHref={voltar ?? "/comunidade"}
    />
  );
}
