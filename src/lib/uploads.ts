import "server-only";
import { mkdir, writeFile, readFile, stat, rm } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { db } from "./db";
import { postVisibleTo } from "./services/post-visibility";

// Limites de upload
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
/** Espaço total por pessoa (ficheiros ainda guardados). */
export const MAX_USER_STORAGE_BYTES = 500 * 1024 * 1024;
/** Ficheiros enviados mas nunca usados (publicação, projeto, exercício) são apagados depois disto. */
export const ORPHAN_UPLOAD_MS = 24 * 60 * 60 * 1000;

const UPLOAD_DIR = path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR || "./storage/uploads");

/**
 * Imagens raster aceites (lista fechada). SVG e outros formatos que podem conter scripts ficam de fora:
 * os ficheiros são servidos a partir do mesmo domínio da app.
 */
export const IMAGE_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "image/avif",
  "image/bmp",
  "image/heic",
  "image/heif",
] as const;
export const AUDIO_MIME_TYPES = [
  "audio/mpeg",
  "audio/mp4",
  "audio/aac",
  "audio/x-m4a",
  "audio/wav",
  "audio/x-wav",
  "audio/ogg",
  "audio/opus",
  "audio/webm",
  "audio/flac",
  "audio/x-flac",
  "audio/3gpp",
] as const;
export const VIDEO_MIME_TYPES = ["video/mp4", "video/webm", "video/ogg", "video/quicktime", "video/3gpp"] as const;
/** Ficheiros genéricos: aceites, mas sempre descarregados (nunca mostrados no browser). */
export const FILE_MIME_TYPES = ["application/pdf", "application/zip", "text/plain"] as const;

const MIME_ALIASES: Record<string, string> = {
  "image/jpg": "image/jpeg",
  "image/pjpeg": "image/jpeg",
  "audio/mp3": "audio/mpeg",
  "audio/x-mp3": "audio/mpeg",
  "audio/m4a": "audio/x-m4a",
  "audio/wave": "audio/wav",
  "audio/vnd.wave": "audio/wav",
  "application/x-zip-compressed": "application/zip",
};

const ALLOWED = new Set<string>([...IMAGE_MIME_TYPES, ...AUDIO_MIME_TYPES, ...VIDEO_MIME_TYPES, ...FILE_MIME_TYPES]);
const INLINE = new Set<string>([...IMAGE_MIME_TYPES, ...AUDIO_MIME_TYPES, ...VIDEO_MIME_TYPES]);

/**
 * Essência do tipo MIME: sem parâmetros (";charset=…"), sem espaços, em minúsculas e com aliases resolvidos.
 * "Image/SVG+XML; charset=utf-8" → "image/svg+xml".
 */
export function normalizeMime(mime: string | null | undefined) {
  const essence = (mime ?? "").split(";")[0]!.trim().toLowerCase();
  return MIME_ALIASES[essence] ?? essence;
}

/** True se o tipo (depois de normalizado) está na lista fechada de tipos aceites. */
export function isAllowedMime(mime: string) {
  return ALLOWED.has(normalizeMime(mime));
}

/** True se o ficheiro pode ser mostrado no browser (imagem raster, áudio ou vídeo). Tudo o resto é descarregado. */
export function isInlineMime(mime: string) {
  return INLINE.has(normalizeMime(mime));
}

export type UploadKind = "image" | "audio" | "video" | "file";

export function uploadKind(mime: string): UploadKind {
  const m = normalizeMime(mime);
  if (!INLINE.has(m)) return "file";
  if (m.startsWith("image/")) return "image";
  if (m.startsWith("audio/")) return "audio";
  return "video";
}

export function uploadUrl(id: string) {
  return `/api/files/${id}`;
}

/** Confirma pelos primeiros bytes que uma "imagem" é mesmo do formato declarado. */
function looksLikeImage(mime: string, head: Uint8Array) {
  const ascii = (from: number, to: number) => String.fromCharCode(...head.subarray(from, to));
  switch (mime) {
    case "image/png":
      return head[0] === 0x89 && ascii(1, 4) === "PNG";
    case "image/jpeg":
      return head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    case "image/gif":
      return ascii(0, 4) === "GIF8";
    case "image/webp":
      return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
    case "image/bmp":
      return ascii(0, 2) === "BM";
    case "image/avif":
    case "image/heic":
    case "image/heif":
      return ascii(4, 8) === "ftyp";
    default:
      return false;
  }
}

