"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireOnboardedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { PROJECT_STATUSES } from "@/lib/types";
import { getPublishedHobby } from "@/lib/learning/catalog";
import { refreshMilestones } from "@/lib/services/milestones";
import { ENTRY_NOTE_MAX, PROJECT_DESCRIPTION_MAX, PROJECT_TITLE_MAX, type ProjectFormState } from "./limits";

const id = z.string().trim().min(1).max(64);
const optionalId = z
  .string()
  .trim()
  .max(64)
  .optional()
  .transform((v) => (v ? v : null));

const titleSchema = z
  .string({ message: "Dá um título ao projeto." })
  .trim()
  .min(1, "Dá um título ao projeto.")
  .max(PROJECT_TITLE_MAX, `O título pode ter no máximo ${PROJECT_TITLE_MAX} caracteres.`);
const descriptionSchema = z
  .string()
  .trim()
  .max(PROJECT_DESCRIPTION_MAX, `A descrição pode ter no máximo ${PROJECT_DESCRIPTION_MAX} caracteres.`);

function str(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === "string" ? v : undefined;
}

function revalidateProject(userId: string, projectId?: string) {
  if (projectId) revalidatePath(`/projetos/${projectId}`);
  revalidatePath("/crescer");
  revalidatePath("/crescer/evolucao");
  revalidatePath(`/perfil/${userId}`);
  revalidatePath("/inicio");
}

/** Confirma que o upload existe, pertence à pessoa e (opcionalmente) é uma imagem. */
async function ownedUpload(userId: string, uploadId: string, imageOnly: boolean) {
  const upload = await db.upload.findFirst({ where: { id: uploadId, userId }, select: { id: true, mimeType: true } });
  if (!upload) return { error: "O ficheiro já não está disponível. Volta a adicioná-lo." };
  if (imageOnly && !upload.mimeType.startsWith("image/")) return { error: "A capa tem de ser uma imagem." };
  return { upload };
}

async function ownedProject(userId: string, projectId: string) {
  const project = await db.project.findUnique({ where: { id: projectId } });
  if (!project || project.userId !== userId) return null;
  return project;
}

// ---------- Criar ----------

const createSchema = z.object({
  title: titleSchema,
  interestSlug: z.string({ message: "Escolhe o passatempo do projeto." }).trim().min(1, "Escolhe o passatempo do projeto.").max(80),
  description: descriptionSchema,
  coverUploadId: optionalId,
});

