import "server-only";
import { mkdir, writeFile, readFile, stat, rm } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { db } from "./db";

// Limites de upload
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
export const ALLOWED_MIME_PREFIXES = ["image/", "audio/", "video/"];
export const ALLOWED_MIME_TYPES = ["application/pdf", "application/zip", "text/plain"];

const UPLOAD_DIR = path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR || "./storage/uploads");

export function isAllowedMime(mime: string) {
  // SVG pode conter scripts: não é aceite (servido a partir do mesmo domínio).
  if (mime === "image/svg+xml") return false;
  return ALLOWED_MIME_PREFIXES.some((p) => mime.startsWith(p)) || ALLOWED_MIME_TYPES.includes(mime);
}

export type UploadKind = "image" | "audio" | "video" | "file";

export function uploadKind(mime: string): UploadKind {
  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("audio/")) return "audio";
  if (mime.startsWith("video/")) return "video";
  return "file";
}

export function uploadUrl(id: string) {
  return `/api/files/${id}`;
}

/** Guarda um File (de FormData) no disco e cria o registo. Lança Error com mensagem pt-PT. */
export async function saveUpload(userId: string, file: File) {
  if (!(file instanceof File) || file.size === 0) throw new Error("Ficheiro vazio.");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("O ficheiro é demasiado grande (máx. 10 MB).");
  const mime = file.type || "application/octet-stream";
  if (!isAllowedMime(mime)) throw new Error("Tipo de ficheiro não suportado.");

  await mkdir(UPLOAD_DIR, { recursive: true });
  const ext = path.extname(file.name).toLowerCase().replace(/[^.a-z0-9]/g, "").slice(0, 8);
  const storageKey = `${Date.now().toString(36)}-${randomBytes(12).toString("hex")}${ext}`;
  await writeFile(path.join(UPLOAD_DIR, storageKey), Buffer.from(await file.arrayBuffer()));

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
