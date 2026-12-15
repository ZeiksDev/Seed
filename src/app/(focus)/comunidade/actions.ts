"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { POST_TYPES, REACTION_KINDS } from "@/lib/types";
import { firstName } from "@/lib/format";
import { notify } from "@/lib/services/notifications";
import { refreshMilestones } from "@/lib/services/milestones";
import { isChallengeActive } from "@/lib/services/challenges";
import {
  COMMENT_BODY_MAX,
  POST_BODY_MAX,
  POST_MAX_ATTACHMENTS,
  POST_TYPE_META,
  REACTION_META,
  reactionsFor,
  safeReturnPath,
} from "@/lib/services/community";

export type FormState = { ok?: boolean; error?: string | null; at?: number };

/** As publicações aparecem em vários ecrãs (Comunidade, Explorar, Perfil, Grupos, Desafios). */
function revalidateCommunity() {
  revalidatePath("/", "layout");
}

const optionalId = z
  .string()
  .trim()
  .max(64)
  .optional()
  .transform((v) => (v ? v : null));

// ---------- Criar publicação ----------

const createPostSchema = z.object({
  type: z.enum(POST_TYPES, { message: "Escolhe o tipo de publicação." }),
  body: z.string().trim().max(POST_BODY_MAX, `O texto pode ter no máximo ${POST_BODY_MAX} caracteres.`),
  interestSlug: z.string().trim().max(80).optional().transform((v) => (v ? v : null)),
  uploadIds: z.array(z.string().min(1).max(64)).max(POST_MAX_ATTACHMENTS, `Podes juntar até ${POST_MAX_ATTACHMENTS} ficheiros.`),
  exerciseId: optionalId,
  projectId: optionalId,
  challengeSlug: z.string().trim().max(120).optional().transform((v) => (v ? v : null)),
  wantsCritique: z.boolean(),
  shareWithGroup: z.boolean(),
  voltar: z.string().optional(),
});

