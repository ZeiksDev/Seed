import "server-only";
import { db } from "@/lib/db";
import { PUBLISHED } from "@/lib/learning/catalog";
import type { ContentStatus } from "@/lib/types";
import { validateExercise, type ContentKind, type StatusTransition } from "./schemas";
import { STATUS_LABELS, transitionTarget } from "./status";

// Operações editoriais comuns (estado, ordem, apagar). Quem chama já verificou requireAdmin().

type Row = { id: string; status: string; publishedAt: Date | null };

async function findRow(kind: ContentKind, id: string): Promise<Row | null> {
  const select = { id: true, status: true, publishedAt: true } as const;
  switch (kind) {
    case "hobby":
      return db.hobby.findUnique({ where: { id }, select });
    case "lesson":
      return db.lesson.findUnique({ where: { id }, select });
    case "exercise":
      return db.exercise.findUnique({ where: { id }, select });
    case "example":
      return db.example.findUnique({ where: { id }, select });
  }
}

async function updateStatusIfUnchanged(kind: ContentKind, row: Row, status: ContentStatus) {
  const where = { id: row.id, status: row.status };
  const data = { status, ...(status === PUBLISHED && !row.publishedAt ? { publishedAt: new Date() } : {}) };
  switch (kind) {
    case "hobby":
      return (await db.hobby.updateMany({ where, data })).count;
    case "lesson":
      return (await db.lesson.updateMany({ where, data })).count;
    case "exercise":
      return (await db.exercise.updateMany({ where, data })).count;
    case "example":
      return (await db.example.updateMany({ where, data })).count;
  }
}

export type ServiceResult = { ok: true; message: string } | { ok: false; error: string };

const NOT_FOUND: ServiceResult = { ok: false, error: "Este conteúdo já não existe." };
const STALE: ServiceResult = { ok: false, error: "O estado mudou entretanto. Atualiza a página e tenta outra vez." };

/** Notas de visibilidade depois de publicar (o conteúdo só aparece se toda a cadeia estiver publicada). */
async function visibilityNote(kind: ContentKind, id: string): Promise<string> {
  if (kind === "lesson") {
    const lesson = await db.lesson.findUnique({
      where: { id },
      select: { hobby: { select: { status: true } }, _count: { select: { exercises: { where: { status: PUBLISHED } } } } },
    });
    if (lesson?.hobby.status !== PUBLISHED) return " Só aparece na app quando o passatempo também estiver publicado.";
    if (!lesson._count.exercises) return " Só aparece na app quando tiver pelo menos um exercício publicado.";
  }
  if (kind === "exercise") {
    const ex = await db.exercise.findUnique({ where: { id }, select: { lesson: { select: { status: true, hobby: { select: { status: true } } } } } });
    if (ex?.lesson.status !== PUBLISHED || ex.lesson.hobby.status !== PUBLISHED) {
      return " Só aparece na app quando a lição e o passatempo também estiverem publicados.";
    }
  }
  if (kind === "hobby") {
    const count = await db.lesson.count({ where: { hobbyId: id, status: PUBLISHED, exercises: { some: { status: PUBLISHED } } } });
    if (!count) return " Ainda não tem lições publicadas com exercícios, por isso o percurso aparece vazio.";
  }
  return "";
}

export async function changeStatus(kind: ContentKind, id: string, transition: StatusTransition): Promise<ServiceResult> {
  const row = await findRow(kind, id);
  if (!row) return NOT_FOUND;
  const target = transitionTarget(row.status, transition);
  if (!target) return STALE;

  if (kind === "exercise" && target === PUBLISHED) {
    const ex = await db.exercise.findUnique({ where: { id } });
    const valid = ex && validateExercise({ ...ex, hints: ex.hints });
    if (!valid || !valid.success) {
      return { ok: false, error: "Este exercício tem dados incompletos ou inválidos. Abre-o, corrige e guarda antes de publicar." };
    }
  }

  const count = await updateStatusIfUnchanged(kind, row, target);
  if (!count) return STALE;
  const note = target === PUBLISHED ? await visibilityNote(kind, id) : "";
  return { ok: true, message: `Estado alterado para «${STATUS_LABELS[target]}».${note}` };
}