/** Guarda um File (de FormData) no disco e cria o registo. Lança Error com mensagem pt-PT. */
export async function saveUpload(userId: string, file: File) {
  if (!(file instanceof File) || file.size === 0) throw new Error("Ficheiro vazio.");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("O ficheiro é demasiado grande (máx. 10 MB).");
  // Guardamos só a essência normalizada: o tipo enviado pelo cliente nunca é devolvido tal como veio.
  const mime = normalizeMime(file.type);
  if (!ALLOWED.has(mime)) throw new Error("Tipo de ficheiro não suportado.");

  const data = Buffer.from(await file.arrayBuffer());
  if (mime.startsWith("image/") && !looksLikeImage(mime, data.subarray(0, 16))) {
    throw new Error("Esta imagem parece estar danificada ou não é do tipo indicado.");
  }

  await mkdir(UPLOAD_DIR, { recursive: true });
  const ext = path.extname(file.name).toLowerCase().replace(/[^.a-z0-9]/g, "").slice(0, 8);
  const storageKey = `${Date.now().toString(36)}-${randomBytes(12).toString("hex")}${ext}`;
  await writeFile(path.join(UPLOAD_DIR, storageKey), data);

  return db.upload.create({
    data: {
      userId,
      storageKey,
      mimeType: mime,
      size: file.size,
      originalName: file.name.slice(0, 200) || "ficheiro",
    },
  });
}

/** Espaço ocupado pelos ficheiros de uma pessoa (bytes). */
export async function userStorageBytes(userId: string) {
  const agg = await db.upload.aggregate({ where: { userId }, _sum: { size: true } });
  return agg._sum.size ?? 0;
}

/** Uploads não ligados a nada (publicação, capa ou diário de projeto). */
const unattached = {
  postLinks: { none: {} },
  entries: { none: {} },
  coverOf: { none: {} },
} as const;

/**
 * Apaga (BD + disco) os ficheiros de uma pessoa que foram enviados há mais de 24 h e nunca chegaram a ser usados.
 * Chamado de forma oportunista a cada novo envio.
 */
export async function deleteOrphanUploads(userId: string) {
  const orphans = await db.upload.findMany({
    where: { userId, createdAt: { lt: new Date(Date.now() - ORPHAN_UPLOAD_MS) }, ...unattached },
    select: { id: true, storageKey: true },
    take: 200,
  });
  if (orphans.length === 0) return;
  await db.upload.deleteMany({ where: { id: { in: orphans.map((o) => o.id) }, ...unattached } });
  // Só apaga do disco os que já não existem na BD (podem ter sido usados entretanto).
  const left = await db.upload.findMany({ where: { id: { in: orphans.map((o) => o.id) } }, select: { id: true } });
  const kept = new Set(left.map((l) => l.id));
  await deleteUploadFiles(orphans.filter((o) => !kept.has(o.id)).map((o) => o.storageKey));
}

/**
 * True se `viewerId` pode ver o upload: é o dono, ou o ficheiro está numa publicação que a pessoa pode ver
 * (publicações de grupo só para membros do grupo e autora), na capa ou no diário de um projeto (partilhados
 * com a comunidade). Resultados de exercícios e ficheiros ainda por usar são privados.
 */
export async function canViewUpload(uploadId: string, viewerId: string) {
  const found = await db.upload.findFirst({
    where: {
      id: uploadId,
      OR: [
        { userId: viewerId },
        { postLinks: { some: { post: postVisibleTo(viewerId) } } },
        { coverOf: { some: {} } },
        { entries: { some: {} } },
      ],
    },
    select: { id: true },
  });
  return found !== null;
}

/** Lê o conteúdo de um upload. Devolve null se não existir. */
export async function readUpload(id: string) {
  const upload = await db.upload.findUnique({ where: { id } });
  if (!upload) return null;
  const filePath = path.join(UPLOAD_DIR, path.basename(upload.storageKey));
  try {
    await stat(filePath);
  } catch {
    return null;
  }
  return { upload, data: await readFile(filePath) };
}

/** Apaga ficheiros do disco (ignora os que já não existem). */
export async function deleteUploadFiles(storageKeys: string[]) {
  await Promise.all(
    storageKeys.map((key) => rm(path.join(UPLOAD_DIR, path.basename(key)), { force: true }).catch(() => undefined)),
  );
}