export async function createPost(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireOnboardedUser();
  const parsed = createPostSchema.safeParse({
    type: formData.get("type"),
    body: formData.get("body") ?? "",
    interestSlug: formData.get("interestSlug") ?? undefined,
    uploadIds: [...new Set(formData.getAll("uploadIds").filter((v): v is string => typeof v === "string"))],
    exerciseId: formData.get("exerciseId") ?? undefined,
    projectId: formData.get("projectId") ?? undefined,
    challengeSlug: formData.get("challengeSlug") ?? undefined,
    wantsCritique: formData.get("wantsCritique") === "on",
    shareWithGroup: formData.get("shareWithGroup") === "on",
    voltar: formData.get("voltar") ?? undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Verifica os dados da publicação." };
  }
  const data = parsed.data;
  if (!data.body && data.uploadIds.length === 0) {
    return { error: "Escreve alguma coisa ou junta um ficheiro antes de publicar." };
  }

  // Ficheiros têm de pertencer a quem publica
  if (data.uploadIds.length > 0) {
    const owned = await db.upload.count({ where: { id: { in: data.uploadIds }, userId: user.id } });
    if (owned !== data.uploadIds.length) return { error: "Um dos ficheiros já não está disponível. Volta a adicioná-lo." };
  }

  const [exercise, project, foundChallenge, interests] = await Promise.all([
    data.exerciseId ? db.exercise.findFirst({ where: { id: data.exerciseId, userId: user.id } }) : null,
    data.projectId ? db.project.findFirst({ where: { id: data.projectId, userId: user.id } }) : null,
    data.challengeSlug ? db.challenge.findUnique({ where: { slug: data.challengeSlug } }) : null,
    db.userInterest.findMany({ where: { userId: user.id }, select: { interestSlug: true } }),
  ]);
  if (data.exerciseId && !exercise) return { error: "Não encontrámos esse exercício no teu percurso." };
  if (data.projectId && !project) return { error: "Não encontrámos esse projeto." };
  if (data.challengeSlug && !foundChallenge) return { error: "Esse desafio já não existe." };
  // Mesma regra que joinChallenge: depois do fim já não há entregas nem novas participações.
  // A publicação segue na mesma, apenas sem ligação ao desafio (ex.: formulário aberto depois do fim).
  const challenge = foundChallenge && isChallengeActive(foundChallenge) ? foundChallenge : null;

  const allowedInterests = new Set<string>(interests.map((i) => i.interestSlug));
  if (exercise) allowedInterests.add(exercise.interestSlug);
  if (project) allowedInterests.add(project.interestSlug);
  if (foundChallenge?.interestSlug) allowedInterests.add(foundChallenge.interestSlug);
  if (data.interestSlug && !allowedInterests.has(data.interestSlug)) {
    return { error: "Escolhe um dos teus interesses." };
  }

  let groupId: string | null = null;
  if (data.shareWithGroup) {
    if (!data.interestSlug) return { error: "Escolhe um interesse para partilhar com o teu grupo." };
    const membership = await db.groupMember.findFirst({
      where: { userId: user.id, group: { interestSlug: data.interestSlug } },
      orderBy: { joinedAt: "desc" },
    });
    if (!membership) return { error: "Ainda não tens um grupo Crescer Juntos neste interesse." };
    groupId = membership.groupId;
  }

  const post = await db.post.create({
    data: {
      authorId: user.id,
      type: data.type,
      body: data.body,
      interestSlug: data.interestSlug,
      exerciseId: exercise?.id ?? null,
      projectId: project?.id ?? null,
      challengeId: challenge?.id ?? null,
      groupId,
      wantsCritique: data.wantsCritique,
      attachments: { create: data.uploadIds.map((uploadId) => ({ uploadId })) },
    },
  });

  // O exercício avança de "Partilhar" para "Refletir"
  if (exercise && exercise.phase === "share") {
    await db.exercise.update({ where: { id: exercise.id }, data: { phase: "reflect" } });
  }

  // Participação no desafio (concluído quando se mostra o resultado)
  if (challenge) {
    const key = { challengeId_userId: { challengeId: challenge.id, userId: user.id } };
    const complete = data.type === "showcase";
    await db.challengeParticipant.upsert({
      where: key,
      create: { challengeId: challenge.id, userId: user.id, completedAt: complete ? new Date() : null },
      update: {},
    });
    if (complete) {
      // Só marca a primeira entrega (não substitui uma data já existente)
      await db.challengeParticipant.updateMany({
        where: { challengeId: challenge.id, userId: user.id, completedAt: null },
        data: { completedAt: new Date() },
      });
    }
  }

  if (groupId) {
    const members = await db.groupMember.findMany({ where: { groupId, userId: { not: user.id } }, select: { userId: true } });
    const meta = POST_TYPE_META[data.type];
    for (const m of members) {
      await notify({
        userId: m.userId,
        actorId: user.id,
        postId: post.id,
        type: "group",
        message: `${firstName(user.name)} partilhou com o teu grupo: ${meta.emoji} ${meta.label}`,
      });
    }
  }

  await refreshMilestones(user.id);
  revalidateCommunity();
  redirect(safeReturnPath(data.voltar) ?? `/comunidade/${post.id}`);
}

// ---------- Reações ----------

const reactionSchema = z.object({ postId: z.string().min(1).max(64), kind: z.enum(REACTION_KINDS) });

export async function toggleReaction(postId: string, kind: string): Promise<{ ok: boolean; error?: string }> {
  const user = await requireOnboardedUser();
  const parsed = reactionSchema.safeParse({ postId, kind });
  if (!parsed.success) return { ok: false, error: "Reação inválida." };

  const post = await db.post.findUnique({ where: { id: parsed.data.postId }, select: { id: true, authorId: true, type: true } });
  if (!post) return { ok: false, error: "Esta publicação já não existe." };
  if (post.authorId === user.id) return { ok: false, error: "Não podes reagir às tuas próprias publicações." };
  if (!reactionsFor(post.type).includes(parsed.data.kind)) return { ok: false, error: "Esta reação não se aplica a esta publicação." };

  const key = { postId_userId_kind: { postId: post.id, userId: user.id, kind: parsed.data.kind } };
  const existing = await db.reaction.findUnique({ where: key });
  if (existing) {
    await db.reaction.delete({ where: key }).catch(() => null);
  } else {
    try {
      await db.reaction.create({ data: { postId: post.id, userId: user.id, kind: parsed.data.kind } });
    } catch {
      // corrida: já existia
    }
    // Só uma notificação por pessoa e publicação (evita spam ao alternar)
    const already = await db.notification.findFirst({
      where: { userId: post.authorId, actorId: user.id, postId: post.id, type: "reaction" },
      select: { id: true },
    });
    if (!already) {
      const meta = REACTION_META[parsed.data.kind];
      await notify({
        userId: post.authorId,
        actorId: user.id,
        postId: post.id,
        type: "reaction",
        message: `${user.name} reagiu à tua publicação: ${meta.emoji} ${meta.label}`,
      });
    }
  }
  revalidateCommunity();
  return { ok: true };
}

// ---------- Comentários ----------

const commentSchema = z.object({
  postId: z.string().min(1).max(64),
  body: z
    .string()
    .trim()
    .min(1, "Escreve a tua resposta antes de enviar.")
    .max(COMMENT_BODY_MAX, `A resposta pode ter no máximo ${COMMENT_BODY_MAX} caracteres.`),
});

export async function addComment(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireOnboardedUser();
  const parsed = commentSchema.safeParse({ postId: formData.get("postId"), body: formData.get("body") ?? "" });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Não foi possível enviar a resposta." };

  const post = await db.post.findUnique({ where: { id: parsed.data.postId }, select: { id: true, authorId: true } });
  if (!post) return { error: "Esta publicação já não existe." };

  await db.comment.create({ data: { postId: post.id, authorId: user.id, body: parsed.data.body } });
  await notify({
    userId: post.authorId,
    actorId: user.id,
    postId: post.id,
    type: "comment",
    message: `${user.name} respondeu à tua publicação`,
  });
  await refreshMilestones(user.id);
  revalidateCommunity();
  return { ok: true, at: Date.now() };
}

const idSchema = z.string().min(1).max(64);

export async function toggleSolution(commentId: string): Promise<void> {
  const user = await requireOnboardedUser();
  const id = idSchema.safeParse(commentId);
  if (!id.success) return;
  const comment = await db.comment.findUnique({
    where: { id: id.data },
    include: { post: { select: { id: true, authorId: true, type: true } } },
  });
  if (!comment || comment.post.authorId !== user.id || comment.post.type !== "question") return;
  if (comment.authorId === user.id) return;

  if (comment.isSolution) {
    await db.comment.update({ where: { id: comment.id }, data: { isSolution: false } });
  } else {
    await db.$transaction([
      db.comment.updateMany({ where: { postId: comment.postId, isSolution: true }, data: { isSolution: false } }),
      db.comment.update({ where: { id: comment.id }, data: { isSolution: true } }),
    ]);
    await notify({
      userId: comment.authorId,
      actorId: user.id,
      postId: comment.postId,
      type: "solution",
      message: `✅ ${user.name} marcou a tua resposta como solução. Obrigado por ajudares!`,
    });
  }
  await refreshMilestones(comment.authorId);
  revalidateCommunity();
}

export async function deleteComment(commentId: string): Promise<void> {
  const user = await requireOnboardedUser();
  const id = idSchema.safeParse(commentId);
  if (!id.success) return;
  const comment = await db.comment.findUnique({
    where: { id: id.data },
    include: { post: { select: { authorId: true } } },
  });
  if (!comment) return;
  if (comment.authorId !== user.id && comment.post.authorId !== user.id) return;
  await db.comment.delete({ where: { id: comment.id } });
  revalidateCommunity();
}

export async function deletePost(postId: string): Promise<void> {
  const user = await requireOnboardedUser();
  const id = idSchema.safeParse(postId);
  if (!id.success) return;
  const post = await db.post.findUnique({
    where: { id: id.data },
    select: { id: true, authorId: true, type: true, challengeId: true },
  });
  if (!post || post.authorId !== user.id) return;
  await db.post.delete({ where: { id: post.id } });

  // Se era a única entrega (Montra) num desafio, a participação volta a "inscrito, ainda sem entrega"
  if (post.challengeId && post.type === "showcase") {
    const remaining = await db.post.count({
      where: { authorId: user.id, challengeId: post.challengeId, type: "showcase" },
    });
    if (remaining === 0) {
      await db.challengeParticipant.updateMany({
        where: { challengeId: post.challengeId, userId: user.id },
        data: { completedAt: null },
      });
    }
  }
  revalidateCommunity();
  redirect("/comunidade");
}
