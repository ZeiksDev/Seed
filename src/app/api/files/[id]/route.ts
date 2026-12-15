import { getCurrentUser } from "@/lib/auth";
import { readUpload } from "@/lib/uploads";

// Ficheiros só visíveis para utilizadores autenticados (comunidade fechada).
export async function GET(_request: Request, ctx: RouteContext<"/api/files/[id]">) {
  const user = await getCurrentUser();
  if (!user) return new Response("Não autorizado", { status: 401 });
  const { id } = await ctx.params;
  const found = await readUpload(id);
  if (!found) return new Response("Não encontrado", { status: 404 });
  const { upload, data } = found;
  const inline = /^(image|audio|video)\//.test(upload.mimeType) || upload.mimeType === "application/pdf";
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": upload.mimeType,
      "Content-Length": String(data.length),
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(upload.originalName)}`,
    },
  });
}
