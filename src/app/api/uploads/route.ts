import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { clientIp, rateLimit, rateLimitMessage } from "@/lib/rate-limit";
import { BodyTooLargeError, readLimitedFormData } from "@/lib/http/read-limited";
import {
  MAX_UPLOAD_BYTES,
  MAX_USER_STORAGE_BYTES,
  deleteOrphanUploads,
  saveUpload,
  uploadKind,
  uploadUrl,
  userStorageBytes,
} from "@/lib/uploads";

// Margem para os cabeçalhos do multipart à volta do ficheiro.
const MULTIPART_OVERHEAD = 64 * 1024;

function tooLarge() {
  return NextResponse.json({ error: "O ficheiro é demasiado grande (máx. 10 MB)." }, { status: 413 });
}

// POST multipart/form-data { file } → { id, url, kind, name, mimeType }
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sessão expirada." }, { status: 401 });
  if (!user.onboardedAt) return NextResponse.json({ error: "Termina primeiro a criação da tua Seed." }, { status: 403 });

  // Rejeita cedo, antes de ler o corpo para memória (o teto volta a ser imposto ao ler o fluxo, abaixo).
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > MAX_UPLOAD_BYTES + MULTIPART_OVERHEAD) return tooLarge();

  const perUser = rateLimit(`upload:${user.id}`, 30, 10 * 60 * 1000);
  const perIp = rateLimit(`upload-ip:${await clientIp()}`, 120, 10 * 60 * 1000);
  if (!perUser.ok || !perIp.ok) {
    return NextResponse.json(
      { error: rateLimitMessage(Math.max(perUser.retryAfterSec, perIp.retryAfterSec)) },
      { status: 429 },
    );
  }

  // Limpa ficheiros esquecidos antes de contar o espaço usado.
  await deleteOrphanUploads(user.id).catch((e) => console.error("[uploads] limpeza falhou", e));
  if ((await userStorageBytes(user.id)) >= MAX_USER_STORAGE_BYTES) {
    return NextResponse.json(
      { error: "Chegaste ao limite de espaço para ficheiros (500 MB) na tua conta." },
      { status: 413 },
    );
  }

  // Lê o corpo com teto de bytes: o Content-Length pode faltar ou mentir (ex. envio "chunked").
  let form: FormData | null;
  try {
    form = await readLimitedFormData(request, MAX_UPLOAD_BYTES + MULTIPART_OVERHEAD);
  } catch (error) {
    if (error instanceof BodyTooLargeError) return tooLarge();
    form = null;
  }
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Nenhum ficheiro recebido." }, { status: 400 });

  try {
    const upload = await saveUpload(user.id, file);
    return NextResponse.json({
      id: upload.id,
      url: uploadUrl(upload.id),
      kind: uploadKind(upload.mimeType),
      name: upload.originalName,
      mimeType: upload.mimeType,
    });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Falha no envio." }, { status: 400 });
  }
}
