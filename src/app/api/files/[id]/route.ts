import { getCurrentUser } from "@/lib/auth";
import { canViewUpload, isInlineMime, normalizeMime, readUpload } from "@/lib/uploads";

// Ficheiros só visíveis para utilizadores autenticados (comunidade fechada) e, se forem privados, só para o dono.
export async function GET(_request: Request, ctx: RouteContext<"/api/files/[id]">) {
  const user = await getCurrentUser();
  if (!user) return new Response("Não autorizado", { status: 401 });
  const { id } = await ctx.params;
  if (!id || id.length > 64) return new Response("Não encontrado", { status: 404 });
  // Mesmo 404 para "não existe" e "não podes ver" (não revela que o ficheiro existe).
  if (!(await canViewUpload(id, user.id))) return new Response("Não encontrado", { status: 404 });
  const found = await readUpload(id);
  if (!found) return new Response("Não encontrado", { status: 404 });
  const { upload, data } = found;

  // Nunca devolvemos o tipo tal como foi guardado: registos antigos podem ter parâmetros ou tipos ativos (SVG).
  // Só imagens raster, áudio e vídeo da lista fechada são mostrados; o resto é descarregado como binário.
  const inline = isInlineMime(upload.mimeType);
  const contentType = inline ? normalizeMime(upload.mimeType) : safeDownloadType(upload.mimeType);
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(data.length),
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      // Defesa em profundidade: mesmo que algo seja interpretado como documento, não corre scripts nem carrega nada.
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'; sandbox",
      "Cross-Origin-Resource-Policy": "same-origin",
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(upload.originalName)}`,
    },
  });
}

/** Tipos descarregados: mantém os inofensivos conhecidos, tudo o resto vai como binário genérico. */
function safeDownloadType(mime: string) {
  const m = normalizeMime(mime);
  return m === "application/pdf" || m === "application/zip" || m === "text/plain" ? m : "application/octet-stream";
}