export async function createProject(_prev: ProjectFormState, formData: FormData): Promise<ProjectFormState> {
  const user = await requireOnboardedUser();
  const parsed = createSchema.safeParse({
    title: str(formData, "title") ?? "",
    interestSlug: str(formData, "interestSlug") ?? "",
    description: str(formData, "description") ?? "",
    coverUploadId: str(formData, "coverUploadId"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Verifica os dados do projeto.", at: Date.now() };
  const data = parsed.data;

  const interest = await db.userInterest.findUnique({
    where: { userId_interestSlug: { userId: user.id, interestSlug: data.interestSlug } },
  });
  if (!interest || !(await getPublishedHobby(interest.interestSlug))) return { error: "Escolhe um dos teus passatempos.", at: Date.now() };

  if (data.coverUploadId) {
    const check = await ownedUpload(user.id, data.coverUploadId, true);
    if ("error" in check) return { error: check.error, at: Date.now() };
  }

  const project = await db.project.create({
    data: {
      userId: user.id,
      interestSlug: interest.interestSlug,
      title: data.title,
      description: data.description,
      coverUploadId: data.coverUploadId,
    },
  });
  await refreshMilestones(user.id);
  revalidateProject(user.id, project.id);
  redirect(`/projetos/${project.id}`);
}

// ---------- Editar ----------

const updateSchema = z.object({
  projectId: id,
  title: titleSchema,
  description: descriptionSchema,
  coverUploadId: optionalId,
  removeCover: z.boolean(),
});

export async function updateProject(_prev: ProjectFormState, formData: FormData): Promise<ProjectFormState> {
  const user = await requireOnboardedUser();
  const parsed = updateSchema.safeParse({
    projectId: str(formData, "projectId") ?? "",
    title: str(formData, "title") ?? "",
    description: str(formData, "description") ?? "",
    coverUploadId: str(formData, "coverUploadId"),
    removeCover: formData.get("removeCover") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Verifica os dados do projeto.", at: Date.now() };
  const data = parsed.data;

  const project = await ownedProject(user.id, data.projectId);
  if (!project) return { error: "Só quem criou o projeto o pode editar.", at: Date.now() };

  let coverUploadId = project.coverUploadId;
  if (data.removeCover) coverUploadId = null;
  if (data.coverUploadId) {
    const check = await ownedUpload(user.id, data.coverUploadId, true);
    if ("error" in check) return { error: check.error, at: Date.now() };
    coverUploadId = data.coverUploadId;
  }

  await db.project.update({
    where: { id: project.id },
    data: { title: data.title, description: data.description, coverUploadId },
  });
  revalidateProject(user.id, project.id);
  return { ok: true, at: Date.now() };
}

// ---------- Estado ----------

const statusSchema = z.object({ projectId: id, status: z.enum(PROJECT_STATUSES) });

export async function setProjectStatus(projectId: string, status: string): Promise<{ ok: boolean; error?: string }> {
  const user = await requireOnboardedUser();
  const parsed = statusSchema.safeParse({ projectId, status });
  if (!parsed.success) return { ok: false, error: "Estado inválido." };

  const project = await ownedProject(user.id, parsed.data.projectId);
  if (!project) return { ok: false, error: "Só quem criou o projeto pode mudar o estado." };
  if (project.status === parsed.data.status) return { ok: true };

  const finishing = parsed.data.status === "finished";
  await db.project.update({
    where: { id: project.id },
    data: {
      status: parsed.data.status,
      finishedAt: finishing ? (project.finishedAt ?? new Date()) : null,
    },
  });
  if (finishing) await refreshMilestones(user.id);
  revalidateProject(user.id, project.id);
  return { ok: true };
}

// ---------- Diário ----------

const entrySchema = z.object({
  projectId: id,
  note: z.string().trim().max(ENTRY_NOTE_MAX, `A nota pode ter no máximo ${ENTRY_NOTE_MAX} caracteres.`),
  uploadId: optionalId,
});

export async function addEntry(_prev: ProjectFormState, formData: FormData): Promise<ProjectFormState> {
  const user = await requireOnboardedUser();
  const parsed = entrySchema.safeParse({
    projectId: str(formData, "projectId") ?? "",
    note: str(formData, "note") ?? "",
    uploadId: str(formData, "uploadId"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Verifica a entrada.", at: Date.now() };
  const data = parsed.data;
  if (!data.note && !data.uploadId) {
    return { error: "Escreve uma nota ou junta um ficheiro para guardar no diário.", at: Date.now() };
  }

  const project = await ownedProject(user.id, data.projectId);
  if (!project) return { error: "Só quem criou o projeto pode escrever no diário.", at: Date.now() };

  if (data.uploadId) {
    const check = await ownedUpload(user.id, data.uploadId, false);
    if ("error" in check) return { error: check.error, at: Date.now() };
  }

  await db.$transaction([
    db.projectEntry.create({ data: { projectId: project.id, note: data.note, uploadId: data.uploadId } }),
    db.project.update({ where: { id: project.id }, data: { updatedAt: new Date() } }),
  ]);
  revalidateProject(user.id, project.id);
  return { ok: true, at: Date.now() };
}

export async function deleteEntry(entryId: string): Promise<void> {
  const user = await requireOnboardedUser();
  const parsed = id.safeParse(entryId);
  if (!parsed.success) throw new Error("Entrada inválida.");
  const entry = await db.projectEntry.findUnique({
    where: { id: parsed.data },
    select: { id: true, project: { select: { id: true, userId: true } } },
  });
  if (!entry || entry.project.userId !== user.id) throw new Error("Não podes apagar esta entrada.");
  await db.projectEntry.delete({ where: { id: entry.id } });
  revalidateProject(user.id, entry.project.id);
}

// ---------- Apagar projeto ----------

export async function deleteProject(projectId: string): Promise<void> {
  const user = await requireOnboardedUser();
  const parsed = id.safeParse(projectId);
  if (!parsed.success) throw new Error("Projeto inválido.");
  const project = await ownedProject(user.id, parsed.data);
  if (!project) throw new Error("Só quem criou o projeto o pode apagar.");
  await db.project.delete({ where: { id: project.id } });
  revalidateProject(user.id, project.id);
  revalidatePath("/comunidade");
  redirect("/crescer?tab=projetos");
}