/** Atividade real de pessoas ligada ao conteúdo (impede apagar). */
async function activityCount(kind: ContentKind, id: string): Promise<number> {
  if (kind === "example") return 0;
  const exerciseWhere =
    kind === "exercise" ? { id } : kind === "lesson" ? { lessonId: id } : { lesson: { hobbyId: id } };
  const lessonWhere = kind === "lesson" ? { id } : kind === "hobby" ? { hobbyId: id } : null;
  const hobby = kind === "hobby" ? await db.hobby.findUnique({ where: { id }, select: { slug: true } }) : null;
  const counts = await Promise.all([
    db.exerciseAttempt.count({ where: { exercise: exerciseWhere } }),
    db.exerciseProgress.count({ where: { exercise: exerciseWhere } }),
    db.post.count({ where: { exercise: exerciseWhere } }),
    db.mentorConversation.count({ where: { exercise: exerciseWhere } }),
    lessonWhere ? db.lessonProgress.count({ where: { lesson: lessonWhere } }) : 0,
    hobby ? db.userInterest.count({ where: { interestSlug: hobby.slug } }) : 0,
  ]);
  return counts.reduce((a, b) => a + b, 0);
}

export async function deleteContent(kind: ContentKind, id: string): Promise<ServiceResult> {
  const row = await findRow(kind, id);
  if (!row) return NOT_FOUND;
  if (row.status !== "draft") return { ok: false, error: "Só é possível apagar rascunhos. Arquiva este conteúdo em vez de o apagar." };
  if ((await activityCount(kind, id)) > 0) {
    return { ok: false, error: "Já há atividade de pessoas ligada a este conteúdo, por isso não pode ser apagado. Arquiva-o." };
  }
  const where = { id, status: "draft" };
  let count = 0;
  switch (kind) {
    case "hobby":
      count = (await db.hobby.deleteMany({ where })).count;
      break;
    case "lesson":
      count = (await db.lesson.deleteMany({ where })).count;
      break;
    case "exercise":
      count = (await db.exercise.deleteMany({ where })).count;
      break;
    case "example":
      count = (await db.example.deleteMany({ where })).count;
      break;
  }
  return count ? { ok: true, message: "Rascunho apagado." } : STALE;
}

export async function canDelete(kind: ContentKind, id: string, status: string) {
  return status === "draft" && (await activityCount(kind, id)) === 0;
}

type Sibling = { id: string; position: number };

async function siblingsOf(kind: "hobby" | "lesson" | "exercise", id: string): Promise<Sibling[] | null> {
  const select = { id: true, position: true } as const;
  if (kind === "hobby") {
    if (!(await db.hobby.findUnique({ where: { id }, select }))) return null;
    return db.hobby.findMany({ orderBy: [{ position: "asc" }, { name: "asc" }], select });
  }
  if (kind === "lesson") {
    const lesson = await db.lesson.findUnique({ where: { id }, select: { hobbyId: true } });
    if (!lesson) return null;
    return db.lesson.findMany({ where: { hobbyId: lesson.hobbyId }, orderBy: [{ position: "asc" }, { createdAt: "asc" }], select });
  }
  const exercise = await db.exercise.findUnique({ where: { id }, select: { lessonId: true } });
  if (!exercise) return null;
  return db.exercise.findMany({ where: { lessonId: exercise.lessonId }, orderBy: [{ position: "asc" }, { createdAt: "asc" }], select });
}

/** Troca com o vizinho e renumera as posições (0..n-1) numa transação. */
export async function moveContent(kind: "hobby" | "lesson" | "exercise", id: string, direction: "up" | "down"): Promise<ServiceResult> {
  const siblings = await siblingsOf(kind, id);
  if (!siblings) return NOT_FOUND;
  const index = siblings.findIndex((s) => s.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (target < 0 || target >= siblings.length) return { ok: true, message: "Já está no limite da lista." };
  const order = [...siblings];
  [order[index], order[target]] = [order[target]!, order[index]!];
  const changes = order.map((s, position) => ({ id: s.id, position })).filter((c, i) => order[i]!.position !== c.position);
  await db.$transaction(
    changes.map((c) => {
      const args = { where: { id: c.id }, data: { position: c.position } };
      if (kind === "hobby") return db.hobby.update(args);
      if (kind === "lesson") return db.lesson.update(args);
      return db.exercise.update(args);
    }),
  );
  return { ok: true, message: direction === "up" ? "Movido para cima." : "Movido para baixo." };
}

/** Próxima posição livre no fim da lista. */
export async function nextPosition(kind: "hobby" | "lesson" | "exercise" | "example", parentId?: string) {
  const agg =
    kind === "hobby"
      ? await db.hobby.aggregate({ _max: { position: true } })
      : kind === "lesson"
        ? await db.lesson.aggregate({ where: { hobbyId: parentId }, _max: { position: true } })
        : kind === "exercise"
          ? await db.exercise.aggregate({ where: { lessonId: parentId }, _max: { position: true } })
          : await db.example.aggregate({ _max: { position: true } });
  return (agg._max.position ?? -1) + 1;
}
