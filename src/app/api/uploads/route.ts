import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { saveUpload, uploadKind, uploadUrl } from "@/lib/uploads";

// POST multipart/form-data { file } → { id, url, kind, name, mimeType }
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sessão expirada." }, { status: 401 });

  const form = await request.formData().catch(() => null);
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
